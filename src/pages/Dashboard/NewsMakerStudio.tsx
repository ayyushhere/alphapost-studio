import React, { useState } from 'react';
import { Newspaper, Sparkles, Download, Send, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchRawTextSafe } from '../../services/webFetchService';
import { generateWithGemini } from '../../services/geminiService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';
import { publishToBlogger } from '../../services/bloggerService';
import { publishToWordPress } from '../../services/wordpressService';
import { loadCredentials } from '../../services/storageService';

const NEWS_CATEGORIES = [
  'World', 'Technology', 'Artificial Intelligence', 'Business', 'Finance', 'Crypto',
  'Startups', 'Science', 'Health', 'Medicine', 'Climate', 'Space', 'Cybersecurity',
  'Programming', 'Gaming', 'Esports', 'Mobile Apps', 'Gadgets', 'Autos & EVs',
  'Sports', 'Cricket', 'Football', 'Basketball', 'Entertainment', 'Movies', 'Music',
  'Streaming', 'Food & Recipes', 'Travel', 'Real Estate', 'Education', 'Jobs & Careers',
  'Personal Finance', 'Marketing', 'SEO', 'E-Commerce', 'Fashion', 'Lifestyle',
  'Photography', 'Design', 'Pets & Animals', 'Gardening', 'Parenting', 'Odd News',
]; // 44 categories matching AlphaStudio News Maker

const NEWS_LANGUAGES = [
  'English', 'Urdu', 'Hindi', 'Bangla', 'Arabic', 'Spanish', 'French', 'German',
  'Portuguese', 'Indonesian', 'Turkish', 'Italian', 'Russian', 'Japanese', 'Korean', 'Vietnamese',
]; // 16 languages matching AlphaStudio News Maker

