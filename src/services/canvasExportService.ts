/**
 * Shared HTML5 Canvas Graphic Renderer
 * Powers 1000x1500 Pinterest Pins, 1080x1350 Carousels, News Hook Cards, and X Quote Cards cleanly.
 */

export interface RenderCardOptions {
  width: number;
  height: number;
  badgeText?: string;
  headline: string;
  subline?: string;
  footerText?: string;
  bgColor?: string;
  accentColor?: string;
  imageDataUrl?: string;
  slideCounter?: string;
}

const wrapCanvasLines = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
};

export const renderGraphicCardToDataUrl = async (opts: RenderCardOptions): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const bg = opts.bgColor || '#09090B';
  const accent = opts.accentColor || '#FFD21F';

  // 1. Background Fill + Optional Photo Cover
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, opts.width, opts.height);

  if (opts.imageDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.max(opts.width / img.width, opts.height / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (opts.width - w) / 2, (opts.height - h) / 2, w, h);
        // Dark contrast scrim for sharp brutalist typography legibility
        ctx.fillStyle = 'rgba(9, 9, 11, 0.58)';
        ctx.fillRect(0, 0, opts.width, opts.height);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = opts.imageDataUrl!;
    });
  } else {
    // Subtle Neo-Brutalist grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    const step = Math.round(opts.width / 12);
    for (let x = 0; x < opts.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, opts.height);
      ctx.stroke();
    }
    for (let y = 0; y < opts.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(opts.width, y);
      ctx.stroke();
    }
  }

  // 2. Hard Brutalist Outer Frame
  const pad = Math.round(opts.width * 0.055);
  ctx.strokeStyle = '#FAFAFA';
  ctx.lineWidth = Math.max(4, Math.round(opts.width * 0.006));
  ctx.strokeRect(pad, pad, opts.width - pad * 2, opts.height - pad * 2);

  // 3. Top Badge & Slide Counter
  let cursorY = pad + Math.round(opts.height * 0.08);
  if (opts.badgeText) {
    const fontSize = Math.round(opts.width * 0.032);
    ctx.font = `800 ${fontSize}px monospace`;
    const badgeW = Math.min(opts.width - pad * 4, ctx.measureText(opts.badgeText.toUpperCase()).width + 44);
    const badgeH = fontSize + 24;

    ctx.fillStyle = accent;
    ctx.fillRect(pad + 36, cursorY, badgeW, badgeH);
    ctx.strokeStyle = '#FAFAFA';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad + 36, cursorY, badgeW, badgeH);

    ctx.fillStyle = '#09090B';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.badgeText.toUpperCase(), pad + 58, cursorY + badgeH / 2 + 1);
  }

  if (opts.slideCounter) {
    ctx.font = `800 ${Math.round(opts.width * 0.035)}px monospace`;
    ctx.fillStyle = '#FAFAFA';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.slideCounter, opts.width - pad - 36, cursorY + 24);
    ctx.textAlign = 'left';
  }

  // 4. Headline Card Box in Center
  const headlineSize = Math.round(opts.width * 0.068);
  ctx.font = `800 ${headlineSize}px sans-serif`;
  const maxTextWidth = opts.width - pad * 2 - 90;
  const lines = wrapCanvasLines(ctx, opts.headline, maxTextWidth).slice(0, 5);

  const boxY = Math.round(opts.height * 0.34);
  const lineH = headlineSize * 1.24;
  const boxH = lines.length * lineH + (opts.subline ? 130 : 80);

  // Offset Shadow
  ctx.fillStyle = accent;
  ctx.fillRect(pad + 42, boxY + 10, opts.width - pad * 2 - 74, boxH);

  // Foreground Mat
  ctx.fillStyle = '#121218';
  ctx.fillRect(pad + 32, boxY, opts.width - pad * 2 - 74, boxH);
  ctx.strokeStyle = '#FAFAFA';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad + 32, boxY, opts.width - pad * 2 - 74, boxH);

  ctx.fillStyle = '#FAFAFA';
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => {
    ctx.fillText(line, pad + 64, boxY + 38 + i * lineH);
  });

  if (opts.subline) {
    const subSize = Math.round(opts.width * 0.034);
    ctx.font = `600 ${subSize}px sans-serif`;
    ctx.fillStyle = '#A1A1AA';
    const subLines = wrapCanvasLines(ctx, opts.subline, maxTextWidth).slice(0, 2);
    subLines.forEach((sl, j) => {
      ctx.fillText(sl, pad + 64, boxY + 48 + lines.length * lineH + j * (subSize * 1.3));
    });
  }

  // 5. Footer Watermark / Custom Site Bar
  if (opts.footerText) {
    ctx.font = `700 ${Math.round(opts.width * 0.03)}px monospace`;
    ctx.fillStyle = accent;
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.footerText, pad + 36, opts.height - pad - 32);
  }

  return canvas.toDataURL('image/png');
};

export const downloadDataUrl = (dataUrl: string, filename: string) => {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
};
