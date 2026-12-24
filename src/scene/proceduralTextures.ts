import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(
  width: number,
  height: number,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getMarbleFloorTexture(): THREE.CanvasTexture {
  const key = 'marble_floor_v2';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#ddd1ba';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const size = 512 / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const dark = (x + y) % 2 === 1;
      ctx.fillStyle = dark ? '#cabaa0' : '#e6dcc8';
      ctx.fillRect(x * size, y * size, size, size);

      ctx.strokeStyle = dark
        ? 'rgba(116, 90, 58, 0.16)'
        : 'rgba(155, 128, 90, 0.16)';
      ctx.lineWidth = 1.5;
      for (let v = 0; v < 5; v++) {
        ctx.beginPath();
        let px = x * size + ((v * 31 + x * 23) % size);
        let py = y * size;
        ctx.moveTo(px, py);
        for (let step = 1; step <= 5; step++) {
          px += Math.sin(step * 1.4 + v + x) * 18;
          py = y * size + (step / 5) * size;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(176, 139, 68, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x * size + 6, y * size + 6, size - 12, size - 12);

      ctx.strokeStyle = 'rgba(64, 46, 28, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * size + 1, y * size + 1, size - 2, size - 2);
    }
  }

  return finalizeTexture(key, canvas, 11, 13);
}

export function getMarbleCompassTexture(): THREE.CanvasTexture {
  const key = 'marble_compass_inlay';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fillStyle = '#291c14';
  ctx.fill();

  [244, 224, 178, 112].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? '#cfa857' : '#967237';
    ctx.lineWidth = i === 0 ? 6 : 3;
    ctx.stroke();
  });

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -218);
    ctx.lineTo(24, -108);
    ctx.lineTo(0, 0);
    ctx.lineTo(-24, -108);
    ctx.closePath();
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(207, 168, 87, 0.72)' : 'rgba(232, 217, 187, 0.45)';
    ctx.fill();
    ctx.restore();
  }

  return finalizeTexture(key, canvas, 1, 1);
}

export function getWalnutWoodTexture(): THREE.CanvasTexture {
  const key = 'walnut_wood';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#2f1f16';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 256;
    const shade = (i % 7) * 3;
    ctx.strokeStyle = `rgba(${62 + shade}, ${40 + shade}, ${26 + shade}, 0.36)`;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 4, 170, y - Math.cos(i) * 4, 256, y);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 2, 2);
}

export function getLeatherBoardTexture(): THREE.CanvasTexture {
  const key = 'leather_board';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(128, 128);
  ctx.fillStyle = '#472b1e';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = (i * 53) % 128;
    const y = (i * 97) % 128;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 225, 180, 0.05)' : 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeTexture(key, canvas, 1, 1);
}

export function getPaperEdgesTexture(): THREE.CanvasTexture {
  const key = 'paper_edges';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(128, 128);
  ctx.fillStyle = '#e7dac0';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 3) {
    ctx.fillStyle =
      x % 6 === 0 ? 'rgba(130, 102, 60, 0.22)' : 'rgba(255, 248, 232, 0.35)';
    ctx.fillRect(x, 0, 1, 128);
  }
  return finalizeTexture(key, canvas, 1, 1);
}

export function getLimestoneTexture(): THREE.CanvasTexture {
  const key = 'limestone';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#cbbba1';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  const cols = 4;
  const colW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const shade = ((r * 13 + c * 7) % 14) - 7;
      ctx.fillStyle = `rgb(${202 + shade}, ${186 + shade}, ${160 + shade})`;
      ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  ctx.strokeStyle = 'rgba(108, 90, 66, 0.26)';
  ctx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * rowH);
    ctx.lineTo(512, r * rowH);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 6, 4);
}

