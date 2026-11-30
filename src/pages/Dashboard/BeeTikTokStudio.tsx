import React, { useState, useRef } from 'react';
import { Zap, Play, Activity } from 'lucide-react';
import confetti from 'canvas-confetti';

interface EnergyPeakClip {
  id: number;
  startSec: number;
  endSec: number;
  energyScore: number;
}

export const BeeTikTokStudio: React.FC = () => {
  const [pathMode, setPathMode] = useState<'grow' | 'earn'>('grow');
  const [videoUrl, setVideoUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [clips, setClips] = useState<EnergyPeakClip[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleAnalyzeAudioEnergy = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setIsAnalyzing(true);
    setClips([]);

    try {
      const arrayBuf = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(arrayBuf);
      const rawData = decoded.getChannelData(0);
      const duration = decoded.duration;
      const numBuckets = 60;
      const bucketSize = Math.floor(rawData.length / numBuckets);
      const energies: number[] = [];

      for (let i = 0; i < numBuckets; i++) {
        let sumSq = 0;
        const offset = i * bucketSize;
        for (let j = 0; j < bucketSize; j += 10) {
          const val = rawData[offset + j] || 0;
          sumSq += val * val;
        }
        energies.push(Math.sqrt(sumSq / Math.max(1, bucketSize / 10)));
      }

      // Draw real RMS energy waveform onto canvas
      const wc = waveCanvasRef.current;
      if (wc) {
        const ctx = wc.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#0D0D12';
          ctx.fillRect(0, 0, wc.width, wc.height);
          const maxE = Math.max(...energies, 0.001);
          const barW = wc.width / energies.length;
          energies.forEach((en, idx) => {
            const barH = (en / maxE) * (wc.height - 20);
            ctx.fillStyle = en > maxE * 0.7 ? '#FFD21F' : '#22D3EE';
            ctx.fillRect(idx * barW + 1, wc.height - barH - 8, Math.max(2, barW - 2), barH);
          });
        }
      }

      // Pick up to 5 non-repeating peak timestamps
      const clipLen = pathMode === 'grow' ? 28 : 65; // Grow (<60s hook) vs Earn (1 min+ TikTok Rewards)
      const indexed = energies.map((eVal, idx) => ({ eVal, sec: Math.round((idx / numBuckets) * duration) }));
      indexed.sort((a, b) => b.eVal - a.eVal);

      const picked: EnergyPeakClip[] = [];
      for (const cand of indexed) {
        if (picked.length >= 5) break;
        const start = Math.max(0, cand.sec - 5);
        const overlaps = picked.some((p) => Math.abs(p.startSec - start) < clipLen);
        if (!overlaps) {
          picked.push({
            id: picked.length + 1,
            startSec: start,
            endSec: Math.min(Math.round(duration), start + clipLen),
            energyScore: Math.round((cand.eVal / Math.max(...energies, 0.001)) * 100),
          });
        }
      }

      setClips(picked);
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
    } catch (err: any) {
      alert('Could not decode audio track locally: ' + (err.message || 'Try an MP4/WebM with audio.'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F43F5E] border-2 border-[#FAFAFA] flex items-center justify-center text-[#FAFAFA]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Bee TikTok (Audio-Energy Extractor · 2 Paths)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Scans real Web Audio waveform energy on-device to extract 5 non-repeating clips: Grow (&lt;45s) or Earn (1 min+).
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block">Choose 2 Extraction Paths</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPathMode('grow')}
              className={`p-3 rounded-lg border-2 text-xs font-bold text-left ${
                pathMode === 'grow' ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
              }`}
            >
              🚀 Grow Path
              <span className="block font-mono text-[10px] opacity-80 mt-0.5">25–35s Viral Clips</span>
            </button>
            <button
              onClick={() => setPathMode('earn')}
              className={`p-3 rounded-lg border-2 text-xs font-bold text-left ${
                pathMode === 'earn' ? 'bg-[#4ADE80] text-[#09090B] border-[#FAFAFA]' : 'bg-[#0D0D12] text-[#A1A1AA] border-[#2B2B36]'
              }`}
            >
              💵 Earn Path
              <span className="block font-mono text-[10px] opacity-80 mt-0.5">65s+ TikTok Rewards</span>
            </button>
          </div>

          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#FFD21F] block mb-1">
              Upload Long Video Locally (Analyzed in Browser)
            </label>
            <input type="file" accept="video/*,audio/*" onChange={handleAnalyzeAudioEnergy} className="nb-input w-full p-2.5 text-xs" />
          </div>

          {isAnalyzing && (
            <div className="p-3 rounded-lg bg-[#22D3EE]/15 border border-[#22D3EE] font-mono text-xs text-[#22D3EE] flex items-center gap-2">
              <Activity className="w-4 h-4 animate-pulse" /> Scanning RMS waveform peaks locally...
            </div>
          )}

          <div className="space-y-2 pt-2">
            <span className="font-mono text-xs font-bold text-[#FAFAFA] block">
              Top Extracted Non-Repeating Moments ({clips.length}/5)
            </span>
            {clips.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = c.startSec;
                    videoRef.current.play();
                  }
                }}
                className="w-full p-3 rounded-lg bg-[#0D0D12] border border-[#2B2B36] hover:border-[#FFD21F] flex items-center justify-between text-xs"
              >
                <span className="font-bold text-[#FAFAFA] flex items-center gap-2">
                  <Play className="w-3.5 h-3.5 text-[#FFD21F]" /> Clip #{c.id}: {c.startSec}s – {c.endSec}s
                </span>
                <span className="font-mono text-[10px] text-[#4ADE80] font-bold">
                  Energy {c.energyScore}%
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 nb-card-static p-6 space-y-4">
          <span className="font-mono text-xs font-bold text-[#22D3EE] block">
            Audio Energy Peak Spectrum
          </span>
          <canvas ref={waveCanvasRef} width={600} height={120} className="w-full rounded-lg border-2 border-[#2B2B36] bg-[#0D0D12]" />

          {videoUrl ? (
            <video ref={videoRef} src={videoUrl} controls className="w-full rounded-xl border-2 border-[#FAFAFA] max-h-80 bg-black" />
          ) : (
            <div className="p-12 rounded-lg bg-[#0D0D12] border-2 border-dashed border-[#2B2B36] text-center text-xs text-[#A1A1AA]">
              Upload any MP4/WebM file on the left to visualize RMS peak loudness and jump straight to 5 high-retention clips.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
