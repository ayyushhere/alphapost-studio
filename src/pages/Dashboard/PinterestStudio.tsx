import React, { useState, useEffect } from 'react';
import { Sparkles, Download, Send, Copy, Check, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini, generateWithGemini } from '../../services/geminiService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';
import { publishToPinterest } from '../../services/socialService';
import { publishToBlogger } from '../../services/bloggerService';
import { loadCredentials, saveCredentials } from '../../services/storageService';

type PinterestTab = 'auto-pin' | 'pin-blogger' | 'prompts';

interface PinterestStudioProps {
  initialTab?: PinterestTab;
}

const PROMPT_PRESETS = [
  'Chrome Glazed Donut Nails', 'Minimalist Sage Kitchen Island', 'Cozy Dark Desk Setup',
  'French Tip Almond Acrylics', 'Scandinavian Capsule Wardrobe', 'Small Balcony Herb Garden',
  'Matte Black Coffee Bar', 'Pastel Lavender Swirl Nails', 'Neutral Living Room Reading Nook',
  'Gold Foil Emerald Nail Art', 'Healthy High-Protein Bento Box', 'Modern Minimalist Home Office',
  'Cherry Red Glossy Stiletto Nails', 'Bohemian Bedroom Lantern Lighting', 'Clean Pantry Jar Organization',
  'Marble Countertop Vanity Styling', 'Velvet Cat-Eye Manicure', 'brutalist Industrial Loft Bookshelf',
]; // 18 presets matching AlphaStudio Pinterest Prompts

