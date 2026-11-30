import React, { useState, useRef, useEffect } from 'react';
import { Film, Play, Pause, Download, Plus, Trash2 } from 'lucide-react';
import confetti from 'canvas-confetti';

type AspectShape = '9:16' | '16:9' | '1:1';

interface EditorSlide {
  id: string;
  caption: string;
  imageUrl?: string;
}

export const VideoEditorStudio: React.FC = () => {
  const [shape, setShape] = useState<AspectShape>('9:16');
  const [footerLabel, setFooterLabel] = useState('@alphapost // ZERO SERVER UPLOAD');
  const [secondsPerSlide, setSecondsPerSlide] = useState(3);
  const [slides, setSlides] = useState<EditorSlide[]>([
    { id: 'e1', caption: 'Scene 1: Stop paying monthly subscriptions for simple scripts.' },
    { id: 'e2', caption: 'Scene 2: Render crisp multi-ratio videos straight on your device.' },
    { id: 'e3', caption: 'Scene 3: Sync script captions cleanly with zero AI call cost!' },
  ]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Auto-import from Scripts Maker pipeline if present
  useEffect(() => {
    const saved = localStorage.getItem('alphapost_pipeline_script');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          setSlides(
            parsed.scenes.map((s: any, idx: number) => ({
              id: `pipe-${idx}`,
              caption: s.spokenText || `Scene ${idx + 1}`,
            }))
          );
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const dimensions =
    shape === '9:16'
      ? { w: 360, h: 640 }
      : shape === '16:9'
      ? { w: 640, h: 360 }
      : { w: 480, h: 480 };

  // Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = dimensions;
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);

    const active = slides[activeSlideIdx] || slides[0];
    if (active?.imageUrl && loadedImagesRef.current[active.imageUrl]) {
      const img = loadedImagesRef.current[active.imageUrl];
      const scale = Math.max(w / img.width, h / img.height);
      ctx.drawImage(img, (w - img.width * scale) / 2, (h - img.height * scale) / 2, img.width * scale, img.height * scale);
      ctx.fillStyle = 'rgba(9,9,11,0.45)';
      ctx.fillRect(0, 0, w, h);
    }

    // Neo-Brutalist border frame
    ctx.strokeStyle = '#FFD21F';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Subtitle pill
    const boxY = h * 0.65;
    ctx.fillStyle = 'rgba(18, 18, 24, 0.9)';
    ctx.fillRect(24, boxY, w - 48, 86);
    ctx.strokeStyle = '#FAFAFA';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, boxY, w - 48, 86);

    ctx.fillStyle = '#FAFAFA';
    ctx.font = '800 15px sans-serif';
    ctx.textAlign = 'center';
    const text = active?.caption || '';
    ctx.fillText(text.slice(0, 44), w / 2, boxY + 34);
    if (text.length > 44) {
      ctx.fillStyle = '#FFD21F';
      ctx.fillText(text.slice(44, 88), w / 2, boxY + 60);
    }

    // Footer Bar
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '700 10px monospace';
    ctx.fillText(footerLabel, w / 2, h - 20);
  }, [slides, activeSlideIdx, shape, footerLabel]);

  const handleBulkImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        const img = new Image();
        img.src = url;
        loadedImagesRef.current[url] = img;
        setSlides((prev) => {
          const targetIdx = i % prev.length;
          return prev.map((s, idx) => (idx === targetIdx ? { ...s, imageUrl: url } : s));
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const runPlayback = (exportVideo = false) => {
    const canvas = canvasRef.current;
    let recorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];

    if (exportVideo && canvas) {
      const stream = canvas.captureStream(30);
      recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recorder.ondataavailable = (ev) => ev.data.size > 0 && chunks.push(ev.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `alphapost-editor-${shape.replace(':', 'x')}-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsRendering(false);
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
      };
      recorder.start();
      setIsRendering(true);
    }

    setIsPlaying(true);
    let idx = 0;
    setActiveSlideIdx(0);

    const timer = setInterval(() => {
      idx += 1;
      if (idx >= slides.length) {
        clearInterval(timer);
        setIsPlaying(false);
        setActiveSlideIdx(0);
        if (recorder && recorder.state === 'recording') recorder.stop();
      } else {
        setActiveSlideIdx(idx);
      }
    }, secondsPerSlide * 1000);
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#818CF8] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Browser Video Editor (9:16 · 16:9 · 1:1)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Auto-syncs numbered Scripts Maker images &amp; generates captions with 0 AI calls. 100% local rendering.
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold px-2.5 py-1 rounded bg-[#181822] text-[#4ADE80] border border-[#4ADE80]/50">
          0 FILES ON SERVER
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1.5">
              Select 3 Video Shapes
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['9:16', '16:9', '1:1'] as AspectShape[]).map((sp) => (
                <button
                  key={sp}
                  onClick={() => setShape(sp)}
                  className={`py-2 rounded-lg border-2 font-mono text-xs font-bold ${
                    shape === sp ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Sec / Scene
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={secondsPerSlide}
                onChange={(e) => setSecondsPerSlide(Number(e.target.value))}
                className="nb-input w-full px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Footer Brand Tag
              </label>
              <input
                type="text"
                value={footerLabel}
                onChange={(e) => setFooterLabel(e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#FFD21F] block mb-1">
              Batch Upload Numbered Images
            </label>
            <input type="file" accept="image/*" multiple onChange={handleBulkImagesUpload} className="nb-input w-full p-2 text-xs" />
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {slides.map((sl, i) => (
              <div key={sl.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={sl.caption}
                  onChange={(e) => setSlides((prev) => prev.map((x, idx) => (idx === i ? { ...x, caption: e.target.value } : x)))}
                  className="nb-input flex-1 px-2.5 py-1.5 text-xs"
                />
                {slides.length > 1 && (
                  <button onClick={() => setSlides((prev) => prev.filter((_, idx) => idx !== i))} className="text-[#FF5E3A]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => setSlides((prev) => [...prev, { id: `e-${Date.now()}`, caption: `Scene ${prev.length + 1}` }])}
            className="nb-btn-dark w-full py-2 text-xs flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Scene Track
          </button>
        </div>

        <div className="lg:col-span-7 nb-card-static p-6 flex flex-col items-center justify-between space-y-4">
          <canvas
            ref={canvasRef}
            width={dimensions.w}
            height={dimensions.h}
            className="rounded-xl border-2 border-[#FAFAFA] bg-black max-w-full max-h-[470px]"
          />

          <div className="flex gap-3 w-full max-w-md">
            <button onClick={() => runPlayback(false)} disabled={isPlaying} className="nb-btn-dark flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-[#FFD21F]" />}
              {isPlaying ? 'Playing Timeline...' : 'Preview Timeline'}
            </button>
            <button onClick={() => runPlayback(true)} disabled={isRendering} className="nb-btn-yellow flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5">
              <Download className="w-4 h-4" />
              {isRendering ? 'Rendering WebM...' : 'Export Local Video'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
