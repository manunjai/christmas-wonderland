import * as THREE from 'three';

export function makeGlowTexture(innerColor = 'rgba(255,244,210,1)', midColor = 'rgba(255,205,120,0.45)', size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeHeartTexture(color = '#ff6b8f', size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.translate(size / 2, size / 2 + 4);
  ctx.scale(size / 100, size / 100);
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.bezierCurveTo(-40, 2, -44, -30, -18, -32);
  ctx.bezierCurveTo(-5, -33, 0, -22, 0, -14);
  ctx.bezierCurveTo(0, -22, 5, -33, 18, -32);
  ctx.bezierCurveTo(44, -30, 40, 2, 0, 26);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -34, 0, 28);
  grad.addColorStop(0, '#ffd4e0');
  grad.addColorStop(0.4, color);
  grad.addColorStop(1, '#c81d4e');
  ctx.fillStyle = grad;
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCandyStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff8f2';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#d12945';
  ctx.lineWidth = 24;
  for (let i = -128; i < 256; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeStainedGlassTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.fillStyle = '#1b1420';
  ctx.fillRect(0, 0, size, size);

  const bg = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  bg.addColorStop(0, '#fff7cc');
  bg.addColorStop(0.35, '#ffbe6b');
  bg.addColorStop(0.65, '#c94068');
  bg.addColorStop(1, '#265c94');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  const petals = 12;
  const colors = ['#ffdf7e', '#ff6d91', '#4bd4b0', '#63a4ff', '#ffa45b', '#e7789e'];
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const a2 = ((i + 0.5) / petals) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.48, -r * 0.24, r * 0.86, 0);
    ctx.quadraticCurveTo(r * 0.48, r * 0.24, 0, 0);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2a1d24';
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx + Math.cos(a2) * r * 0.72, cy + Math.sin(a2) * r * 0.72, r * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#ffe799' : '#80ffe1';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2a1d24';
    ctx.stroke();
  }

  // Inner golden rose medallion
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3b8';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#332028';
  ctx.stroke();

  // Outer tracery ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#3b2830';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#2c1e24';
  ctx.stroke();

  // Subtle cross highlight
  ctx.fillStyle = '#fffbe0';
  ctx.fillRect(cx - 5, cy - r * 0.15, 10, r * 0.3);
  ctx.fillRect(cx - r * 0.1, cy - 5, r * 0.2, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSnowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eaf3fc';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 3.5;
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(255,255,255,0.6)' : 'rgba(182,210,236,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeNamePillTexture(label, accent = '#ff9bb4') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 320, 84);

  // Rounded pill
  const x = 22, y = 14, w = 276, h = 54, rad = 27;
  ctx.fillStyle = 'rgba(18, 20, 36, 0.78)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#fff8ee';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 14), 160, 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeMonogramTexture(partnerA, partnerB) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep velvet gradient
  const grad = ctx.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, '#5a1326');
  grad.addColorStop(0.5, '#7a1c35');
  grad.addColorStop(1, '#3e0e1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Double gold border
  ctx.strokeStyle = '#e7be6a';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 720, 464);
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, 692, 436);

  const initA = (partnerA || 'K').trim()[0].toUpperCase();
  const initB = (partnerB || 'A').trim()[0].toUpperCase();

  ctx.fillStyle = '#ffe5a3';
  ctx.textAlign = 'center';
  ctx.font = '600 130px "Playfair Display", Georgia, serif';
  ctx.fillText(`${initB} & ${initA}`, 384, 232);

  ctx.fillStyle = '#ffd0dc';
  ctx.font = 'italic 42px "Playfair Display", Georgia, serif';
  ctx.fillText(`${partnerA} & ${partnerB}`, 384, 330);

  ctx.fillStyle = 'rgba(255, 229, 163, 0.85)';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MUSEUM OF US · CHRISTMAS 2026', 384, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