export const PinterestStudio: React.FC<PinterestStudioProps> = ({ initialTab = 'auto-pin' }) => {
  const [tab, setTab] = useState<PinterestTab>(initialTab);

  // Credentials
  const [pinToken, setPinToken] = useState('');
  const [boardId, setBoardId] = useState('');

  // Auto-Pin & Affiliate state
  const [pinHook, setPinHook] = useState('5 Hidden Strategies You Need Today');
  const [pinDestUrl, setPinDestUrl] = useState('https://yoursite.com/guide');
  const [pinDesc, setPinDesc] = useState('');
  const [affiliateTag, setAffiliateTag] = useState('?aff_id=yourtag');
  const [bulkLinksRaw, setBulkLinksRaw] = useState('');
  const [pinImageBg, setPinImageBg] = useState('');
  const [pinPngUrl, setPinPngUrl] = useState('');
  const [pinStatus, setPinStatus] = useState('');

  // Pin Blogger state
  const [nichePreset, setNichePreset] = useState('Home & DIY Organization');
  const [customTopic, setCustomTopic] = useState('');
  const [bundleHtml, setBundleHtml] = useState('');
  const [isWorking, setIsWorking] = useState(false);

  // Prompts state
  const [promptInputLang, setPromptInputLang] = useState('');
  const [promptCount, setPromptCount] = useState(3);
  const [generatedPrompts, setGeneratedPrompts] = useState<string[]>([]);
  const [copiedPromptIdx, setCopiedPromptIdx] = useState<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const c = loadCredentials();
    setPinToken(c.pinterest.accessToken || '');
    setBoardId(c.pinterest.boardId || '');
  }, []);

  const rebuildPinCanvas = async (headlineText = pinHook, bgUrl = pinImageBg) => {
    const png = await renderGraphicCardToDataUrl({
      width: 1000,
      height: 1500, // Exact 2:3 ratio
      badgeText: 'PINTEREST GUIDE',
      headline: headlineText,
      subline: 'Click to read the complete breakdown →',
      footerText: pinDestUrl.replace(/^https?:\/\//, '').slice(0, 32),
      imageDataUrl: bgUrl || undefined,
      accentColor: '#FFD21F',
    });
    setPinPngUrl(png);
  };

  useEffect(() => {
    rebuildPinCanvas();
  }, [pinHook, pinDestUrl, pinImageBg]);

  const handleUploadBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPinImageBg(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handlePublishPin = async () => {
    const c = loadCredentials();
    c.pinterest = { accessToken: pinToken, boardId };
    saveCredentials(c);
    try {
      await publishToPinterest(
        { accessToken: pinToken, boardId },
        {
          title: pinHook,
          description: pinDesc || `${pinHook} — Read more at ${pinDestUrl}`,
          link: pinDestUrl,
          imageBase64: pinPngUrl,
        }
      );
      setPinStatus('✓ Pin published directly via Pinterest API v5!');
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setPinStatus(`✗ ${err.message}`);
    }
  };

  const handlePinBloggerBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTopic = customTopic.trim() || `Complete How-To Guide for ${nichePreset}`;
    setIsWorking(true);
    setPinStatus('');
    try {
      const html = await generateWithGemini({
        topic: targetTopic,
        keywords: [nichePreset, 'how to', 'ideas'],
        type: 'blog-post',
        wordCount: 900,
      });
      setBundleHtml(html);
      setPinHook(targetTopic);
      await rebuildPinCanvas(targetTopic, pinImageBg);

      const creds = loadCredentials();
      if (creds.blogger.blogId) {
        const res = await publishToBlogger({
          ...creds.blogger,
          title: targetTopic,
          content: html,
          labels: [nichePreset],
        });
        setPinStatus(res.postUrl ? `✓ Article published: ${res.postUrl} + Pin PNG generated!` : res.message || 'Bundle ready');
      }
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check Gemini key in Accounts.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleGeneratePrompts = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsWorking(true);
    try {
      const concept = promptInputLang.trim() || nichePreset;
      const prompt = `Translate/expand "${concept}" into ${promptCount} hyper-detailed English image prompts strictly formatted for 2:3 vertical Pinterest photography (--ar 2:3).
If nails/beauty related, enforce HANDS-ONLY framing (NO faces). Include studio lighting, shallow depth of field, and realistic textures. Output ONLY a JSON array of ${promptCount} strings (no code fences).`;
      const raw = await generateRawWithGemini(prompt);
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed)) setGeneratedPrompts(parsed);
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check Gemini key in Accounts.');
    } finally {
      setIsWorking(false);
    }
  };

  const parsedAffiliateUrls = bulkLinksRaw
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((u) => `${u}${u.includes('?') ? '&' : ''}${affiliateTag.replace(/^\?/, '')}`);

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E11D48] border-2 border-[#FAFAFA] flex items-center justify-center text-[#FAFAFA] font-display font-extrabold">
              P
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
                Pinterest 2:3 Suite (Auto Pin · Pin Blogger · 18 Prompts)
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Render crisp 1000x1500 vertical pins, process up to 20 affiliate products in bulk, or pair how-to blog posts with linking pins.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-[#2B2B36]">
          {[
            { id: 'auto-pin', label: '📌 Pin Maker & 20-Product Affiliate' },
            { id: 'pin-blogger', label: '📝 Pin Blogger (Article + 1000x1500 Pin)' },
            { id: 'prompts', label: '✨ Pinterest Prompts (18 Presets)' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as PinterestTab)}
              className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold ${
                tab === t.id ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: AUTO PIN & 20 AFFILIATE BULK */}
      {tab === 'auto-pin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 nb-card-static p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input type="password" placeholder="Pinterest v5 OAuth Token" value={pinToken} onChange={(e) => setPinToken(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
              <input type="text" placeholder="Board ID" value={boardId} onChange={(e) => setBoardId(e.target.value)} className="nb-input px-3 py-2 text-xs font-mono" />
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Pin Headline Hook</label>
              <input type="text" value={pinHook} onChange={(e) => setPinHook(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Destination Blog / Offer URL</label>
                <input type="url" value={pinDestUrl} onChange={(e) => setPinDestUrl(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Upload Product / Bg Photo</label>
                <input type="file" accept="image/*" onChange={handleUploadBg} className="nb-input w-full p-1.5 text-xs" />
              </div>
            </div>

            <div className="pt-2 border-t-2 border-[#2B2B36] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase font-bold text-[#FFD21F]">
                  Pin Affiliate Bulk Queue (Up to 20 URLs)
                </span>
                <input
                  type="text"
                  placeholder="Affiliate tag param"
                  value={affiliateTag}
                  onChange={(e) => setAffiliateTag(e.target.value)}
                  className="nb-input px-2 py-1 text-[10px] font-mono w-40"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Paste up to 20 AliExpress or Amazon product URLs (one per line)..."
                value={bulkLinksRaw}
                onChange={(e) => setBulkLinksRaw(e.target.value)}
                className="nb-input w-full p-2.5 text-xs font-mono"
              />
              {parsedAffiliateUrls.length > 0 && (
                <p className="font-mono text-[11px] text-[#4ADE80]">
                  ✓ Tagged {parsedAffiliateUrls.length} affiliate URL(s) ready for Pin distribution.
                </p>
              )}
            </div>

            {pinStatus && <div className="p-2.5 rounded border border-[#4ADE80] font-mono text-xs text-[#4ADE80]">{pinStatus}</div>}

            <button onClick={handlePublishPin} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Publish Pin via Pinterest API v5
            </button>
          </div>

          <div className="lg:col-span-5 nb-card-static p-6 flex flex-col items-center space-y-4">
            <span className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA]">
              Live 1000x1500 px (2:3 Vertical Preview)
            </span>
            {pinPngUrl && <img src={pinPngUrl} alt="2:3 Pin Preview" className="w-full max-w-[290px] rounded-xl border-2 border-[#FAFAFA] shadow-[5px_5px_0px_#FFD21F]" />}
            <button onClick={() => pinPngUrl && downloadDataUrl(pinPngUrl, `pinterest-pin-${Date.now()}.png`)} className="nb-btn-dark w-full max-w-[290px] py-2.5 text-xs flex items-center justify-center gap-2">
              <Download className="w-3.5 h-3.5 text-[#FFD21F]" /> Download 1000x1500 PNG
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: PIN BLOGGER */}
      {tab === 'pin-blogger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handlePinBloggerBundle} className="lg:col-span-7 nb-card-static p-6 space-y-4">
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block">4 Proven Pin Blogger Niches</label>
            <div className="grid grid-cols-2 gap-2">
              {['Home & DIY Organization', 'Easy Weeknight Recipes', 'Minimalist Fashion Capsules', 'Budget Travel Tips'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNichePreset(n)}
                  className={`p-2.5 rounded-lg border-2 text-xs font-bold ${
                    nichePreset === n ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter any custom how-to topic..."
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="nb-input w-full px-3 py-2.5 text-xs"
            />
            <button type="submit" disabled={isWorking} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{isWorking ? 'Building Article + Pin...' : 'Create How-To Article + 1000x1500 Pin'}</span>
            </button>

            {bundleHtml && (
              <div className="p-4 rounded bg-[#0D0D12] border border-[#2B2B36] max-h-60 overflow-y-auto prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: bundleHtml }} />
            )}
            {pinStatus && <div className="font-mono text-xs text-[#4ADE80]">{pinStatus}</div>}
          </form>

          <div className="lg:col-span-5 nb-card-static p-6 flex flex-col items-center space-y-3">
            {pinPngUrl && <img src={pinPngUrl} alt="Pin Blogger" className="w-full max-w-[290px] rounded-xl border-2 border-[#FAFAFA]" />}
            <button onClick={() => pinPngUrl && downloadDataUrl(pinPngUrl, `pin-blogger-${Date.now()}.png`)} className="nb-btn-dark text-xs px-4 py-2 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-[#FFD21F]" /> Download Hook Pin PNG
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: PINTEREST PROMPTS (18 PRESETS) */}
      {tab === 'prompts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleGeneratePrompts} className="lg:col-span-6 nb-card-static p-6 space-y-4">
            <label className="font-mono text-[10px] uppercase font-bold text-[#FFD21F] block">
              Pick from 18 Tested Visual Ideas (Hands-Only / Aesthetic)
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
              {PROMPT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPromptInputLang(preset)}
                  className={`px-2.5 py-1 rounded border text-[11px] font-bold ${
                    promptInputLang === preset ? 'bg-[#22D3EE] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Type idea in any language..."
                value={promptInputLang}
                onChange={(e) => setPromptInputLang(e.target.value)}
                className="nb-input col-span-3 px-3 py-2 text-xs"
              />
              <select value={promptCount} onChange={(e) => setPromptCount(Number(e.target.value))} className="nb-input px-2 py-2 text-xs font-bold">
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} Prompts</option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={isWorking} className="nb-btn-cyan w-full py-3 text-xs flex items-center justify-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span>{isWorking ? 'Synthesizing 2:3 Prompts...' : `Generate ${promptCount} English 2:3 Prompts`}</span>
            </button>
          </form>

          <div className="lg:col-span-6 nb-card-static p-6 space-y-3">
            <span className="font-mono text-xs font-extrabold uppercase text-[#22D3EE]">
              Google Flow / Midjourney Ready (2:3 Vertical)
            </span>
            {generatedPrompts.length === 0 ? (
              <p className="text-xs text-[#A1A1AA] py-10 text-center">
                Select a preset or write an idea in any language to produce 1–5 English 2:3 image prompts.
              </p>
            ) : (
              generatedPrompts.map((pr, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-[#0D0D12] border border-[#2B2B36] flex items-start justify-between gap-3">
                  <p className="text-xs text-[#D4D4D8] leading-relaxed">{pr}</p>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(pr);
                      setCopiedPromptIdx(idx);
                      setTimeout(() => setCopiedPromptIdx(null), 1500);
                    }}
                    className="nb-btn-dark px-2.5 py-1 text-[10px] shrink-0 flex items-center gap-1"
                  >
                    {copiedPromptIdx === idx ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
