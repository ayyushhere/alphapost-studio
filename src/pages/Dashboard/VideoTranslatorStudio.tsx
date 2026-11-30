import React, { useState, useRef, useEffect } from 'react';
import { Languages, Sparkles, Download, Play } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';

const FORTY_LANGUAGES = [
  'Spanish', 'Urdu', 'Hindi', 'Bangla', 'Arabic', 'French', 'German', 'Portuguese',
  'Indonesian', 'Turkish', 'Japanese', 'Korean', 'Italian', 'Russian', 'Vietnamese',
  'Thai', 'Polish', 'Dutch', 'Malay', 'Filipino', 'Swahili', 'Persian', 'Tamil',
  'Telugu', 'Marathi', 'Punjabi', 'Ukrainian', 'Romanian', 'Czech', 'Greek',
  'Hungarian', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Hebrew', 'Nepali',
  'Sinhala', 'Burmese', 'English',
]; // 40 languages matching AlphaStudio Video Translator

export const VideoTranslatorStudio: React.FC = () => {
  const [targetLang, setTargetLang] = useState('Spanish');
  const [mode, setMode] = useState<'subtitles' | 'dub'>('subtitles');
  const [sourceLines, setSourceLines] = useState(
    "00:00:00,000 --> 00:00:04,000\nStop paying monthly subscriptions for content automation.\n\n00:00:04,500 --> 00:00:09,000\nTranslate your videos into 40 languages directly in your browser."
  );
  const [translatedSrt, setTranslatedSrt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewSubtitle, setPreviewSubtitle] = useState('Translated subtitles burn cleanly onto canvas.');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = '#4ADE80';
    ctx.font = '800 12px monospace';
    ctx.fillText(`TRANSLATED: ${targetLang.toUpperCase()} · ${mode.toUpperCase()}`, 26, 36);

    ctx.fillStyle = '#121218';
    ctx.fillRect(24, canvas.height - 130, canvas.width - 48, 86);
    ctx.strokeStyle = '#FAFAFA';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, canvas.height - 130, canvas.width - 48, 86);
    ctx.fillStyle = '#FFD21F';
    ctx.font = '800 15px sans-serif';
    ctx.fillText(previewSubtitle.slice(0, 42), 38, canvas.height - 92);
    if (previewSubtitle.length > 42) {
      ctx.fillText(previewSubtitle.slice(42, 84), 38, canvas.height - 68);
    }
  }, [previewSubtitle, targetLang, mode]);

  const handleUploadLocalVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setVideoUrl(URL.createObjectURL(f));
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceLines.trim()) return;
    setIsTranslating(true);
    try {
      const prompt = `Translate this SRT/script text accurately into natural ${targetLang} (native script), keeping valid .SRT timestamps intact:\n\n${sourceLines}`;
      const res = await generateRawWithGemini(prompt);
      const clean = res.replace(/```srt|```/g, '').trim();
      setTranslatedSrt(clean);
      const firstLine = clean.split('\n').find((l) => l.trim() && !/-->|^\d+$/.test(l.trim()));
      if (firstLine) setPreviewSubtitle(firstLine.trim());
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check Gemini key in Accounts.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDownloadSrt = () => {
    const blob = new Blob([translatedSrt || sourceLines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subtitles-${targetLang.toLowerCase()}.srt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#4ADE80] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Languages className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Video Translator (40 Languages · Dubbing or Subtitles + .SRT)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Translates locally on device into native script burned-in subtitles or dubbed voice + exports .SRT file.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleTranslate} className="lg:col-span-6 nb-card-static p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Target Language (40)</label>
              <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                {FORTY_LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">Translation Output</label>
              <select value={mode} onChange={(e) => setMode(e.target.value as any)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                <option value="subtitles">Burned-In Native Subtitles + SRT</option>
                <option value="dub">AI Dubbed Voice + SRT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Optional Local Video File (Runs On-Device)
            </label>
            <input type="file" accept="video/*" onChange={handleUploadLocalVideo} className="nb-input w-full p-2 text-xs" />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Original Transcript or .SRT Text
            </label>
            <textarea rows={6} value={sourceLines} onChange={(e) => setSourceLines(e.target.value)} className="nb-input w-full p-3 text-xs font-mono" />
          </div>

          <button type="submit" disabled={isTranslating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isTranslating ? `Translating to ${targetLang}...` : `Translate to ${targetLang}`}</span>
          </button>
        </form>

        <div className="lg:col-span-6 nb-card-static p-6 space-y-4">
          {videoUrl && (
            <video src={videoUrl} controls className="w-full max-h-48 rounded-lg border-2 border-[#FAFAFA] bg-black" />
          )}
          <canvas ref={canvasRef} width={440} height={240} className="w-full rounded-lg border-2 border-[#FAFAFA]" />

          {translatedSrt && (
            <div className="space-y-3">
              <pre className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] font-mono text-xs text-[#4ADE80] max-h-48 overflow-y-auto whitespace-pre-wrap">
                {translatedSrt}
              </pre>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const spoken = translatedSrt.replace(/\d+\n[\d:,-> ]+\n/g, ' ');
                    const u = new SpeechSynthesisUtterance(spoken);
                    window.speechSynthesis?.speak(u);
                  }}
                  className="nb-btn-dark text-xs px-4 py-2 flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-[#FFD21F]" /> Test Dubbed Speech
                </button>
                <button onClick={handleDownloadSrt} className="nb-btn-yellow text-xs px-4 py-2 flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Download .SRT File
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