export function getStainedGlassTexture(): THREE.CanvasTexture {
  const key = 'stained_glass_v2';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#f0ca75');
  grad.addColorStop(0.35, '#cf9448');
  grad.addColorStop(0.7, '#5a7894');
  grad.addColorStop(1, '#394c5f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 5;
  const cellW = 64;
  const cellH = 64;
  for (let y = 0; y < 512; y += cellH) {
    for (let x = 0; x < 256; x += cellW) {
      ctx.fillStyle =
        (x / cellW + y / cellH) % 2 === 0
          ? 'rgba(244, 208, 128, 0.4)'
          : 'rgba(148, 70, 52, 0.3)';
      ctx.beginPath();
      ctx.moveTo(x + cellW / 2, y);
      ctx.lineTo(x + cellW, y + cellH / 2);
      ctx.lineTo(x + cellW / 2, y + cellH);
      ctx.lineTo(x, y + cellH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(248, 224, 158, 0.9)';
  ctx.beginPath();
  ctx.arc(128, 118, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#734e23';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 82);
  ctx.lineTo(128, 154);
  ctx.moveTo(96, 118);
  ctx.lineTo(160, 118);
  ctx.stroke();

  return finalizeTexture(key, canvas, 1, 1);
}

export function getRoseWindowTexture(): THREE.CanvasTexture {
  const key = 'rose_window_v2';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#19120d';
  ctx.fillRect(0, 0, 512, 512);

  const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 244);
  grad.addColorStop(0, '#fff4cf');
  grad.addColorStop(0.24, '#e6b85c');
  grad.addColorStop(0.55, '#a8513c');
  grad.addColorStop(0.82, '#4d6f8c');
  grad.addColorStop(1, '#263647');

  ctx.beginPath();
  ctx.arc(256, 256, 244, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // 12 stained-glass lancet petals with clean outer medallions
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(a);

    // Subtle colored stained-glass wedge
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -236);
    ctx.lineTo(42, -236);
    ctx.closePath();
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(246, 208, 125, 0.28)' : 'rgba(138, 66, 56, 0.28)';
    ctx.fill();

    // Radial stone rib
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -242);
    ctx.strokeStyle = '#1d150f';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Outer trefoil medallion between ribs
    ctx.save();
    ctx.rotate(Math.PI / 12);
    ctx.beginPath();
    ctx.arc(0, -200, 22, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(248, 222, 150, 0.65)' : 'rgba(182, 94, 72, 0.6)';
    ctx.fill();
    ctx.strokeStyle = '#1d150f';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Concentric stone rings
  [242, 168, 102, 42].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#1b140f';
    ctx.lineWidth = idx === 0 ? 10 : 7;
    ctx.stroke();
  });

  // Inner golden sun medallion
  ctx.beginPath();
  ctx.arc(256, 256, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#fce8b0';
  ctx.fill();

  return finalizeTexture(key, canvas, 1, 1);
}

export function getIlluminatedPageTexture(): THREE.CanvasTexture {
  const key = 'illuminated_page';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 384);
  ctx.fillStyle = '#f3e7cf';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#b98f3f';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 348);

  const crease = ctx.createLinearGradient(240, 0, 272, 0);
  crease.addColorStop(0, 'rgba(60,40,20,0)');
  crease.addColorStop(0.5, 'rgba(60,40,20,0.32)');
  crease.addColorStop(1, 'rgba(60,40,20,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(240, 0, 32, 384);

  ctx.fillStyle = '#7e2a25';
  ctx.fillRect(42, 46, 54, 54);
  ctx.strokeStyle = '#d1a84f';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 46, 54, 54);
  ctx.fillStyle = '#f8e6ba';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('I', 62, 86);

  ctx.fillStyle = '#332419';
  for (let row = 0; row < 14; row++) {
    const y = 58 + row * 20;
    const leftStart = row < 3 ? 106 : 42;
    ctx.fillRect(leftStart, y, 224 - leftStart, 4);
    ctx.fillRect(284, y, 186 - (row % 3) * 14, 4);
  }

  return finalizeTexture(key, canvas, 1, 1);
}

export function getBannerTexture(
  title: string,
  subtitle: string,
): THREE.CanvasTexture {
  const key = `banner:${title}:${subtitle}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#3d1c18';
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#d4af5c';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 484);
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 464);

  ctx.beginPath();
  ctx.arc(128, 130, 44, 0, Math.PI * 2);
  ctx.strokeStyle = '#e0be6f';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(128, 98);
  ctx.lineTo(128, 162);
  ctx.moveTo(104, 122);
  ctx.lineTo(152, 122);
  ctx.stroke();

  ctx.fillStyle = '#f5e7ca';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 255);

  ctx.fillStyle = '#dec075';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(subtitle, 128, 295);

  return finalizeTexture(key, canvas, 1, 1);
}

export function getSignageTexture(
  title: string,
  subtitle?: string,
): THREE.CanvasTexture {
  const key = `sign:${title}:${subtitle ?? ''}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 128);
  ctx.fillStyle = '#1b130e';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#d4af5c';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.strokeStyle = 'rgba(212, 175, 92, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, 484, 100);

  ctx.fillStyle = '#f6ebd6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(title, 256, subtitle ? 56 : 74);

  if (subtitle) {
    ctx.fillStyle = '#d8b464';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(subtitle, 256, 92);
  }

  return finalizeTexture(key, canvas, 1, 1);
}

export interface BookCoverTextureOptions {
  testament?: 'OT' | 'NT';
  category?: string;
  chapters?: number;
  selectedChapter?: number;
  description?: string;
  translationShort?: string;
}

export function getBookCoverTexture(
  title: string,
  osis: string,
  baseColor: string,
  _discovered: boolean,
  opts?: BookCoverTextureOptions,
): THREE.CanvasTexture {
  const ch = opts?.selectedChapter ?? 1;
  const tr = opts?.translationShort ?? '';
  const key = `book_v3:${osis}:${baseColor}:${ch}:${tr}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const W = 512;
  const H = 640;
  const [canvas, ctx] = createCanvas(W, H);

  // Diagonal rich mahogany-leather gradient matching InteractiveClosedBookCover
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, baseColor);
  bg.addColorStop(0.58, '#24120c');
  bg.addColorStop(1, '#160a06');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Warm sanctuary center vignette glow
  const glow = ctx.createRadialGradient(
    W * 0.48,
    H * 0.44,
    24,
    W * 0.48,
    H * 0.44,
    W * 0.56,
  );
  glow.addColorStop(0, 'rgba(255, 224, 155, 0.14)');
  glow.addColorStop(0.45, 'rgba(212, 175, 92, 0.04)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Fine leather grain texture
  for (let i = 0; i < 640; i++) {
    const x = (i * 89) % W;
    const y = (i * 137) % H;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 232, 180, 0.03)' : 'rgba(0, 0, 0, 0.09)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Left spine hinge channel & 5 raised leather cord bands
  const spineW = 34;
  const spineGrad = ctx.createLinearGradient(0, 0, spineW, 0);
  spineGrad.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
  spineGrad.addColorStop(0.7, 'rgba(92, 54, 34, 0.25)');
  spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, spineW, H);
  ctx.fillStyle = 'rgba(212, 175, 92, 0.26)';
  ctx.fillRect(spineW, 0, 1.5, H);

  [0.13, 0.31, 0.5, 0.69, 0.87].forEach((pct) => {
    const cy = Math.round(H * pct);
    ctx.fillStyle = 'rgba(27, 14, 9, 0.85)';
    ctx.fillRect(0, cy - 5, spineW, 10);
    ctx.fillStyle = 'rgba(201, 162, 82, 0.45)';
    ctx.fillRect(0, cy - 5, spineW, 1.5);
    ctx.fillRect(0, cy + 4, spineW, 1.5);
  });

  // Outer brass border & double antique-gold ornamental frame
  ctx.strokeStyle = '#966e30';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  ctx.strokeStyle = 'rgba(212, 175, 92, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.strokeStyle = 'rgba(212, 175, 92, 0.3)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // Brass L-shaped corner clasps
  const cornerLen = 22;
  const drawCorner = (cx: number, cy: number, sx: number, sy: number) => {
    ctx.strokeStyle = '#e7c774';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + sx * cornerLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * cornerLen);
    ctx.stroke();
  };
  drawCorner(18, 18, 1, 1);
  drawCorner(W - 18, 18, -1, 1);
  drawCorner(18, H - 18, 1, -1);
  drawCorner(W - 18, H - 18, -1, -1);

  // Right fore-edge brass clasp latch
  const latchGrad = ctx.createLinearGradient(0, H / 2 - 32, 0, H / 2 + 32);
  latchGrad.addColorStop(0, '#9c7333');
  latchGrad.addColorStop(0.5, '#d9b45e');
  latchGrad.addColorStop(1, '#876026');
  ctx.fillStyle = latchGrad;
  ctx.fillRect(W - 12, H / 2 - 30, 12, 60);
  ctx.strokeStyle = 'rgba(235, 200, 118, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(W - 12, H / 2 - 30, 12, 60);

  // Top Header Stamps
  const cx = W * 0.52;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(222, 192, 119, 0.88)';
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  const topLabel = opts?.translationShort
    ? `SACRED SCRIPTURE · ${opts.translationShort.toUpperCase()}`
    : 'SACRED SCRIPTURE';
  ctx.fillText(topLabel, cx, 78);

  if (opts?.testament || opts?.category) {
    ctx.fillStyle = 'rgba(207, 168, 87, 0.66)';
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    const testLabel =
      opts.testament === 'NT' ? 'NEW TESTAMENT' : 'OLD TESTAMENT';
    ctx.fillText(
      opts.category ? `${testLabel} · ${opts.category.toUpperCase()}` : testLabel,
      cx,
      100,
    );
  }

  // Center Gold-Foil Crest & Maltese Cross
  const crestY = 232;
  ctx.fillStyle = 'rgba(212, 175, 92, 0.5)';
  ctx.fillRect(cx - 72, crestY, 44, 1.5);
  ctx.fillRect(cx + 28, crestY, 44, 1.5);

  ctx.beginPath();
  ctx.arc(cx, crestY, 17, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(43, 21, 14, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 92, 0.68)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#ebd088';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('✠', cx, crestY + 5);

  // "THE BOOK OF" + Gold Embossed Serif Book Name
  ctx.fillStyle = 'rgba(207, 168, 87, 0.8)';
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  ctx.fillText('THE BOOK OF', cx, 278);

  const upperTitle = title.toUpperCase();
  ctx.fillStyle = '#f5dfab';
  const titleFontSize =
    upperTitle.length > 13 ? 34 : upperTitle.length > 9 ? 40 : 46;
  ctx.font = `600 ${titleFontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(upperTitle, cx, 326, W - 116);

  if (opts?.chapters) {
    ctx.fillStyle = 'rgba(212, 175, 92, 0.82)';
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText(
      `CHAPTER ${ch}  ·  ${opts.chapters} ${opts.chapters === 1 ? 'CHAPTER' : 'CHAPTERS'}`,
      cx,
      362,
    );
  } else {
    ctx.fillStyle = '#d4af5c';
    ctx.fillRect(cx - 52, 354, 104, 1.5);
  }

  // Brief italic subtitle description inside cover cartouche
  if (opts?.description) {
    ctx.fillStyle = 'rgba(230, 213, 178, 0.76)';
    ctx.font = 'italic 16px "Cormorant Garamond", Georgia, serif';
    const words = opts.description.split(/\s+/);
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > W - 148 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    lines.slice(0, 3).forEach((ln, idx) => {
      ctx.fillText(ln, cx, 404 + idx * 23);
    });
  }

  // Lower Sanctuary Edition medallion stamp matching InteractiveClosedBookCover
  ctx.strokeStyle = 'rgba(212, 175, 92, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(cx - 88, 534, 176, 36);
  ctx.fillStyle = 'rgba(212, 175, 92, 0.14)';
  ctx.fillRect(cx - 88, 534, 176, 36);
  ctx.fillStyle = '#f2dcab';
  ctx.font = '600 11px Inter, system-ui, sans-serif';
  ctx.fillText('SANCTUARY EDITION', cx, 556);

  return finalizeTexture(key, canvas, 1, 1);
}

export function getGrassStoneTexture(): THREE.CanvasTexture {
  const key = 'eden_grass';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#385431';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(98, 134, 72, 0.32)' : 'rgba(34, 52, 28, 0.35)';
    ctx.fillRect(x, y, 3, 5);
  }
  return finalizeTexture(key, canvas, 14, 14);
}

export interface SpineAtlasSpec {
  id: string;
  spineTitle: string;
  chapterBadge?: string;
  translationShort: string;
  translationColor: string;
  leatherColor: string;
}

export interface SpineAtlasBundle {
  textures: THREE.CanvasTexture[];
  slotMap: Map<
    string,
    { atlasIndex: number; u0: number; v0: number; u1: number; v1: number }
  >;
}

const ATLAS_COLS = 16;
const ATLAS_ROWS = 8;
const SLOTS_PER_ATLAS = ATLAS_COLS * ATLAS_ROWS;
const CELL_W = 128;
const CELL_H = 256;

const atlasBundleCache = new Map<string, SpineAtlasBundle>();

export function buildSpineAtlases(
  specs: SpineAtlasSpec[],
  halfRes = false,
): SpineAtlasBundle {
  const cacheKey = `${specs.length}:${halfRes ? 'low' : 'hi'}`;
  const cached = atlasBundleCache.get(cacheKey);
  if (cached) return cached;

  const scale = halfRes ? 0.5 : 1;
  const cw = CELL_W * scale;
  const ch = CELL_H * scale;
  const texW = ATLAS_COLS * cw;
  const texH = ATLAS_ROWS * ch;

  const textures: THREE.CanvasTexture[] = [];
  const slotMap = new Map<
    string,
    { atlasIndex: number; u0: number; v0: number; u1: number; v1: number }
  >();

  const totalAtlases = Math.max(1, Math.ceil(specs.length / SLOTS_PER_ATLAS));

  for (let a = 0; a < totalAtlases; a++) {
    const [canvas, ctx] = createCanvas(texW, texH);
    ctx.fillStyle = '#241811';
    ctx.fillRect(0, 0, texW, texH);

    const slice = specs.slice(a * SLOTS_PER_ATLAS, (a + 1) * SLOTS_PER_ATLAS);
    slice.forEach((spec, idx) => {
      const col = idx % ATLAS_COLS;
      const row = Math.floor(idx / ATLAS_COLS);
      const x0 = col * cw;
      const y0 = row * ch;

      const grad = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
      grad.addColorStop(0, '#140c08');
      grad.addColorStop(0.18, spec.leatherColor);
      grad.addColorStop(0.5, spec.leatherColor);
      grad.addColorStop(0.84, spec.leatherColor);
      grad.addColorStop(1, '#120a07');
      ctx.fillStyle = grad;
      ctx.fillRect(x0, y0, cw, ch);

      ctx.fillStyle = 'rgba(255, 240, 200, 0.08)';
      ctx.fillRect(x0 + cw * 0.34, y0, cw * 0.24, ch);

      [0.09, 0.2, 0.78, 0.89].forEach((ry) => {
        const y = y0 + ch * ry;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(x0 + 4 * scale, y - 3 * scale, cw - 8 * scale, 6 * scale);
        ctx.fillStyle = '#d4af5c';
        ctx.fillRect(
          x0 + 6 * scale,
          y - 1.2 * scale,
          cw - 12 * scale,
          2.4 * scale,
        );
      });

      ctx.save();
      ctx.translate(x0 + cw * 0.5, y0 + ch * 0.49);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#f8ebd0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(16 * scale)}px Georgia, serif`;
      const label = spec.chapterBadge
        ? `${spec.spineTitle} ${spec.chapterBadge}`
        : spec.spineTitle;
      ctx.fillText(label.slice(0, 15), 0, 0, ch * 0.5);
      ctx.restore();

      ctx.fillStyle = spec.translationColor;
      ctx.fillRect(
        x0 + 18 * scale,
        y0 + ch * 0.815,
        cw - 36 * scale,
        ch * 0.055,
      );
      ctx.fillStyle = '#140d09';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.round(11 * scale)}px sans-serif`;
      ctx.fillText(spec.translationShort, x0 + cw * 0.5, y0 + ch * 0.844);

      const padU = 1 / texW;
      const padV = 1 / texH;
      const u0 = x0 / texW + padU;
      const u1 = (x0 + cw) / texW - padU;
      const v1 = 1 - y0 / texH - padV;
      const v0 = 1 - (y0 + ch) / texH + padV;

      slotMap.set(spec.id, { atlasIndex: a, u0, v0, u1, v1 });
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    textures.push(tex);
  }

  const bundle = { textures, slotMap };
  atlasBundleCache.set(cacheKey, bundle);
  return bundle;
}

export function getParadiseVaultTexture(
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  const key = `paradise_vault:${repeatX}:${repeatY}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  // Warm alabaster-ivory plaster frame base
  ctx.fillStyle = '#ddd0b6';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 4;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * rh;

      // Stepped coffer shadow & outer molding
      ctx.fillStyle = '#c4b393';
      ctx.fillRect(x + 6, y + 6, cw - 12, rh - 12);

      // Soft celestial dawn-sky fresco panel inside each coffer
      const grad = ctx.createRadialGradient(
        x + cw / 2,
        y + rh / 2,
        4,
        x + cw / 2,
        y + rh / 2,
        cw * 0.45,
      );
      grad.addColorStop(0, '#eef3f5');
      grad.addColorStop(0.55, '#9ab2c2');
      grad.addColorStop(1, '#587185');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 14, y + 14, cw - 28, rh - 28);

      // Gold leaf coffer border
      ctx.strokeStyle = '#d6b05c';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 14, y + 14, cw - 28, rh - 28);

      // Centered golden 8-petal rosette
      const cx = x + cw / 2;
      const cy = y + rh / 2;
      ctx.save();
      ctx.translate(cx, cy);
      for (let p = 0; p < 8; p++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -14, 4.5, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(243, 214, 138, 0.9)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3cf';
      ctx.fill();
      ctx.restore();
    }
  }

  return finalizeTexture(key, canvas, repeatX, repeatY);
}

