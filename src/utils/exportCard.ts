import { FOIL_FINISHES, PAPER_STOCKS, STUDIO_THEMES } from '../data/atelierData';
import type { GreetingCardData, StudioThemeId } from '../types';

function resolveCanvasSafeImageUrl(url: string): string {
  if (url.startsWith('data:') || url.startsWith('/')) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'lh3.googleusercontent.com') {
      return `/api/proxy-image?url=${encodeURIComponent(url)}`;
    }
  } catch {
    return url;
  }
  return url;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export async function exportCardAsPng(
  card: GreetingCardData,
  side: 'front' | 'inside' | 'bifold' = 'front',
  themeId: StudioThemeId = 'cream'
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const theme = STUDIO_THEMES[themeId] ?? STUDIO_THEMES.cream;
  const paper = PAPER_STOCKS[card.paperStock] ?? PAPER_STOCKS['cotton-300'];
  const foil = FOIL_FINISHES[card.foilFinish] ?? FOIL_FINISHES.gold;

  const isBifoldSpread = side === 'bifold';
  const width = isBifoldSpread ? 2200 : 1200;
  const height = isBifoldSpread ? 1500 : 1600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  const paperBgHex =
    themeId === 'cream' ? paper.bgHex : theme.canvasPaperHex;

  // Paper base fill
  ctx.fillStyle = paperBgHex;
  ctx.fillRect(0, 0, width, height);

  // Subtle tactile cotton fiber dots
  ctx.fillStyle =
    themeId === 'midnight'
      ? 'rgba(223, 180, 100, 0.045)'
      : 'rgba(98, 91, 79, 0.035)';
  for (let y = 16; y < height; y += 26) {
    for (let x = 16; x < width; x += 26) {
      if ((x + y) % 52 === 0) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const accentHex =
    themeId === 'midnight' && card.foilFinish === 'blind'
      ? '#dfb464'
      : foil.accentHex;

  // Fine letterpress outer border
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = themeId === 'midnight' ? 0.42 : 0.3;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 24);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (side === 'front') {
    const artX = 68;
    const artY = 68;
    const artW = width - 136;
    const artH = 910;

    ctx.save();
    drawRoundedRect(ctx, artX, artY, artW, artH, 24);
    ctx.clip();

    try {
      const safeSrc = resolveCanvasSafeImageUrl(card.artworkUrl);
      const img = await loadImage(safeSrc);
      const scale = Math.max(artW / img.width, artH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = artX + (artW - drawW) / 2;
      const dy = artY + (artH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } catch {
      const grad = ctx.createLinearGradient(artX, artY, artX, artY + artH);
      grad.addColorStop(0, theme.envelopeFlapBg);
      grad.addColorStop(1, theme.envelopeBodyBg);
      ctx.fillStyle = grad;
      ctx.fillRect(artX, artY, artW, artH);
    }

    const fadeGrad = ctx.createLinearGradient(0, artY + artH - 220, 0, artY + artH);
    fadeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fadeGrad.addColorStop(1, paperBgHex);
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(artX, artY + artH - 220, artW, 220);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`TO ${(card.recipient || 'A DEAR FRIEND').toUpperCase()}`, width / 2, 1055);

    ctx.fillStyle = theme.canvasInkHex;
    ctx.font = '600 58px "Playfair Display", Georgia, serif';
    const headlineLines = wrapText(ctx, card.headline, width - 190).slice(0, 2);
    let cursorY = 1135;
    for (const line of headlineLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 70;
    }

    ctx.fillStyle = theme.canvasMutedHex;
    ctx.font = card.handLettered
      ? 'italic 400 32px "Playfair Display", Georgia, serif'
      : '400 29px "Plus Jakarta Sans", sans-serif';
    const quoteText = `“${card.message.replace(/^[“"]|[”"]$/g, '')}”`;
    const quoteLines = wrapText(ctx, quoteText, width - 220).slice(0, 4);
    cursorY += 22;
    for (const line of quoteLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 46;
    }

    const sigY = 1480;
    ctx.fillStyle = accentHex;
    ctx.font = 'italic 500 32px "Playfair Display", Georgia, serif';
    const sigText = card.closingSignature || `Always yours, ${card.sender || 'Julian'}`;
    const sigWidth = ctx.measureText(sigText).width;
    ctx.fillText(sigText, width / 2, sigY);

    ctx.strokeStyle = theme.canvasRuleHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - sigWidth / 2 - 78, sigY - 10);
    ctx.lineTo(width / 2 - sigWidth / 2 - 22, sigY - 10);
    ctx.moveTo(width / 2 + sigWidth / 2 + 22, sigY - 10);
    ctx.lineTo(width / 2 + sigWidth / 2 + 78, sigY - 10);
    ctx.stroke();
  } else if (side === 'bifold') {
    // Center vertical fold crease shadow
    const midX = width / 2;
    const creaseGrad = ctx.createLinearGradient(midX - 42, 0, midX + 42, 0);
    creaseGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    creaseGrad.addColorStop(0.5, themeId === 'midnight' ? 'rgba(0,0,0,0.42)' : 'rgba(60, 45, 35, 0.14)');
    creaseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = creaseGrad;
    ctx.fillRect(midX - 42, 44, 84, height - 88);

    // Left panel: artwork miniature medallion & front headline
    const leftCenter = width * 0.25;
    const thumbW = 640;
    const thumbH = 740;
    const thumbX = leftCenter - thumbW / 2;
    const thumbY = 170;

    ctx.save();
    drawRoundedRect(ctx, thumbX, thumbY, thumbW, thumbH, 22);
    ctx.clip();
    try {
      const safeSrc = resolveCanvasSafeImageUrl(card.artworkUrl);
      const img = await loadImage(safeSrc);
      const scale = Math.max(thumbW / img.width, thumbH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(
        img,
        thumbX + (thumbW - drawW) / 2,
        thumbY + (thumbH - drawH) / 2,
        drawW,
        drawH
      );
    } catch {
      ctx.fillStyle = theme.envelopeBodyBg;
      ctx.fillRect(thumbX, thumbY, thumbW, thumbH);
    }
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.occasion.toUpperCase(), leftCenter, 1005);

    ctx.fillStyle = theme.canvasInkHex;
    ctx.font = '600 46px "Playfair Display", Georgia, serif';
    const leftHeadLines = wrapText(ctx, card.headline, 760).slice(0, 2);
    let ly = 1085;
    for (const line of leftHeadLines) {
      ctx.fillText(line, leftCenter, ly);
      ly += 58;
    }

    ctx.fillStyle = theme.canvasMutedHex;
    ctx.font = 'italic 400 28px "Playfair Display", Georgia, serif';
    const leftQuoteLines = wrapText(
      ctx,
      `“${card.message.replace(/^[“"]|[”"]$/g, '')}”`,
      740
    ).slice(0, 3);
    ly += 16;
    for (const line of leftQuoteLines) {
      ctx.fillText(line, leftCenter, ly);
      ly += 42;
    }

    // Right panel: Full inside heartfelt letter
    const rightCenter = width * 0.75;
    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`ATELIER ${theme.englishName.toUpperCase()} EDITION`, rightCenter, 220);

    ctx.fillStyle = theme.canvasInkHex;
    ctx.font = '500 46px "Playfair Display", Georgia, serif';
    ctx.fillText(`Dearest ${card.recipient || 'Friend'},`, rightCenter, 340);

    ctx.fillStyle = theme.canvasMutedHex;
    ctx.font = card.handLettered
      ? 'italic 400 34px "Playfair Display", Georgia, serif'
      : '400 30px "Plus Jakarta Sans", sans-serif';
    const bodyLines = wrapText(ctx, card.insideMessage, 780);
    let ry = 460;
    for (const line of bodyLines.slice(0, 12)) {
      ctx.fillText(line, rightCenter, ry);
      ry += 56;
    }

    ctx.fillStyle = accentHex;
    ctx.font = 'italic 600 38px "Playfair Display", Georgia, serif';
    ctx.fillText(card.closingSignature, rightCenter, Math.min(height - 200, ry + 100));

    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${paper.label.toUpperCase()}  ·  ${foil.label.toUpperCase()}`,
      rightCenter,
      height - 105
    );
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.occasion.toUpperCase(), width / 2, 220);

    ctx.fillStyle = theme.canvasInkHex;
    ctx.font = '500 44px "Playfair Display", Georgia, serif';
    ctx.fillText(`Dearest ${card.recipient || 'Friend'},`, width / 2, 330);

    ctx.fillStyle = theme.canvasMutedHex;
    ctx.font = card.handLettered
      ? 'italic 400 36px "Playfair Display", Georgia, serif'
      : '400 32px "Plus Jakarta Sans", sans-serif';
    const bodyLines = wrapText(ctx, card.insideMessage, width - 240);
    let y = 450;
    for (const line of bodyLines.slice(0, 14)) {
      ctx.fillText(line, width / 2, y);
      y += 58;
    }

    ctx.fillStyle = accentHex;
    ctx.font = 'italic 600 38px "Playfair Display", Georgia, serif';
    ctx.fillText(card.closingSignature, width / 2, Math.min(height - 230, y + 110));

    ctx.fillStyle = theme.canvasEyebrowHex;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `ATELIER LETTERPRESS STUDIO  ·  ${paper.label.toUpperCase()}`,
      width / 2,
      height - 110
    );
  }

  const dataUrl = canvas.toDataURL('image/png');
  const slug = (card.recipient || 'atelier-card')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `buu-thiep-${slug}-${themeId}-${side}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
