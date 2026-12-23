export interface ShareCardData {
  rating: number; // 1..5
  reviewerName: string;
  verse: string;
  verseRef: string;
  booksExplored: number;
  chaptersRead: number;
  worldsVisited: number;
  points: number;
}

const CARD_W = 1200;
const CARD_H = 630;

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';

function spacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number,
): number {
  // Draw letter-spaced text centered at cx; returns end x
  const chars = text.split('');
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
  return x;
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
    const rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#e8c268' : 'rgba(232,194,104,0.22)';
  ctx.fill();
  if (!filled) {
    ctx.strokeStyle = 'rgba(232,194,104,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawOpenBook(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  // Simple engraved open-book glyph
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = '#e8c268';
  ctx.fillStyle = 'rgba(232,194,104,0.12)';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(-55, -42, -95, -30);
  ctx.quadraticCurveTo(-95, 25, 0, 42);
  ctx.quadraticCurveTo(95, 25, 95, -30);
  ctx.quadraticCurveTo(55, -42, 0, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spine
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(0, 5, 0, 42);
  ctx.stroke();
  // Page lines
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = -14 + i * 13;
      ctx.beginPath();
      ctx.moveTo(side * 14, y);
      ctx.quadraticCurveTo(side * 55, y - 6, side * 82, y + 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function ratingHeadline(rating: number): string {
  if (rating >= 5) return 'A MASTERPIECE OF FAITH & CODE';
  if (rating === 4) return 'AN EXTRAORDINARY BIBLE EXPERIENCE';
  if (rating === 3) return 'A BEAUTIFUL SCRIPTURE JOURNEY';
  if (rating === 2) return 'A GROWING EXPLORATION';
  return 'AN ENCOURAGING BEGINNING';
}

export function generateShareCard(data: ShareCardData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // ---- Background: deep ink gradient with warm radial glow ----
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#100c08');
  bg.addColorStop(0.55, '#1c140d');
  bg.addColorStop(1, '#2a1d10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glow = ctx.createRadialGradient(CARD_W / 2, 180, 60, CARD_W / 2, 180, 620);
  glow.addColorStop(0, 'rgba(201,162,82,0.20)');
  glow.addColorStop(1, 'rgba(201,162,82,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ---- Double gold frame ----
  ctx.strokeStyle = 'rgba(201,162,82,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, CARD_W - 56, CARD_H - 56);
  ctx.strokeStyle = 'rgba(201,162,82,0.4)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 44, CARD_W - 88, CARD_H - 88);
  // Corner ornaments
  ctx.strokeStyle = '#c9a252';
  ctx.lineWidth = 4;
  const c = 60;
  for (const [sx, sy] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    const ox = sx === 1 ? 0 : CARD_W;
    const oy = sy === 1 ? 0 : CARD_H;
    ctx.beginPath();
    ctx.moveTo(ox + sx * c, oy + sy * 44);
    ctx.lineTo(ox + sx * 44, oy + sy * 44);
    ctx.lineTo(ox + sx * 44, oy + sy * c);
    ctx.stroke();
  }

  // ---- Brand header ----
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a252';
  ctx.font = `600 26px ${SANS}`;
  spacedText(ctx, 'B I B L E V E R S E   W O R L D', CARD_W / 2, 108, 6);

  ctx.fillStyle = 'rgba(232,220,196,0.75)';
  ctx.font = `italic 21px ${SERIF}`;
  ctx.fillText('An Immersive 3D Sanctuary of the Sixty-Six Books', CARD_W / 2, 140);

  // ---- Open book glyph ----
  drawOpenBook(ctx, CARD_W / 2, 218, 0.9);

  // ---- Stars ----
  const starY = 318;
  for (let i = 0; i < 5; i++) {
    drawStar(ctx, CARD_W / 2 - 96 + i * 48, starY, 19, i < data.rating);
  }

  // ---- Headline ----
  ctx.fillStyle = '#f3ebd9';
  ctx.font = `600 34px ${SERIF}`;
  spacedText(ctx, ratingHeadline(data.rating), CARD_W / 2, 392, 2);

  // ---- Review quote ----
  ctx.fillStyle = '#d8c8a8';
  ctx.font = `italic 24px ${SERIF}`;
  const words = `“${data.reviewerName}”`;
  ctx.fillText(words, CARD_W / 2, 436);

  ctx.fillStyle = 'rgba(216,200,168,0.85)';
  ctx.font = `italic 21px ${SERIF}`;
  ctx.fillText(
    'Walk the halls of the Grand Library, sail the Ark, stand at Calvary — and read every word.',
    CARD_W / 2,
    474,
  );

  // ---- Featured verse ----
  ctx.strokeStyle = 'rgba(201,162,82,0.5)';
  ctx.beginPath();
  ctx.moveTo(CARD_W / 2 - 300, 506);
  ctx.lineTo(CARD_W / 2 + 300, 506);
  ctx.stroke();
  ctx.fillStyle = '#e8c268';
  ctx.font = `italic 23px ${SERIF}`;
  ctx.fillText(`“${data.verse}”`, CARD_W / 2, 544);
  ctx.fillStyle = 'rgba(201,162,82,0.9)';
  ctx.font = `600 19px ${SANS}`;
  spacedText(ctx, data.verseRef.toUpperCase(), CARD_W / 2, 576, 4);

  // ---- Stats strip ----
  const stats: Array<[string, string]> = [
    ['BOOKS EXPLORED', `${data.booksExplored} / 66`],
    ['CHAPTERS READ', `${data.chaptersRead}`],
    ['WORLDS VISITED', `${data.worldsVisited}`],
    ['FAITH POINTS', `${data.points}`],
  ];
  const cellW = CARD_W / stats.length;
  ctx.font = `600 22px ${SERIF}`;
  stats.forEach(([label, value], i) => {
    const x = cellW * i + cellW / 2;
    ctx.fillStyle = '#e8c268';
    ctx.fillText(value, x, 606);
    ctx.fillStyle = 'rgba(185,163,125,0.9)';
    ctx.font = `500 14px ${SANS}`;
    spacedText(ctx, label, x, 622, 2);
    ctx.font = `600 22px ${SERIF}`;
  });

  return canvas;
}

export function shareCardToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