export function getParadiseDomeTexture(): THREE.CanvasTexture {
  const key = 'paradise_dome';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(1024, 512);
  // Vertical gradient: bottom = drum cornice (Y=512), top = oculus zenith (Y=0)
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#fff4d4'); // heavenly golden oculus radiance
  bg.addColorStop(0.28, '#eed7a3'); // dawn amber glow
  bg.addColorStop(0.62, '#87a2b5'); // serene paradise sky blue
  bg.addColorStop(1, '#587185'); // deeper architectural vault base
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // 12 vertical gilded dome ribs & coffered celestial rows
  const cols = 12;
  const cw = 1024 / cols;
  const rows = 4;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * rh;

      // Subtle coffered inner frame
      ctx.strokeStyle = 'rgba(232, 198, 122, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 8, y + 8, cw - 16, rh - 16);

      ctx.strokeStyle = 'rgba(42, 32, 24, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 13, y + 13, cw - 26, rh - 26);

      // Golden 8-point star / floral motif centered in each coffer
      const cx = x + cw / 2;
      const cy = y + rh / 2;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(3.5, -5);
        ctx.lineTo(0, 0);
        ctx.lineTo(-3.5, -5);
        ctx.closePath();
        ctx.fillStyle = 'rgba(252, 232, 174, 0.88)';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return finalizeTexture(key, canvas, 1, 1);
}

