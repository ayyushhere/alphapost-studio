import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Sparkles, Printer, Mic, Film, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';

interface ScriptScene {
  sceneNumber: number;
  timestamp: string;
  spokenText: string;
  imagePrompt: string;
}

export const ScriptsMakerStudio: React.FC = () => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState<'30s' | '60s' | '3m' | '10m' | '30m'>('60s');
  const [povCharacter, setPovCharacter] = useState('A curious independent tech creator in a dark studio');
  const [isGenerating, setIsGenerating] = useState(false);

  const [hooks, setHooks] = useState<string[]>([
    'Stop paying monthly subscriptions for tools using your own free keys.',
    '90% of online publishers miss this zero-cost Google API trick.',
    'What if your entire blog and shorts channel ran for literally $0?',
    'Here is why SaaS schedulers charge you $99/mo for a 20-line cron.',
    'I rebuilt an entire automation stack in browser — watch how it works.',
  ]);
  const [selectedHookIdx, setSelectedHookIdx] = useState(0);
  const [scenes, setScenes] = useState<ScriptScene[]>([
    {
      sceneNumber: 1,
      timestamp: '0:00 - 0:12',
      spokenText: 'Stop paying monthly subscriptions for tools using your own free keys.',
      imagePrompt: '1. Wide angle dark desk shot, creator looking at glowing monitor, sharp cyberpunk lighting, --ar 9:16',
    },
    {
      sceneNumber: 2,
      timestamp: '0:12 - 0:30',
      spokenText: 'Google AI Studio gives you 1,500 daily Gemini requests completely free.',
      imagePrompt: '2. Macro close-up of keyboard and code dashboard showing 1500/1500 quota bar, neon yellow glow, --ar 9:16',
    },
    {
      sceneNumber: 3,
      timestamp: '0:30 - 0:48',
      spokenText: 'Pair it with GitHub Actions 2,000 free Linux minutes to publish articles 24/7.',
      imagePrompt: '3. Split screen architectural workflow showing Blogger, WordPress, and Telegram nodes, crisp dark aesthetic, --ar 9:16',
    },
    {
      sceneNumber: 4,
      timestamp: '0:48 - 1:00',
      spokenText: 'Zero cloud queues, zero watermarks, and 100% yours. Follow for Part 2!',
      imagePrompt: '4. Clean final checkmark frame with bold typography, minimalist dark studio background, --ar 9:16',
    },
  ]);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const prompt = `Create a complete structured video script about "${topic}" sized for duration: ${duration}.
Maintain this consistent POV Character across ALL image prompts: "${povCharacter}".
Output ONLY raw JSON (no code fences) with:
- "hooks": array of 5 distinct scroll-stopping opening hooks
- "scenes": array of 5 to 8 numbered scenes with keys "sceneNumber" (1..N), "timestamp", "spokenText", and "imagePrompt" (explicitly numbering scenes 1..N with matching POV character visual details).`;

      const raw = await generateRawWithGemini(prompt);
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed.hooks)) setHooks(parsed.hooks.slice(0, 5));
      if (Array.isArray(parsed.scenes)) setScenes(parsed.scenes);
      setSelectedHookIdx(0);
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.message || 'Check Gemini key in Accounts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const fullNarrationText = `${hooks[selectedHookIdx]}\n\n${scenes.map((s) => s.spokenText).join('\n\n')}`;

  const savePipelineAndGo = (route: string) => {
    localStorage.setItem(
      'alphapost_pipeline_script',
      JSON.stringify({
        topic: topic || 'Untitled Video',
        hook: hooks[selectedHookIdx],
        narrationText: fullNarrationText,
        scenes,
      })
    );
    navigate(route);
  };

  const handlePrintPdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>AlphaStudio Script - ${topic || 'Video Script'}</title>
      <style>body{font-family:sans-serif;padding:40px;max-width:800px;margin:auto;}h1{border-bottom:2px solid #000;padding-bottom:8px;}.scene{margin:18px 0;padding:14px;border:1px solid #ccc;border-radius:6px;}.prompt{color:#555;font-family:monospace;font-size:12px;margin-top:6px;}</style>
      </head><body>
      <h1>${topic || 'Viral Script'} (${duration})</h1>
      <p><strong>Selected Hook:</strong> ${hooks[selectedHookIdx]}</p>
      <p><strong>POV Character:</strong> ${povCharacter}</p>
      ${scenes
        .map(
          (s) => `<div class="scene"><strong>Scene #${s.sceneNumber} (${s.timestamp})</strong><p>${s.spokenText}</p><div class="prompt">Image Prompt: ${s.imagePrompt}</div></div>`
        )
        .join('')}
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Scripts Maker (5 Hooks · 30s to 30m · POV Prompts · PDF)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Generates 5 opening hooks + consistent POV character scene prompts. Export PDF or hand straight into Voice Maker &amp; Video Editor.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-5 nb-card-static p-6 space-y-4">
          <div>
            <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
              Video Topic / Premise *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. How to build automated income blogs with zero server spend..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="nb-input w-full p-3 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                Script Length
              </label>
              <select value={duration} onChange={(e) => setDuration(e.target.value as any)} className="nb-input w-full px-3 py-2 text-xs font-bold">
                <option value="30s">30 Seconds (Short)</option>
                <option value="60s">60 Seconds (Reel/Short)</option>
                <option value="3m">3 Minutes</option>
                <option value="10m">10 Minutes</option>
                <option value="30m">30 Minutes (Deep Doc)</option>
              </select>
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                POV Character Consistency
              </label>
              <input
                type="text"
                value={povCharacter}
                onChange={(e) => setPovCharacter(e.target.value)}
                className="nb-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>

          <button type="submit" disabled={isGenerating} className="nb-btn-yellow w-full py-3 text-xs flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? 'Writing 5 Hooks + Script...' : 'Generate Script & Scene Prompts'}</span>
          </button>

          {/* 5 Hooks Selector */}
          <div className="space-y-2 pt-2 border-t-2 border-[#2B2B36]">
            <span className="font-mono text-[10px] uppercase font-bold text-[#22D3EE] block">
              Pick 1 of 5 Hooks:
            </span>
            {hooks.map((hk, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedHookIdx(i)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs ${
                  selectedHookIdx === i
                    ? 'bg-[#FFD21F]/15 border-[#FFD21F] text-[#FAFAFA] font-bold'
                    : 'bg-[#0D0D12] border-[#2B2B36] text-[#A1A1AA]'
                }`}
              >
                <span className="font-mono text-[10px] text-[#FFD21F] mr-1.5">HOOK #{i + 1}:</span>
                {hk}
              </button>
            ))}
          </div>
        </form>

        <div className="lg:col-span-7 nb-card-static p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[#2B2B36]">
              <span className="font-mono text-xs font-extrabold uppercase text-[#FFD21F]">
                Numbered Scenes &amp; Image Prompts ({scenes.length})
              </span>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(fullNarrationText);
                    setCopiedAll(true);
                    setTimeout(() => setCopiedAll(false), 1500);
                  }}
                  className="nb-btn-dark text-[11px] px-3 py-1.5 flex items-center gap-1"
                >
                  {copiedAll ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                  Copy Text
                </button>
                <button onClick={handlePrintPdf} className="nb-btn-dark text-[11px] px-3 py-1.5 flex items-center gap-1">
                  <Printer className="w-3 h-3 text-[#FFD21F]" /> PDF Export
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
              {scenes.map((sc) => (
                <div key={sc.sceneNumber} className="p-4 rounded-lg bg-[#0D0D12] border border-[#2B2B36] space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#22D3EE]">
                    <span>SCENE #{sc.sceneNumber}</span>
                    <span>{sc.timestamp}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#FAFAFA]">&quot;{sc.spokenText}&quot;</p>
                  <p className="font-mono text-[11px] text-[#A1A1AA] bg-[#181822] p-2 rounded border border-[#2B2B36]">
                    🖼 Prompt: {sc.imagePrompt}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline Handoff Footer matching AlphaStudio */}
          <div className="pt-3 border-t-2 border-[#2B2B36] flex flex-wrap gap-3 justify-end">
            <button onClick={() => savePipelineAndGo('/dashboard/voice-maker')} className="nb-btn-cyan text-xs px-4 py-2.5 flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" /> Send to Voice Maker →
            </button>
            <button onClick={() => savePipelineAndGo('/dashboard/video-editor')} className="nb-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" /> Send to Video Editor →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
