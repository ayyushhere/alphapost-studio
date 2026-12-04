import React, { useState, useEffect } from 'react';
import {
  FileCode,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Link2,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';
import { researchTopicWithContext } from '../../services/researchService';
import { publishToBluesky } from '../../services/socialService';
import { loadCredentials } from '../../services/storageService';
import {
  loadDevToConfig,
  saveDevToConfig,
  testDevToConnection,
  publishToDevTo,
  fetchDevToTrendingTopics,
  DevToTrendingArticle,
} from '../../services/devtoService';

export const DevToStudio: React.FC = () => {
  const initialCfg = loadDevToConfig();
  const [apiKey, setApiKey] = useState(initialCfg.apiKey);
  const [smartlinkUrl, setSmartlinkUrl] = useState(initialCfg.smartlinkUrl);
  const [ctaHeading, setCtaHeading] = useState(initialCfg.ctaHeading);
  const [ctaButtonText, setCtaButtonText] = useState(initialCfg.ctaButtonText);
  const [tagsInput, setTagsInput] = useState(initialCfg.defaultTags);

  const [topic, setTopic] = useState('');
  const [postFormat, setPostFormat] = useState<'tutorial' | 'deep-dive' | 'opinion' | 'roundup'>('opinion');
  const [title, setTitle] = useState('');
  const [bodyMarkdown, setBodyMarkdown] = useState('');
  const [publishLive, setPublishLive] = useState(true);
  const [shareBluesky, setShareBluesky] = useState(true);

  const [trendingTopics, setTrendingTopics] = useState<DevToTrendingArticle[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string; url?: string } | null>(null);

  useEffect(() => {
    fetchDevToTrendingTopics(8).then(setTrendingTopics).catch(() => {});
  }, []);

  const persist = () => {
    saveDevToConfig({
      apiKey: apiKey.trim(),
      smartlinkUrl: smartlinkUrl.trim(),
      ctaHeading: ctaHeading.trim(),
      ctaButtonText: ctaButtonText.trim(),
      defaultTags: tagsInput.trim(),
    });
  };

  const handleTest = async () => {
    setIsTesting(true);
    setStatus(null);
    persist();
    try {
      const res = await testDevToConnection(apiKey);
      setStatus({ ok: true, msg: `Connected to Dev.to as ${res.name} (@${res.username})` });
    } catch (err: any) {
      setStatus({ ok: false, msg: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent, autoPublishAfter = false) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    setStatus(null);
    persist();

    try {
      let activeTopic = topic.trim();
      let activeTags = tagsInput;

      // Auto-pick a live Dev.to trending topic if the user didn't write a prompt
      if (!activeTopic) {
        const pool = trendingTopics.length > 0 ? trendingTopics : await fetchDevToTrendingTopics(8);
        if (pool.length > 0) {
          const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 6))];
          activeTopic = `Write a fresh, practical developer take inspired by: "${pick.title}" — ${pick.description}`;
          setTopic(activeTopic);
          if (pick.tags.length > 0) {
            activeTags = pick.tags.join(', ');
            setTagsInput(activeTags);
          }
        } else {
          activeTopic = 'Why deep programming fundamentals still matter in the AI coding era';
          setTopic(activeTopic);
        }
      }

      const research = await researchTopicWithContext(activeTopic, true);
      const smartlinkClause = smartlinkUrl.trim()
        ? `Include a natural, high-converting Call-To-Action section at the end (and a subtle mid-article mention) using this exact Markdown link: [${ctaButtonText || 'Explore More Here'}](${smartlinkUrl.trim()}) under a heading "## ${ctaHeading || 'Recommended Next Step'}".`
        : '';

      const formatInstructions: Record<typeof postFormat, string> = {
        tutorial:
          'Format as a practical developer tutorial with clean fenced code blocks (e.g. ```ts or ```js), step-by-step explanations, and a real working example.',
        'deep-dive':
          'Format as an engineering deep-dive covering architecture, trade-offs, performance/security considerations, and concrete technical examples.',
        opinion:
          'Format as a thoughtful Dev.to #discuss / career & engineering perspective post with clear arguments, real-world developer examples, and an open-ended question at the end to spark comments.',
        roundup:
          'Format as a concise, high-signal developer toolkit/resource breakdown with clear use-cases and practical tips.',
      };

      const prompt = `You are a senior software engineer writing a native Dev.to article for developers.
Topic / User Request: "${activeTopic}"
Format style: ${formatInstructions[postFormat]}
Researched context to keep details accurate:
${research.facts}

${smartlinkClause}

RULES FOR DEV.TO READERS:
1. Do NOT write generic non-technical fluff or AI clichés ("delve", "in today's fast-paced digital world", "revolutionize").
2. Write directly to software developers in clean Markdown (## subheadings, bullet points, code blocks where helpful, bold key terms).
3. End with a short discussion prompt asking readers for their experience in the comments.
4. First line MUST be:
TITLE: <developer-friendly Dev.to title under 100 chars>
---
followed by the full Markdown body (800-1100 words).`;

      const raw = await generateRawWithGemini(prompt);
      const titleMatch = raw.match(/^TITLE:\s*(.+)/i);
      const parsedTitle = titleMatch ? titleMatch[1].trim().replace(/^["']|["']$/g, '') : activeTopic.slice(0, 95);
      const cleanedBody = raw
        .replace(/^TITLE:.*\n?/i, '')
        .replace(/^---\s*\n?/, '')
        .trim();

      setTitle(parsedTitle);
      setBodyMarkdown(cleanedBody);

      if (autoPublishAfter) {
        const tags = activeTags
          .split(',')
          .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))
          .filter(Boolean)
          .slice(0, 4);

        const res = await publishToDevTo({
          apiKey: apiKey.trim(),
          title: parsedTitle,
          bodyMarkdown: cleanedBody,
          tags,
          published: publishLive,
        });
        setStatus({
          ok: true,
          msg: `Auto-picked trending topic & ${res.published ? 'published live' : 'saved draft'} on Dev.to!`,
          url: res.url,
        });
      }
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      setStatus({ ok: false, msg: err.message || 'Generation failed. Check your Gemini key in Accounts Hub.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!title.trim() || !bodyMarkdown.trim()) return;
    setIsPublishing(true);
    setStatus(null);
    persist();

    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))
        .filter(Boolean)
        .slice(0, 4);

      const res = await publishToDevTo({
        apiKey: apiKey.trim(),
        title: title.trim(),
        bodyMarkdown: bodyMarkdown.trim(),
        tags,
        published: publishLive,
      });

      let bskyMsg = '';
      const creds = loadCredentials();
      if (publishLive && shareBluesky && creds.bluesky?.handle && creds.bluesky?.appPassword && res.url) {
        try {
          await publishToBluesky(
            creds.bluesky,
            `${title.trim()}\n\n#${tags[0] || 'programming'} #${tags[1] || 'ai'}`,
            {
              uri: res.url,
              title: title.trim(),
              description: bodyMarkdown.replace(/[#*`>\[\]()]/g, '').slice(0, 180),
            }
          );
          bskyMsg = ' & shared to Bluesky!';
        } catch {}
      }

      setStatus({
        ok: true,
        msg: `${res.published ? 'Published live' : 'Saved as draft'} on Dev.to${bskyMsg}`,
        url: res.url,
      });
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setStatus({ ok: false, msg: err.message });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Credentials */}
      <div className="nb-card-accent p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FAFAFA] border-2 border-[#09090B] flex items-center justify-center font-mono font-extrabold text-sm text-[#09090B]">
              DEV
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA]">
                Dev.to + Adsterra Smartlink Studio
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Research trending topics, write CTA-driven Dev.to articles with your Adsterra Smartlink, and auto-publish via Dev.to API.
              </p>
            </div>
          </div>

          <a
            href="https://dev.to/settings/extensions"
            target="_blank"
            rel="noreferrer"
            className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5"
          >
            Get Dev.to API Key <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="pt-3 border-t-2 border-[#2B2B36] grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <div className="flex items-center justify-between mb-1">
              <label className="font-mono text-[10px] uppercase font-bold text-[#FFD21F]">
                Dev.to API Key *
              </label>
              <a
                href="https://dev.to/settings/extensions"
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[10px] font-bold text-[#22D3EE] hover:underline"
              >
                Sign in with Google on Dev.to &amp; Copy Key →
              </a>
            </div>
            <input
              type="password"
              placeholder="Paste your dev.to API key..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="md:col-span-5">
            <label className="font-mono text-[10px] uppercase font-bold text-[#4ADE80] block mb-1">
              Adsterra Smartlink URL (Auto-CTA)
            </label>
            <input
              type="url"
              placeholder="https://www.profitablecpmrate.com/..."
              value={smartlinkUrl}
              onChange={(e) => setSmartlinkUrl(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="md:col-span-3 flex items-end gap-2">
            <button
              type="button"
              onClick={handleTest}
              disabled={isTesting}
              className="nb-btn-yellow w-full py-2 text-xs flex items-center justify-center gap-1.5"
            >
              {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>Save &amp; Test Dev.to</span>
            </button>
          </div>
        </div>

        {status && (
          <div
            className={`p-3 rounded-lg border-2 text-xs font-bold flex items-center justify-between ${
              status.ok
                ? 'bg-[#4ADE80]/15 border-[#4ADE80] text-[#4ADE80]'
                : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'
            }`}
          >
            <span className="flex items-center gap-2">
              {status.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{status.msg}</span>
            </span>
            {status.url && (
              <a href={status.url} target="_blank" rel="noreferrer" className="underline text-[#FAFAFA]">
                View on Dev.to →
              </a>
            )}
          </div>
        )}
      </div>

      {/* Main Generator + Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-5 nb-card-static p-6 space-y-4">
          {trendingTopics.length > 0 && (
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#22D3EE] block mb-1.5">
                Live Dev.to Trending This Week (Click to Adapt)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {trendingTopics.map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setTopic(`Write a fresh developer take inspired by: "${t.title}" — ${t.description}`);
                      if (t.tags.length > 0) setTagsInput(t.tags.join(', '));
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#121218] border border-[#2B2B36] hover:border-[#22D3EE] text-[11px] font-bold text-[#D4D4D8] hover:text-[#22D3EE] text-left"
                    title={`${t.reactions} reactions · ${t.comments} comments`}
                  >
                    ⚡ {t.title.slice(0, 52)}{t.title.length > 52 ? '…' : ''} ({t.reactions}❤)
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Dev.to Article Format
            </label>
            <select
              value={postFormat}
              onChange={(e) => setPostFormat(e.target.value as any)}
              className="nb-input w-full px-3 py-2 text-xs font-bold"
            >
              <option value="opinion">Developer Perspective / #discuss (AI Era, Career)</option>
              <option value="tutorial">Practical Tutorial (with Code Blocks)</option>
              <option value="deep-dive">Engineering Deep-Dive &amp; Architecture</option>
              <option value="roundup">Developer Toolkit / Resource Roundup</option>
            </select>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Article Topic / Prompt (Optional — leave blank for Auto-Pick)
            </label>
            <textarea
              rows={3}
              placeholder="Leave blank to auto-pick a trending Dev.to topic, or type your own..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="nb-input w-full p-3 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                CTA Section Heading
              </label>
              <input
                type="text"
                value={ctaHeading}
                onChange={(e) => setCtaHeading(e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Smartlink Anchor Text
              </label>
              <input
                type="text"
                value={ctaButtonText}
                onChange={(e) => setCtaButtonText(e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Dev.to Tags (max 4, comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="nb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="submit"
              disabled={isGenerating}
              className="nb-btn-dark py-3 text-xs flex items-center justify-center gap-2 border-[#FFD21F] text-[#FFD21F]"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Working...' : 'Generate Draft'}</span>
            </button>

            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleGenerate(undefined, true)}
              className="nb-btn-yellow py-3 text-xs flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{isGenerating ? 'Auto-Publishing...' : '1-Click Auto-Publish'}</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-7 nb-card-static p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#22D3EE] block mb-1">
                Article Title
              </label>
              <input
                type="text"
                placeholder="Generated title appears here..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="nb-input w-full px-3 py-2 text-sm font-bold"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#22D3EE] block mb-1">
                Markdown Body ({bodyMarkdown.split(/\s+/).filter(Boolean).length} words)
              </label>
              <textarea
                rows={13}
                placeholder="Generated Markdown article with your Adsterra Smartlink CTA appears here..."
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                className="nb-input w-full p-3.5 text-xs font-mono leading-relaxed"
              />
            </div>
          </div>

          <div className="pt-3 border-t-2 border-[#2B2B36] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#D4D4D8]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publishLive}
                  onChange={(e) => setPublishLive(e.target.checked)}
                  className="accent-[#4ADE80]"
                />
                <span>Publish Live (uncheck = Draft)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareBluesky}
                  onChange={(e) => setShareBluesky(e.target.checked)}
                  className="accent-[#22D3EE]"
                />
                <span>Auto-share to Bluesky</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing || !bodyMarkdown.trim()}
              className="nb-btn-cyan px-6 py-2.5 text-xs flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isPublishing ? 'Publishing...' : publishLive ? 'Publish to Dev.to' : 'Save Draft on Dev.to'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