export function getRotundaClerestoryTexture(): THREE.CanvasTexture {
  const key = 'rotunda_clerestory';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(1024, 256);
  ctx.fillStyle = '#c8b89c';
  ctx.fillRect(0, 0, 1024, 256);

  // Horizontal upper & lower stone moldings
  ctx.fillStyle = '#b48f44';
  ctx.fillRect(0, 0, 1024, 16);
  ctx.fillRect(0, 240, 1024, 16);

  const count = 12;
  const seg = 1024 / count;
  for (let i = 0; i < count; i++) {
    const cx = i * seg + seg / 2;
    const w = seg * 0.56;
    const x0 = cx - w / 2;

    // Arched stained-glass clerestory window
    const wg = ctx.createLinearGradient(0, 36, 0, 218);
    wg.addColorStop(0, '#fff2c9');
    wg.addColorStop(0.45, '#e8bc66');
    wg.addColorStop(1, '#84a2b8');

    ctx.beginPath();
    ctx.moveTo(x0, 220);
    ctx.lineTo(x0, 92);
    ctx.arc(cx, 92, w / 2, Math.PI, 0, false);
    ctx.lineTo(x0 + w, 220);
    ctx.closePath();
    ctx.fillStyle = wg;
    ctx.fill();

    ctx.strokeStyle = '#332318';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Fine stone mullion divider
    ctx.beginPath();
    ctx.moveTo(cx, 66);
    ctx.lineTo(cx, 220);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 1, 1);
}

