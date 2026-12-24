export interface ShareCardData {
  rating: number; // 1..5
  reviewerName: string;
  customNote?: string;
  verse: string;
  verseRef: string;
  booksExplored: number;
  chaptersRead: number;
  worldsVisited: number;
  points: number;
  bgImage?: HTMLImageElement | null;
}

const CARD_W = 1200;
const CARD_H = 630;

const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const SANS = 'Inter, "Segoe UI", system-ui, sans-serif';

export function ratingHeadline(rating: number): string {
  if (rating >= 5) return 'A quiet, unforgettable way to walk through Scripture.';
  if (rating === 4) return 'A thoughtful and peaceful 3D Bible experience.';
  if (rating === 3) return 'A meaningful journey through the books of the Bible.';
  if (rating === 2) return 'A growing sanctuary for exploring Scripture.';
  return 'An encouraging first step into Scripture.';
}

function drawTrackedTextLeft(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
) {
  ctx.save();
  ctx.textAlign = 'left';
  let cursor = x;
  for (const ch of text) {
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + spacing;
  }
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = candidate;
    }
  }
  if (line) {
    const remainingIdx = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const rest = words.slice(remainingIdx).join(' ');
    let last = rest || line;
    if (ctx.measureText(last).width > maxWidth) {
      while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      last = `${last}…`;
    }
    lines.push(last);
  }
  return lines.slice(0, maxLines);
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  filled: boolean,
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#e6c26e';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(230, 194, 110, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

