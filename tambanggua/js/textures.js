// Atlas tekstur piksel 16x16 yang dibuat lewat kode (gaya blok ala Minecraft).
import * as THREE from 'three';
import { allTileNames } from './blocks.js';
import { ORE_COLORS, hash32, mulberry32 } from './data.js';

const T = 16;
const hexRGB = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const clamp = (v) => Math.max(0, Math.min(255, v));

function px(d, x, y, r, g, b) {
  if (x < 0 || y < 0 || x > 15 || y > 15) return;
  const i = (y * T + x) * 4;
  d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b); d[i + 3] = 255;
}
function get(d, x, y) { const i = (y * T + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }
function fillNoise(d, c, amp, rng) {
  const [r, g, b] = hexRGB(c);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const k = 1 + (rng() * 2 - 1) * amp; px(d, x, y, r * k, g * k, b * k); }
}
function shade(c, k) { const [r, g, b] = hexRGB(c); return [clamp(r * k), clamp(g * k), clamp(b * k)]; }
function hsv(h, s, v) {
  const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  const m = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  return [m[0] * 255, m[1] * 255, m[2] * 255];
}

const STONE_BASE = [0x7c7c7c, 0x9cc4e0, 0x3b2b2f, 0x4a3f7a, 0x2a1626];
function stoneTile(d, t, rng) {
  fillNoise(d, STONE_BASE[t], 0.1, rng);
  // retakan gelap
  for (let k = 0; k < 4; k++) {
    let x = Math.floor(rng() * 16), y = Math.floor(rng() * 16);
    const len = 2 + Math.floor(rng() * 4);
    for (let j = 0; j < len; j++) { const c = get(d, x & 15, y & 15); px(d, x & 15, y & 15, c[0] * 0.7, c[1] * 0.7, c[2] * 0.7); x += rng() < 0.5 ? 1 : 0; y += rng() < 0.5 ? 1 : 0; }
  }
  const extra = { 1: [235, 245, 255], 2: [255, 120, 30], 3: [210, 170, 255], 4: [170, 40, 60] }[t];
  if (extra) {
    const n = t === 1 ? 7 : 5;
    for (let k = 0; k < n; k++) { const x = Math.floor(rng() * 16), y = Math.floor(rng() * 16); px(d, x, y, extra[0], extra[1], extra[2]); if (t === 1 && x < 15) px(d, x + 1, y, extra[0] * 0.9, extra[1] * 0.9, extra[2]); }
  }
}
const SHAPES = [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]]];
function oreTile(d, t, i, rng) {
  stoneTile(d, t, rng);
  const col = ORE_COLORS[t][i];
  const nBlobs = 5 + (i > 3 ? 1 : 0);
  for (let k = 0; k < nBlobs; k++) {
    const sh = SHAPES[Math.floor(rng() * SHAPES.length)];
    const ox = 1 + Math.floor(rng() * 12), oy = 1 + Math.floor(rng() * 12);
    const base = col === -1 ? hsv((k / nBlobs + 0.05) % 1, 0.7, 1) : hexRGB(col);
    sh.forEach(([dx, dy], n) => {
      let r = base[0], g = base[1], b = base[2];
      if (n === 0) { r += 50; g += 50; b += 50; } else if (n === sh.length - 1) { r *= 0.7; g *= 0.7; b *= 0.7; }
      px(d, ox + dx, oy + dy, r, g, b);
    });
  }
  if (i === 5 && col !== -1) { // fosil: garis tulang
    for (let x = 3; x < 13; x++) px(d, x, 8, ...hexRGB(col).map((v) => v * 0.55));
  }
}