// =========================================================================
// GARDEN OF EDEN PROCEDURAL TEXTURES
// =========================================================================

export function getEdenBarkTexture(): THREE.CanvasTexture {
  const key = 'eden_bark_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#4a3322';
  ctx.fillRect(0, 0, 256, 512);

  // Vertical ancient furrowed bark ridges
  for (let i = 0; i < 64; i++) {
    const x = (i * 19) % 256;
    const w = 3 + ((i * 7) % 8);
    ctx.fillStyle =
      i % 3 === 0 ? '#362316' : i % 3 === 1 ? '#5c412c' : '#6c4e36';
    ctx.globalAlpha = 0.45 + ((i * 13) % 30) / 100;
    ctx.fillRect(x, 0, w, 512);
  }
  ctx.globalAlpha = 1;

  // Organic winding fissure grooves
  ctx.strokeStyle = 'rgba(28, 17, 10, 0.55)';
  ctx.lineWidth = 2;
  for (let g = 0; g < 26; g++) {
    let gx = (g * 29) % 256;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    for (let y = 0; y <= 512; y += 32) {
      gx += Math.sin(y * 0.04 + g * 1.7) * 5;
      ctx.lineTo(gx, y);
    }
    ctx.stroke();
  }

  // Subtle sunlit moss patches along crevices
  for (let m = 0; m < 45; m++) {
    const mx = (m * 53) % 256;
    const my = (m * 89) % 512;
    const r = 4 + (m % 8);
    ctx.fillStyle =
      m % 2 === 0 ? 'rgba(72, 102, 52, 0.28)' : 'rgba(104, 128, 68, 0.2)';
    ctx.beginPath();
    ctx.ellipse(mx, my, r * 0.7, r * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(key, canvas, 2, 4);
}

export function getEdenLeafTexture(): THREE.CanvasTexture {
  const key = 'eden_leaf_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#36582a';
  ctx.fillRect(0, 0, 256, 256);

  const greens = [
    '#28451f',
    '#345828',
    '#436d31',
    '#528238',
    '#669644',
    '#7aa84d',
    '#8db55a',
  ];

  // Hundreds of overlapping botanical oval leaves for rich dappled depth
  for (let i = 0; i < 420; i++) {
    const x = (i * 73 + (i * i) % 19) % 256;
    const y = (i * 41 + Math.floor(i / 5) * 13) % 256;
    const rx = 5 + (i % 7);
    const ry = 10 + ((i * 3) % 10);
    const rot = ((i * 37) % 360) * (Math.PI / 180);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = greens[i % greens.length];
    ctx.globalAlpha = 0.72 + (i % 4) * 0.06;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Delicate golden sunlit leaf tips
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % 256;
    const y = (i * 61) % 256;
    ctx.fillStyle = 'rgba(220, 212, 128, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, 4 + (i % 5), 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(key, canvas, 2, 2);
}

export function getEdenFlagstoneTexture(): THREE.CanvasTexture {
  const key = 'eden_flagstone_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  // Warm mossy sand mortar
  ctx.fillStyle = '#5f694e';
  ctx.fillRect(0, 0, 512, 512);

  const stoneColors = ['#ddd0b7', '#d4c4a6', '#e4d8c0', '#cbb999', '#d8cab0'];
  const rows = 8;
  const rowH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2);
    const colW = 512 / cols;
    const offset = r % 2 === 0 ? 0 : -colW * 0.4;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset + 4;
      const y = r * rowH + 4;
      const w = colW - 8;
      const h = rowH - 8;
      const idx = Math.abs(r * 7 + c * 13);

      ctx.fillStyle = stoneColors[idx % stoneColors.length];
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 6);
      ctx.fill();

      // Subtle bevel highlight & shadow
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

      ctx.strokeStyle = 'rgba(72, 60, 42, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);

      // Gentle gold/mineral fleck
      ctx.fillStyle = 'rgba(138, 114, 78, 0.14)';
      for (let f = 0; f < 4; f++) {
        ctx.fillRect(
          x + ((idx * 17 + f * 31) % Math.max(10, w - 8)),
          y + ((idx * 23 + f * 19) % Math.max(10, h - 8)),
          6,
          3,
        );
      }
    }
  }

  return finalizeTexture(key, canvas, 2, 6);
}

