import * as THREE from 'three';

const bannerCache = new Map<string, THREE.CanvasTexture>();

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

function drawBannerEmblem(
  ctx: CanvasRenderingContext2D,
  emblem: number,
  cx: number,
  cy: number,
) {
  const gold = '#f5d98a';
  const deep = '#3a2410';
  ctx.save();
  ctx.translate(cx, cy);

  const rays = (r0: number, r1: number, n: number, alpha = 0.5) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gold;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.1) * r0, Math.sin(a - 0.1) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a + 0.1) * r0, Math.sin(a + 0.1) * r0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  switch (emblem) {
    case 0: {
      // Creation — radiant sun over hills
      rays(30, 95, 14);
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, -10, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.moveTo(-110, 80);
      ctx.quadraticCurveTo(-50, 20, 0, 60);
      ctx.quadraticCurveTo(60, 10, 110, 80);
      ctx.lineTo(110, 110);
      ctx.lineTo(-110, 110);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-90, 96);
      ctx.quadraticCurveTo(-40, 55, 10, 92);
      ctx.stroke();
      break;
    }
    case 1: {
      // Exodus — parted sea waves & path
      ctx.fillStyle = '#7fb0d4';
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = -100 + i * 25;
        const y = i % 2 === 0 ? -70 : -50;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = 8; i >= 0; i--) {
        const x = -100 + i * 25;
        ctx.lineTo(x, (i % 2 === 0 ? -70 : -50) + 26);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = i * 25;
        const y = i % 2 === 0 ? -62 : -42;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = 8; i >= 0; i--) {
        const x = i * 25;
        ctx.lineTo(x, (i % 2 === 0 ? -62 : -42) + 26);
      }
      ctx.closePath();
      ctx.fill();
      // Dry path
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.moveTo(-14, 110);
      ctx.lineTo(-6, -30);
      ctx.lineTo(6, -30);
      ctx.lineTo(14, 110);
      ctx.closePath();
      ctx.fill();
      // Pillar of cloud
      const pg = ctx.createLinearGradient(0, -90, 0, 40);
      pg.addColorStop(0, 'rgba(245,217,138,0)');
      pg.addColorStop(0.6, 'rgba(245,217,138,0.9)');
      pg.addColorStop(1, 'rgba(245,217,138,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(-12, -90, 24, 130);
      break;
    }
    case 2: {
      // Star of Bethlehem
      rays(42, 108, 8);
      ctx.fillStyle = gold;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 40 : 17;
        const x = Math.cos(a) * r;
        const y = -30 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = deep;
      ctx.fillRect(-70, 60, 140, 50);
      ctx.beginPath();
      ctx.moveTo(-85, 60);
      ctx.lineTo(0, 10);
      ctx.lineTo(85, 60);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 3: {
      // Lion of Judah medallion
      ctx.fillStyle = gold;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 78, Math.sin(a) * 78, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.arc(0, 0, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.arc(-18, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(18, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 12, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 4: {
      // Resurrection dawn — rising sun & arch
      rays(30, 110, 16);
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, 70, 40, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.moveTo(-60, 110);
      ctx.lineTo(-60, 20);
      ctx.arc(0, 20, 60, Math.PI, 0);
      ctx.lineTo(60, 110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, 55, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 5: {
      // Open book of wisdom
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.quadraticCurveTo(-80, -85, -105, -62);
      ctx.quadraticCurveTo(-105, 20, 0, 55);
      ctx.quadraticCurveTo(105, 20, 105, -62);
      ctx.quadraticCurveTo(80, -85, 0, -60);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = deep;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.quadraticCurveTo(0, 0, 0, 55);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-92, -42 + i * 16);
        ctx.quadraticCurveTo(-55, -48 + i * 16, -14, -40 + i * 16);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(14, -40 + i * 16);
        ctx.quadraticCurveTo(55, -48 + i * 16, 92, -42 + i * 16);
        ctx.stroke();
      }
      rays(16, 60, 10, 0.6);
      break;
    }
    case 6: {
      // Ichthys — fish of the disciples
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.ellipse(-8, 0, 62, 34, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(48, 0);
      ctx.lineTo(92, -34);
      ctx.lineTo(92, 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = deep;
      ctx.beginPath();
      ctx.arc(-32, -8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, 30, 46, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }
    case 7: {
      // Crown of thorns
      ctx.strokeStyle = gold;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 6, 62, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.lineWidth = 6;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.16 + (i / 8) * 0.68);
        const x = Math.cos(a) * 62;
        const y = 6 + Math.sin(a) * 62;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x * 1.18, y * 1.18 - 8);
        ctx.stroke();
      }
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(-62, 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(62, 4, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 8: {
      // Lamb of God — gentle sheep
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.ellipse(0, 18, 56, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(46, -18, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = deep;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 40, 18 + Math.sin(a) * 30, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = gold;
      for (const lx of [-28, -8, 14, 32]) {
        ctx.fillRect(lx - 4, 50, 8, 34);
      }
      ctx.strokeStyle = gold;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -80);
      ctx.lineTo(0, -48);
      ctx.moveTo(-10, -66);
      ctx.lineTo(10, -66);
      ctx.stroke();
      break;
    }
    default: {
      // Dove descending with olive branch
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.ellipse(0, 10, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(20, -4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.lineTo(-44, -10);
      ctx.lineTo(-30, 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(30, -12);
      ctx.quadraticCurveTo(48, -34, 40, -52);
      ctx.stroke();
      ctx.fillStyle = '#7ba05b';
      ctx.beginPath();
      ctx.ellipse(40, -56, 8, 4, 0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

/**
 * Tall hanging scripture banner — crimson silk field, gold emblem
 * illustration in a medallion, title ribbon at the hem.
 */
export function getScriptureBannerTexture(
  title: string,
  subtitle: string,
  emblem: number,
): THREE.CanvasTexture {
  const key = `scripture_banner:${title}:${subtitle}:${emblem}`;
  const hit = bannerCache.get(key);
  if (hit) return hit;

  const [canvas, ctx] = createCanvas(256, 512);

  const bg = ctx.createLinearGradient(0, 0, 256, 0);
  bg.addColorStop(0, '#2e1412');
  bg.addColorStop(0.5, '#4e201c');
  bg.addColorStop(1, '#2e1412');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 500; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,220,180,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect((i * 67) % 256, (i * 131) % 512, 2, 2);
  }

  ctx.strokeStyle = '#d4af5c';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 232, 488);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(212,175,92,0.5)';
  ctx.strokeRect(22, 22, 212, 468);

  ctx.fillStyle = 'rgba(212,175,92,0.10)';
  ctx.beginPath();
  ctx.arc(128, 185, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0be6f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 185, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 185, 92, 0, Math.PI * 2);
  ctx.stroke();

  drawBannerEmblem(ctx, emblem, 128, 185);

  ctx.fillStyle = '#1b130e';
  ctx.fillRect(30, 356, 196, 118);
  ctx.strokeStyle = '#d4af5c';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 356, 196, 118);
  ctx.fillStyle = '#f5e7ca';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 402);
  ctx.fillStyle = '#dec075';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(subtitle, 128, 434);

  ctx.fillStyle = '#d4af5c';
  for (const tx of [108, 128, 148]) {
    ctx.beginPath();
    ctx.moveTo(tx - 5, 474);
    ctx.lineTo(tx + 5, 474);
    ctx.lineTo(tx, 500);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  bannerCache.set(key, tex);
  return tex;
}