export function generateShareCard(data: ShareCardData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Deep espresso sanctuary canvas base
  const baseGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  baseGrad.addColorStop(0, '#120c08');
  baseGrad.addColorStop(0.55, '#19110c');
  baseGrad.addColorStop(1, '#23170e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 2. Real sanctuary photography on the right side (smoothly masked into dark espresso)
  if (data.bgImage && data.bgImage.complete && data.bgImage.naturalWidth > 0) {
    const img = data.bgImage;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const targetRatio = CARD_W / CARD_H;
    let dw = CARD_W;
    let dh = CARD_H;
    let dx = 0;
    let dy = 0;
    if (imgRatio > targetRatio) {
      dh = CARD_H;
      dw = dh * imgRatio;
      dx = CARD_W - dw + 40;
    } else {
      dw = CARD_W;
      dh = dw / imgRatio;
      dy = (CARD_H - dh) / 2;
    }
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  } else {
    // Subtle warm cathedral light beam fallback
    const glow = ctx.createRadialGradient(920, 260, 40, 920, 260, 520);
    glow.addColorStop(0, 'rgba(218, 178, 96, 0.28)');
    glow.addColorStop(1, 'rgba(218, 178, 96, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }

  // Smooth horizontal vignette so left-aligned editorial type reads with razor clarity
  const leftMask = ctx.createLinearGradient(0, 0, CARD_W, 0);
  leftMask.addColorStop(0, 'rgba(15, 10, 7, 0.96)');
  leftMask.addColorStop(0.52, 'rgba(15, 10, 7, 0.88)');
  leftMask.addColorStop(0.76, 'rgba(15, 10, 7, 0.42)');
  leftMask.addColorStop(1, 'rgba(15, 10, 7, 0.28)');
  ctx.fillStyle = leftMask;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Top & bottom subtle cinematic vignette
  const vertMask = ctx.createLinearGradient(0, 0, 0, CARD_H);
  vertMask.addColorStop(0, 'rgba(12, 8, 5, 0.55)');
  vertMask.addColorStop(0.25, 'rgba(12, 8, 5, 0)');
  vertMask.addColorStop(0.72, 'rgba(12, 8, 5, 0)');
  vertMask.addColorStop(1, 'rgba(12, 8, 5, 0.78)');
  ctx.fillStyle = vertMask;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 3. Restrained single hairline outer border (well inside canvas edges)
  ctx.strokeStyle = 'rgba(212, 175, 98, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, CARD_W - 72, CARD_H - 72);

  // 4. Left-aligned Editorial Masthead
  const padX = 84;
  ctx.save();
  ctx.translate(padX + 6, 92);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#d4af62';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  ctx.fillStyle = '#e5cfa0';
  ctx.font = `600 15px ${SANS}`;
  drawTrackedTextLeft(ctx, 'BIBLEVERSE WORLD', padX + 26, 98, 4.2);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232, 214, 178, 0.65)';
  ctx.font = `500 13px ${SANS}`;
  ctx.fillText('SCRIPTURE SANCTUARY · 3D', CARD_W - padX, 98);

  // Thin top rule
  ctx.strokeStyle = 'rgba(212, 175, 98, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, 122);
  ctx.lineTo(CARD_W - padX, 122);
  ctx.stroke();

  // 5. Crisp 5-Star Rating Row
  const starY = 178;
  for (let i = 0; i < 5; i++) {
    drawStar(ctx, padX + 12 + i * 32, starY, 11.5, i < data.rating);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(230, 194, 110, 0.85)';
  ctx.font = `500 13px ${SANS}`;
  drawTrackedTextLeft(ctx, `${data.rating}.0 / 5.0`, padX + 178, starY + 5, 1.8);

  // 6. Main Review Headline / Personal Note (clean wrapping, natural serif)
  const displayQuote = data.customNote?.trim() || ratingHeadline(data.rating);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#faf3e4';
  ctx.font = `500 44px ${SERIF}`;
  const quoteLines = wrapText(ctx, `“${displayQuote}”`, 670, 3);
  let y = 248;
  for (const line of quoteLines) {
    ctx.fillText(line, padX, y);
    y += 54;
  }

  // Reviewer attribution
  ctx.fillStyle = '#d4af62';
  ctx.font = `500 16px ${SANS}`;
  drawTrackedTextLeft(
    ctx,
    `— ${data.reviewerName.toUpperCase()}`,
    padX,
    y + 12,
    2.2,
  );

  // 7. Featured Scripture Verse (subtle left accent bar)
  const verseY = Math.max(418, y + 54);
  ctx.strokeStyle = 'rgba(212, 175, 98, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, verseY - 18);
  ctx.lineTo(padX, verseY + 34);
  ctx.stroke();

  ctx.fillStyle = 'rgba(242, 229, 203, 0.86)';
  ctx.font = `italic 23px ${SERIF}`;
  const vLines = wrapText(ctx, `“${data.verse}”`, 640, 2);
  vLines.forEach((vl, i) => {
    ctx.fillText(vl, padX + 18, verseY + i * 28);
  });

  ctx.fillStyle = '#cfa95e';
  ctx.font = `600 12px ${SANS}`;
  drawTrackedTextLeft(
    ctx,
    data.verseRef.toUpperCase(),
    padX + 18,
    verseY + vLines.length * 28 + 4,
    2.4,
  );

  // 8. Clean Bottom Hairline Stats Bar (generous padding above border!)
  const ruleY = 516;
  ctx.strokeStyle = 'rgba(212, 175, 98, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, ruleY);
  ctx.lineTo(CARD_W - padX, ruleY);
  ctx.stroke();

  const stats: Array<[string, string]> = [
    [`${data.booksExplored} / 66`, 'BOOKS EXPLORED'],
    [`${data.chaptersRead}`, 'CHAPTERS READ'],
    [`${data.worldsVisited}`, 'PLACES VISITED'],
    [`${data.points}`, 'POINTS'],
  ];

  let sx = padX;
  stats.forEach(([value, label], idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#faf2e2';
    ctx.font = `600 28px ${SERIF}`;
    ctx.fillText(value, sx, 554);

    ctx.fillStyle = 'rgba(198, 179, 146, 0.78)';
    ctx.font = `500 11px ${SANS}`;
    drawTrackedTextLeft(ctx, label, sx, 574, 1.8);

    sx += idx === 0 ? 195 : 170;
  });

  // Domain stamp aligned cleanly on bottom right
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(218, 198, 158, 0.68)';
  ctx.font = `500 12px ${SANS}`;
  ctx.fillText('scripture-sanctuary-3d.vercel.app', CARD_W - padX, 560);

  return canvas;
}

export function shareCardToBlob(
  canvas: HTMLCanvasElement,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