export function getEdenWaterTexture(): THREE.CanvasTexture {
  const key = 'eden_water_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#3a7a7e');
  grad.addColorStop(0.5, '#58a3a8');
  grad.addColorStop(1, '#3a7a7e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Flowing turquoise ripples & sunlit golden caustics
  for (let i = 0; i < 65; i++) {
    const x = (i * 43) % 256;
    const y = (i * 31) % 512;
    const w = 16 + (i % 24);
    ctx.strokeStyle =
      i % 4 === 0
        ? 'rgba(255, 240, 190, 0.28)'
        : 'rgba(210, 248, 245, 0.22)';
    ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x, y + 6, x + w / 2, y);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 1, 5);
}

export function getEdenMeadowTexture(): THREE.CanvasTexture {
  const key = 'eden_meadow_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#3f6934';
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit vs shaded meadow patches
  for (let i = 0; i < 56; i++) {
    const x = (i * 97) % 512;
    const y = (i * 67) % 512;
    const r = 34 + (i % 48);
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(104, 148, 66, 0.24)'
        : i % 3 === 1
          ? 'rgba(42, 74, 34, 0.22)'
          : 'rgba(130, 168, 78, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine blade strokes
  for (let b = 0; b < 900; b++) {
    const bx = (b * 73) % 512;
    const by = (b * 139) % 512;
    ctx.strokeStyle =
      b % 3 === 0 ? '#5c8c42' : b % 3 === 1 ? '#2f5426' : '#739e4e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + ((b % 5) - 2) * 1.4, by - 5 - (b % 5));
    ctx.stroke();
  }

  // Delicate tiny meadow flower specks
  const blossomColors = ['#fbf2d5', '#f5d273', '#e8c4c4', '#c9d9f0'];
  for (let f = 0; f < 55; f++) {
    ctx.fillStyle = blossomColors[f % blossomColors.length];
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc((f * 109) % 512, (f * 179) % 512, 2 + (f % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return finalizeTexture(key, canvas, 10, 10);
}

/**
 * Soft radial glow sprite for <pointsMaterial map={...}> so dust, mist,
 * pollen, stars, and rain haze never render as hard square quads.
 */
export function getSoftParticleTexture(): THREE.CanvasTexture {
  const key = 'soft_particle_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 31);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.28, 'rgba(255, 252, 240, 0.78)');
  grad.addColorStop(0.62, 'rgba(255, 248, 228, 0.22)');
  grad.addColorStop(1.0, 'rgba(255, 248, 228, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Warm sunlit planked cedar / gopher-wood ship hull planking with seams,
 * wood grain fibers, subtle caulked joints, and iron/bronze trenails.
 */
export function getGopherWoodTexture(): THREE.CanvasTexture {
  const key = 'gopher_wood_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#8b5a34';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 12;
  const plankH = 512 / planks;
  const tones = ['#96643a', '#865630', '#a06c42', '#7d4f2b', '#8e5d36'];

  for (let p = 0; p < planks; p++) {
    const y = p * plankH;
    ctx.fillStyle = tones[p % tones.length];
    ctx.fillRect(0, y + 1, 512, plankH - 2);

    // Subtle sunlit upper bevel & shaded lower edge
    ctx.fillStyle = 'rgba(245, 200, 145, 0.14)';
    ctx.fillRect(0, y + 1, 512, 4);
    ctx.fillStyle = 'rgba(30, 16, 8, 0.35)';
    ctx.fillRect(0, y + plankH - 3, 512, 3);

    // Wood grain streaks
    for (let g = 0; g < 16; g++) {
      const gy = y + 4 + ((g * 19 + p * 7) % Math.max(8, plankH - 8));
      ctx.strokeStyle =
        g % 3 === 0 ? 'rgba(54, 28, 12, 0.24)' : 'rgba(218, 168, 108, 0.15)';
      ctx.lineWidth = g % 4 === 0 ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 64; x <= 512; x += 64) {
        const wave = Math.sin((x + p * 47 + g * 23) * 0.025) * 2.2;
        ctx.lineTo(x, gy + wave);
      }
      ctx.stroke();
    }

    // Staggered vertical butt-joints and bronze trenails
    const jointCount = 2 + (p % 2);
    for (let j = 0; j < jointCount; j++) {
      const jx = (((p * 173 + j * 241) % 460) + 26);
      ctx.strokeStyle = 'rgba(28, 14, 6, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jx, y);
      ctx.lineTo(jx, y + plankH);
      ctx.stroke();

      ctx.fillStyle = 'rgba(42, 24, 12, 0.65)';
      ctx.beginPath();
      ctx.arc(jx - 8, y + plankH * 0.32, 2.2, 0, Math.PI * 2);
      ctx.arc(jx - 8, y + plankH * 0.68, 2.2, 0, Math.PI * 2);
      ctx.arc(jx + 8, y + plankH * 0.32, 2.2, 0, Math.PI * 2);
      ctx.arc(jx + 8, y + plankH * 0.68, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(key, canvas, 2, 1);
}

/**
 * Reticulated giraffe hide with warm cream lines and organic chestnut blotches.
 */
export function getGiraffeCoatTexture(): THREE.CanvasTexture {
  const key = 'giraffe_coat_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#ebd09a';
  ctx.fillRect(0, 0, 256, 256);

  // Voronoi-style organic chestnut patches using seeded jittered cells
  const grid = 6;
  const cell = 256 / grid;
  const pts: Array<[number, number]> = [];
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const seed = (gx * 37 + gy * 73) % 100;
      const ox = (seed / 100 - 0.5) * cell * 0.52;
      const oy = (((seed * 19) % 100) / 100 - 0.5) * cell * 0.52;
      pts.push([gx * cell + cell * 0.5 + ox, gy * cell + cell * 0.5 + oy]);
    }
  }

  const patchColors = ['#8f4e22', '#7a411b', '#9f5a28', '#83471e'];
  pts.forEach(([cx, cy], idx) => {
    const r = cell * (0.36 + ((idx * 17) % 10) * 0.012);
    ctx.fillStyle = patchColors[idx % patchColors.length];
    ctx.beginPath();
    const sides = 7;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + (idx % 5) * 0.25;
      const rr = r * (0.82 + (((idx + s * 13) % 7) / 7) * 0.28);
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  // Soft warm coat highlight wash
  ctx.fillStyle = 'rgba(255, 232, 185, 0.1)';
  ctx.fillRect(0, 0, 256, 256);

  return finalizeTexture(key, canvas, 2, 2);
}

/**
 * Weathered leathery elephant hide with subtle skin folds and pores.
 */
export function getElephantSkinTexture(): THREE.CanvasTexture {
  const key = 'elephant_skin_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#73767a';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle dusty-warm variation patches
  for (let i = 0; i < 42; i++) {
    const x = (i * 61) % 256;
    const y = (i * 89) % 256;
    const r = 18 + (i % 24);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(138, 134, 126, 0.16)' : 'rgba(66, 68, 72, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Creased leather wrinkles
  for (let w = 0; w < 64; w++) {
    const y = (w * 13) % 256;
    const x0 = (w * 53) % 220;
    const len = 36 + (w % 45);
    ctx.strokeStyle =
      w % 3 === 0 ? 'rgba(42, 43, 46, 0.34)' : 'rgba(165, 166, 162, 0.16)';
    ctx.lineWidth = w % 5 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo(x0 + len * 0.5, y + ((w % 3) - 1) * 4, x0 + len, y + 1);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 2, 2);
}

/**
 * Warm russet-fawn deer coat with soft fur grain and subtle dorsal depth.
 */
export function getDeerCoatTexture(): THREE.CanvasTexture {
  const key = 'deer_coat_v1';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#7a5031');
  grad.addColorStop(0.5, '#9d6c45');
  grad.addColorStop(1, '#c7a47c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = (i * 47) % 256;
    const y = (i * 71) % 256;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(220, 185, 140, 0.16)' : 'rgba(72, 42, 22, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y + ((i % 3) - 1) * 1.5);
    ctx.stroke();
  }

  return finalizeTexture(key, canvas, 1, 1);
}
