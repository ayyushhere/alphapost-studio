import React, { useState, useEffect } from 'react';
import { FileCode, Sparkles, Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  testWordPressConnection,
  fetchWordPressCategories,
  publishToWordPress,
  WordPressCategory,
} from '../../services/wordpressService';
import { generateWithGemini } from '../../services/geminiService';
import { loadCredentials, saveCredentials } from '../../services/storageService';

export const WordPressStudio: React.FC = () => {
  const [siteUrl, setSiteUrl] = useState('');
  const [username, setUsername] = useState('');
  const [applicationPassword, setApplicationPassword] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{ connected: boolean; msg: string } | null>(null);
  const [categories, setCategories] = useState<WordPressCategory[]>([]);
  const [selectedCatIds, setSelectedCatIds] = useState<number[]>([]);

  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [youtubeEmbedUrl, setYoutubeEmbedUrl] = useState('');
  const [status, setStatus] = useState<'publish' | 'draft'>('publish');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState('');
  const [publishResult, setPublishResult] = useState<{ success: boolean; postUrl?: string; error?: string } | null>(null);

  useEffect(() => {
    const creds = loadCredentials();
    if (creds.wordpress) {
      setSiteUrl(creds.wordpress.siteUrl || '');
      setUsername(creds.wordpress.username || '');
      setApplicationPassword(creds.wordpress.applicationPassword || '');
    }
  }, []);

  const handleTest = async () => {
    if (!siteUrl || !username || !applicationPassword) {
      setConnectionStatus({ connected: false, msg: 'Fill in Site URL, Username & Application Password.' });
      return;
    }
    setIsTesting(true);
    setConnectionStatus(null);
    try {
      const creds = loadCredentials();
      creds.wordpress = { siteUrl, username, applicationPassword };
      saveCredentials(creds);

      const res = await testWordPressConnection({ siteUrl, username, applicationPassword });
      const fetchedCats = await fetchWordPressCategories({ siteUrl, username, applicationPassword }).catch(() => []);
      setCategories(fetchedCats);
      setConnectionStatus({
        connected: true,
        msg: `Connected as "${res.user}" (${fetchedCats.length} categories loaded · 0 plugins needed).`,
      });
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    } catch (err: any) {
      setConnectionStatus({ connected: false, msg: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const toggleCategory = (catId: number) => {
    setSelectedCatIds((prev) => {
      if (prev.includes(catId)) return prev.filter((id) => id !== catId);
      if (prev.length >= 3) return prev; // Max 3 categories per post
      return [...prev, catId];
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    setPublishResult(null);
    try {
      let html = await generateWithGemini({
        topic,
        keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
        type: 'blog-post',
      });
      if (youtubeEmbedUrl.trim()) {
        const videoIdMatch = youtubeEmbedUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (videoIdMatch) {
          html = `<figure class="wp-block-embed"><iframe width="560" height="315" src="https://www.youtube.com/embed/${videoIdMatch[1]}" frameborder="0" allowfullscreen></iframe></figure>\n${html}`;
        }
      }
      setGeneratedHtml(html);
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
    } catch (err: any) {
      alert(err.message || 'Check your Gemini key in Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!generatedHtml) return;
    setIsPublishing(true);
    try {
      const res = await publishToWordPress({
        siteUrl,
        username,
        applicationPassword,
        title: topic,
        content: generatedHtml,
        status,
        categories: selectedCatIds,
      });
      setPublishResult({ success: true, postUrl: res.postUrl });
      confetti({ particleCount: 55, spread: 75, origin: { y: 0.6 } });
    } catch (err: any) {
      setPublishResult({ success: false, error: err.message });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#60A5FA] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                WordPress Automation (0 Plugins Needed)
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Connect via native Application Password, pick up to 3 categories per post &amp; embed video stories cleanly.
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#60A5FA] border border-[#60A5FA]/50">
            REST API V2
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t-2 border-[#2B2B36]">
          <input
            type="text"
            placeholder="https://yoursite.com"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            className="nb-input px-3 py-2 text-xs font-mono"
          />
          <input
            type="text"
            placeholder="WordPress Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="nb-input px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="Application Password (xxxx xxxx...)"
              value={applicationPassword}
              onChange={(e) => setApplicationPassword(e.target.value)}
              className="nb-input flex-1 px-3 py-2 text-xs font-mono"
            />
            <button onClick={handleTest} disabled={isTesting} className="nb-btn-yellow text-xs px-3.5 py-2 shrink-0 flex items-center gap-1">
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} /> Test
            </button>
          </div>
        </div>

        {connectionStatus && (
          <div
            className={`p-3 rounded-lg border-2 text-xs font-bold flex items-center gap-2 ${
              connectionStatus.connected
                ? 'bg-[#4ADE80]/15 border-[#4ADE80] text-[#4ADE80]'
                : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'
            }`}
          >
            {connectionStatus.connected ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{connectionStatus.msg}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Post Title *</label>
            <textarea rows={3} required placeholder="Enter post title..." value={topic} onChange={(e) => setTopic(e.target.value)} className="nb-input w-full p-3 text-xs" />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Keywords</label>
            <input type="text" placeholder="wordpress, automation, monetization" value={keywords} onChange={(e) => setKeywords(e.target.value)} className="nb-input w-full px-3 py-2 text-xs" />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Optional Native YouTube Story Embed URL
            </label>
            <input type="url" placeholder="https://www.youtube.com/watch?v=..." value={youtubeEmbedUrl} onChange={(e) => setYoutubeEmbedUrl(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
          </div>

          {categories.length > 0 && (
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase font-bold text-[#FFD21F] block">
                Pick up to 3 Categories ({selectedCatIds.length}/3)
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-2 py-1 rounded border text-[11px] font-bold ${
                      selectedCatIds.includes(cat.id)
                        ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]'
                        : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Publish Mode</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="nb-input w-full px-3 py-2 text-xs font-bold">
              <option value="publish">Publish Live Now</option>
              <option value="draft">Save as WordPress Draft</option>
            </select>
          </div>

          <button type="submit" disabled={isGenerating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? 'Writing Post...' : 'Generate Post with Gemini'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 nb-card-static p-6 flex flex-col justify-between space-y-4">
          {generatedHtml ? (
            <div className="p-5 rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36] max-h-[450px] overflow-y-auto prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: generatedHtml }} />
          ) : (
            <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA] min-h-[280px] flex items-center justify-center">
              Generate your article to preview Gutenberg formatting &amp; publish via WordPress REST API.
            </div>
          )}

          {publishResult && (
            <div className={`p-3 rounded-lg border-2 text-xs font-bold ${publishResult.success ? 'bg-[#4ADE80]/15 border-[#4ADE80] text-[#4ADE80]' : 'bg-[#FF5E3A]/15 border-[#FF5E3A] text-[#FF5E3A]'}`}>
              {publishResult.success ? (
                <a href={publishResult.postUrl} target="_blank" rel="noreferrer" className="underline">
                  ✓ Published Live! View WordPress Post →
                </a>
              ) : (
                publishResult.error
              )}
            </div>
          )}

          <div className="pt-3 border-t-2 border-[#2B2B36] flex justify-end">
            <button onClick={handlePublish} disabled={!generatedHtml || isPublishing} className="nb-btn-cyan text-xs px-5 py-2.5 flex items-center gap-2 disabled:opacity-40">
              <Send className="w-3.5 h-3.5" />
              <span>{isPublishing ? 'Publishing...' : 'Publish to WordPress'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
