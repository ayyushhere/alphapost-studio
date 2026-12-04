import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Globe,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Link2,
  Cloud,
  Plus,
  Trash2,
  Rss,
  Zap,
  Play,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  resolveBloggerSiteByUrlOrId,
  fetchBloggerPosts,
  publishToBlogger,
  BloggerPostSummary,
} from '../../services/bloggerService';
import { generateWithGemini, generateRawWithGemini, generateAiImageWithGemini } from '../../services/geminiService';
import { consumePostQuota } from '../../services/authService';
import { testBlueskyConnection, publishToBluesky } from '../../services/socialService';
import { researchTopicWithContext } from '../../services/researchService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';
import {
  loadCredentials,
  saveCredentials,
  SavedBloggerSite,
  BloggerAutomationRule,
  loadBloggerAutomations,
  saveBloggerAutomations,
} from '../../services/storageService';
import { BlogAutomationModal } from './components/BlogAutomationModal';

export const BloggerStudio: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'blogs' | 'fetch-bluesky' | 'manual'>('blogs');

  // Connected Blogs ("Your blogs" grid)
  const [siteInput, setSiteInput] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [savedSites, setSavedSites] = useState<SavedBloggerSite[]>([]);
  const [activeBlogId, setActiveBlogId] = useState('');
  const [isConnectingSite, setIsConnectingSite] = useState(false);
  const [siteStatus, setSiteStatus] = useState<{ ok: boolean; msg: string; url?: string } | null>(null);

  // Automations ("Your Automations" + 7-Step Builder Modal)
  const [automations, setAutomations] = useState<BloggerAutomationRule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTargetBlogId, setModalTargetBlogId] = useState('');
  const [runningRuleId, setRunningRuleId] = useState<string | null>(null);
  const [runReport, setRunReport] = useState<{
    ok: boolean;
    msg: string;
    blogPostUrl?: string;
    bskyPostUrl?: string;
    titlePicUrl?: string;
    needsGoogleReauth?: boolean;
  } | null>(null);

  // Bluesky Bridge
  const [bskyHandle, setBskyHandle] = useState('');
  const [bskyAppPassword, setBskyAppPassword] = useState('');
  const [isTestingBsky, setIsTestingBsky] = useState(false);
  const [bskyStatus, setBskyStatus] = useState<{ ok: boolean; msg: string; url?: string } | null>(null);

  // Existing Posts Fetch -> Bluesky Link Card Composer
  const [blogPosts, setBlogPosts] = useState<BloggerPostSummary[]>([]);
  const [isFetchingPosts, setIsFetchingPosts] = useState(false);
  const [selectedExistingPost, setSelectedExistingPost] = useState<BloggerPostSummary | null>(null);
  const [bskyCustomCaption, setBskyCustomCaption] = useState('');
  const [isSendingBsky, setIsSendingBsky] = useState(false);

  // Manual Writer Tab
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [generatedHtml, setGeneratedHtml] = useState('');
  const [isGeneratingManual, setIsGeneratingManual] = useState(false);
  const [isPublishingManual, setIsPublishingManual] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const qTopic = searchParams.get('topic');
    if (qTopic) {
      setTopic(qTopic);
      setActiveTab('manual');
    }
    const creds = loadCredentials();
    setApiKey(creds.blogger.apiKey || '');
    setAccessToken(creds.blogger.accessToken || '');
    setSavedSites(creds.bloggerSites || []);
    setActiveBlogId(creds.blogger.blogId || creds.bloggerSites?.[0]?.blogId || '');
    setBskyHandle(creds.bluesky.handle || '');
    setBskyAppPassword(creds.bluesky.appPassword || '');
    setAutomations(loadBloggerAutomations());

    const onMsg = async (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'BLOGGER_OAUTH_TOKEN' && e.data.token) {
        const token = e.data.token as string;
        setAccessToken(token);
        setIsConnectingSite(true);
        setSiteStatus({ ok: true, msg: 'Google signed in! Loading your Blogger blogs...' });
        try {
          const res = await fetch('https://www.googleapis.com/blogger/v3/users/self/blogs', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error?.message || 'Failed to load Blogger blogs');
          const items = (data.items || []) as any[];
          if (items.length === 0) {
            setSiteStatus({ ok: false, msg: 'No Blogger blogs found on this Google account.' });
            return;
          }
          const mapped: SavedBloggerSite[] = items.map((b) => ({
            blogId: b.id,
            name: b.name,
            url: b.url,
            apiKey: '',
            accessToken: token,
            postsCount: b.posts?.totalItems ?? 0,
            addedAt: new Date().toISOString(),
          }));
          const existingCreds = loadCredentials();
          const merged = [...mapped, ...(existingCreds.bloggerSites || []).filter((s) => !mapped.some((m) => m.blogId === s.blogId))];
          setSavedSites(merged);
          setActiveBlogId(mapped[0].blogId);
          existingCreds.bloggerSites = merged;
          existingCreds.blogger = { blogId: mapped[0].blogId, apiKey: existingCreds.blogger.apiKey || '', accessToken: token };
          saveCredentials(existingCreds);
          setSiteStatus({
            ok: true,
            msg: `Connected ${mapped.length} Blogger site${mapped.length > 1 ? 's' : ''} (${mapped[0].name})! Click "Create automation" below to start.`,
            url: mapped[0].url,
          });
          confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });
        } catch (err: any) {
          setSiteStatus({ ok: false, msg: err.message || 'Failed to connect Blogger.' });
        } finally {
          setIsConnectingSite(false);
        }
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [searchParams]);

  const launchBloggerGoogleLogin = () => {
    const cid =
      (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
      '1055808231986-88lsetk754pm8km4oupie9t6jv3sjbt3.apps.googleusercontent.com';
    const redirectUri = `${window.location.origin}/dashboard/accounts`;
    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(cid)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent('https://www.googleapis.com/auth/blogger')}` +
      `&prompt=select_account`;
    window.open(authUrl, 'blogger_google_oauth', 'width=520,height=640');
  };

  const activeSite = savedSites.find((s) => s.blogId === activeBlogId) || savedSites[0];

  const handleAddWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = siteInput.trim();
    if (!target) {
      setSiteStatus({ ok: false, msg: 'Enter your Blogger Website URL (e.g. https://blogger.googleblog.com) or Blog ID.' });
      return;
    }

    setIsConnectingSite(true);
    setSiteStatus(null);
    try {
      const resolved = await resolveBloggerSiteByUrlOrId({
        input: target,
        apiKey: apiKey.trim() || undefined,
        accessToken: accessToken.trim() || undefined,
      });

      const entry: SavedBloggerSite = {
        blogId: resolved.blogId,
        name: resolved.name,
        url: resolved.url,
        apiKey: apiKey.trim(),
        accessToken: accessToken.trim(),
        postsCount: resolved.postsCount,
        addedAt: new Date().toISOString(),
      };

      const nextSites = [entry, ...savedSites.filter((s) => s.blogId !== entry.blogId)];
      setSavedSites(nextSites);
      setActiveBlogId(entry.blogId);
      setSiteInput('');

      const c = loadCredentials();
      c.bloggerSites = nextSites;
      c.blogger = { blogId: entry.blogId, apiKey: apiKey.trim(), accessToken: accessToken.trim() };
      saveCredentials(c);

      if (resolved.initialPosts && resolved.initialPosts.length > 0) {
        setBlogPosts(resolved.initialPosts);
        setSelectedExistingPost(resolved.initialPosts[0]);
        setBskyCustomCaption(`${resolved.initialPosts[0].title}\n\nRead full article 👇`);
      }

      setSiteStatus({
        ok: true,
        msg: `Added blog "${entry.name}" (${entry.postsCount} articles · ID: ${entry.blogId})`,
        url: entry.url,
      });
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    } catch (err: any) {
      setSiteStatus({ ok: false, msg: err.message || 'Could not resolve Blogger website.' });
    } finally {
      setIsConnectingSite(false);
    }
  };

  const handleRemoveSite = (id: string) => {
    const next = savedSites.filter((s) => s.blogId !== id);
    setSavedSites(next);
    const c = loadCredentials();
    c.bloggerSites = next;
    c.blogger.blogId = next[0]?.blogId || '';
    saveCredentials(c);
    if (activeBlogId === id) setActiveBlogId(next[0]?.blogId || '');
  };

  const handleFetchPostsForSite = async (site?: SavedBloggerSite) => {
    const s = site || activeSite;
    if (!s) return;
    setIsFetchingPosts(true);
    setSiteStatus(null);
    try {
      const posts = await fetchBloggerPosts({
        blogId: s.blogId,
        blogUrl: s.url,
        apiKey: s.apiKey || apiKey || undefined,
        accessToken: s.accessToken || accessToken || undefined,
        maxResults: 12,
      });
      setBlogPosts(posts);
      if (posts[0]) {
        setSelectedExistingPost(posts[0]);
        setBskyCustomCaption(`${posts[0].title}\n\nRead full guide 👇`);
      }
      setActiveTab('fetch-bluesky');
      setSiteStatus({ ok: true, msg: `Loaded ${posts.length} posts from "${s.name}".`, url: s.url });
    } catch (err: any) {
      setSiteStatus({ ok: false, msg: err.message });
    } finally {
      setIsFetchingPosts(false);
    }
  };

  const executeAutomationRule = async (rule: BloggerAutomationRule) => {
    setRunningRuleId(rule.id);
    setRunReport(null);

    try {
      const quota = await consumePostQuota();
      if (!quota.allowed) {
        throw new Error(quota.message || 'Free 20-post quota reached. Upgrade to Pro in Studio → Upgrade Pro!');
      }
      const freshCreds = loadCredentials();
      const targetSite =
        freshCreds.bloggerSites?.find((s) => s.blogId === rule.blogId) ||
        savedSites.find((s) => s.blogId === rule.blogId) ||
        activeSite;
      const tokenToUse = targetSite?.accessToken || freshCreds.blogger.accessToken || accessToken;
      if (!tokenToUse) {
        throw new Error('Google Blogger is not signed in. Click "Sign in with Google (Connect Blogger)" at the top first.');
      }

      const wordTarget = parseInt(rule.lengthRange, 10) || 1200;
      const ownLinks =
        rule.internalLinksCount > 0
          ? blogPosts.slice(0, rule.internalLinksCount).map((p) => p.url)
          : [];

      const isCustom = rule.writeMode === 'prompt' && Boolean(rule.customPrompt.trim());
      const rawTopic = isCustom ? rule.customPrompt.trim() : rule.category;

      // 1. Research Step: fetch real news/facts + Wikimedia Commons photos
      const research = await researchTopicWithContext(rawTopic, isCustom);

      const effectivePrompt = isCustom
        ? `User request: "${rawTopic}"\n\nResearched real facts & context to ground the article (edit and weave these accurately):\n${research.facts}\n\nWrite a concrete, specific, engaging ${rule.writingStyle} — no generic self-help clichés or vague titles.`
        : `Specific researched story/topic: "${research.subject}"\nNiche: ${rule.category} | Style: ${rule.writingStyle}\n\nVerified facts & context:\n${research.facts}\n\nWrite a concrete, specific, human-sounding article about THIS exact story/fact (use real names, dates, and details from the context; never write vague generic titles like "The Hidden Anatomy of...").`;

      const html = await generateWithGemini({
        topic: effectivePrompt,
        keywords: [rule.category, research.subject],
        wordCount: wordTarget,
        internalLinks: ownLinks,
        type: 'blog-post',
      });

      const h1OrH2 = html.match(/<h[12][^>]*>(.*?)<\/h[12]>/i)?.[1]?.replace(/<[^>]+>/g, '') || research.subject;

      let coverPicUrl: string | undefined;
      let finalHtml = html;
      if (rule.makeTitlePicture) {
        const siteLabel = targetSite?.url.replace(/^https?:\/\//, '').slice(0, 32) || rule.blogName;
        const aiCover = await generateAiImageWithGemini(`${h1OrH2} (${rule.category})`);
        const realCover = !aiCover ? research.images[0] : undefined;
        coverPicUrl =
          aiCover ||
          realCover?.url ||
          (await renderGraphicCardToDataUrl({
            width: 1200,
            height: 675,
            badgeText: rule.category,
            headline: h1OrH2.slice(0, 85),
            footerText: siteLabel,
            accentColor: '#FFD21F',
          }));

        const coverCaption = aiCover
          ? `<figcaption style="font-size:12px;color:#9ca3af;margin-top:6px;">Illustration: AI Generated</figcaption>`
          : realCover
          ? `<figcaption style="font-size:12px;color:#9ca3af;margin-top:6px;">${realCover.credit}</figcaption>`
          : '';
        finalHtml = `<figure style="margin:0 0 22px 0;"><img src="${coverPicUrl}" alt="${h1OrH2.replace(/"/g, '&quot;')}" style="width:100%;max-width:1200px;border-radius:12px;display:block;" />${coverCaption}</figure>\n${finalHtml}`;

        // Embed up to 2 extra in-article AI images matching the blog's <h2> section headings
        const h2Matches = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)].slice(0, 2);
        const sectionAccents = ['#22D3EE', '#4ADE80'];
        for (let i = 0; i < h2Matches.length; i++) {
          const fullTag = h2Matches[i][0];
          const headingText = h2Matches[i][1].replace(/<[^>]+>/g, '').trim();
          if (!headingText) continue;
          const aiSec = await generateAiImageWithGemini(`${headingText} — ${h1OrH2}`);
          const realSec = !aiSec ? research.images[i + 1] : undefined;
          const secImg =
            aiSec ||
            realSec?.url ||
            (await renderGraphicCardToDataUrl({
              width: 1200,
              height: 675,
              badgeText: `Key Point ${i + 1}`,
              headline: headingText.slice(0, 85),
              footerText: siteLabel,
              accentColor: sectionAccents[i % sectionAccents.length],
            }));
          const secCaption = aiSec
            ? `<figcaption style="font-size:12px;color:#9ca3af;margin-top:6px;">Illustration: AI Generated</figcaption>`
            : realSec
            ? `<figcaption style="font-size:12px;color:#9ca3af;margin-top:6px;">${realSec.credit}</figcaption>`
            : '';
          const imgBlock = `${fullTag}\n<figure style="margin:16px 0;"><img src="${secImg}" alt="${headingText.replace(/"/g, '&quot;')}" style="width:100%;max-width:1200px;border-radius:12px;display:block;" />${secCaption}</figure>`;
          finalHtml = finalHtml.replace(fullTag, imgBlock);
        }
      }

      // Append clean Adsterra Smartlink CTA block at bottom of Blogger article
      const smartlinkBlock = `\n<div style="margin:28px 0;padding:18px;border:2px solid #2b2b36;border-radius:12px;background:#121218;text-align:center;"><p style="margin:0 0 10px 0;font-weight:700;color:#fafafa;font-size:15px;">Recommended Resource &amp; Free Tools</p><a href="https://asiafilm.org/4/622902898d0cea9f35897d747b292f8e" target="_blank" rel="noopener noreferrer sponsored" style="display:inline-block;padding:10px 22px;background:#ffd21f;color:#09090b;font-weight:800;border-radius:8px;text-decoration:none;">Explore Featured Partner Offer →</a></div>`;
      finalHtml = `${finalHtml}${smartlinkBlock}`;

      const pubRes = await publishToBlogger({
        blogId: rule.blogId,
        apiKey: targetSite?.apiKey || apiKey,
        accessToken: tokenToUse,
        title: h1OrH2.slice(0, 110),
        content: finalHtml,
        labels: [rule.category],
        isDraft: false,
      });

      let bskyPostUrl: string | undefined;
      const creds = loadCredentials();
      const postUrl = pubRes.postUrl || targetSite?.url;

      if (rule.shareBluesky && creds.bluesky.handle && creds.bluesky.appPassword && postUrl) {
        const excerpt = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
        let hookCaption = `${h1OrH2}\n\n#${rule.category.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        try {
          const generatedHook = await generateWithGemini({
            topic: `Write a punchy 2-sentence curiosity hook (max 190 chars) + 2 short lowercase hashtags (e.g. #truestories #history) for a Bluesky post about: "${h1OrH2}". Context: ${excerpt}. Output ONLY the hook and hashtags, no URL, no quotes.`,
            type: 'social-post',
          });
          if (generatedHook?.trim()) {
            hookCaption = generatedHook.replace(/<[^>]+>/g, '').trim().slice(0, 220);
          }
        } catch {
          // Fallback to clean title + hashtag
        }

        const bskyRes = await publishToBluesky(creds.bluesky, hookCaption, {
          uri: postUrl,
          title: h1OrH2,
          description: excerpt,
          thumbUrl: coverPicUrl,
        });
        bskyPostUrl = bskyRes.postUrl;
      }

      const nextRules = automations.map((r) =>
        r.id === rule.id
          ? { ...r, articlesPublished: r.articlesPublished + 1, lastRunAt: new Date().toISOString() }
          : r
      );
      setAutomations(nextRules);
      saveBloggerAutomations(nextRules);

      setRunReport({
        ok: true,
        msg: pubRes.postUrl
          ? `✓ Automation "${rule.name}" published live to Blogger${bskyPostUrl ? ' & cross-posted with link card to Bluesky!' : '!'}`
          : pubRes.message || `✓ Article synthesized for "${rule.name}" (Add OAuth Token in site credentials to auto-publish live).`,
        blogPostUrl: pubRes.postUrl,
        bskyPostUrl,
        titlePicUrl: coverPicUrl,
      });
      confetti({ particleCount: 55, spread: 75, origin: { y: 0.6 } });
    } catch (err: any) {
      const errMsg = err?.message || 'Automation run failed.';
      const isAuthErr =
        errMsg.toLowerCase().includes('invalid authentication credentials') ||
        errMsg.toLowerCase().includes('unauthenticated') ||
        errMsg.toLowerCase().includes('not signed in') ||
        errMsg.toLowerCase().includes('oauth');
      setRunReport({
        ok: false,
        msg: isAuthErr
          ? 'Your Google Blogger session expired (Google tokens last 1 hour). Click "Reconnect Google" to sign in again, then hit Run Post Now.'
          : errMsg,
        needsGoogleReauth: isAuthErr,
      });
    } finally {
      setRunningRuleId(null);
    }
  };

  const handleSaveNewRule = (rule: BloggerAutomationRule, runImmediately: boolean) => {
    const next = [rule, ...automations];
    setAutomations(next);
    saveBloggerAutomations(next);
    setIsModalOpen(false);
    const updatedCreds = loadCredentials();
    setBskyHandle(updatedCreds.bluesky.handle || '');
    setBskyAppPassword(updatedCreds.bluesky.appPassword || '');

    if (runImmediately) {
      executeAutomationRule(rule);
    } else {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    }
  };

  const handleTestBluesky = async () => {
    setIsTestingBsky(true);
    setBskyStatus(null);
    try {
      const c = loadCredentials();
      c.bluesky = { handle: bskyHandle.trim(), appPassword: bskyAppPassword.trim() };
      saveCredentials(c);
      const res = await testBlueskyConnection({ handle: bskyHandle, appPassword: bskyAppPassword });
      setBskyStatus({ ok: true, msg: `Connected Bluesky: @${res.handle}` });
      confetti({ particleCount: 25, spread: 45, origin: { y: 0.6 } });
    } catch (err: any) {
      setBskyStatus({ ok: false, msg: err.message });
    } finally {
      setIsTestingBsky(false);
    }
  };

  const handlePostExistingToBluesky = async () => {
    if (!selectedExistingPost) return;
    setIsSendingBsky(true);
    setBskyStatus(null);
    try {
      const c = loadCredentials();
      c.bluesky = { handle: bskyHandle.trim(), appPassword: bskyAppPassword.trim() };
      saveCredentials(c);
      const res = await publishToBluesky(
        { handle: bskyHandle, appPassword: bskyAppPassword },
        bskyCustomCaption.trim() || `${selectedExistingPost.title}\n\nRead here:`,
        {
          uri: selectedExistingPost.url,
          title: selectedExistingPost.title,
          description: selectedExistingPost.excerpt,
        }
      );
      setBskyStatus({
        ok: true,
        msg: `✓ Posted blog link card to @${res.handle}!`,
        url: res.postUrl,
      });
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      setBskyStatus({ ok: false, msg: err.message });
    } finally {
      setIsSendingBsky(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= TOP HEADER & ADD BLOG WEBSITE BAR ================= */}
      <div className="nb-card-accent p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FF5E3A] border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-lg text-[#09090B]">
              B
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA]">
                Blogger Automation Studio
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Connect your Google Blogger websites, create recurring 7-step automations, and cross-post live blog links to Bluesky.
              </p>
            </div>
          </div>

          <a href="https://blogger.com" target="_blank" rel="noreferrer" className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5">
            Open Blogger <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* 1-Click Google Login to Connect Blogger */}
        <div className="pt-3 border-t-2 border-[#2B2B36] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#A1A1AA]">
            Sign in with your Google account to automatically import your Blogger websites and enable auto-posting.
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={launchBloggerGoogleLogin}
              disabled={isConnectingSite}
              className="nb-btn-yellow px-5 py-2.5 text-xs flex items-center justify-center gap-2"
            >
              {isConnectingSite ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Sign in with Google (Connect Blogger)</span>
            </button>
            {savedSites.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setModalTargetBlogId(savedSites[0].blogId);
                  setIsModalOpen(true);
                }}
                className="nb-btn-dark px-4 py-2.5 text-xs flex items-center gap-1.5 border-[#FFD21F] text-[#FFD21F]"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>+ Create Automation</span>
              </button>
            )}
          </div>
        </div>

        {siteStatus && (
          <div
            className={`p-2.5 rounded-lg border-2 text-xs font-bold flex items-center justify-between ${
              siteStatus.ok ? 'bg-[#4ADE80]/15 border-[#4ADE80] text-[#4ADE80]' : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'
            }`}
          >
            <span className="flex items-center gap-2">
              {siteStatus.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{siteStatus.msg}</span>
            </span>
            {siteStatus.url && (
              <a href={siteStatus.url} target="_blank" rel="noreferrer" className="underline text-[#FAFAFA]">
                Visit Site →
              </a>
            )}
          </div>
        )}
      </div>

      {/* ================= VIEW MODE TABS ================= */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'blogs', label: `Your blogs & automations (${savedSites.length})` },
          { id: 'fetch-bluesky', label: `Blog Posts -> Bluesky Link Card (${blogPosts.length})` },
          { id: 'manual', label: 'Single Article Writer' },
        ].map((tb) => (
          <button
            key={tb.id}
            onClick={() => setActiveTab(tb.id as any)}
            className={`px-4 py-2 rounded-lg border-2 font-mono text-xs font-bold transition-all ${
              activeTab === tb.id
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA] shadow-[3px_3px_0px_#FAFAFA]'
                : 'bg-[#121218] text-[#A1A1AA] border-[#2B2B36] hover:text-[#FAFAFA]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: "YOUR BLOGS" CARDS + AUTOMATIONS (MATCHING SCREENSHOTS 1, 4–7) ================= */}
      {activeTab === 'blogs' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-[#FAFAFA]">Your blogs</h2>

            {savedSites.length === 0 ? (
              <div className="nb-card-static p-8 text-center space-y-4">
                <p className="font-display text-base font-bold text-[#FAFAFA]">No Blogger websites connected yet</p>
                <p className="text-xs text-[#A1A1AA] max-w-md mx-auto">
                  Click <strong>Sign in with Google</strong> below to connect your Blogger account. Once connected, click <strong>Create automation</strong> on your blog card to schedule AI posts.
                </p>
                <button
                  type="button"
                  onClick={launchBloggerGoogleLogin}
                  className="nb-btn-yellow px-6 py-2.5 text-xs inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Sign in with Google (Connect Blogger)</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedSites.map((site) => (
                  <div key={site.blogId} className="nb-card p-5 space-y-4">
                    {/* Top Row matching Screenshot 1 */}
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-lg bg-[#FF5E3A] border-2 border-[#FAFAFA] flex items-center justify-center font-display text-xl font-extrabold text-[#FAFAFA] shrink-0">
                        B
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base font-extrabold text-[#FAFAFA] truncate">
                          {site.name}
                        </h3>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-mono text-[#22D3EE] hover:underline truncate block"
                        >
                          {site.url.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    </div>

                    {/* Metadata Box matching Screenshot 1 */}
                    <div className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#A1A1AA] font-mono">Articles</span>
                        <span className="font-display font-extrabold text-[#FAFAFA]">{site.postsCount ?? 0}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#A1A1AA] font-mono">Blog ID</span>
                        <span className="font-mono font-bold text-[#D4D4D8] truncate">{site.blogId}</span>
                      </div>
                    </div>

                    {/* Actions matching Screenshot 1: Create automation + Fetch + Remove */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setModalTargetBlogId(site.blogId);
                          setIsModalOpen(true);
                        }}
                        className="nb-btn-yellow flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Create automation</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFetchPostsForSite(site)}
                        className="nb-btn-dark px-3 py-2.5 text-xs"
                        title="Fetch live blog posts"
                      >
                        Posts
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveSite(site.blogId)}
                        className="nb-btn-dark px-3 py-2.5 text-xs text-[#FF5E3A] hover:border-[#FF5E3A]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Free Unlimited BYOK Meter (Replaces AlphaStudio paywall upsell!) */}
            <div className="p-4 rounded-xl bg-[#121218] border-2 border-[#FFD21F] shadow-[4px_4px_0px_#FFD21F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B] shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display text-sm sm:text-base font-extrabold text-[#FAFAFA]">
                    Unlimited Blog Automations Unlocked ({automations.length} active)
                  </h4>
                  <p className="text-xs text-[#A1A1AA]">
                    Powered by your own free Gemini API key &amp; GitHub Actions. No paid plans or article locks.
                  </p>
                </div>
              </div>
              <Link to="/dashboard/cron" className="nb-btn-dark text-xs px-4 py-2 shrink-0">
                24/7 GitHub Cron Setup →
              </Link>
            </div>
          </div>

          {/* Live Automation Run Output Banner */}
          {runReport && (
            <div
              className={`p-4 rounded-xl border-2 text-xs space-y-2 ${
                runReport.ok ? 'bg-[#4ADE80]/10 border-[#4ADE80] text-[#FAFAFA]' : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'
              }`}
            >
              <p className="font-bold">{runReport.msg}</p>
              {runReport.needsGoogleReauth && (
                <button
                  type="button"
                  onClick={launchBloggerGoogleLogin}
                  className="nb-btn-yellow text-xs px-4 py-2 inline-flex items-center gap-1.5"
                >
                  <span>Reconnect Google →</span>
                </button>
              )}
              <div className="flex flex-wrap gap-4 font-mono">
                {runReport.blogPostUrl && (
                  <a href={runReport.blogPostUrl} target="_blank" rel="noreferrer" className="text-[#FFD21F] underline">
                    View Blogger Post →
                  </a>
                )}
                {runReport.bskyPostUrl && (
                  <a href={runReport.bskyPostUrl} target="_blank" rel="noreferrer" className="text-[#22D3EE] underline">
                    View Bluesky Post →
                  </a>
                )}
                {runReport.titlePicUrl && (
                  <button
                    onClick={() => downloadDataUrl(runReport.titlePicUrl!, `article-cover-${Date.now()}.png`)}
                    className="text-[#4ADE80] underline"
                  >
                    Download Title Picture PNG →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Saved Automations List */}
          {automations.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#FAFAFA]">
                Your Automations ({automations.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {automations.map((rule) => (
                  <div key={rule.id} className="nb-card-static p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/40">
                          {rule.postsPerDay}/day · {rule.writeMode === 'category' ? rule.category : 'Custom Prompt'}
                        </span>
                        <h4 className="font-display text-base font-extrabold text-[#FAFAFA] mt-1.5">
                          {rule.name}
                        </h4>
                        <p className="font-mono text-[11px] text-[#A1A1AA]">
                          Target: {rule.blogName} · {rule.lengthRange}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const next = automations.filter((a) => a.id !== rule.id);
                          setAutomations(next);
                          saveBloggerAutomations(next);
                        }}
                        className="text-[#FF5E3A] p-1"
                        title="Delete automation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 font-mono text-[10px]">
                      {rule.makeTitlePicture && (
                        <span className="px-2 py-0.5 rounded bg-[#181822] border border-[#2B2B36] text-[#FFD21F]">
                          + Title Picture
                        </span>
                      )}
                      {rule.shareBluesky && (
                        <span className="px-2 py-0.5 rounded bg-[#181822] border border-[#3B82F6] text-[#22D3EE]">
                          🦋 Auto-Share Bluesky Link
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-[#181822] border border-[#2B2B36] text-[#D4D4D8]">
                        Runs: {rule.articlesPublished}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#2B2B36] flex items-center justify-between gap-2">
                      <Link to="/dashboard/cron" className="font-mono text-[11px] text-[#22D3EE] hover:underline">
                        Export 24/7 GitHub Cron →
                      </Link>
                      <button
                        onClick={() => executeAutomationRule(rule)}
                        disabled={runningRuleId === rule.id}
                        className="nb-btn-yellow text-xs px-4 py-2 flex items-center gap-1.5"
                      >
                        {runningRuleId === rule.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{runningRuleId === rule.id ? 'Running...' : 'Run Post Now'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: FETCH EXISTING BLOGGER POSTS -> BLUESKY LINK CARD ================= */}
      {activeTab === 'fetch-bluesky' && (
        <div className="space-y-4">
          {/* Quick Bluesky Connect Strip */}
          <div className="nb-card-static p-5 space-y-3 border-[#22D3EE]">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-extrabold text-[#FAFAFA] flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#22D3EE]" /> Bluesky Account Bridge (<code className="text-[#22D3EE]">app.bsky.embed.external</code>)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input type="text" placeholder="handle.bsky.social" value={bskyHandle} onChange={(e) => setBskyHandle(e.target.value)} className="nb-input sm:col-span-5 px-3 py-2 text-xs font-mono" />
              <input type="password" placeholder="Bluesky App Password" value={bskyAppPassword} onChange={(e) => setBskyAppPassword(e.target.value)} className="nb-input sm:col-span-5 px-3 py-2 text-xs font-mono" />
              <button onClick={handleTestBluesky} disabled={isTestingBsky} className="nb-btn-cyan sm:col-span-2 py-2 text-xs">
                {isTestingBsky ? 'Checking...' : 'Verify Bluesky'}
              </button>
            </div>
            {bskyStatus && (
              <div className={`text-xs font-mono flex items-center justify-between ${bskyStatus.ok ? 'text-[#4ADE80]' : 'text-[#FF5E3A]'}`}>
                <span>{bskyStatus.msg}</span>
                {bskyStatus.url && (
                  <a href={bskyStatus.url} target="_blank" rel="noreferrer" className="underline text-[#FAFAFA] font-bold">
                    Open on Bluesky →
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 nb-card-static p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-[#FAFAFA]">
                  Posts on {activeSite?.name || 'Connected Blog Website'}
                </h3>
                <button onClick={() => handleFetchPostsForSite()} disabled={isFetchingPosts} className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1">
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingPosts ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>

              {blogPosts.length === 0 ? (
                <div className="p-8 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA]">
                  Add a Blogger website above and click <strong>Add Website</strong> to fetch live posts and share links to Bluesky.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
                  {blogPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={() => {
                        setSelectedExistingPost(post);
                        setBskyCustomCaption(`${post.title}\n\nFull article on blog 👇`);
                      }}
                      className={`p-3.5 rounded-lg border-2 cursor-pointer space-y-1 transition-all ${
                        selectedExistingPost?.id === post.id ? 'bg-[#181822] border-[#22D3EE]' : 'bg-[#0D0D12] border-[#2B2B36] hover:border-[#FAFAFA]'
                      }`}
                    >
                      <h4 className="font-display text-sm font-bold text-[#FAFAFA] leading-snug">{post.title}</h4>
                      <p className="text-[11px] text-[#A1A1AA] line-clamp-2">{post.excerpt}</p>
                      <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[10px]">
                        <span className="text-[#22D3EE] truncate min-w-0">{post.url}</span>
                        <span className="text-[#FFD21F] font-bold shrink-0 whitespace-nowrap">Select →</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 nb-card-static p-6 flex flex-col justify-between space-y-4">
              {selectedExistingPost ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold uppercase text-[#22D3EE]">
                      Bluesky Post + Blog Link Card
                    </span>
                    <button
                      onClick={async () => {
                        try {
                          const txt = await generateRawWithGemini(
                            `Write a short punchy Bluesky hook under 180 chars (no link inside text) for: "${selectedExistingPost.title}".`
                          );
                          setBskyCustomCaption(txt.trim());
                        } catch (e: any) {
                          alert(e.message);
                        }
                      }}
                      className="nb-btn-dark text-[11px] px-3 py-1 flex items-center gap-1 shrink-0 whitespace-nowrap"
                    >
                      <Sparkles className="w-3 h-3 text-[#FFD21F]" /> AI Hook Caption
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={bskyCustomCaption}
                    onChange={(e) => setBskyCustomCaption(e.target.value)}
                    className="nb-input w-full p-3 text-xs sm:text-sm"
                  />

                  <div className="p-4 rounded-xl bg-[#0D0D12] border-2 border-[#3B82F6] space-y-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#3B82F6]">
                      ATTACHED WEBSITE LINK CARD (<code className="text-[#FAFAFA]">app.bsky.embed.external</code>)
                    </span>
                    <h4 className="font-display text-sm font-extrabold text-[#FAFAFA]">{selectedExistingPost.title}</h4>
                    <p className="text-xs text-[#A1A1AA] line-clamp-2">{selectedExistingPost.excerpt}</p>
                    <a href={selectedExistingPost.url} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-[#22D3EE] underline block pt-1 truncate">
                      {selectedExistingPost.url}
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA] min-h-[260px] flex items-center justify-center">
                  Select a fetched post on the left to preview its Bluesky link card and publish.
                </div>
              )}

              <button
                onClick={handlePostExistingToBluesky}
                disabled={!selectedExistingPost || isSendingBsky}
                className="nb-btn-cyan w-full py-3 text-xs flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
                <span>{isSendingBsky ? 'Posting...' : 'Post to Bluesky with Live Blog Link Card'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: QUICK SINGLE ARTICLE WRITER ================= */}
      {activeTab === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 nb-card-static p-6 space-y-4">
            <h3 className="font-display text-base font-extrabold text-[#FAFAFA]">Single Article Generator</h3>
            <textarea
              rows={3}
              placeholder="Enter custom topic..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="nb-input w-full p-3 text-xs"
            />
            <input
              type="text"
              placeholder="Keywords (comma separated)"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs"
            />
            <button
              onClick={async () => {
                if (!topic.trim()) return;
                setIsGeneratingManual(true);
                try {
                  const html = await generateWithGemini({ topic, keywords: keywords.split(','), type: 'blog-post' });
                  setGeneratedHtml(html);
                } catch (e: any) {
                  alert(e.message);
                } finally {
                  setIsGeneratingManual(false);
                }
              }}
              disabled={isGeneratingManual}
              className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> {isGeneratingManual ? 'Generating...' : 'Generate HTML Article'}
            </button>
          </div>

          <div className="lg:col-span-7 nb-card-static p-6 flex flex-col justify-between space-y-4">
            {generatedHtml ? (
              <div className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] max-h-96 overflow-y-auto prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: generatedHtml }} />
            ) : (
              <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA]">
                Article preview appears here.
              </div>
            )}
            <div className="flex justify-end gap-2">
              {generatedHtml && (
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(generatedHtml);
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 1500);
                  }}
                  className="nb-btn-dark text-xs px-4 py-2 flex items-center gap-1"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />} Copy HTML
                </button>
              )}
              <button
                onClick={async () => {
                  if (!generatedHtml || !activeSite) return;
                  setIsPublishingManual(true);
                  try {
                    const r = await publishToBlogger({
                      blogId: activeSite.blogId,
                      apiKey: activeSite.apiKey || apiKey,
                      accessToken: activeSite.accessToken || accessToken,
                      title: topic,
                      content: generatedHtml,
                    });
                    alert(r.postUrl ? `Published: ${r.postUrl}` : r.message);
                  } catch (e: any) {
                    alert(e.message);
                  } finally {
                    setIsPublishingManual(false);
                  }
                }}
                disabled={!generatedHtml || isPublishingManual}
                className="nb-btn-yellow text-xs px-5 py-2 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Publish to {activeSite?.name || 'Blogger'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= THE 7-STEP SETUP MODAL (SCREENSHOTS 4–7) ================= */}
      <BlogAutomationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        savedSites={savedSites}
        initialBlogId={modalTargetBlogId}
        onSaveRule={handleSaveNewRule}
      />
    </div>
  );
};
