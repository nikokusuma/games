// Mesin lintasan dan empat lintasan pertama. Bentuk jalan dihitung dari titik kendali [x, z, tinggi, setengahLebar].
// Lintasan lain ada di stage.js. Istilah: p = letak sepanjang jalan (0-1), lat = geser ke samping (positif = kanan).
import { jepit, campur, halus, mod, derau3 } from './util.js';
import { STAGE_BARU } from './stage.js';

const LAMA = [
  {
    id: 'pantai', nama: 'Pantai Nyiur', ket: 'Jalan pasir, dermaga kayu, dan kepiting yang suka menyeberang.', sulit: 1,
    titik: [[0, -120, 2, 8], [60, -122, 2, 8], [112, -104, 2.5, 8], [134, -56, 3, 8], [106, -14, 4, 7.5], [112, 34, 4, 7.5], [140, 78, 2.6, 7.5], [112, 124, 2.4, 7.5], [52, 128, 2.4, 7], [14, 96, 3, 7.5], [-14, 52, 6, 7.5], [-58, 44, 7, 7.5], [-90, 82, 4, 7.5], [-134, 72, 2.6, 8], [-142, 18, 2.4, 8], [-108, -22, 3, 8], [-112, -76, 2.4, 8], [-64, -118, 2, 8]],
    bahu: 7,
    jembatan: [[0.43, 0.505]],            // dermaga: tanpa bahu, berpagar
    tanjakan: [{ p: 0.283, lat: 0, lebar: 6, panjang: 9, tinggi: 1.7 }, { p: 0.79, lat: 0, lebar: 6.5, panjang: 9, tinggi: 1.8 }],
    dorong: [{ p: 0.13, lat: 3.4 }, { p: 0.275, lat: 0 }, { p: 0.455, lat: -3 }, { p: 0.70, lat: 4 }, { p: 0.90, lat: -3.5 }],
    kotak: [0.10, 0.34, 0.565, 0.84],
    koin: [[0.03, 6, 4], [0.155, 7, -4], [0.245, 6, 4], [0.375, 6, 4], [0.47, 7, 0], [0.59, 6, 4], [0.68, 6, -4], [0.765, 5, 0], [0.86, 6, -4], [0.97, 6, 4]],
    rempah: [[0.055, 6, -3], [0.18, 6, 4], [0.40, 7, 0], [0.62, 6, -4], [0.735, 6, 3], [0.945, 6, 0]],
    rintangan: [{ jenis: 'kepiting', p: 0.225, ayun: 6, w: 0.9, r: 1.1 }, { jenis: 'kepiting', p: 0.525, ayun: 5, w: 1.1, f: 2, r: 1.1 }, { jenis: 'kepiting', p: 0.87, ayun: 6, w: 0.8, f: 4, r: 1.1 }],
    air: 0.2,
    medan: (x, z) => { const r = Math.hypot(x, z * 1.05); return 3.4 + derau3(x * 0.018, z * 0.018) * 5 - halus(150, 215, r) * 12; },
  },
  {
    id: 'sawah', nama: 'Sawah Undak', ket: 'Menanjak di antara teras sawah hijau. Awas kerbau lewat!', sulit: 2,
    titik: [[-20, -132, 2, 7.5], [42, -134, 2, 7.5], [96, -118, 4, 7.5], [126, -72, 8, 7], [94, -34, 12, 7], [44, -44, 14, 7], [8, -14, 16, 7], [30, 32, 19, 7], [86, 36, 22, 7], [124, 74, 22, 7.5], [96, 122, 19, 7], [40, 116, 16, 7], [4, 84, 13, 7], [-42, 72, 12, 7], [-72, 112, 10, 7], [-120, 108, 8, 7], [-142, 60, 8, 7], [-106, 24, 9, 7], [-66, 6, 9, 7], [-70, -42, 7, 7], [-118, -66, 4, 7.5], [-122, -114, 2.4, 7.5], [-76, -134, 2, 7.5]],
    bahu: 6,
    jembatan: [],
    pintas: [{ nama: 'Pematang Sawah', p0: 0.815, p1: 0.957, titik: [[-66, -70, 4.6, 3.9], [-68, -98, 3, 3.9]], kasar: true, petak: [{ jenis: 'lumpur', p: 0.45, panjang: 12, lat: -1.6, lebar: 2.2 }], bot: 0.4 }],
    tanjakan: [{ p: 0.475, lat: 0, lebar: 6, panjang: 9, tinggi: 1.7 }, { p: 0.655, lat: -2, lebar: 4, panjang: 8, tinggi: 1.6 }],
    dorong: [{ p: 0.115, lat: -3 }, { p: 0.30, lat: 3 }, { p: 0.468, lat: 0 }, { p: 0.60, lat: 3 }, { p: 0.80, lat: -2.8 }, { p: 0.955, lat: 2 }],
    kotak: [0.09, 0.345, 0.56, 0.78],
    koin: [[0.03, 6, -4], [0.14, 7, 3], [0.225, 6, 4], [0.32, 7, -3], [0.385, 6, -4], [0.45, 5, 0], [0.545, 6, 4], [0.62, 6, -4], [0.735, 7, 4], [0.835, 6, -4], [0.94, 6, 4]],
    rempah: [[0.05, 6, 3], [0.165, 6, -3], [0.26, 6, 0], [0.41, 6, 3], [0.52, 6, -3], [0.70, 7, 0], [0.91, 6, -3]],
    rintangan: [{ jenis: 'kerbau', p: 0.205, ayun: 6.5, w: 0.5, r: 1.7 }, { jenis: 'kerbau', p: 0.63, ayun: 6, w: 0.6, f: 2, r: 1.7 }, { jenis: 'kerbau', p: 0.88, ayun: 6, w: 0.55, f: 4, r: 1.7 }],
    air: null,
    medan: (x, z) => 8 + derau3(x * 0.012 + 3, z * 0.012) * 17 + (x * 0.05 + z * 0.045) + halus(150, 260, Math.hypot(x, z)) * 16,
    undak: 2.2,                           // tinggi satu teras sawah
  },
  {
    id: 'kaldera', nama: 'Kaldera Membara', ket: 'Pasir hitam, semburan uap, dan lompatan di atas sungai lava.', sulit: 3,
    titik: [[0, 132, 4, 7.5], [-58, 134, 4, 7.5], [-112, 116, 5, 7.5], [-138, 66, 7, 7], [-112, 20, 10, 7], [-60, 14, 13, 7], [-26, 46, 15, 7], [18, 58, 15, 7], [40, 18, 14, 7], [14, -22, 12, 7], [-36, -34, 10, 7], [-88, -36, 9, 7], [-128, -74, 9, 7], [-104, -122, 10, 7], [-48, -130, 12, 7.5], [8, -118, 12, 7.5], [62, -122, 10, 7.5], [118, -110, 9, 7.5], [140, -58, 8, 7], [104, -20, 7, 7], [102, 34, 6, 7], [140, 72, 5, 7], [116, 122, 4, 7.5], [60, 130, 4, 7.5]],
    bahu: 6,
    jembatan: [], jurang: [[0.285, 0.34, 1]],
    tanjakan: [{ p: 0.6105, lat: 0, lebar: 7.6, panjang: 11, tinggi: 2.6, luncur: true }, { p: 0.36, lat: 2, lebar: 4.4, panjang: 8, tinggi: 1.6 }],
    celah: [{ p: 0.6235, panjang: 15 }],    // jalan terputus: sungai lava
    dorong: [{ p: 0.085, lat: 3 }, { p: 0.245, lat: -3 }, { p: 0.352, lat: 2 }, { p: 0.603, lat: 0, lebar: 7.4 }, { p: 0.76, lat: 3 }, { p: 0.90, lat: -3 }],
    kotak: [0.115, 0.31, 0.53, 0.79],
    koin: [[0.03, 6, 4], [0.14, 7, -4], [0.225, 6, 4], [0.295, 6, 4], [0.43, 7, 3], [0.505, 6, -4], [0.575, 6, 0], [0.65, 6, 4], [0.74, 6, -4], [0.82, 6, -4], [0.92, 6, 4]],
    rempah: [[0.05, 6, -3], [0.17, 6, 3], [0.275, 6, 0], [0.41, 6, -3], [0.48, 6, 3], [0.68, 6, 0], [0.84, 6, 3], [0.945, 6, -2]],
    rintangan: [{ jenis: 'uap', semprot: true, p: 0.21, ayun: 4, w: 0.7, r: 1.7 }, { jenis: 'uap', semprot: true, p: 0.445, ayun: 4.5, w: 0.8, f: 2, r: 1.7 }, { jenis: 'uap', semprot: true, p: 0.72, ayun: 4, w: 0.7, f: 4, r: 1.7 }],
    air: null,
    medan: (x, z) => 7 + derau3(x * 0.016 - 5, z * 0.016 + 8) * 15 + halus(140, 270, Math.hypot(x, z)) * 34,
  },
  {
    id: 'kota', nama: 'Kota Lampion', ket: 'Malam di kota: jalan layang, lampu warna-warni, gerobak bakso.', sulit: 3,
    titik: [[-20, -128, 1, 8], [40, -130, 1, 8], [98, -124, 1, 8], [134, -84, 1, 7.5], [112, -36, 1.5, 7.5], [64, -14, 5, 7.5], [18, 10, 9, 7.5], [-30, 34, 9, 7.5], [-78, 58, 6, 7.5], [-112, 98, 2, 7.5], [-76, 134, 1, 7.5], [-22, 116, 1, 7.5], [28, 124, 1, 7.5], [82, 134, 1, 7.5], [132, 104, 1, 7.5], [116, 54, 1, 7.5], [66, 62, 1, 7.5], [22, 66, 1, 7.5], [-6, 22, 1, 7.5], [-30, -26, 1, 7.5], [-74, -34, 1, 7.5], [-124, -22, 1, 7.5], [-142, -68, 1, 7.5], [-118, -114, 1, 8], [-70, -128, 1, 8]],
    bahu: 4.5,
    jembatan: [[0.235, 0.395]],
    pintas: [{ nama: 'Gang Pasar', p0: 0.527, p1: 0.655, titik: [[66, 112, 1, 3.9], [56, 90, 1, 3.9]], bot: 0.35 }],
    tanjakan: [{ p: 0.545, lat: 0, lebar: 5, panjang: 9, tinggi: 1.7 }, { p: 0.90, lat: -3, lebar: 4, panjang: 8, tinggi: 1.6 }],
    dorong: [{ p: 0.10, lat: 0 }, { p: 0.25, lat: 3 }, { p: 0.36, lat: -3 }, { p: 0.538, lat: 0 }, { p: 0.72, lat: 3 }, { p: 0.95, lat: 3 }],
    kotak: [0.12, 0.31, 0.585, 0.80],
    koin: [[0.03, 6, -4], [0.145, 7, 4], [0.23, 6, -4], [0.33, 6, 3], [0.41, 6, -4], [0.47, 6, 4], [0.56, 5, 0], [0.64, 7, -4], [0.71, 6, 4], [0.79, 6, -3], [0.86, 6, -4], [0.97, 6, 4]],
    rempah: [[0.05, 6, 3], [0.17, 6, -3], [0.28, 7, 0], [0.43, 6, 3], [0.50, 6, -3], [0.66, 6, 0], [0.76, 6, 3], [0.875, 6, 3]],
    rintangan: [{ jenis: 'gerobak', p: 0.205, ayun: 5.5, w: 0.55, r: 1.5 }, { jenis: 'gerobak', p: 0.62, ayun: 5.5, w: 0.6, f: 2, r: 1.5 }, { jenis: 'gerobak', p: 0.845, ayun: 5, w: 0.5, f: 4, r: 1.5 }],
    air: null, malam: true,
    medan: () => 0.7,
  },
];

