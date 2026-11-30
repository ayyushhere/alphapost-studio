import React, { useState, useRef, useEffect } from 'react';
import { TrendingUp, Sparkles, Play, Pause, Download, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';

type ReelKind = 'unfinished-story' | 'countdown' | 'quiz' | 'facts';

export const TrafficGainerStudio: React.FC = () => {
  const [articleTitle, setArticleTitle] = useState('');
  const [articleUrl, setArticleUrl] = useState('https://yourblog.blogspot.com/your-article');
  const [reelKind, setReelKind] = useState<ReelKind>('unfinished-story');
  const [lines, setLines] = useState<string[]>([
    'Most bloggers waste hours writing...',
    'Until they discover this $0 API trick.',
    'Wait until step #3 reveals the exact profit...',
    'FULL ANSWER IN FIRST COMMENT 👇',
  ]);
  const [fbComment, setFbComment] = useState('Read the complete reveal + setup guide here 👉 https://yourblog.blogspot.com/your-article');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [copiedComment, setCopiedComment] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);

    // Brutalist Accent Borders
    ctx.strokeStyle = '#FFD21F';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Header Badge
    ctx.fillStyle = '#A78BFA';
    ctx.fillRect(28, 32, 175, 28);
    ctx.fillStyle = '#09090B';
    ctx.font = '800 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(reelKind.toUpperCase(), 38, 50);

    // Progress Segments
    const segW = (w - 56 - (lines.length - 1) * 6) / lines.length;
    lines.forEach((_, i) => {
      ctx.fillStyle = i <= activeLineIdx ? '#FFD21F' : '#2B2B36';
      ctx.fillRect(28 + i * (segW + 6), 74, segW, 5);
    });

    // Main Teaser Line Card
    const text = lines[activeLineIdx] || lines[0];
    ctx.fillStyle = '#FFD21F';
    ctx.fillRect(32, h * 0.36 + 6, w - 64, 170);
    ctx.fillStyle = '#121218';
    ctx.fillRect(26, h * 0.36, w - 64, 170);
    ctx.strokeStyle = '#FAFAFA';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, h * 0.36, w - 64, 170);

    ctx.fillStyle = activeLineIdx === lines.length - 1 ? '#FFD21F' : '#FAFAFA';
    ctx.font = '800 18px sans-serif';
    ctx.textAlign = 'center';
    const words = text.split(' ');
    const wrapped: string[] = [];
    let cur = '';
    for (const wd of words) {
      const test = cur ? `${cur} ${wd}` : wd;
      if (ctx.measureText(test).width > w - 96) {
        wrapped.push(cur);
        cur = wd;
      } else {
        cur = test;
      }
    }
    if (cur) wrapped.push(cur);
    wrapped.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, h * 0.36 + 44 + idx * 28);
    });

    // Footer Link Tease
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '700 11px monospace';
    ctx.fillText('0 CLIPS STOLEN // TRAFFIC GAINER REEL', w / 2, h - 34);
  }, [lines, activeLineIdx, reelKind]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleTitle.trim()) return;
    setIsGenerating(true);
    try {
      const prompt = `Turn the blog post "${articleTitle}" into a 4-scene curiosity teaser Reel in "${reelKind}" style that STOPS right before giving away the answer so viewers click the blog link (${articleUrl}) in the first comment.
Output ONLY JSON array of 4 short punchy spoken sentences (max 10 words each), where scene 4 pushes viewers to click the link in first comment.`;
      const raw = await generateRawWithGemini(prompt);
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed) && parsed.length >= 3) {
        setLines(parsed.slice(0, 4));
      }
      setFbComment(`Full reveal & complete steps inside our post 👉 ${articleUrl}`);
      setActiveLineIdx(0);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check your Gemini key in Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const playTeaserSequence = (record = false) => {
    const canvas = canvasRef.current;
    let recorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];

    if (record && canvas) {
      const stream = canvas.captureStream(30);
      recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recorder.ondataavailable = (ev) => ev.data.size > 0 && chunks.push(ev.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `traffic-gainer-reel-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
      };
      recorder.start();
      setIsRecording(true);
    }

    setIsPlaying(true);
    setActiveLineIdx(0);
    let idx = 0;

    const speakStep = () => {
      window.speechSynthesis?.cancel();
      if (idx >= lines.length) {
        setIsPlaying(false);
        if (recorder && recorder.state === 'recording') recorder.stop();
        return;
      }
      setActiveLineIdx(idx);
      const utt = new SpeechSynthesisUtterance(lines[idx]);
      utt.rate = 1.15;
      utt.onend = () => {
        idx += 1;
        speakStep();
      };
      window.speechSynthesis?.speak(utt);
    };
    speakStep();
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#A78BFA] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Traffic Gainer (Blog-to-Teaser Reel)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              4 kinds of original teaser reels stopping right before the reveal + auto first-comment blog backlink.
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#A78BFA] border border-[#A78BFA]/50">
          0 CLIPS FROM OTHER VIDEOS
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-6 nb-card-static p-6 space-y-4">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1.5">
              Select Reel Curiosity Format (4 Kinds)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'unfinished-story', label: '📖 Unfinished Story' },
                { id: 'countdown', label: '⏱️ Countdown Hook' },
                { id: 'quiz', label: '❓ Interactive Quiz' },
                { id: 'facts', label: '⚡ Shocking Facts' },
              ].map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setReelKind(k.id as ReelKind)}
                  className={`p-2.5 rounded-lg border-2 text-xs font-bold text-left ${
                    reelKind === k.id ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Blog Article Title / Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 7 Hidden Blogger Settings That Doubled Organic Clicks"
              value={articleTitle}
              onChange={(e) => setArticleTitle(e.target.value)}
              className="nb-input w-full px-3 py-2.5 text-xs"
            />
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Blog Post URL (For Facebook First Comment)
            </label>
            <input
              type="url"
              value={articleUrl}
              onChange={(e) => setArticleUrl(e.target.value)}
              className="nb-input w-full px-3 py-2.5 text-xs font-mono"
            />
          </div>

          <button type="submit" disabled={isGenerating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? 'Scripting Curiosity Teaser...' : 'Generate Curiosity Teaser Reel'}</span>
          </button>

          <div className="p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase font-bold text-[#22D3EE]">
                Auto First Comment Link Copy
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(fbComment);
                  setCopiedComment(true);
                  setTimeout(() => setCopiedComment(false), 1500);
                }}
                className="font-mono text-[10px] text-[#FFD21F] flex items-center gap-1"
              >
                {copiedComment ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copiedComment ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-[#D4D4D8]">{fbComment}</p>
          </div>
        </form>

        <div className="lg:col-span-6 nb-card-static p-6 flex flex-col items-center justify-between space-y-4">
          <canvas ref={canvasRef} width={320} height={568} className="rounded-xl border-2 border-[#FAFAFA] bg-black max-h-[460px]" />

          <div className="w-full flex gap-3">
            <button
              onClick={() => {
                if (isPlaying) {
                  window.speechSynthesis?.cancel();
                  setIsPlaying(false);
                } else {
                  playTeaserSequence(false);
                }
              }}
              className="nb-btn-dark flex-1 py-2.5 text-xs flex items-center justify-center gap-2"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-[#FFD21F]" />}
              <span>{isPlaying ? 'Stop' : 'Preview Reel'}</span>
            </button>

            <button
              onClick={() => playTeaserSequence(true)}
              disabled={isRecording}
              className="nb-btn-yellow flex-1 py-2.5 text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{isRecording ? 'Recording...' : 'Export 9:16 WebM'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
