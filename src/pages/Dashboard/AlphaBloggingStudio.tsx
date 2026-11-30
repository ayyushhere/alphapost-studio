import React, { useState } from 'react';
import { ImagePlus, Sparkles, Send, Download, Trash2, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateRawWithGemini } from '../../services/geminiService';
import { renderGraphicCardToDataUrl, downloadDataUrl } from '../../services/canvasExportService';
import { publishToBlogger } from '../../services/bloggerService';
import { publishToWordPress } from '../../services/wordpressService';
import { loadCredentials } from '../../services/storageService';

interface PhotoOrderItem {
  id: string;
  previewUrl: string;
  base64Data: string;
  mimeType: string;
  title?: string;
  articleHtml?: string;
  fbCaption?: string;
  pinDataUrl?: string;
  status: 'pending' | 'processing' | 'done';
}

export const AlphaBloggingStudio: React.FC = () => {
  const [photos, setPhotos] = useState<PhotoOrderItem[]>([]);
  const [nicheHint, setNicheHint] = useState('');
  const [targetCms, setTargetCms] = useState<'blogger' | 'wordpress'>('blogger');
  const [isProcessing, setIsProcessing] = useState(false);
  const [publishLog, setPublishLog] = useState('');

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 10 - photos.length);
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const [meta, data] = result.split(',');
        const mimeType = meta.match(/data:(.*);base64/)?.[1] || 'image/jpeg';
        setPhotos((prev) =>
          prev.length >= 10
            ? prev
            : [
                ...prev,
                {
                  id: `${Date.now()}-${Math.random()}`,
                  previewUrl: result,
                  base64Data: data,
                  mimeType,
                  status: 'pending',
                },
              ]
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcessAll = async () => {
    if (photos.length === 0) return;
    setIsProcessing(true);
    setPublishLog('');

    for (let i = 0; i < photos.length; i++) {
      const item = photos[i];
      setPhotos((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'processing' } : p)));

      try {
        const prompt = `Inspect this uploaded image carefully. ${
          nicheHint ? `Context niche: ${nicheHint}.` : ''
        }
Return raw JSON (no code fences) with keys:
- "title": catchy SEO article headline describing what is shown
- "pinHook": 5-word curiosity hook for a 2:3 Pinterest Pin
- "articleHtml": full humanized 700+ word SEO HTML article with <h2>, <ul>, direct answer lead, and 2 FAQ items (zero em-dashes, no "delve" or "in conclusion")
- "fbPost": engaging Facebook Page caption without links ("Read full guide in first comment 👇").`;

        const raw = await generateRawWithGemini(prompt, {
          imageBase64: { mimeType: item.mimeType, data: item.base64Data },
        });
        const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());

        const pinUrl = await renderGraphicCardToDataUrl({
          width: 1000,
          height: 1500,
          badgeText: 'ALPHA BLOGGING PIN',
          headline: parsed.pinHook || parsed.title,
          footerText: 'FULL GUIDE LINKED',
          imageDataUrl: item.previewUrl,
          accentColor: '#FFD21F',
        });

        setPhotos((prev) =>
          prev.map((p) =>
            p.id === item.id
              ? {
                  ...p,
                  title: parsed.title,
                  articleHtml: parsed.articleHtml,
                  fbCaption: parsed.fbPost,
                  pinDataUrl: pinUrl,
                  status: 'done',
                }
              : p
          )
        );
      } catch (err: any) {
        alert(`Photo #${i + 1} error: ${err.message}`);
        setPhotos((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'pending' } : p)));
        break;
      }
    }

    setIsProcessing(false);
    confetti({ particleCount: 45, spread: 65, origin: { y: 0.6 } });
  };

  const handlePublishItem = async (item: PhotoOrderItem) => {
    if (!item.articleHtml || !item.title) return;
    const creds = loadCredentials();
    try {
      if (targetCms === 'blogger') {
        const res = await publishToBlogger({
          blogId: creds.blogger.blogId,
          apiKey: creds.blogger.apiKey,
          accessToken: creds.blogger.accessToken,
          title: item.title,
          content: item.articleHtml,
        });
        setPublishLog(res.postUrl ? `✓ Published to Blogger: ${res.postUrl}` : res.message || 'Blogger payload generated');
      } else {
        const res = await publishToWordPress({
          ...creds.wordpress,
          title: item.title,
          content: item.articleHtml,
          status: 'publish',
        });
        setPublishLog(`✓ Published to WordPress: ${res.postUrl}`);
      }
    } catch (err: any) {
      setPublishLog(`✗ Publish error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="nb-card-accent p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#4ADE80] border-2 border-[#FAFAFA] flex items-center justify-center text-[#09090B]">
            <ImagePlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#FAFAFA]">
              Alpha Blogging (Photo-to-Blog + Pinterest Pin)
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Upload up to 10 pictures → Gemini Vision writes 1 SEO article per photo + 1000x1500 Pinterest Pin + Facebook Page post.
            </p>
          </div>
        </div>

        <span className="font-mono text-[10px] font-bold uppercase px-3 py-1 rounded bg-[#181822] text-[#4ADE80] border border-[#4ADE80]/50">
          {photos.length} / 10 PHOTOS QUEUED
        </span>
      </div>

      {/* Controls Bar */}
      <div className="nb-card-static p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
            Upload 1–10 Images (JPG/PNG)
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadPhotos}
            className="nb-input w-full p-2 text-xs"
          />
        </div>

        <div className="md:col-span-4">
          <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
            Niche / Angle Hint (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Cozy home office setups, DIY nail designs..."
            value={nicheHint}
            onChange={(e) => setNicheHint(e.target.value)}
            className="nb-input w-full px-3 py-2.5 text-xs"
          />
        </div>

        <div className="md:col-span-2">
          <label className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
            Target CMS
          </label>
          <select value={targetCms} onChange={(e) => setTargetCms(e.target.value as any)} className="nb-input w-full px-3 py-2.5 text-xs font-bold">
            <option value="blogger">Blogger v3</option>
            <option value="wordpress">WordPress</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            onClick={handleProcessAll}
            disabled={photos.length === 0 || isProcessing}
            className="nb-btn-yellow w-full py-2.5 text-xs flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isProcessing ? 'Inspecting...' : 'Generate All'}</span>
          </button>
        </div>
      </div>

      {publishLog && (
        <div className="p-3 rounded-lg bg-[#121218] border-2 border-[#4ADE80] font-mono text-xs text-[#4ADE80]">
          {publishLog}
        </div>
      )}

      {/* Results List */}
      <div className="grid grid-cols-1 gap-5">
        {photos.map((item, idx) => (
          <div key={item.id} className="nb-card-static p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-2 space-y-2">
              <img
                src={item.pinDataUrl || item.previewUrl}
                alt={`Upload ${idx + 1}`}
                className="w-full rounded-lg border-2 border-[#FAFAFA] object-cover max-h-56"
              />
              <div className="flex items-center justify-between gap-2">
                {item.pinDataUrl && (
                  <button
                    onClick={() => downloadDataUrl(item.pinDataUrl!, `alpha-pin-${idx + 1}.png`)}
                    className="nb-btn-dark text-[10px] px-2 py-1 flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> Pin PNG
                  </button>
                )}
                <button
                  onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== item.id))}
                  className="p-1 text-[#FF5E3A] hover:underline text-xs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#181822] border border-[#2B2B36] text-[#FFD21F]">
                  Photo #{idx + 1} · {item.status.toUpperCase()}
                </span>
                {item.status === 'done' && (
                  <button
                    onClick={() => handlePublishItem(item)}
                    className="nb-btn-yellow text-xs px-4 py-1.5 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Publish to {targetCms}
                  </button>
                )}
              </div>

              {item.status === 'done' ? (
                <div className="space-y-3">
                  <h3 className="font-display text-lg font-extrabold text-[#FAFAFA] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> {item.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded bg-[#0D0D12] border border-[#2B2B36] max-h-40 overflow-y-auto text-xs text-[#D4D4D8]">
                      <span className="font-mono text-[10px] text-[#4ADE80] block mb-1">GENERATED BLOG HTML</span>
                      <div dangerouslySetInnerHTML={{ __html: item.articleHtml || '' }} />
                    </div>
                    <div className="p-3 rounded bg-[#0D0D12] border border-[#2B2B36] text-xs text-[#D4D4D8]">
                      <span className="font-mono text-[10px] text-[#22D3EE] block mb-1">
                        FACEBOOK POST (LINK IN FIRST COMMENT)
                      </span>
                      <p className="whitespace-pre-wrap">{item.fbCaption}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#A1A1AA]">
                  {item.status === 'processing'
                    ? 'Gemini Vision is inspecting image details & synthesizing your SEO article + Pinterest Pin...'
                    : 'Ready in batch queue. Click "Generate All" above.'}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