export const LINTASAN = ['pantai', 'bakau', 'sawah', 'airterjun', 'candi', 'karst', 'kaldera', 'apibiru', 'savana', 'kota', 'pelabuhan', 'gua', 'salju', 'awan', 'menara'].map((id) => [...LAMA, ...STAGE_BARU].find((d) => d.id === id));

const catmull = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

// Membentuk satu jalur (lintasan utama = tertutup, jalan pintas = terbuka).
function jalur(P, tutup, def, dasarY) {
  const m = P.length, kasar = [], ambilP = (i) => P[tutup ? mod(i, m) : jepit(i, 0, m - 1)];
  for (let i = 0; i < (tutup ? m : m - 1); i++) for (let j = 0; j < 40; j++) { const t = j / 40, q = [ambilP(i - 1), P[i], ambilP(i + 1), ambilP(i + 2)]; kasar.push([0, 1, 2, 3].map((k) => catmull(q[0][k], q[1][k], q[2][k], q[3][k], t))); }
  kasar.push(tutup ? kasar[0] : P[m - 1]);
  const jarak = [0]; for (let i = 1; i < kasar.length; i++) jarak.push(jarak[i - 1] + Math.hypot(kasar[i][0] - kasar[i - 1][0], kasar[i][1] - kasar[i - 1][1]));
  const panjang = jarak[jarak.length - 1], n = Math.round(panjang / 2) + (tutup ? 0 : 1), ds = panjang / (tutup ? n : n - 1), F = () => new Float32Array(n);
  const L = { def, n, ds, panjang, tutup, x: F(), y: F(), z: F(), w: F(), b: F(), tx: F(), tz: F(), rx: F(), rz: F(), sudut: F(), kurva: F(), jemb: new Uint8Array(n), celah: new Uint8Array(n), jurang: new Uint8Array(n) };
  const ik = (i) => (tutup ? mod(i, n) : jepit(i, 0, n - 1)); L.ik = ik;
  let j = 0;
  for (let i = 0; i < n; i++) { const s = Math.min(i * ds, panjang - 1e-4); while (j < jarak.length - 2 && jarak[j + 1] < s) j++; const t = (s - jarak[j]) / (jarak[j + 1] - jarak[j] || 1), a = kasar[j], b = kasar[j + 1]; L.x[i] = campur(a[0], b[0], t); L.z[i] = campur(a[1], b[1], t); L.y[i] = campur(a[2], b[2], t); L.w[i] = campur(a[3], b[3], t); }
  for (let u = 0; u < 6; u++) { const y = L.y.slice(); for (let i = 0; i < n; i++) L.y[i] = (y[ik(i - 1)] + y[i] * 2 + y[ik(i + 1)]) / 4; }
  if (dasarY) for (let i = 0; i < n; i++) L.y[i] = dasarY(L.x[i], L.z[i], L.y[i], i / (n - 1));
  for (let i = 0; i < n; i++) { const a = ik(i - 1), b = ik(i + 1), dx = L.x[b] - L.x[a], dz = L.z[b] - L.z[a], d = Math.hypot(dx, dz) || 1; L.tx[i] = dx / d; L.tz[i] = dz / d; L.rx[i] = -dz / d; L.rz[i] = dx / d; L.sudut[i] = Math.atan2(dx, dz); L.b[i] = def.bahu; }
  const sempit = (a, b, k, min) => { for (let i = 0; i < n; i++) { const p = i / n; L.b[i] = Math.min(L.b[i], campur(min, def.bahu, Math.max(halus(a, a - k, p), halus(b, b + k, p)))); } };
  for (const [a, b] of def.jembatan || []) { for (let i = 0; i < n; i++) if (i / n >= a && i / n <= b) L.jemb[i] = 1; sempit(a, b, 0.02, 0.4); }
  for (const [a, b, sisi] of def.jurang || []) { for (let i = 0; i < n; i++) if (i / n >= a && i / n <= b) L.jurang[i] |= sisi === 1 ? 1 : sisi === -1 ? 2 : 3; sempit(a, b, 0.02, 0.5); }
  for (let i = 0; i < n; i++) { let d = L.sudut[ik(i + 2)] - L.sudut[ik(i - 2)]; d = Math.atan2(Math.sin(d), Math.cos(d)); L.kurva[i] = d / (4 * ds); }   // positif = belok kiri
  L.tanjakan = (def.tanjakan || []).map((r) => ({ ...r, s0: r.p * panjang, s1: r.p * panjang + r.panjang }));
  L.celah2 = (def.celah || []).map((c) => ({ ...c, s0: c.p * panjang, s1: c.p * panjang + c.panjang }));
  for (const c of L.celah2) for (let i = 0; i < n; i++) if (i * ds >= c.s0 && i * ds <= c.s1) L.celah[i] = 1;
  L.titikDi = (s, lat) => { const f = tutup ? mod(s, panjang) / ds : jepit(s / ds, 0, n - 1.0001), i = Math.floor(f) % n, k = ik(i + 1), t = f - Math.floor(f); return { i, x: campur(L.x[i], L.x[k], t) + campur(L.rx[i], L.rx[k], t) * lat, y: campur(L.y[i], L.y[k], t), z: campur(L.z[i], L.z[k], t) + campur(L.rz[i], L.rz[k], t) * lat, a: L.sudut[i], w: L.w[i] }; };
  // Mencari posisi pada jalan. petunjuk = indeks terakhir (agar jalan layang tidak tertukar dengan jalan di bawahnya).
  L.proyeksi = (x, z, petunjuk, hasil = {}) => {
    let bi = 0, bd = 1e9;
    const uji = (i) => { const dx = x - L.x[i], dz = z - L.z[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } };
    if (petunjuk >= 0) for (let q = -14; q <= 14; q++) uji(ik(petunjuk + q)); else for (let i = 0; i < n; i++) uji(i);
    let f = ((x - L.x[bi]) * L.tx[bi] + (z - L.z[bi]) * L.tz[bi]) / ds, i = bi;
    if (f < 0) { i = ik(bi - 1); f += 1; } f = jepit(f, 0, 1);
    const k = ik(i + 1), rx = campur(L.rx[i], L.rx[k], f), rz = campur(L.rz[i], L.rz[k], f);
    hasil.i = i; hasil.s = (i + f) * ds; hasil.lat = (x - campur(L.x[i], L.x[k], f)) * rx + (z - campur(L.z[i], L.z[k], f)) * rz;
    hasil.w = campur(L.w[i], L.w[k], f); hasil.b = campur(L.b[i], L.b[k], f); hasil.y = campur(L.y[i], L.y[k], f); hasil.a = L.sudut[bi]; hasil.jarak = Math.sqrt(bd);
    return hasil;
  };
  // Tinggi permukaan di (s, lat), termasuk tanjakan loncat. -99 = tidak ada tanah (celah atau jurang).
  L.tinggi = (s, lat, y) => {
    for (const c of L.celah2) if (s >= c.s0 && s <= c.s1) return -99;
    const i = ik(Math.floor(s / ds)), jr = L.jurang[i]; if (jr && ((jr & 1 && lat > L.w[i] + 0.75) || (jr & 2 && lat < -L.w[i] - 0.75))) return -99;
    for (const r of L.tanjakan) if (s >= r.s0 && s <= r.s1 && Math.abs(lat - r.lat) < r.lebar) return y + r.tinggi * Math.pow((s - r.s0) / (r.s1 - r.s0), 1.25);
    return y;
  };
  L.dorong = (def.dorong || []).map((d) => { const s = d.p * panjang; return { s, lat: d.lat, lebar: d.lebar || 2.1, panjang: 6, ...ambil(L.titikDi(s, d.lat)) }; });
  // petak khusus: lumpur (lambat), licin (susah belok), angin (terdorong ke samping)
  L.petak = (def.petak || []).map((q) => ({ ...q, s0: q.p * panjang, s1: q.p * panjang + q.panjang }));
  return L;
}
const ambil = (t) => ({ x: t.x, y: t.y, z: t.z, a: t.a });

