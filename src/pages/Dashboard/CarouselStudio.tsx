import React, { useState, useEffect } from 'react';
import { Layers, Sparkles, Download, Plus, Trash2, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';

interface CarouselSlide {
  id: string;
  headline: string;
  subline: string;
  imageDataUrl?: string;
  renderedPng?: string;
}

const LANGUAGES = [
  'English', 'Urdu', 'Hindi', 'Bangla', 'Spanish', 'Arabic',
  'French', 'German', 'Portuguese', 'Indonesian', 'Turkish', 'Italian',
];

export const CarouselStudio: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('English');
  const [slideCount, setSlideCount] = useState(5);
  const [accentColor, setAccentColor] = useState('#FFD21F');
  const [slides, setSlides] = useState<CarouselSlide[]>([
    { id: 's1', headline: 'Stop Paying Monthly SaaS Fees', subline: 'Swipe to see the $0 automation blueprint →' },
    { id: 's2', headline: 'Step 1: Free Gemini API Key', subline: '1,500 daily requests completely free.' },
    { id: 's3', headline: 'Step 2: Local 9:16 Video Engine', subline: 'Renders right on your own browser.' },
    { id: 's4', headline: 'Step 3: 24/7 GitHub Actions', subline: '2,000 free Linux cron mins every month.' },
    { id: 's5', headline: 'Save & Share This Carousel', subline: 'Comment AUTO to get started free!' },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [storyCaption, setStoryCaption] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const activeSlide = slides[activeIdx] || slides[0];

  const renderAllSlides = async (targetSlides: CarouselSlide[]) => {
    const rendered = await Promise.all(
      targetSlides.map(async (sl, idx) => ({
        ...sl,
        renderedPng: await renderGraphicCardToDataUrl({
          width: 1080,
          height: 1350, // 4:5 IG/FB Carousel Ratio
          badgeText: idx === 0 ? 'TRUE STORY' : `SLIDE 0${idx + 1}`,
          headline: sl.headline,
          subline: sl.subline,
          footerText: '@alphapost // SWIPE LEFT →',
          imageDataUrl: sl.imageDataUrl,
          accentColor,
          slideCounter: `${idx + 1}/${targetSlides.length}`,
        }),
      }))
    );
    setSlides(rendered);
  };

  useEffect(() => {
    renderAllSlides(slides);
  }, [accentColor]);

  const handleGenerateSlides = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const prompt = `Create a ${slideCount}-slide swipeable Instagram & Facebook carousel about "${topic}" strictly in ${language}.
Output ONLY raw JSON (no code fences) with:
- "slides": array of ${slideCount} objects with "headline" (max 7 words) and "subline" (max 12 words)
- "caption": full storytelling caption with hashtags.`;
      const raw = await generateRawWithGemini(prompt);
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed.slides)) {
        const mapped: CarouselSlide[] = parsed.slides.map((s: any, i: number) => ({
          id: `sl-${Date.now()}-${i}`,
          headline: s.headline || topic,
          subline: s.subline || '',
          imageDataUrl: slides[i]?.imageDataUrl,
        }));
        setStoryCaption(parsed.caption || '');
        setActiveIdx(0);
        await renderAllSlides(mapped);
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      alert(err.message || 'Check Gemini key in Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSlide) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const next = slides.map((s, idx) =>
        idx === activeIdx ? { ...s, imageDataUrl: String(reader.result || '') } : s
      );
      await renderAllSlides(next);
    };
    reader.readAsDataURL(file);
  };

  const updateCurrentSlide = async (field: 'headline' | 'subline', val: string) => {
    const next = slides.map((s, idx) => (idx === activeIdx ? { ...s, [field]: val } : s));
    await renderAllSlides(next);
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FB923C] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Carousel Maker (1080x1350 · 12 Languages)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Build 5–10 slide true-story photo carousels for Instagram &amp; Facebook + full narrative caption.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-5">
          <form onSubmit={handleGenerateSlides} className="nb-card-static p-6 space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Carousel Story / Topic</label>
              <input
                type="text"
                required
                placeholder="e.g. How an engineer replaced $200/mo SaaS with free APIs..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="nb-input w-full px-3 py-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Language (12)</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="nb-input w-full px-2.5 py-2 text-xs font-bold">
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Slides</label>
                <select value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))} className="nb-input w-full px-2.5 py-2 text-xs font-bold">
                  <option value={5}>5 Slides</option>
                  <option value={7}>7 Slides</option>
                  <option value={10}>10 Slides</option>
                </select>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Accent Color</label>
                <select value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="nb-input w-full px-2.5 py-2 text-xs font-bold">
                  <option value="#FFD21F">Volt Yellow</option>
                  <option value="#22D3EE">Cyber Cyan</option>
                  <option value="#4ADE80">Acid Mint</option>
                  <option value="#FF5E3A">Coral</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={isGenerating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Designing Carousel...' : 'Generate Multi-Slide Story'}</span>
            </button>
          </form>

          {/* Active Slide Editor */}
          {activeSlide && (
            <div className="nb-card-static p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold text-[#FFD21F]">
                  Editing Slide {activeIdx + 1} / {slides.length}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (slides.length >= 10) return;
                      const next = [...slides, { id: `s-${Date.now()}`, headline: 'Next Insight', subline: 'Keep reading' }];
                      renderAllSlides(next);
                    }}
                    className="nb-btn-dark text-[10px] px-2 py-1 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                  {slides.length > 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = slides.filter((_, idx) => idx !== activeIdx);
                        setActiveIdx(0);
                        renderAllSlides(next);
                      }}
                      className="p-1 text-[#FF5E3A]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={activeSlide.headline}
                onChange={(e) => updateCurrentSlide('headline', e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs font-bold"
                placeholder="Slide Headline"
              />
              <input
                type="text"
                value={activeSlide.subline}
                onChange={(e) => updateCurrentSlide('subline', e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs"
                placeholder="Slide Subline"
              />
              <div>
                <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                  Attach Real Photo Background to Slide #{activeIdx + 1}
                </label>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="nb-input w-full p-1.5 text-xs" />
              </div>
            </div>
          )}

          {storyCaption && (
            <div className="nb-card-static p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#4ADE80]">Full Story Caption Ready</span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(storyCaption);
                    setCopiedCaption(true);
                    setTimeout(() => setCopiedCaption(false), 1500);
                  }}
                  className="nb-btn-dark text-[10px] px-2.5 py-1 flex items-center gap-1"
                >
                  {copiedCaption ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copiedCaption ? 'Copied' : 'Copy Caption'}
                </button>
              </div>
              <p className="text-xs text-[#D4D4D8] whitespace-pre-wrap">{storyCaption}</p>
            </div>
          )}
        </div>

        {/* Right Live Preview & Slide Switcher */}
        <div className="lg:col-span-6 nb-card-static p-6 flex flex-col items-center space-y-4">
          <div className="flex flex-wrap gap-1.5 justify-center">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={`w-8 h-8 rounded font-mono text-xs font-bold border-2 ${
                  activeIdx === i ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {activeSlide?.renderedPng && (
            <img
              src={activeSlide.renderedPng}
              alt={`Slide ${activeIdx + 1}`}
              className="w-full max-w-[360px] rounded-xl border-2 border-[#FAFAFA] shadow-[6px_6px_0px_#FFD21F]"
            />
          )}

          <div className="flex gap-3 w-full max-w-[360px]">
            <button
              onClick={() => activeSlide?.renderedPng && downloadDataUrl(activeSlide.renderedPng, `carousel-slide-${activeIdx + 1}.png`)}
              className="nb-btn-dark flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#FFD21F]" /> Current PNG
            </button>
            <button
              onClick={() =>
                slides.forEach((sl, idx) => sl.renderedPng && downloadDataUrl(sl.renderedPng, `carousel-slide-${idx + 1}.png`))
              }
              className="nb-btn-yellow flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export All ({slides.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