function paint(name, d, rng) {
  let m;
  if ((m = /^stone(\d)$/.exec(name))) return stoneTile(d, +m[1], rng);
  if ((m = /^ore_(\d)_(\d)$/.exec(name))) return oreTile(d, +m[1], +m[2], rng);
  switch (name) {
    case 'bedrock': fillNoise(d, 0x353535, 0.35, rng); for (let k = 0; k < 14; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 15, 15, 15); break;
    case 'lava': fillNoise(d, 0xe05a10, 0.18, rng); for (let k = 0; k < 40; k++) { const x = Math.floor(rng() * 16), y = Math.floor(rng() * 16); const r = rng(); px(d, x, y, r < 0.5 ? 255 : 255, r < 0.5 ? 210 : 130, r < 0.5 ? 60 : 20); } for (let k = 0; k < 10; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 140, 30, 10); break;
    case 'crumble': fillNoise(d, 0xa89870, 0.12, rng); for (let k = 0; k < 3; k++) { let x = Math.floor(rng() * 6), y = Math.floor(rng() * 16); for (let j = 0; j < 14; j++) { px(d, x & 15, y & 15, 60, 48, 30); x += 1; y += rng() < 0.5 ? 1 : (rng() < 0.5 ? -1 : 0); } } break;
    case 'chest_top': fillNoise(d, 0x8a5a28, 0.1, rng); for (let i = 0; i < 16; i++) { px(d, i, 0, 60, 36, 14); px(d, i, 15, 60, 36, 14); px(d, 0, i, 60, 36, 14); px(d, 15, i, 60, 36, 14); } break;
    case 'chest_side': fillNoise(d, 0x9a6630, 0.1, rng); for (let i = 0; i < 16; i++) { px(d, i, 0, 60, 36, 14); px(d, i, 15, 60, 36, 14); px(d, i, 7, 50, 40, 30); px(d, i, 8, 50, 40, 30); px(d, 0, i, 60, 36, 14); px(d, 15, i, 60, 36, 14); } for (let y = 6; y < 11; y++) for (let x = 7; x < 9; x++) px(d, x, y, 255, 210, 60); break;
    case 'stairs_down': fillNoise(d, 0x6a6a6a, 0.1, rng); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = Math.min(x, y, 15 - x, 15 - y); if (e >= 2) { const v = 80 - e * 9; px(d, x, y, v * 0.5, v * 0.5, v * 0.55); } } for (let k = 0; k < 3; k++) for (let x = 4 + k; x < 12 - k; x++) px(d, x, 6 + k * 2, 255, 190, 40); break;
    case 'stairs_up': fillNoise(d, 0x7a7a7a, 0.1, rng); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = Math.min(x, y, 15 - x, 15 - y); if (e >= 2) px(d, x, y, 120 + e * 8, 120 + e * 8, 135 + e * 8); } for (let k = 0; k < 3; k++) for (let x = 4 + k; x < 12 - k; x++) px(d, x, 10 - k * 2, 80, 200, 255); break;
    case 'stairs_side': fillNoise(d, 0x6a6a6a, 0.1, rng); for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 255, 200, 60); break;
    case 'lift_top': fillNoise(d, 0x4a4a52, 0.08, rng); for (let i = 0; i < 16; i++) { const c = (i >> 2) & 1 ? [255, 210, 40] : [30, 30, 30]; px(d, i, 0, ...c); px(d, i, 15, ...c); px(d, 0, i, ...c); px(d, 15, i, ...c); } for (let i = 3; i < 13; i += 3) for (let j = 3; j < 13; j++) { px(d, i, j, 25, 25, 30); px(d, j, i, 25, 25, 30); } break;
    case 'lift_side': fillNoise(d, 0x8a8a92, 0.08, rng); for (let i = 0; i < 16; i++) { px(d, i, 0, 50, 50, 56); px(d, i, 15, 50, 50, 56); px(d, 0, i, 50, 50, 56); px(d, 15, i, 50, 50, 56); } [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([x, y]) => px(d, x, y, 255, 210, 40)); break;
    case 'grass_top': fillNoise(d, 0x5aa83a, 0.14, rng); break;
    case 'grass_side': fillNoise(d, 0x8a5e3a, 0.12, rng); for (let x = 0; x < 16; x++) { const h = 3 + (rng() < 0.4 ? 1 : 0); for (let y = 0; y < h; y++) { const k = 1 + (rng() * 2 - 1) * 0.14; px(d, x, y, 90 * k, 168 * k, 58 * k); } } break;
    case 'dirt': fillNoise(d, 0x8a5e3a, 0.14, rng); for (let k = 0; k < 8; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 100, 70, 44); break;
    case 'planks': fillNoise(d, 0xb88a50, 0.07, rng); for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 120, 84, 44); for (let k = 0; k < 4; k++) { const y = k * 4; px(d, (k * 7 + 3) % 16, y + 1, 130, 94, 50); } break;
    case 'counter': fillNoise(d, 0x7a4a24, 0.07, rng); for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 70, 40, 18); for (let i = 0; i < 16; i++) px(d, i, 0, 180, 130, 70); break;
    case 'cobble': fillNoise(d, 0x888888, 0.16, rng); for (let k = 0; k < 28; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 60, 60, 60); for (let y = 0; y < 16; y += 5) for (let x = 0; x < 16; x++) px(d, x, y, 64, 64, 64); for (let x = 0; x < 16; x += 5) for (let y = 0; y < 16; y++) if (y % 5) px(d, (x + (y > 8 ? 2 : 0)) & 15, y, 64, 64, 64); break;
    case 'log_side': fillNoise(d, 0x6a4a2a, 0.06, rng); for (let x = 0; x < 16; x += 3) for (let y = 0; y < 16; y++) px(d, x, y, 80, 54, 30); break;
    case 'log_top': fillNoise(d, 0xa88050, 0.06, rng); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); if (e > 6.5) px(d, x, y, 100, 70, 40); else if (Math.floor(e) % 2 === 0 && e > 1) px(d, x, y, 140, 104, 62); } break;
    case 'leaves': fillNoise(d, 0x2f7a2a, 0.22, rng); for (let k = 0; k < 24; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 70, 150, 60); break;
    case 'roof': fillNoise(d, 0xa83a2a, 0.08, rng); for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 100, 30, 24); for (let y = 0; y < 16; y += 4) for (let x = ((y / 4) & 1) * 4; x < 16; x += 8) for (let j = 0; j < 4; j++) px(d, x, y + j, 100, 30, 24); break;
    case 'path': fillNoise(d, 0xb9a47a, 0.1, rng); for (let k = 0; k < 20; k++) px(d, Math.floor(rng() * 16), Math.floor(rng() * 16), 140, 124, 92); break;
    case 'brick': fillNoise(d, 0xa05a44, 0.08, rng); for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 200, 190, 180); for (let y = 0; y < 16; y += 4) for (let j = 1; j < 4; j++) px(d, ((y / 4) & 1 ? 2 : 6) + (y > 7 ? 8 : 0), y + j, 200, 190, 180); break;
    case 'sand': fillNoise(d, 0xe0d098, 0.08, rng); break;
    case 'lantern': fillNoise(d, 0xffd25a, 0.1, rng); for (let i = 0; i < 16; i++) { px(d, i, 0, 70, 50, 20); px(d, i, 15, 70, 50, 20); px(d, 0, i, 70, 50, 20); px(d, 15, i, 70, 50, 20); px(d, 7, i, 70, 50, 20); px(d, 8, i, 70, 50, 20); } for (let y = 5; y < 11; y++) for (let x = 5; x < 11; x++) px(d, x, y, 255, 250, 200); break;
    case 'darkbrick': fillNoise(d, 0x3a3a46, 0.1, rng); for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x++) px(d, x, y, 22, 22, 28); for (let y = 0; y < 16; y += 4) for (let j = 1; j < 4; j++) px(d, ((y / 4) & 1 ? 2 : 6) + (y > 7 ? 8 : 0), y + j, 22, 22, 28); break;
    default: fillNoise(d, 0xff00ff, 0.2, rng);
  }
}

export function buildAtlas() {
  const names = allTileNames();
  const cols = 8, rows = Math.ceil(names.length / cols);
  const cv = document.createElement('canvas');
  cv.width = cols * T; cv.height = rows * T;
  const ctx = cv.getContext('2d');
  const index = {};
  names.forEach((name, n) => {
    const img = ctx.createImageData(T, T);
    paint(name, img.data, mulberry32(hash32(name)));
    ctx.putImageData(img, (n % cols) * T, Math.floor(n / cols) * T);
    index[name] = n;
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
  return { texture: tex, index, cols, rows, canvas: cv };
}
