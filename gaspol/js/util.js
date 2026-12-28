// Alat bantu matematika kecil yang dipakai semua modul (tanpa Three.js, bisa diuji di Node).
export const PI2 = Math.PI * 2;
export const jepit = (v, a, b) => (v < a ? a : v > b ? b : v);
export const campur = (a, b, t) => a + (b - a) * t;
export const halus = (a, b, v) => { const t = jepit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const redam = (a, b, laju, dt) => a + (b - a) * (1 - Math.exp(-laju * dt));
export const beda = (a, b) => { let d = (b - a) % PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; return d; };
export const mod = (a, n) => ((a % n) + n) % n;
// Pengacak berbenih: semua pemain online memakai benih sama agar pemandangan dan rintangan sama.
export function pengacak(benih) {
  let a = benih >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, z) => { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function derau(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = halus(0, 1, x - xi), v = halus(0, 1, z - zi);
  return campur(campur(hash(xi, zi), hash(xi + 1, zi), u), campur(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v) * 2 - 1;
}
export const derau3 = (x, z) => derau(x, z) * 0.6 + derau(x * 2.1 + 9, z * 2.1 - 4) * 0.28 + derau(x * 4.3 - 7, z * 4.3 + 3) * 0.12;
