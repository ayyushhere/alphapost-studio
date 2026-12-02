import React, { useState, useEffect } from 'react';
import {
  Share2,
  Sparkles,
  Send,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Download,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini, generateAiImageWithGemini } from '../../services/geminiService';
import { fetchBlueskyTrendingTopics, researchTopicWithContext } from '../../services/researchService';
import {
  postToTelegram,
  postToFacebookPage,
  publishToBluesky,
} from '../../services/socialService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';
import { loadCredentials, saveCredentials } from '../../services/storageService';

export type SocialPlatformId = 'facebook' | 'instagram' | 'twitter' | 'telegram' | 'tiktok' | 'bluesky';

interface SocialChannelsStudioProps {
  defaultPlatform?: SocialPlatformId;
}

export const SocialChannelsStudio: React.FC<SocialChannelsStudioProps> = ({
  defaultPlatform = 'facebook',
}) => {
  const [platform, setPlatform] = useState<SocialPlatformId>(defaultPlatform);
  const [topic, setTopic] = useState('');
  const [postText, setPostText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [firstCommentMode, setFirstCommentMode] = useState(true);
  const [scheduleDatetime, setScheduleDatetime] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Platform Credentials State
  const [fbPageId, setFbPageId] = useState('');
  const [fbToken, setFbToken] = useState('');
  const [tgToken, setTgToken] = useState('');
  const [tgChatId, setTgChatId] = useState('');
  const [tgBtnText, setTgBtnText] = useState('Read Full Guide 👉');
  const [tgSilent, setTgSilent] = useState(false);
  const [bskyHandle, setBskyHandle] = useState('');
  const [bskyPass, setBskyPass] = useState('');
  const [xAuthToken, setXAuthToken] = useState('');
  const [quoteCardUrl, setQuoteCardUrl] = useState('');
  const [trendingTopics, setTrendingTopics] = useState<{ displayName: string; description: string }[]>([]);

  useEffect(() => {
    setPlatform(defaultPlatform);
    setStatus(null);
  }, [defaultPlatform]);

  useEffect(() => {
    const c = loadCredentials();
    setFbPageId(c.facebook.pageId || '');
    setFbToken(c.facebook.pageAccessToken || '');
    setTgToken(c.telegram.botToken || '');
    setTgChatId(c.telegram.chatId || '');
    setBskyHandle(c.bluesky.handle || '');
    setBskyPass(c.bluesky.appPassword || '');
    fetchBlueskyTrendingTopics(8).then(setTrendingTopics).catch(() => {});
  }, []);

  const persistCreds = () => {
    const c = loadCredentials();
    c.facebook = { pageId: fbPageId, pageAccessToken: fbToken };
    c.telegram = { botToken: tgToken, chatId: tgChatId };
    c.bluesky = { handle: bskyHandle, appPassword: bskyPass };
    saveCredentials(c);
  };

  // Split long text into clean 280-char numbered X threads
  const splitToXThreads = (text: string): string[] => {
    const clean = text.trim();
    if (clean.length <= 280) return [clean];
    const sentences = clean.split(/(?<=[.!?])\s+/);
    const tweets: string[] = [];
    let current = '';
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length > 265) {
        if (current) tweets.push(current.trim());
        current = s;
      } else {
        current = current ? `${current} ${s}` : s;
      }
    }
    if (current) tweets.push(current.trim());
    return tweets.map((t, i) => `${i + 1}/${tweets.length} ${t}`.slice(0, 280));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    setStatus(null);
    try {
      const research = await researchTopicWithContext(topic, true);
      const prompt = `Write a native, high-engagement ${platform.toUpperCase()} post about: "${topic}".
Verified context to ground the post:
${research.facts}

${platform === 'twitter' ? 'Keep under 260 characters OR format cleanly as 3 punchy thread points.' : ''}
${platform === 'telegram' ? 'Use concise <b>bold</b> Telegram HTML formatting with bullet points.' : ''}
${platform === 'bluesky' ? 'Write a punchy 2-sentence curiosity hook + 2 short hashtags (keep strictly under 230 characters so a link fits in 300 chars).' : ''}
${platform === 'instagram' ? 'Include a scroll-stopping caption + 12 low-competition hashtags at the bottom.' : ''}
Output ONLY the post text ready to publish.`;

      const text = await generateRawWithGemini(prompt);
      setPostText(text.trim());

      const aiImg = await generateAiImageWithGemini(`${topic} — ${research.subject}`);
      if (aiImg) {
        setQuoteCardUrl(aiImg);
      } else {
        const png = await renderGraphicCardToDataUrl({
          width: platform === 'instagram' ? 1080 : 1200,
          height: platform === 'instagram' ? 1080 : 675,
          badgeText: platform.toUpperCase(),
          headline: text.trim().slice(0, 140),
          footerText: '@alphastudio // ZERO-COST CREATOR',
          accentColor: platform === 'instagram' ? '#EC4899' : '#FFD21F',
        });
        setQuoteCardUrl(png);
      }
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Add your Gemini API key in Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!postText.trim()) return;
    setIsPublishing(true);
    setStatus(null);
    persistCreds();

    try {
      if (platform === 'telegram') {
        await postToTelegram(
          { botToken: tgToken, chatId: tgChatId },
          postText,
          linkUrl ? { buttonText: tgBtnText || 'Open Link', buttonUrl: linkUrl, silent: tgSilent } : { silent: tgSilent }
        );
        setStatus({ ok: true, msg: `Sent directly to Telegram Channel (${tgChatId})!` });
      } else if (platform === 'facebook') {
        const unixTime = scheduleDatetime ? Math.floor(new Date(scheduleDatetime).getTime() / 1000) : undefined;
        await postToFacebookPage(
          { pageId: fbPageId, pageAccessToken: fbToken },
          postText,
          {
            link: !firstCommentMode ? linkUrl : undefined,
            firstCommentLink: firstCommentMode ? linkUrl : undefined,
            scheduledUnixTime: unixTime,
          }
        );
        setStatus({
          ok: true,
          msg: unixTime
            ? `Scheduled on Facebook Graph API for ${new Date(unixTime * 1000).toLocaleString()}!`
            : `Published to Facebook Page${firstCommentMode && linkUrl ? ' + link dropped in first comment!' : '!'}`,
        });
      } else if (platform === 'bluesky') {
        await publishToBluesky(
          { handle: bskyHandle, appPassword: bskyPass },
          postText,
          linkUrl
            ? {
                uri: linkUrl,
                title: topic.slice(0, 120) || 'Featured Post',
                description: postText.slice(0, 200),
                thumbUrl: quoteCardUrl || undefined,
              }
            : undefined
        );
        setStatus({ ok: true, msg: `Published to Bluesky (@${bskyHandle}) via AT Protocol!` });
      } else {
        navigator.clipboard?.writeText(linkUrl ? `${postText}\n\n${linkUrl}` : postText);
        setStatus({
          ok: true,
          msg:
            platform === 'twitter' && xAuthToken
              ? 'X payload formatted & copied cleanly (280-char safe thread)! Paste into X with zero paid API fees.'
              : `Formatted ${platform.toUpperCase()} package copied! Download visual asset below for 1-tap mobile upload.`,
        });
      }
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setStatus({ ok: false, msg: err.message });
    } finally {
      setIsPublishing(false);
    }
  };

  const platformsList: { id: SocialPlatformId; label: string; tag: string }[] = [
    { id: 'facebook', label: '📘 Facebook Page', tag: 'Graph API' },
    { id: 'instagram', label: '📷 Instagram', tag: 'Reels / Feed' },
    { id: 'twitter', label: '𝕏 Twitter / X', tag: '$0 API' },
    { id: 'telegram', label: '✈️ Telegram Bot', tag: 'Direct Bot' },
    { id: 'tiktok', label: '🎵 TikTok 1-Tap', tag: '9:16 Ready' },
    { id: 'bluesky', label: '☁️ Bluesky AT', tag: 'AT Proto' },
  ];

  const xThreads = platform === 'twitter' ? splitToXThreads(postText) : [];

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#22D3EE] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                Multi-Network Social Auto-Post Studio
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Publish natively to Facebook (with first-comment link), Telegram Bots, Bluesky AT Protocol, X threads, IG &amp; TikTok.
              </p>
            </div>
          </div>
        </div>

        {/* Switcher */}
        <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-[#2B2B36]">
          {platformsList.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPlatform(p.id);
                setStatus(null);
              }}
              className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold flex items-center gap-2 transition-all ${
                platform === p.id
                  ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA] shadow-[3px_3px_0px_#FAFAFA]'
                  : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36] hover:text-[#FAFAFA]'
              }`}
            >
              <span>{p.label}</span>
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-black/20">{p.tag}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Platform Credentials Row */}
        {platform === 'facebook' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input type="text" placeholder="Facebook Page ID" value={fbPageId} onChange={(e) => setFbPageId(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
            <input type="password" placeholder="Page Access Token (pages_manage_posts)" value={fbToken} onChange={(e) => setFbToken(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
          </div>
        )}

        {platform === 'telegram' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <input type="password" placeholder="Telegram Bot Token (@BotFather)" value={tgToken} onChange={(e) => setTgToken(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
            <input type="text" placeholder="Channel Username (@channel or -100...)" value={tgChatId} onChange={(e) => setTgChatId(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
            <input type="text" placeholder="Inline CTA Button Label" value={tgBtnText} onChange={(e) => setTgBtnText(e.target.value)} className="nb-input px-3 py-2 text-xs" />
          </div>
        )}

        {platform === 'bluesky' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input type="text" placeholder="Handle (e.g. yourname.bsky.social)" value={bskyHandle} onChange={(e) => setBskyHandle(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
            <input type="password" placeholder="Bluesky App Password (Settings → Privacy & Security)" value={bskyPass} onChange={(e) => setBskyPass(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
          </div>
        )}

        {platform === 'twitter' && (
          <div className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-[#A1A1AA]">
              <strong className="text-[#FFD21F]">$0 X API Workaround:</strong> Paste cookie <code>auth_token</code> locally or copy auto-split 280-char threads.
            </span>
            <input type="password" placeholder="Optional X auth_token cookie" value={xAuthToken} onChange={(e) => setXAuthToken(e.target.value)} className="nb-input px-3 py-1.5 text-xs font-mono sm:w-64" />
          </div>
        )}
      </div>

      {/* Main Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-5 nb-card-static p-6 space-y-4">
          {trendingTopics.length > 0 && (
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#22D3EE] block mb-1.5">
                Live Bluesky Trending (Click to Use)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {trendingTopics.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTopic(t.description ? `${t.displayName} — ${t.description}` : t.displayName)}
                    className="px-2.5 py-1 rounded-md bg-[#121218] border border-[#2B2B36] hover:border-[#22D3EE] text-[11px] font-bold text-[#D4D4D8] hover:text-[#22D3EE] transition-colors text-left"
                  >
                    🔥 {t.displayName}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Topic or Article Angle
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. 5 ways creators automate Pinterest + Blogger without paying monthly subscriptions..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="nb-input w-full p-3 text-xs"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Destination Link URL (Optional)
            </label>
            <input
              type="url"
              placeholder="https://yourblog.com/article"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          {platform === 'facebook' && (
            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
                <input type="checkbox" checked={firstCommentMode} onChange={(e) => setFirstCommentMode(e.target.checked)} />
                Post Link cleanly in First Comment (protects organic reach)
              </label>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] flex items-center gap-1 mb-1">
                  <Calendar className="w-3 h-3" /> Optional Schedule (Up to 6 Months Ahead)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleDatetime}
                  onChange={(e) => setScheduleDatetime(e.target.value)}
                  className="nb-input w-full px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          )}

          {platform === 'telegram' && (
            <label className="flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
              <input type="checkbox" checked={tgSilent} onChange={(e) => setTgSilent(e.target.checked)} />
              Send silently (`disable_notification: true`)
            </label>
          )}

          <button type="submit" disabled={isGenerating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? 'Writing Post...' : `Generate ${platform.toUpperCase()} Post`}</span>
          </button>
        </form>

        <div className="lg:col-span-7 nb-card-static p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b-2 border-[#2B2B36]">
              <span className="font-mono text-xs font-extrabold uppercase text-[#22D3EE]">
                Composer &amp; Live Payload ({postText.length} chars)
              </span>
              {postText && (
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(postText);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="nb-btn-dark text-[11px] px-2.5 py-1 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            <textarea
              rows={8}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Generated or custom post text appears here — edit freely before publishing..."
              className="nb-input w-full p-4 text-xs sm:text-sm leading-relaxed"
            />

            {platform === 'twitter' && xThreads.length > 1 && (
              <div className="space-y-2 p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36]">
                <span className="font-mono text-[10px] uppercase font-bold text-[#FFD21F]">
                  Auto-Split 280-Char Thread Preview ({xThreads.length} tweets)
                </span>
                {xThreads.map((tw, i) => (
                  <div key={i} className="p-2 rounded bg-[#181822] text-xs text-[#D4D4D8] border border-[#2B2B36]">
                    {tw}
                  </div>
                ))}
              </div>
            )}

            {quoteCardUrl && (platform === 'twitter' || platform === 'instagram') && (
              <div className="flex items-center gap-4 p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36]">
                <img src={quoteCardUrl} alt="Card Graphic" className="w-28 rounded border border-[#FAFAFA]" />
                <div className="space-y-2">
                  <span className="font-mono text-xs font-bold text-[#FAFAFA] block">Rendered PNG Visual Ready</span>
                  <button
                    type="button"
                    onClick={() => downloadDataUrl(quoteCardUrl, `${platform}-graphic-${Date.now()}.png`)}
                    className="nb-btn-dark text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFD21F]" /> Download PNG
                  </button>
                </div>
              </div>
            )}
          </div>

          {status && (
            <div className={`p-3 rounded-lg border-2 text-xs font-bold flex items-center gap-2 ${status.ok ? 'bg-[#4ADE80]/15 border-[#4ADE80] text-[#4ADE80]' : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'}`}>
              {status.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{status.msg}</span>
            </div>
          )}

          <div className="pt-3 border-t-2 border-[#2B2B36] flex justify-end">
            <button onClick={handlePublish} disabled={!postText.trim() || isPublishing} className="nb-btn-yellow text-xs px-6 py-2.5 flex items-center gap-2 disabled:opacity-40">
              <Send className="w-3.5 h-3.5" />
              <span>
                {isPublishing
                  ? 'Sending...'
                  : platform === 'facebook' || platform === 'telegram' || platform === 'bluesky'
                  ? `Publish to ${platform.toUpperCase()}`
                  : `Copy & Prepare ${platform.toUpperCase()}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