export function buatLintasan(def) {
  const L = jalur(def.titik, true, def), panjang = L.panjang;
  L.no = -1; const n0 = L.n;
  L.cabang = (def.pintas || []).map((c, no) => {
    const s0 = c.p0 * panjang, s1 = c.p1 * panjang, a = L.proyeksi(c.titik[0][0], c.titik[0][1], -1), u = c.titik[c.titik.length - 1], b = L.proyeksi(u[0], u[1], -1), w = c.titik[0][3], sisi = c.sisi || Math.sign(a.lat), sisi2 = c.sisi2 || Math.sign(b.lat);
    const T = (s, lat, lb) => { const t = L.titikDi(s, lat); return [t.x, t.z, t.y, lb]; }, l0 = L.titikDi(s0, 0).w - w, l1 = L.titikDi(s1, 0).w - w;
    const P = [T(s0, sisi * l0, w), T(s0 + 9, sisi * (l0 + 1.2), w), ...c.titik, T(s1 - 9, sisi2 * (l1 + 1.2), u[3]), T(s1, sisi2 * l1, u[3])], bantu = {};
    // di dekat persimpangan tingginya mengikuti jalan utama supaya sambungannya mulus
    const J = jalur(P, false, { bahu: 0.8, ...c }, (x, z, y, f) => { const q = L.proyeksi(x, z, -1, bantu), dekat = f < 0.5 ? f * 2 : (1 - f) * 2; return campur(q.y, y, Math.max(halus(q.w + 1, q.w + 13, Math.abs(q.lat)), 0) * halus(0, 0.22, dekat)); });
    return Object.assign(J, { no, s0, s1, rasio: (s1 - s0) / J.panjang });
  });
  L.jalurKe = (no) => (no >= 0 && L.cabang[no]) || L;
  L.semua = [L, ...L.cabang];
  L.kotak = []; for (const p of def.kotak) { const [q, no] = Array.isArray(p) ? p : [p, -1], J = L.jalurKe(no), s = q * J.panjang, w = J.titikDi(s, 0).w, m = no < 0 ? 5 : 3; for (let k = 0; k < m; k++) { const lat = (k / (m - 1) - 0.5) * 2 * (w - 1.8); L.kotak.push(ambil(J.titikDi(s, lat))); } }
  const baris = (d, jarak) => { const o = []; for (const [p, q, lat, no = -1] of d || []) { const J = L.jalurKe(no); for (let k = 0; k < q; k++) { const s = p * J.panjang + k * jarak; if (no >= 0 && s > J.panjang - 4) break; const l = lat + Math.sin(k * 0.7) * (no < 0 ? 1.1 : 0.3), t = J.titikDi(s, l), h = J.tinggi(mod(s, J.panjang), l, t.y); o.push({ ...ambil(t), y: h < -50 ? t.y + 2.6 : h }); } } return o; };
  // deret otomatis: rempah dan koin dijauhkan dari celah; koin condong ke sisi yang berisiko
  const bebas = (p) => ![...L.celah2, ...L.tanjakan].some((c) => p * panjang > c.s0 - 22 && p * panjang < c.s1 + 6), otomatis = (n, geser, isi) => { const o = []; for (let i = 0; i < n; i++) { let p = (i + geser) / n; for (let u = 0; u < 8 && !bebas(p); u++) p += 0.009; o.push(isi(mod(p, 1), i)); } return o; };
  const rempah = def.rempah ? def.rempah.slice() : otomatis(6, 0.3, (p, i) => [p, 6, [3, -3, 0][i % 3]]);
  const koin = def.koin ? def.koin.slice() : otomatis(11, 0.62, (p, i) => { const j = L.jurang[Math.floor(p * n0)], l = L.titikDi(p * panjang, 0).w - 2.4; return [p, 6, j === 1 ? l : j === 2 ? -l : [4, -4, 0, -4, 4, 0][i % 6]]; });
  for (const c of L.celah2) koin.push([(c.s0 + 1) / panjang, 4, 0]); for (const c of L.cabang) koin.push([0.22, 5, 0, c.no], [0.62, 5, 0, c.no]);
  L.rempah = baris(rempah, 3.4); L.koin = baris(koin, 3.0);
  L.rintangan = (def.rintangan || []).map((r, i) => { const J = L.jalurKe(r.c ?? -1); return { f: 0, c: -1, ayun: 0, w: 1, ...r, no: i, s: r.p * J.panjang }; });
  // apakah titik jalur A pada indeks k, geser lat, berada di badan jalur lain? (untuk membuka pagar di persimpangan)
  const h = {}; L.dibukaOleh = (A, k, lat, tambah = 0.4) => { if (!L.cabang.length) return false; const x = A.x[k] + A.rx[k] * lat, z = A.z[k] + A.rz[k] * lat; for (const B of L.semua) { if (B === A || (A.no >= 0 && B.no >= 0)) continue; const q = B.proyeksi(x, z, -1, h); if (q.jarak < q.w + 6 && Math.abs(q.lat) < q.w + tambah && Math.abs(q.y - A.y[k]) < 3.5 && (B.tutup || (q.s > 0.3 && q.s < B.panjang - 0.3))) return true; } return false; };
  return L;
}
