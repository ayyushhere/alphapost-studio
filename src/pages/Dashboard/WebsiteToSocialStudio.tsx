import React, { useState } from 'react';
import { Share2, RefreshCw, Sparkles, Copy, Check, ExternalLink } from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchRawTextSafe } from '../../services/webFetchService';
import { generateRawWithGemini } from '../../services/geminiService';

interface FeedPostItem {
  title: string;
  link: string;
  summary: string;
}

export const WebsiteToSocialStudio: React.FC = () => {
  const [feedUrl, setFeedUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [feedItems, setFeedItems] = useState<FeedPostItem[]>([]);
  const [selectedPost, setSelectedPost] = useState<FeedPostItem | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [socialPack, setSocialPack] = useState<Record<string, string> | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleScanFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedUrl.trim()) return;
    setIsScanning(true);
    setFeedItems([]);
    setSocialPack(null);

    try {
      const normalized = feedUrl.startsWith('http') ? feedUrl.trim() : `https://${feedUrl.trim()}`;
      const raw = await fetchRawTextSafe(normalized);
      const parsedItems: FeedPostItem[] = [];

      // Try Blogger/RSS/Sitemap XML parsing
      const parser = new DOMParser();
      const xml = parser.parseFromString(raw, 'text/xml');
      const rssEntries = Array.from(xml.querySelectorAll('item, entry'));

      if (rssEntries.length > 0) {
        rssEntries.slice(0, 8).forEach((node) => {
          const title = node.querySelector('title')?.textContent?.trim() || 'Untitled Post';
          const link =
            node.querySelector('link')?.getAttribute('href') ||
            node.querySelector('link')?.textContent?.trim() ||
            normalized;
          const desc = (node.querySelector('description, summary, content')?.textContent || '').replace(/<[^>]+>/g, '').trim();
          parsedItems.push({ title, link, summary: desc.slice(0, 180) });
        });
      } else {
        // Sitemap XML <url><loc>
        const locs = Array.from(xml.querySelectorAll('url > loc'));
        if (locs.length > 0) {
          locs.slice(0, 8).forEach((loc) => {
            const u = loc.textContent?.trim() || '';
            const slugTitle = u.split('/').filter(Boolean).pop()?.replace(/[-_]/g, ' ') || u;
            parsedItems.push({ title: slugTitle, link: u, summary: `URL parsed from sitemap: ${u}` });
          });
        } else {
          // Single webpage HTML fallback
          const htmlDoc = parser.parseFromString(raw, 'text/html');
          const title = htmlDoc.querySelector('title')?.textContent?.trim() || normalized;
          const desc = htmlDoc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
          parsedItems.push({ title, link: normalized, summary: desc || 'Direct page parsed' });
        }
      }

      setFeedItems(parsedItems);
      if (parsedItems[0]) setSelectedPost(parsedItems[0]);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Could not parse website or feed URL.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleRewriteToSocial = async (post: FeedPostItem) => {
    setSelectedPost(post);
    setIsGenerating(true);
    try {
      const prompt = `Turn this published article into tailored social media posts:
Title: "${post.title}"
URL: ${post.link}
Excerpt: "${post.summary}"

Output raw JSON (no code fences) with keys:
- "facebook": engaging question hook + highlights ("Link in first comment 👇")
- "twitter": crisp X post strictly under 240 chars + URL
- "telegram": HTML bold formatted announcement with clickable CTA
- "bluesky": conversational post under 260 chars + URL
- "instagram": reel/feed caption + 8 hashtags.`;
      const raw = await generateRawWithGemini(prompt);
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      setSocialPack(parsed);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Add your Gemini API key in Accounts to generate social rewrites.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#22D3EE] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                Website to Social (RSS · Sitemap · Blogger · WP)
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Paste any blog URL, `/feed`, `/feeds/posts/default`, or `sitemap.xml` → converts every post into 5 tailored social captions.
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#22D3EE] border border-[#22D3EE]/50">
            0 PLUGINS REQUIRED
          </span>
        </div>

        <form onSubmit={handleScanFeed} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            required
            placeholder="https://yoursite.com/feed OR https://yourblog.blogspot.com/feeds/posts/default OR article URL..."
            value={feedUrl}
            onChange={(e) => setFeedUrl(e.target.value)}
            className="nb-input flex-1 px-4 py-3 text-xs font-mono"
          />
          <button type="submit" disabled={isScanning} className="nb-btn-cyan text-xs px-6 py-3 flex items-center justify-center gap-2 shrink-0">
            <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning Feed...' : 'Fetch Articles'}</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 nb-card-static p-5 space-y-3">
          <h3 className="font-mono text-xs font-extrabold uppercase text-[#FFD21F]">
            Discovered Posts ({feedItems.length})
          </h3>
          {feedItems.length === 0 ? (
            <p className="text-xs text-[#A1A1AA] py-8 text-center">
              Scan any RSS feed, sitemap, or article link above to list posts.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {feedItems.map((item, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg border-2 space-y-2 ${
                    selectedPost?.link === item.link
                      ? 'bg-[#181822] border-[#FFD21F]'
                      : 'bg-[#0D0D12] border-[#2B2B36]'
                  }`}
                >
                  <h4 className="font-display text-sm font-bold text-[#FAFAFA] line-clamp-2">{item.title}</h4>
                  <div className="flex items-center justify-between pt-1">
                    <a href={item.link} target="_blank" rel="noreferrer" className="font-mono text-[10px] text-[#22D3EE] flex items-center gap-1 hover:underline">
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={() => handleRewriteToSocial(item)}
                      disabled={isGenerating}
                      className="nb-btn-yellow text-[11px] px-3 py-1 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Rewrite to 5 Platforms
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 nb-card-static p-6 space-y-4">
          <h3 className="font-mono text-xs font-extrabold uppercase text-[#4ADE80]">
            Multi-Platform Output Pack
          </h3>
          {socialPack ? (
            <div className="space-y-3">
              {Object.entries(socialPack).map(([net, copyText]) => (
                <div key={net} className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#FFD21F] text-[#09090B]">
                      {net}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(copyText);
                        setCopiedKey(net);
                        setTimeout(() => setCopiedKey(null), 1500);
                      }}
                      className="font-mono text-[10px] text-[#22D3EE] flex items-center gap-1"
                    >
                      {copiedKey === net ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === net ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-xs text-[#D4D4D8] whitespace-pre-wrap leading-relaxed">{copyText}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA] min-h-[280px] flex items-center justify-center">
              Click &quot;Rewrite to 5 Platforms&quot; on any fetched post to generate Facebook, X, Telegram, Bluesky &amp; Instagram copy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