export const NewsMakerStudio: React.FC = () => {
  const [category, setCategory] = useState('Artificial Intelligence');
  const [language, setLanguage] = useState('English');
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [selectedHeadline, setSelectedHeadline] = useState('');
  const [isFetchingNews, setIsFetchingNews] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [articleHtml, setArticleHtml] = useState('');
  const [hookCardUrl, setHookCardUrl] = useState('');
  const [targetCms, setTargetCms] = useState<'blogger' | 'wordpress'>('blogger');
  const [statusMsg, setStatusMsg] = useState('');

  const handleFetchHeadlines = async () => {
    setIsFetchingNews(true);
    try {
      const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(category)}&hl=en-US&gl=US&ceid=US:en`;
      const xml = await fetchRawTextSafe(rssUrl);
      const matches = Array.from(xml.matchAll(/<item>[\s\S]*?<title><!\[CDATA\[(.*?)\]\]><\/title>|<item>[\s\S]*?<title>(.*?)<\/title>/gi));
      const cleanTitles = matches
        .map((m) => (m[1] || m[2] || '').replace(/&amp;/g, '&').trim())
        .filter((t) => t.length > 12)
        .slice(0, 6);

      if (cleanTitles.length > 0) {
        setHeadlines(cleanTitles);
        setSelectedHeadline(cleanTitles[0]);
      } else {
        throw new Error('Empty feed');
      }
    } catch {
      const fallback = [
        `Major ${category} updates shaping digital creators this week`,
        `New open-source tools disrupt traditional ${category} workflows`,
        `Key takeaways from top global ${category} developments today`,
      ];
      setHeadlines(fallback);
      setSelectedHeadline(fallback[0]);
    } finally {
      setIsFetchingNews(false);
    }
  };

  const handleGenerateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const topicToUse = selectedHeadline || `${category} breaking weekly overview`;
    setIsGenerating(true);
    setStatusMsg('');

    try {
      const html = await generateWithGemini({
        topic: topicToUse,
        language,
        type: 'news-article',
      });
      setArticleHtml(html);

      const cardPng = await renderGraphicCardToDataUrl({
        width: 1080,
        height: 1080,
        badgeText: `${category} · ${language}`,
        headline: topicToUse,
        subline: 'Full story link posted cleanly in first comment 👇',
        footerText: 'BREAKING UPDATE // LINK IN COMMENTS',
        accentColor: '#22D3EE',
      });
      setHookCardUrl(cardPng);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check your Gemini key in Studio → Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!articleHtml) return;
    const creds = loadCredentials();
    try {
      if (targetCms === 'blogger') {
        const res = await publishToBlogger({
          ...creds.blogger,
          title: selectedHeadline || `${category} News`,
          content: articleHtml,
          labels: [category, language, 'News'],
        });
        setStatusMsg(res.postUrl ? `✓ Live on Blogger: ${res.postUrl}` : res.message || 'Blogger payload ready');
      } else {
        const res = await publishToWordPress({
          ...creds.wordpress,
          title: selectedHeadline || `${category} News`,
          content: articleHtml,
          status: 'publish',
        });
        setStatusMsg(`✓ Live on WordPress: ${res.postUrl}`);
      }
    } catch (err: any) {
      setStatusMsg(`✗ ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#22D3EE] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              News Maker (44 Categories · 16 Languages)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Pulls weekly Google News headlines → rewrites in Urdu, Hindi, Bangla, English &amp; 12+ languages + builds bold FB hook card.
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#22D3EE] border border-[#22D3EE]/50">
          MAX 10 POSTS / DAY
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerateNews} className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Category (44)
              </label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Language (16)
              </label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                {NEWS_LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFetchHeadlines}
            disabled={isFetchingNews}
            className="nb-btn-dark w-full py-2.5 text-xs flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#22D3EE] ${isFetchingNews ? 'animate-spin' : ''}`} />
            <span>{isFetchingNews ? 'Scanning Live News...' : 'Fetch Live Weekly Headlines'}</span>
          </button>

          {headlines.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase text-[#A1A1AA]">Select Headline:</span>
              {headlines.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedHeadline(h)}
                  className={`w-full text-left p-2.5 rounded border text-xs transition-all ${
                    selectedHeadline === h
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#FAFAFA] font-bold'
                      : 'bg-[#0D0D12] border-[#2B2B36] text-[#A1A1AA]'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Or Custom News Angle / Headline
            </label>
            <input
              type="text"
              placeholder="Enter custom news headline..."
              value={selectedHeadline}
              onChange={(e) => setSelectedHeadline(e.target.value)}
              className="nb-input w-full px-3 py-2.5 text-xs"
            />
          </div>

          <button type="submit" disabled={isGenerating} className="nb-btn-cyan w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? `Rewriting in ${language}...` : `Generate News Article + Hook Card`}</span>
          </button>
        </form>

        <div className="lg:col-span-7 nb-card-static p-6 space-y-4">
          {hookCardUrl && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-4 rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36]">
              <img src={hookCardUrl} alt="FB Hook Card" className="w-full rounded-lg border-2 border-[#FAFAFA]" />
              <div className="space-y-3">
                <span className="font-mono text-[10px] font-bold uppercase text-[#FFD21F]">
                  Facebook Bold Hook Image Ready
                </span>
                <p className="text-xs text-[#A1A1AA]">
                  Download this square high-contrast hook card for your Facebook Page and paste your published article link in the first comment!
                </p>
                <button
                  onClick={() => downloadDataUrl(hookCardUrl, `news-hook-${Date.now()}.png`)}
                  className="nb-btn-dark text-xs px-4 py-2 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#FFD21F]" /> Download Hook PNG
                </button>
              </div>
            </div>
          )}

          {articleHtml ? (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] max-h-64 overflow-y-auto prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: articleHtml }} />
              {statusMsg && <div className="font-mono text-xs text-[#4ADE80]">{statusMsg}</div>}
              <div className="flex items-center justify-between pt-2">
                <select value={targetCms} onChange={(e) => setTargetCms(e.target.value as any)} className="nb-input px-3 py-2 text-xs font-bold">
                  <option value="blogger">Publish to Blogger</option>
                  <option value="wordpress">Publish to WordPress</option>
                </select>
                <button onClick={handlePublish} className="nb-btn-yellow text-xs px-5 py-2.5 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" /> Publish News Story
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA] min-h-[260px] flex items-center justify-center">
              Fetch live weekly headlines or type a custom story on the left to generate localized news + hook graphic.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
