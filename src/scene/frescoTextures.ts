import * as THREE from 'three';

const frescoCache = new Map<string, THREE.CanvasTexture>();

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

/**
 * Illuminated-manuscript frescoes for the Grand Library walls.
 * Six hand-drawn biblical scenes on a gold-leaf ground with an
 * ornate manuscript border. variant: 0..5
 */
export function getFrescoTexture(variant: number): THREE.CanvasTexture {
  const key = `fresco_v${variant}`;
  const hit = frescoCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(512, 560);
  const v = ((variant % 6) + 6) % 6;

  // ---- Gold-leaf ground ----
  const leaf = ctx.createLinearGradient(0, 0, 512, 560);
  leaf.addColorStop(0, '#8a6428');
  leaf.addColorStop(0.5, '#a37c33');
  leaf.addColorStop(1, '#7c5a24');
  ctx.fillStyle = leaf;
  ctx.fillRect(0, 0, 512, 560);

  for (let i = 0; i < 900; i++) {
    const x = (i * 167) % 512;
    const y = (i * 241) % 560;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(255,230,160,0.20)' : 'rgba(60,38,10,0.16)';
    ctx.fillRect(x, y, 3, 2);
  }

  // ---- Scene area ----
  const SX = 46;
  const SY = 46;
  const SW = 420;
  const SH = 430;
  ctx.save();
  ctx.beginPath();
  ctx.rect(SX, SY, SW, SH);
  ctx.clip();

  const sky = (top: string, mid: string, bot: string) => {
    const g = ctx.createLinearGradient(0, SY, 0, SY + SH);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(SX, SY, SW, SH);
  };
  const hills = (baseY: number, colors: string[], amp = 40) => {
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(SX, SY + SH);
      for (let x = 0; x <= SW; x += 14) {
        const y =
          baseY -
          Math.abs(Math.sin((x / SW) * Math.PI * (1.4 + i * 0.5) + i * 2.2)) * amp -
          i * 26;
        ctx.lineTo(SX + x, y);
      }
      ctx.lineTo(SX + SW, SY + SH);
      ctx.closePath();
      ctx.fill();
    });
  };
  const rays = (
    cx: number,
    cy: number,
    r0: number,
    r1: number,
    n: number,
    color: string,
    alpha = 0.5,
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a - 0.09) * r0, cy + Math.sin(a - 0.09) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a + 0.09) * r0, cy + Math.sin(a + 0.09) * r0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  const bird = (x: number, y: number, s: number, color = '#3a2a18') => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 9 * s, y);
    ctx.quadraticCurveTo(x - 3 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 3 * s, y - 8 * s, x + 9 * s, y);
    ctx.stroke();
  };

  if (v === 0) {
    // CREATION — dawn sun, hills, birds, first waters
    sky('#f7d9a0', '#e8b877', '#7fa8c4');
    rays(256, 190, 60, 190, 16, '#fff3cf', 0.55);
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath();
    ctx.arc(256, 190, 58, 0, Math.PI * 2);
    ctx.fill();
    hills(300, ['#6f9a58', '#568545', '#3f6b38'], 46);
    ctx.fillStyle = '#2e5d74';
    ctx.fillRect(SX, SY + SH - 66, SW, 66);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 8; i++)
      ctx.fillRect(SX + i * 56, SY + SH - 50 - (i % 3) * 8, 30, 4);
    bird(170, 150, 1.2);
    bird(330, 130, 1);
    bird(290, 175, 0.8);
    // Tree of life silhouette
    ctx.strokeStyle = '#4a3520';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 400);
    ctx.quadraticCurveTo(250, 340, 258, 300);
    ctx.stroke();
    ctx.fillStyle = '#4f7a3d';
    for (const [cx, cy, r] of [
      [230, 290, 34],
      [285, 285, 38],
      [256, 255, 42],
      [215, 315, 26],
      [300, 320, 26],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (v === 1) {
    // THE RED SEA — parted waters, dry path, pillar of cloud
    sky('#20344e', '#2e4a66', '#4a6a86');
    const waveWall = (mirror: number) => {
      ctx.fillStyle = '#1d3f5c';
      ctx.beginPath();
      ctx.moveTo(mirror > 0 ? SX : SX + SW, SY);
      const edgeX = mirror > 0 ? SX + 120 : SX + SW - 120;
      ctx.lineTo(edgeX, SY);
      for (let y = 0; y <= SH; y += 22) {
        ctx.quadraticCurveTo(edgeX + mirror * 26, SY + y + 11, edgeX, SY + y + 22);
      }
      ctx.lineTo(mirror > 0 ? SX : SX + SW, SY + SH);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7fb0d4';
      ctx.lineWidth = 4;
      for (let y = 0; y <= SH; y += 22) {
        ctx.beginPath();
        ctx.moveTo(edgeX, SY + y);
        ctx.quadraticCurveTo(edgeX + mirror * 26, SY + y + 11, edgeX, SY + y + 22);
        ctx.stroke();
      }
    };
    waveWall(-1);
    waveWall(1);
    // Dry seabed path
    ctx.fillStyle = '#caa96a';
    ctx.beginPath();
    ctx.moveTo(186, SY + SH);
    ctx.lineTo(212, SY + 120);
    ctx.lineTo(300, SY + 120);
    ctx.lineTo(326, SY + SH);
    ctx.closePath();
    ctx.fill();
    // Pillar of cloud
    const pg = ctx.createLinearGradient(0, SY + 60, 0, SY + SH);
    pg.addColorStop(0, 'rgba(255,255,255,0)');
    pg.addColorStop(0.5, 'rgba(255,250,235,0.85)');
    pg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pg;
    ctx.fillRect(238, SY + 60, 36, SH - 60);
    // Tiny exodus figures
    ctx.fillStyle = '#2c2018';
    for (const fx of [228, 246, 266, 288]) {
      ctx.beginPath();
      ctx.arc(fx, SY + SH - 60, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(fx - 4, SY + SH - 56, 8, 22);
    }
  } else if (v === 2) {
    // STAR OF BETHLEHEM — night sky, guiding star, stable
    sky('#141c33', '#1d2a4a', '#31406b');
    ctx.fillStyle = '#f5e9c8';
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.35 + (i % 5) * 0.12;
      ctx.fillRect(SX + ((i * 73) % SW), SY + ((i * 131) % 300), 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    rays(256, 180, 26, 120, 8, '#ffe9a8', 0.85);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 34 : 15;
      const x = 256 + Math.cos(a) * r;
      const y = 180 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    hills(330, ['#1c2f28', '#152420'], 34);
    ctx.fillStyle = '#0e1410';
    ctx.fillRect(196, 396, 120, 80);
    ctx.beginPath();
    ctx.moveTo(186, 396);
    ctx.lineTo(256, 344);
    ctx.lineTo(326, 396);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath();
    ctx.arc(256, 372, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (v === 3) {
    // LION OF JUDAH — majestic mane medallion
    sky('#5e1f1a', '#8a3324', '#b85a2e');
    rays(256, 250, 60, 230, 18, '#f5d98a', 0.4);
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * 108, 258 + Math.sin(a) * 108, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a06a22';
    ctx.beginPath();
    ctx.arc(256, 258, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c07a';
    ctx.beginPath();
    ctx.arc(256, 258, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(226, 206, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(286, 206, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.arc(232, 246, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(280, 246, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a24';
    ctx.beginPath();
    ctx.ellipse(256, 272, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.ellipse(256, 264, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crown of thorns hint
    ctx.strokeStyle = '#5e3a1a';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(256 + i * 10, 214);
      ctx.lineTo(256 + i * 16, 196);
      ctx.stroke();
    }
  } else if (v === 4) {
    // RESURRECTION DAWN — rising sun over the garden tomb
    sky('#f2b98a', '#f7d9a8', '#a8c8d8');
    rays(256, 340, 40, 240, 20, '#fff0b8', 0.5);
    ctx.fillStyle = '#ffdf9e';
    ctx.beginPath();
    ctx.arc(256, 350, 66, Math.PI, 0);
    ctx.fill();
    hills(390, ['#7a9a5c', '#5d7c46', '#45603a'], 40);
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath();
    ctx.moveTo(196, 470);
    ctx.lineTo(196, 380);
    ctx.arc(256, 380, 60, Math.PI, 0);
    ctx.lineTo(316, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(224, 470);
    ctx.lineTo(224, 396);
    ctx.arc(256, 396, 32, Math.PI, 0);
    ctx.lineTo(288, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8a888';
    ctx.beginPath();
    ctx.arc(292, 428, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d7c46';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(330, 470);
    ctx.quadraticCurveTo(360, 430, 352, 396);
    ctx.stroke();
    ctx.fillStyle = '#6f9a58';
    for (const [lx, ly] of [
      [346, 420],
      [356, 440],
      [340, 448],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 9, 4.5, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // THE OPEN BOOK OF WISDOM — radiant scripture
    sky('#1c2a4a', '#2e4a6e', '#54749a');
    rays(256, 260, 70, 250, 18, '#ffe9a8', 0.5);
    ctx.fillStyle = '#f3e8cf';
    ctx.beginPath();
    ctx.moveTo(256, 240);
    ctx.quadraticCurveTo(160, 214, 116, 238);
    ctx.quadraticCurveTo(116, 316, 256, 348);
    ctx.quadraticCurveTo(396, 316, 396, 238);
    ctx.quadraticCurveTo(352, 214, 256, 240);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(120,90,50,0.25)';
    ctx.beginPath();
    ctx.moveTo(256, 240);
    ctx.quadraticCurveTo(352, 214, 396, 238);
    ctx.quadraticCurveTo(396, 316, 256, 348);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a4a22';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const y = 262 + i * 14;
      ctx.beginPath();
      ctx.moveTo(150, y);
      ctx.quadraticCurveTo(200, y - 4, 240, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(272, y);
      ctx.quadraticCurveTo(312, y - 4, 362, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(256, 178, 26, 0, Math.PI * 2);
    ctx.fill();
    rays(256, 178, 30, 90, 12, '#ffe9a8', 0.6);
    // Dove silhouette
    ctx.fillStyle = '#f5f1e6';
    ctx.beginPath();
    ctx.ellipse(256, 152, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(272, 144, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(240, 150);
    ctx.lineTo(224, 138);
    ctx.lineTo(232, 158);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // ---- Ornate manuscript border ----
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 532);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 464, 512);
  ctx.strokeStyle = '#f5d98a';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, 444, 492);

  for (const [cx, cy] of [
    [46, 46],
    [466, 46],
    [46, 514],
    [466, 514],
  ] as const) {
    ctx.fillStyle = '#b8862e';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d98a';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(245,217,138,0.8)';
  for (let x = 80; x < 440; x += 44) {
    ctx.beginPath();
    ctx.arc(x, 30, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 530, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 80; y < 480; y += 44) {
    ctx.beginPath();
    ctx.arc(30, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(482, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  frescoCache.set(key, tex);
  return tex;
}

