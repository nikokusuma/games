// Pembalap dan gokart asli, dirakit dari kode. Setiap pembalap punya sendi: badan, kepala, lengan, telinga, ekor, selendang.
import * as THREE from 'three';
import { Rangkai, gelap, terang } from './bentuk.js';
import { PEMBALAP, GOKART } from './data.js';

const HITAM = '#1b1a22', PUTIH = '#fbf7ec', BAN = '#25232b', LOGAM = '#c9d0d8', KAYU = '#b97a43';
const matCat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x555555 });
const matKulit = new THREE.MeshLambertMaterial({ vertexColors: true });
const simpan = new Map();
const pakai = (kunci, buat) => { if (!simpan.has(kunci)) simpan.set(kunci, buat()); return simpan.get(kunci); };

const mata = (R, x, y, z, r = 0.105, warna = '#3a2413', besar = 0.62) => { for (const s of [-1, 1]) { R.bola(PUTIH, [r, r * 1.12, r * 0.7], [x * s, y, z]); R.bola(warna, [r * besar, r * besar * 1.12, r * 0.4], [x * s * 0.97, y, z + r * 0.45]); R.bola(HITAM, [r * besar * 0.62, r * besar * 0.7, r * 0.3], [x * s * 0.97, y, z + r * 0.62]); R.bola('#fff', [r * 0.2, r * 0.2, r * 0.1], [x * s * 0.97 + 0.03, y + r * 0.32, z + r * 0.88], undefined, 8); } };

const KEPALA = {
  rimba(R, w) {
    R.bola(w, [0.46, 0.42, 0.42], [0, 0, 0], undefined, 16).bola(PUTIH, [0.25, 0.17, 0.16], [0, -0.13, 0.33]).bola(PUTIH, [0.16, 0.2, 0.1], [0.33, -0.12, 0.2]).bola(PUTIH, [0.16, 0.2, 0.1], [-0.33, -0.12, 0.2]);
    R.bola('#c94f5d', [0.075, 0.05, 0.05], [0, -0.03, 0.48]); mata(R, 0.17, 0.09, 0.355, 0.1, '#c98a12');
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) R.balok(HITAM, [0.18, 0.045, 0.05], [s * 0.4, 0.13 - i * 0.12, 0.14 - i * 0.02], [0, s * 1.15, s * (0.35 - i * 0.2)]); R.balok(HITAM, [0.05, 0.16, 0.05], [s * 0.1, 0.36, 0.22], [-0.7, 0, s * -0.35]); }
    R.balok(HITAM, [0.055, 0.2, 0.05], [0, 0.38, 0.17], [-0.8, 0, 0]);
  },
  gading(R, w) {
    R.bola(w, [0.46, 0.46, 0.44], [0, 0.03, 0], undefined, 16).bola(terang(w, 0.12), [0.24, 0.16, 0.12], [0, 0.32, 0.2]); mata(R, 0.21, 0.08, 0.35, 0.085);
    R.pipa(w, [[0, -0.02, 0.36], [0, -0.14, 0.58], [0, -0.38, 0.66], [0, -0.5, 0.8], [0, -0.4, 0.93]], 0.145, 16, 0.55); for (let i = 0; i < 4; i++) R.cincin(gelap(w, 0.18), 0.118 - i * 0.01, 0.014, [0, -0.13 - i * 0.075, 0.585 + i * 0.022], [0.35, 0, 0]);
    for (const s of [-1, 1]) R.pipa(PUTIH, [[s * 0.18, -0.2, 0.34], [s * 0.23, -0.34, 0.48], [s * 0.21, -0.32, 0.64]], 0.055, 8, 0.2);
  },
  cila(R, w) {
    R.bola(w, [0.34, 0.36, 0.36], [0, 0.02, 0], undefined, 14).bola(terang(w, 0.25), [0.19, 0.17, 0.3], [0, -0.1, 0.3]).bola(HITAM, [0.075, 0.06, 0.05], [0, -0.05, 0.585]); mata(R, 0.21, 0.08, 0.26, 0.125, '#2a170c', 0.8);
    R.bola(PUTIH, [0.15, 0.09, 0.12], [0, -0.25, 0.2]).bola(gelap(w, 0.35), [0.08, 0.16, 0.05], [0, 0.26, 0.24], [-0.6, 0, 0]);
    for (const s of [-1, 1]) R.kerucut(PUTIH, 0.022, 0.12, [s * 0.08, -0.24, 0.42], [Math.PI, 0, 0], 6);
  },
  komo(R, w) {
    R.bola(w, [0.38, 0.3, 0.4], [0, 0.04, 0], undefined, 14).kapsul(w, 0.2, 0.3, [0, -0.04, 0.42], [Math.PI / 2, 0, 0], [1.25, 1, 0.85]).kapsul(terang(w, 0.35), 0.17, 0.3, [0, -0.13, 0.4], [Math.PI / 2, 0, 0], [1.2, 1, 0.6]);
    for (const s of [-1, 1]) { R.bola(w, [0.14, 0.14, 0.14], [s * 0.2, 0.22, 0.16]); R.bola(HITAM, [0.025, 0.02, 0.02], [s * 0.08, 0.05, 0.71], undefined, 8); }
    mata(R, 0.21, 0.245, 0.245, 0.09, '#d98a00', 0.7);
    for (let i = 0; i < 4; i++) R.kerucut(gelap(w, 0.3), 0.06, 0.15, [0, 0.33 - i * 0.05, 0.08 - i * 0.15], [-0.4 - i * 0.2, 0, 0], 5);
    R.balok('#e4577a', [0.045, 0.012, 0.2], [0, -0.13, 0.78]).balok('#e4577a', [0.03, 0.012, 0.09], [0.028, -0.13, 0.9], [0, 0.4, 0]).balok('#e4577a', [0.03, 0.012, 0.09], [-0.028, -0.13, 0.9], [0, -0.4, 0]);
  },
  tari(R) {
    R.bola('#f3b61f', [0.34, 0.36, 0.34], [0, 0.03, 0], undefined, 14).bola('#157a52', [0.27, 0.17, 0.25], [0, -0.15, 0.14]).kerucut('#8fb4c9', 0.11, 0.38, [0, -0.02, 0.45], [Math.PI / 2 + 0.12, 0, 0]); mata(R, 0.19, 0.09, 0.26, 0.1, '#5a3a00');
    for (let i = -1; i <= 1; i++) R.pipa(i ? '#f7cf55' : '#fff2b8', [[i * 0.05, 0.34, 0], [i * 0.13, 0.52, -0.1], [i * 0.2, 0.6, -0.32]], 0.035, 8, 0.4);
  },
  badu(R, w) {
    R.bola(w, [0.42, 0.4, 0.42], [0, 0.02, 0], undefined, 14).bola(terang(w, 0.1), [0.31, 0.25, 0.3], [0, -0.13, 0.35]); mata(R, 0.26, 0.1, 0.29, 0.08);
    R.kerucut('#e9dfc8', 0.12, 0.42, [0, 0.16, 0.6], [0.35, 0, 0], 12); for (const s of [-1, 1]) R.bola(gelap(w, 0.45), [0.035, 0.03, 0.03], [s * 0.1, -0.08, 0.64], undefined, 8);
    R.cincin(gelap(w, 0.2), 0.36, 0.035, [0, -0.06, -0.12], [0.25, 0, 0]);
  },
  kanti(R, w) {
    R.bola(w, [0.42, 0.42, 0.4], [0, 0.04, 0], undefined, 14).bola('#e9b183', [0.3, 0.3, 0.16], [0, -0.03, 0.3]).bola('#dd9b6e', [0.1, 0.19, 0.13], [0, -0.13, 0.52], [-0.25, 0, 0]).bola('#dd9b6e', [0.115, 0.1, 0.12], [0, -0.26, 0.57]); mata(R, 0.13, 0.08, 0.41, 0.085);
    R.bola(gelap(w, 0.35), [0.3, 0.12, 0.3], [0, 0.37, 0.05]); R.cincin('#8c4a34', 0.09, 0.014, [0, -0.23, 0.41], [0.3, 0, 0], [1, 0.5, 1], -Math.PI);
  },
  uli(R, w) {
    R.bola(w, [0.4, 0.37, 0.36], [0, 0, 0], undefined, 14).bola(terang(w, 0.3), [0.14, 0.11, 0.1], [0, -0.17, 0.33]).bola('#7a4b3a', [0.045, 0.035, 0.03], [0, -0.12, 0.42], undefined, 8); mata(R, 0.185, 0.04, 0.25, 0.185, '#d9781a', 0.86);
  },
};
Object.assign(KEPALA, {
  madu(R, w) { R.bola(w, [0.46, 0.43, 0.42], [0, 0, 0], undefined, 16).bola('#d9a05a', [0.27, 0.2, 0.22], [0, -0.1, 0.32]).bola(HITAM, [0.085, 0.06, 0.05], [0, 0.0, 0.53]); mata(R, 0.18, 0.12, 0.36, 0.085, '#5a3418'); R.bola('#d9a05a', [0.1, 0.05, 0.05], [0.18, 0.25, 0.36]).bola('#d9a05a', [0.1, 0.05, 0.05], [-0.18, 0.25, 0.36]); },
  tingi(R, w) { R.bola(terang(w, 0.35), [0.3, 0.28, 0.36], [0, -0.04, 0.12], undefined, 14).geo(new THREE.ConeGeometry(0.2, 0.5, 10), terang(w, 0.35), [0, -0.12, 0.5], [Math.PI / 2 + 0.15, 0, 0]).bola(HITAM, [0.05, 0.045, 0.05], [0, -0.16, 0.74]); mata(R, 0.21, 0.05, 0.3, 0.085); for (let b = 0; b < 5; b++) for (let i = -3; i <= 3; i++) { const a = i * 0.42 + (b % 2) * 0.21, y = 0.3 - b * 0.13, q = 0.36 - Math.abs(y) * 0.12; R.kerucut(b % 2 ? w : gelap(w, 0.15), 0.12, 0.24, [Math.sin(a) * q, y + 0.03, 0.04 - Math.cos(a) * q * 0.95 + (b === 0 ? 0.24 : 0)], [-0.9 - b * 0.35, 0, -a], 5, [1, 1, 0.5]); } },
  dudu(R, w) { R.bola(w, [0.44, 0.42, 0.42], [0, 0.02, 0], undefined, 16).bola(terang(w, 0.22), [0.34, 0.24, 0.27], [0, -0.17, 0.28]).bola(terang(w, 0.12), [0.17, 0.13, 0.12], [0.13, -0.17, 0.48]).bola(terang(w, 0.12), [0.17, 0.13, 0.12], [-0.13, -0.17, 0.48]); mata(R, 0.24, 0.1, 0.3, 0.08); for (const s of [-1, 1]) { R.bola(HITAM, [0.03, 0.025, 0.02], [s * 0.07, -0.02, 0.535], undefined, 6); for (let i = 0; i < 3; i++) R.balok('#f3ead6', [0.012, 0.012, 0.13], [s * (0.14 + i * 0.05), -0.2 - i * 0.03, 0.62], [0.2, s * 0.4, 0]); } },
  landa(R, w) { R.bola(terang(w, 0.18), [0.36, 0.34, 0.38], [0, -0.02, 0.06], undefined, 14).bola(terang(w, 0.35), [0.2, 0.16, 0.2], [0, -0.12, 0.38]).bola(HITAM, [0.075, 0.06, 0.05], [0, -0.05, 0.57]); mata(R, 0.18, 0.08, 0.35, 0.09); for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, y = 1 - u * 1.15, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > 0.35) continue; const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y + 0.1, z - 0.55).normalize())); R.kerucut(i % 2 ? '#f3ead6' : gelap(w, 0.55), 0.035, 0.6, [x * 0.46, y * 0.4 + 0.06, z * 0.42 - 0.12], [e.x, e.y, e.z], 4); } for (const s of [-1, 1]) R.kerucut('#fff', 0.035, 0.12, [s * 0.05, -0.25, 0.47], [Math.PI, 0, 0], 4); },
  ruai(R, w) { R.bola(w, [0.35, 0.37, 0.35], [0, 0.03, 0], undefined, 14).bola('#fdf6e6', [0.27, 0.15, 0.25], [0, -0.22, 0.06]).geo(new THREE.ConeGeometry(0.15, 0.72, 9), '#ffd23a', [0, -0.04, 0.62], [Math.PI / 2 + 0.25, 0, 0], [1, 1, 1.2]).pipa('#ff5a2f', [[0, 0.24, 0.22], [0, 0.42, 0.42], [0, 0.44, 0.66], [0, 0.34, 0.8]], 0.105, 8, 0.45); mata(R, 0.2, 0.11, 0.25, 0.1, '#d8432f'); for (const s of [-1, 1]) R.bola('#5fc0e8', [0.05, 0.12, 0.12], [s * 0.3, 0.09, 0.15]); for (let i = -1; i <= 1; i++) R.pipa(w, [[i * 0.06, 0.34, -0.05], [i * 0.14, 0.5, -0.24], [i * 0.2, 0.46, -0.42]], 0.04, 5, 0.4); },
  kuka(R, w) { R.bola(w, [0.42, 0.38, 0.37], [0, 0, 0], undefined, 16).bola('#fbf3e2', [0.13, 0.24, 0.1], [0, 0.02, 0.32]).bola('#7a4b3a', [0.055, 0.045, 0.04], [0, -0.09, 0.42], undefined, 7); for (const s of [-1, 1]) R.bola('#5a3a28', [0.18, 0.22, 0.1], [s * 0.2, 0.03, 0.28], [0, 0, s * -0.35]); mata(R, 0.2, 0.04, 0.32, 0.135, '#8a4a1a', 0.82); R.bola(gelap(w, 0.4), [0.09, 0.05, 0.3], [0, 0.35, -0.05]); },
  moa(R, w) { R.bola(w, [0.4, 0.4, 0.42], [0, 0.02, 0], undefined, 14).bola(gelap(w, 0.18), [0.27, 0.22, 0.28], [0, -0.14, 0.34]).bola('#2a1c18', [0.17, 0.11, 0.08], [0, -0.1, 0.58]); mata(R, 0.22, 0.1, 0.31, 0.085); for (const s of [-1, 1]) R.pipa('#3a3236', [[s * 0.15, 0.32, 0.02], [s * 0.2, 0.55, -0.14], [s * 0.24, 0.82, -0.4]], 0.085, 8, 0.25).bola('#fbf3e2', [0.08, 0.04, 0.05], [s * 0.2, -0.02, 0.4]); R.bola('#fbf3e2', [0.13, 0.08, 0.1], [0, -0.3, 0.22]); },
  mena(R, w) { R.bola(w, [0.37, 0.37, 0.37], [0, 0.02, 0], undefined, 14).bola('#f0c890', [0.24, 0.18, 0.28], [0, -0.1, 0.3]).bola('#d98a7a', [0.075, 0.06, 0.05], [0, -0.03, 0.57]); mata(R, 0.19, 0.09, 0.29, 0.095, '#3a2413'); R.bola('#f0c890', [0.12, 0.1, 0.06], [0.2, -0.1, 0.27]).bola('#f0c890', [0.12, 0.1, 0.06], [-0.2, -0.1, 0.27]).bola(gelap(w, 0.3), [0.06, 0.2, 0.05], [0, 0.24, 0.27], [-0.6, 0, 0]); },
  suari(R) { R.bola('#2f8fd8', [0.31, 0.35, 0.33], [0, 0, 0], undefined, 14).bola('#4fc0f0', [0.24, 0.16, 0.22], [0, -0.18, 0.12]).geo(new THREE.ConeGeometry(0.1, 0.42, 8), '#4a4650', [0, -0.04, 0.47], [Math.PI / 2 + 0.1, 0, 0]).geo(new THREE.SphereGeometry(1, 12, 9), '#b58a5a', [0, 0.4, 0.0], [0.15, 0, 0], [0.09, 0.32, 0.27]); mata(R, 0.19, 0.08, 0.24, 0.1, '#d98a00'); for (const s of [-1, 1]) R.bola('#e8323a', [0.07, 0.19, 0.06], [s * 0.08, -0.43, 0.24]); },
  garda(R, w) { R.bola(w, [0.38, 0.38, 0.37], [0, 0.02, 0], undefined, 14).bola('#f3ead6', [0.28, 0.17, 0.24], [0, -0.2, 0.14]).pipa('#ffc629', [[0, 0.04, 0.32], [0, 0.03, 0.52], [0, -0.14, 0.58]], 0.105, 7, 0.25); mata(R, 0.19, 0.09, 0.28, 0.095, '#e8a32a'); for (const s of [-1, 1]) R.balok(gelap(w, 0.4), [0.2, 0.05, 0.1], [s * 0.19, 0.2, 0.33], [0.3, 0, s * 0.4]); for (let i = -1; i <= 1; i++) R.pipa(gelap(w, 0.35), [[i * 0.05, 0.34, -0.02], [i * 0.08, 0.58, -0.16], [i * 0.1, 0.8, -0.2 - Math.abs(i) * 0.05]], 0.05, 5, 0.35); },
  totol(R, w) { R.bola(w, [0.52, 0.36, 0.46], [0, 0, 0], undefined, 16).bola('#eef4f6', [0.44, 0.2, 0.42], [0, -0.19, 0.06]).kotak('#2a4a66', [0.72, 0.035, 0.05], [0, -0.09, 0.43], undefined, 0.015); mata(R, 0.42, 0.04, 0.2, 0.075); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.12 + (i / 26) * 0.75, x = Math.cos(a) * q * 0.5, z = Math.sin(a) * q * 0.42, y = 0.355 * Math.sqrt(Math.max(0, 1 - (x / 0.52) ** 2 - (z / 0.46) ** 2)); if (y < 0.08) continue; R.bola('#eaf6ff', [0.032, 0.018, 0.032], [x, y + 0.003, z], undefined, 6); } R.tunas(gelap(w, 0.12), [[0, 0], [0.36, 0.0], [0.05, 0.34]], 0.05, [0, 0.3, -0.12], [0, Math.PI / 2, 0]); },
  baron(R, w) { R.bola(w, [0.38, 0.36, 0.37], [0, 0, 0], undefined, 14).bola('#2a2226', [0.4, 0.13, 0.17], [0, 0.07, 0.24]).bola('#efe6d8', [0.17, 0.13, 0.24], [0, -0.12, 0.34]).bola(HITAM, [0.07, 0.055, 0.05], [0, -0.06, 0.57]); mata(R, 0.18, 0.075, 0.32, 0.09, '#c9a012'); R.balok('#efe6d8', [0.08, 0.22, 0.05], [0, 0.27, 0.27], [-0.65, 0, 0]); for (const s of [-1, 1]) { R.balok('#17131a', [0.17, 0.04, 0.05], [s * 0.19, 0.2, 0.37], [0.2, 0, s * 0.45]); R.pipa('#17131a', [[s * 0.05, -0.13, 0.55], [s * 0.2, -0.13, 0.52], [s * 0.32, -0.02, 0.45]], 0.028, 6, 0.4); } R.tabung('#17131a', 0.4, 0.4, 0.05, [0.05, 0.36, -0.03], [-0.06, 0, -0.12], 16).tabung('#17131a', 0.25, 0.28, 0.4, [0.08, 0.56, -0.03], [-0.06, 0, -0.12], 14).tabung('#6d2fb0', 0.285, 0.29, 0.09, [0.055, 0.42, -0.03], [-0.06, 0, -0.12], 14); },
});
const TELINGA = { // bentuk satu telinga kanan (sisi +x), titik sendi di pangkal
  rimba: (R, w) => R.bola(w, [0.14, 0.14, 0.06], [0, 0.06, 0]).bola(PUTIH, [0.08, 0.08, 0.04], [0, 0.06, 0.04]),
  gading: (R, w) => R.bola(w, [0.36, 0.4, 0.05], [0.27, -0.08, 0]).bola('#c98f96', [0.27, 0.31, 0.03], [0.27, -0.09, 0.035]),
  cila: (R, w) => R.bola(w, [0.1, 0.23, 0.05], [0.04, 0.17, 0], [0, 0, -0.3]).bola('#eab9a0', [0.06, 0.16, 0.03], [0.045, 0.17, 0.035], [0, 0, -0.3]),
  badu: (R, w) => R.bola(w, [0.08, 0.16, 0.05], [0.02, 0.12, 0], [0, 0, -0.35]).bola('#c98f96', [0.045, 0.1, 0.03], [0.025, 0.12, 0.03], [0, 0, -0.35]),
  kanti: (R) => R.bola('#e9b183', [0.07, 0.1, 0.04], [0.02, 0, 0]),
  uli: (R, w) => R.bola(w, [0.17, 0.2, 0.04], [0.1, 0.1, 0]).bola('#e2b7a0', [0.12, 0.15, 0.03], [0.1, 0.1, 0.03]),
};
Object.assign(TELINGA, {
  madu: (R, w) => R.bola(w, [0.12, 0.12, 0.06], [0.01, 0.04, 0]).bola('#d9a05a', [0.065, 0.065, 0.03], [0.01, 0.04, 0.045]),
  landa: (R, w) => R.bola(terang(w, 0.1), [0.09, 0.1, 0.04], [0.02, 0.02, 0]), tingi: (R, w) => R.bola(terang(w, 0.3), [0.05, 0.07, 0.03], [0.02, 0, 0]),
  kuka: (R, w) => R.bola(w, [0.09, 0.1, 0.04], [0.02, 0.02, 0]), moa: (R, w) => R.bola(w, [0.2, 0.09, 0.04], [0.16, 0, 0], [0, 0, 0.15]).bola('#e9c9b8', [0.13, 0.05, 0.02], [0.16, 0, 0.035], [0, 0, 0.15]),
  mena: (R, w) => R.bola(w, [0.1, 0.16, 0.05], [0.03, 0.1, 0], [0, 0, -0.3]).bola('#f0c890', [0.06, 0.1, 0.03], [0.03, 0.1, 0.035], [0, 0, -0.3]),
  baron: (R, w) => R.bola(w, [0.1, 0.13, 0.05], [0.03, 0.04, 0]).bola('#efc6c0', [0.06, 0.08, 0.03], [0.03, 0.04, 0.035]),
});
const LETAK_TELINGA = { madu: [0.32, 0.27, -0.02], landa: [0.28, 0.17, 0.16], tingi: [0.28, 0.0, 0.08], kuka: [0.33, 0.22, -0.02], moa: [0.33, 0.12, -0.03], mena: [0.22, 0.27, -0.03], baron: [0.31, 0.16, -0.02], rimba: [0.29, 0.32, 0], gading: [0.38, 0.08, -0.05], cila: [0.2, 0.28, -0.05], badu: [0.25, 0.32, -0.08], kanti: [0.41, 0.02, 0.05], uli: [0.28, 0.2, -0.05] };
const EKOR = {
  rimba: (R, w) => { R.pipa(w, [[0, 0, 0], [0, 0.12, -0.3], [0, 0.42, -0.42], [0, 0.62, -0.32]], 0.065, 14, 0.85); R.cincin(HITAM, 0.055, 0.02, [0, 0.3, -0.4], [1, 0, 0]).cincin(HITAM, 0.05, 0.02, [0, 0.48, -0.4], [1.7, 0, 0]).bola(HITAM, [0.07, 0.08, 0.07], [0, 0.64, -0.3]); },
  gading: (R, w) => R.pipa(w, [[0, 0, 0], [0, 0, -0.2], [0, -0.1, -0.32]], 0.035, 8, 0.7).bola(HITAM, [0.05, 0.08, 0.05], [0, -0.13, -0.33]),
  cila: (R, w) => R.bola(w, [0.06, 0.1, 0.06], [0, 0.08, -0.06]).bola(PUTIH, [0.05, 0.08, 0.05], [0, 0.07, -0.1]),
  komo: (R, w) => R.pipa(w, [[0, 0, 0], [0.06, 0.04, -0.35], [-0.05, 0.18, -0.68], [0.05, 0.36, -0.95]], 0.14, 18, 0.18),
  tari: (R) => { for (let i = -3; i <= 3; i++) R.pipa(i % 2 ? '#fff0c2' : '#ffc928', [[i * 0.04, 0, 0], [i * 0.12, 0.3, -0.3], [i * 0.21, 0.42 - Math.abs(i) * 0.03, -0.72], [i * 0.3, 0.26 - Math.abs(i) * 0.04, -1.1]], 0.05, 12, 0.35); },
  badu: (R, w) => R.pipa(w, [[0, 0, 0], [0, 0.02, -0.18], [0, -0.06, -0.3]], 0.04, 8, 0.7),
  kanti: (R) => R.pipa('#efe3cf', [[0, 0, 0], [0, 0.05, -0.3], [0.05, 0.3, -0.55], [0, 0.6, -0.5]], 0.055, 14, 0.9),
  uli: (R, w) => { R.pipa(w, [[0, 0, 0], [0, 0.1, -0.35], [0, 0.45, -0.5], [0, 0.8, -0.4]], 0.028, 14, 0.8); R.bola(gelap(w, 0.4), [0.06, 0.13, 0.06], [0, 0.86, -0.38], [0.3, 0, 0]); },
};

Object.assign(EKOR, {
  madu: (R, w) => R.bola(w, [0.09, 0.09, 0.08], [0, 0.04, -0.06]), tingi: (R, w) => { R.pipa(w, [[0, 0, 0], [0, 0.02, -0.35], [0, 0.14, -0.72], [0, 0.34, -0.98]], 0.19, 12, 0.3); for (let i = 0; i < 6; i++) R.kerucut(i % 2 ? gelap(w, 0.15) : w, 0.13 - i * 0.012, 0.24, [0, 0.17 + i * i * 0.012, -0.1 - i * 0.15], [-1.2, 0, 0], 5, [1.3, 1, 0.5]); },
  dudu: (R, w) => R.pipa(w, [[0, 0, 0], [0, 0.05, -0.35], [0, 0.2, -0.62]], 0.18, 8, 0.4).tunas(w, [[0, 0], [0.42, -0.28], [0.36, -0.02], [0, 0.12], [-0.36, -0.02], [-0.42, -0.28]], 0.05, [0, 0.24, -0.66], [-1.2, 0, 0]),
  landa: (R, w) => { for (let i = 0; i < 26; i++) { const a = (i % 7 - 3) * 0.34, b = 0.15 + Math.floor(i / 7) * 0.38; R.kerucut(i % 2 ? '#f3ead6' : gelap(w, 0.55), 0.035, 0.75, [Math.sin(a) * 0.22, 0.1 + b * 0.32, -0.12 - Math.cos(a) * 0.12], [-1.35 + b * 0.75, 0, -a], 4); } },
  ruai: (R) => { for (let i = -2; i <= 2; i++) R.pipa(i ? '#fdf6e6' : '#23232e', [[i * 0.05, 0, 0], [i * 0.1, 0.12, -0.4], [i * 0.15, 0.1, -0.95 + Math.abs(i) * 0.12]], 0.06, 8, 0.6); },
  kuka: (R, w) => R.bola(w, [0.06, 0.06, 0.06], [0, 0.02, -0.05]), moa: (R, w) => R.pipa(w, [[0, 0, 0], [0, 0.02, -0.16], [0, -0.1, -0.28]], 0.045, 8, 0.7).bola('#2a1c18', [0.05, 0.08, 0.05], [0, -0.14, -0.3]),
  mena: (R, w) => { R.pipa(w, [[0, 0, 0], [0, 0.04, -0.35], [0.05, 0.3, -0.72], [0, 0.72, -0.82]], 0.095, 14, 0.75); for (let i = 0; i < 3; i++) R.cincin('#f0c890', 0.082, 0.024, [0.03, 0.2 + i * 0.17, -0.62 - i * 0.07], [0.9 + i * 0.25, 0, 0]); },
  suari: (R) => { for (let i = 0; i < 18; i++) { const a = (i % 6 - 2.5) * 0.35, b = Math.floor(i / 6); R.pipa(i % 2 ? '#1f2430' : '#343c4e', [[Math.sin(a) * 0.1, 0.1 + b * 0.09, 0], [Math.sin(a) * 0.3, 0.2 + b * 0.08, -0.3], [Math.sin(a) * 0.38, -0.02 + b * 0.1, -0.62]], 0.05, 5, 0.3); } },
  garda: (R, w) => { for (let i = -2; i <= 2; i++) R.pipa(i % 2 ? gelap(w, 0.3) : w, [[i * 0.05, 0, 0], [i * 0.13, 0.08, -0.34], [i * 0.2, 0.02, -0.75 + Math.abs(i) * 0.06]], 0.07, 7, 0.75); },
  totol: (R, w) => R.pipa(w, [[0, 0, 0], [0, 0.06, -0.4], [0, 0.22, -0.75]], 0.2, 9, 0.3).tunas(w, [[0, 0], [0.12, 0.55], [-0.12, 0.3], [-0.16, -0.05], [-0.1, -0.35], [0.1, -0.5]], 0.05, [0, 0.26, -0.78], [0, Math.PI / 2, 0.4]),
  baron: (R, w) => { R.pipa(w, [[0, 0, 0], [0, 0.1, -0.35], [0.06, 0.42, -0.62], [0, 0.82, -0.55]], 0.11, 14, 0.9); for (let i = 0; i < 4; i++) R.cincin('#2a2226', 0.1, 0.03, [0.03, 0.16 + i * 0.17, -0.42 - i * 0.07], [0.7 + i * 0.3, 0, 0]); },
});
export function buatPembalap(id) {
  const d = PEMBALAP.find((q) => q.id === id) || PEMBALAP[0]; id = d.id; const w = d.warna, besar = { gading: 1.12, badu: 1.1, cila: 0.95, uli: 0.92, tari: 0.95, madu: 1.08, tingi: 1.02, dudu: 1.08, landa: 0.95, ruai: 0.96, kuka: 0.95, moa: 1.06, totol: 1.12 }[id] || 1;
  const g = new THREE.Group(), badan = new THREE.Group(); g.add(badan);
  badan.add(new THREE.Mesh(pakai('bd' + id, () => { const R = new Rangkai(), perut = { madu: '#d9a05a', dudu: terang(w, 0.35), ruai: '#fdf6e6', kuka: '#fbf3e2', mena: '#f0c890', suari: '#343c4e', garda: '#f3ead6', totol: '#eef4f6', baron: '#efe6d8', rimba: PUTIH, tari: '#7a2f17', komo: terang(w, 0.4), kanti: '#efdcc0' }[id] || terang(w, 0.25); R.kapsul(w, 0.27, 0.24, [0, 0.28, 0], [0, 0, 0], [besar, 1, 0.9]).bola(perut, [0.19 * besar, 0.25, 0.1], [0, 0.25, 0.19]); if (id === 'baron') R.geo(new THREE.CylinderGeometry(0.24, 0.52, 0.62, 12, 1, true, Math.PI * 0.55, Math.PI * 0.9), '#6d2fb0', [0, 0.26, -0.06]); if (id === 'tingi') for (let i = 0; i < 15; i++) { const a = (i % 5 - 2) * 0.5; R.kerucut(i % 2 ? w : gelap(w, 0.15), 0.13, 0.26, [Math.sin(a) * 0.27, 0.5 - Math.floor(i / 5) * 0.17, -Math.cos(a) * 0.24], [-2.7, 0, 0], 5, [1.1, 1, 0.5]); } R.cincin(d.aksen, 0.2 * besar, 0.07, [0, 0.55, 0.01], [Math.PI / 2, 0, 0], [1, 1, 0.9]); return R.jadi(); }), matKulit));
  const kepala = new THREE.Group(); kepala.position.set(0, 0.92, 0.04); kepala.scale.setScalar(besar * 1.06); badan.add(kepala);
  kepala.add(new THREE.Mesh(pakai('kp' + id, () => { const R = new Rangkai(); KEPALA[id](R, w); return R.jadi(); }), matKulit));
  const telinga = [];
  if (TELINGA[id]) for (const s of [1, -1]) { const t = new THREE.Group(), l = LETAK_TELINGA[id]; t.position.set(l[0] * s, l[1], l[2]); t.scale.x = s; t.add(new THREE.Mesh(pakai('tl' + id, () => { const R = new Rangkai(); TELINGA[id](R, w); return R.jadi(); }), matKulit)); kepala.add(t); telinga.push(t); if (s < 0) t.children[0].material = matKulitBalik; }
  // lengan: bahu lurus ke kemudi, telapak menggenggam
  const lengan = [];
  for (const s of [1, -1]) { const a = new THREE.Group(); a.position.set(0.25 * s * besar, 0.44, 0.02); a.add(new THREE.Mesh(pakai('ln' + id + s, () => { const R = new Rangkai(), arah = new THREE.Vector3(-0.07 * s, -0.09, 0.44), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.clone().normalize())); R.kapsul(w, 0.075, 0.3, arah.clone().multiplyScalar(0.5).toArray(), [e.x, e.y, e.z]).bola({ rimba: PUTIH, uli: terang(w, 0.25), madu: '#d9a05a', garda: '#ffc629', ruai: '#ffd23a', suari: '#4a4650', baron: '#2a2226' }[id] || gelap(w, 0.18), [0.095, 0.095, 0.1], arah.toArray()); return R.jadi(); }), matKulit)); badan.add(a); lengan.push(a); }
  const ekor = new THREE.Group(); ekor.position.set(0, 0.16, -0.24); if (EKOR[id]) ekor.add(new THREE.Mesh(pakai('ek' + id, () => { const R = new Rangkai(); EKOR[id](R, w); return R.jadi(); }), matKulit)); badan.add(ekor);
  const selendang = []; for (const s of [1, -1]) { const q = new THREE.Group(); q.position.set(0.07 * s, 0.56, -0.2); q.add(new THREE.Mesh(pakai('sl' + id, () => new Rangkai().kotak(d.aksen, [0.13, 0.03, 0.42], [0, 0, -0.21], undefined, 0.014).kotak(terang(d.aksen, 0.45), [0.132, 0.034, 0.05], [0, 0, -0.36], undefined, 0.014).jadi()), matKulit)); badan.add(q); selendang.push(q); }
  return { g, badan, kepala, telinga, lengan, ekor, selendang, data: d };
}
const matKulitBalik = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

const BODI = { // [bangun, posisi roda depan [x,y,z], belakang, jari-jari, dudukan pembalap]
  bemo: { roda: [[0.62, 0.72], [0.74, -0.78]], j: [0.25, 0.31], duduk: [0, 0.34, -0.22], buat(R, w) {
    R.kotak(w, [1.12, 0.34, 1.0], [0, 0.42, -0.42], undefined, 0.14).kotak(w, [0.86, 0.36, 1.0], [0, 0.42, 0.55], [0.08, 0, 0], 0.17).kotak(PUTIH, [1.14, 0.09, 1.3], [0, 0.36, -0.3], undefined, 0.04).kotak(PUTIH, [0.88, 0.09, 0.98], [0, 0.35, 0.56], undefined, 0.04);
    for (const s of [-1, 1]) { R.tabung(LOGAM, 0.15, 0.15, 0.1, [s * 0.27, 0.52, 1.03], [Math.PI / 2, 0, 0]).bola('#ffe9a3', [0.125, 0.125, 0.06], [s * 0.27, 0.52, 1.08]); R.kotak(w, [0.26, 0.12, 0.62], [s * 0.72, 0.62, -0.78], undefined, 0.06).bola('#e23b3b', [0.07, 0.07, 0.04], [s * 0.42, 0.46, -0.94]); R.tabung(LOGAM, 0.02, 0.02, 0.72, [s * 0.5, 0.88, -0.86], [0.1, 0, 0], 8); R.tabung('#6b7078', 0.06, 0.075, 0.3, [s * 0.24, 0.32, -1.0], [Math.PI / 2, 0, 0]); }
    R.kotak(gelap(w, 0.1), [1.2, 0.07, 0.5], [0, 1.26, -0.92], [-0.08, 0, 0], 0.03); for (let i = 0; i < 5; i++) R.kotak(i % 2 ? PUTIH : w, [0.24, 0.12, 0.05], [-0.48 + i * 0.24, 1.2, -0.66], undefined, 0.02);
    R.kotak(LOGAM, [0.9, 0.08, 0.1], [0, 0.26, 1.06], undefined, 0.04).kotak('#4a3a33', [0.62, 0.42, 0.14], [0, 0.72, -0.56], [-0.15, 0, 0], 0.06); } },
  jukung: { roda: [[0.62, 0.66], [0.66, -0.74]], j: [0.27, 0.29], duduk: [0, 0.32, -0.22], buat(R, w) {
    const b = new THREE.SphereGeometry(1, 20, 14), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i); P.setXYZ(i, P.getX(i) * (1 - Math.pow(Math.abs(z), 3) * 0.35), Math.min(y, 0.12) + Math.pow(Math.max(0, z), 3) * 0.7 + Math.pow(Math.max(0, -z), 4) * 0.35, z); } b.computeVertexNormals();
    R.geo(b, (x, y) => (y > 0.5 ? w : y > 0.36 ? PUTIH : gelap(w, 0.28)), [0, 0.52, 0], undefined, [0.46, 0.34, 1.28]);
    R.pipa(w, [[0, 0.74, 1.12], [0, 0.98, 1.36], [0, 1.2, 1.4]], 0.09, 10, 0.35).bola('#ffd23a', [0.07, 0.07, 0.07], [0, 1.22, 1.4]).pipa(w, [[0, 0.62, -1.1], [0, 0.84, -1.3]], 0.08, 6, 0.4);
    for (const s of [-1, 1]) { R.pipa('#e6c98d', [[s * 0.98, 0.34, 1.0], [s * 1.0, 0.27, 0.3], [s * 1.0, 0.27, -0.6], [s * 0.98, 0.33, -1.05]], 0.065, 14, 0.8); for (const z of [0.42, -0.5]) R.pipa('#c79a55', [[s * 0.3, 0.62, z], [s * 0.72, 0.68, z], [s * 1.0, 0.3, z]], 0.04, 8); R.bola(PUTIH, [0.05, 0.1, 0.12], [s * 0.3, 0.64, 0.92], [0, s * 0.45, 0]).bola(HITAM, [0.03, 0.05, 0.06], [s * 0.34, 0.64, 0.95], [0, s * 0.45, 0]); for (let i = 0; i < 4; i++) R.kerucut(i % 2 ? '#ffd23a' : PUTIH, 0.05, 0.13, [s * (0.43 - i * 0.012), 0.45, 0.35 - i * 0.28], [0, 0, s * -1.57], 3); }
    R.kotak('#7a4f2c', [0.6, 0.36, 0.1], [0, 0.72, -0.54], [-0.15, 0, 0], 0.04).kotak('#7a4f2c', [0.7, 0.05, 0.9], [0, 0.4, -0.1]); } },
  gerobak: { roda: [[0.6, 0.72], [0.74, -0.7]], j: [0.24, 0.36], duduk: [0, 0.4, -0.16], buat(R, w) {
    for (let i = 0; i < 3; i++) R.kotak(i % 2 ? '#c98a52' : KAYU, [1.08 - i * 0.02, 0.145, 1.42], [0, 0.33 + i * 0.15, -0.34], undefined, 0.03); for (let i = 0; i < 2; i++) R.kotak(i ? '#c98a52' : KAYU, [0.84, 0.15, 0.8], [0, 0.34 + i * 0.15, 0.66], undefined, 0.03);
    R.kotak(w, [1.14, 0.06, 1.48], [0, 0.71, -0.34], undefined, 0.02).kotak(w, [0.9, 0.06, 0.4], [0, 0.6, 0.88], undefined, 0.02).balok('#5a3820', [0.62, 0.05, 0.86], [0, 0.735, -0.3]);
    for (const s of [-1, 1]) { R.tabung('#8a5a32', 0.03, 0.03, 1.1, [s * 0.5, 1.15, -0.98], undefined, 8); R.kotak(PUTIH, [0.05, 0.2, 0.5], [s * 0.555, 0.5, -0.3], undefined, 0.02).bola(w, [0.03, 0.07, 0.07], [s * 0.585, 0.5, -0.3]); R.tabung('#ffe9a3', 0.08, 0.06, 0.1, [s * 0.3, 0.52, 1.1], [Math.PI / 2, 0, 0]); }
    for (let i = 0; i < 6; i++) { const x = -0.6 + i * 0.24, c = i % 2 ? PUTIH : w; R.kotak(c, [0.24, 0.05, 0.78], [x, 1.7, -0.98], [-0.22, 0, 0], 0.01).geo(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12, 1, false, 0, Math.PI), c, [x, 1.79, -0.59], [Math.PI / 2, Math.PI / 2, Math.PI]); }
    R.tabung(LOGAM, 0.16, 0.13, 0.2, [0, 0.9, -0.9]).bola(PUTIH, [0.1, 0.06, 0.1], [0, 1.0, -0.9]); } },
  kumbang: { roda: [[0.66, 0.68], [0.72, -0.72]], j: [0.27, 0.32], duduk: [0, 0.34, -0.1], buat(R, w) {
    R.bola(w, [0.62, 0.32, 0.72], [0, 0.45, 0.42], undefined, 16).bola(gelap(w, 0.55), [0.42, 0.26, 0.34], [0, 0.48, 1.0], undefined, 16).kotak(gelap(w, 0.55), [1.0, 0.24, 1.5], [0, 0.34, -0.3], undefined, 0.11);
    const T = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);   // satu tempurung kubah dengan garis tengah dan totol
    R.geo(T, (x, y, z) => (Math.abs(x) < 0.035 ? HITAM : y < 0.4 ? gelap(w, 0.35) : w), [0, 0.42, -0.84], [-0.12, 0, 0], [0.74, 0.44, 0.6]).kotak(HITAM, [0.04, 0.03, 0.86], [0, 0.85, -0.88], [-0.12, 0, 0], 0.01).kotak(PUTIH, [1.36, 0.07, 0.1], [0, 0.36, -1.4], undefined, 0.03);
    for (const s of [-1, 1]) { R.bola(HITAM, [0.11, 0.04, 0.12], [s * 0.3, 0.8, -0.72], [0.1, 0, s * -0.32], 8).bola(HITAM, [0.09, 0.04, 0.1], [s * 0.5, 0.68, -0.96], [-0.1, 0, s * -0.7], 8).bola(HITAM, [0.08, 0.04, 0.09], [s * 0.24, 0.74, -1.16], [-0.6, 0, s * -0.3], 8).bola('#ff6b5e', [0.08, 0.05, 0.03], [s * 0.52, 0.46, -1.37], undefined, 8); R.bola('#fff3b0', [0.11, 0.11, 0.08], [s * 0.24, 0.56, 1.24]); R.pipa(HITAM, [[s * 0.14, 0.68, 1.12], [s * 0.24, 0.92, 1.28], [s * 0.4, 1.0, 1.42]], 0.025, 8, 0.8).bola('#ffd23a', [0.055, 0.055, 0.055], [s * 0.41, 1.01, 1.43]); }
    R.kotak('#3b2f35', [0.6, 0.4, 0.12], [0, 0.72, -0.44], [-0.15, 0, 0], 0.05); } },
};
const roda = (j) => pakai('rd' + j, () => { const R = new Rangkai(); R.tabung(BAN, j, j, 0.24, [0, 0, 0], [0, 0, Math.PI / 2], 18).cincin(BAN, j - 0.04, 0.05, [0.11, 0, 0], [0, Math.PI / 2, 0]).cincin(BAN, j - 0.04, 0.05, [-0.11, 0, 0], [0, Math.PI / 2, 0]).tabung(LOGAM, j * 0.55, j * 0.55, 0.27, [0, 0, 0], [0, 0, Math.PI / 2], 12); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; R.balok('#5d646d', [0.285, j * 0.16, j * 0.16], [0, Math.sin(a) * j * 0.34, Math.cos(a) * j * 0.34], [a, 0, 0]); } R.bola('#ffd23a', [0.16, j * 0.16, j * 0.16], [0, 0, 0], undefined, 8); return R.jadi(); });

export function buatGokart(racer, kart) {
  const d = PEMBALAP.find((q) => q.id === racer) || PEMBALAP[0]; const kd = GOKART.find((q) => q.id === kart) || GOKART[0], b = BODI[kd.id];
  const akar = new THREE.Group(), g = new THREE.Group(); akar.add(g);
  const bodi = new THREE.Mesh(pakai('bk' + kd.id + d.id, () => { const R = new Rangkai(); b.buat(R, d.aksen); return R.jadi(); }), matCat); const ayun = new THREE.Group(); ayun.add(bodi); g.add(ayun);
  const rodaMesh = []; b.roda.forEach((r, i) => { for (const s of [1, -1]) { const p = new THREE.Group(); p.position.set(r[0] * s, b.j[i], r[1]); const m = new THREE.Mesh(roda(b.j[i]), matCat); p.add(m); g.add(p); rodaMesh.push({ p, m, depan: i === 0, j: b.j[i] }); } });
  const sopir = buatPembalap(d.id); sopir.g.position.set(...b.duduk); ayun.add(sopir.g);
  const kemudi = new THREE.Group(); kemudi.position.set(0, b.duduk[1] + 0.36, b.duduk[2] + 0.5); kemudi.rotation.x = -0.55; const km = new THREE.Mesh(pakai('kemudi', () => new Rangkai().cincin('#2b2a33', 0.19, 0.03, [0, 0, 0]).balok('#6b7078', [0.36, 0.04, 0.03], [0, 0, 0]).bola('#ffd23a', [0.05, 0.05, 0.03], [0, 0, 0.01]).jadi()), matCat); kemudi.add(km); ayun.add(kemudi);
  return { akar, g, ayun, bodi, roda: rodaMesh, sopir, kemudi: km, putar: 0, fase: Math.random() * 9 };
}

// Gerak hidup: roda, kemudi, kepala menoleh, selendang berkibar, badan miring.
const _t = { a: 0 };
export function hidupkan(m, k, t, dt) {
  const f = m.fase, v = k.v || 0, s = k.setir || 0; m.putar += v * dt / 0.3;
  for (const r of m.roda) { r.m.rotation.x = m.putar; if (r.depan) r.p.rotation.y = -s * 0.42; }
  m.kemudi.rotation.z = s * 1.1;
  const [a, b] = m.sopir.lengan; a.rotation.x = -s * 0.16; b.rotation.x = s * 0.16;
  const getar = Math.min(1, Math.abs(v) / 20); m.ayun.position.y = Math.sin(t * 31 + f) * 0.012 * (0.4 + getar); m.ayun.rotation.z = -s * 0.05 * getar + (k.drift || 0) * -0.07; m.ayun.rotation.x = Math.sin(t * 17 + f) * 0.006 + (k.dorongT > 0 ? -0.07 : 0);
  const S = m.sopir; S.badan.rotation.z = s * 0.16; S.kepala.rotation.y = -s * 0.42; S.kepala.rotation.z = Math.sin(t * 9 + f) * 0.025 + s * 0.08; S.kepala.position.y = 0.92 + Math.sin(t * 19 + f) * 0.012 * getar;
  S.telinga.forEach((q, i) => { q.rotation.z = (Math.sin(t * 11 + f + i) * 0.1 - 0.12 * getar) * (S.data.id === 'gading' ? 2 : 1); if (S.data.id === 'gading') q.rotation.y = (0.25 + 0.4 * getar + Math.sin(t * 7 + f) * 0.12) * (i ? -1 : 1); });
  S.ekor.rotation.y = Math.sin(t * 5 + f) * 0.22 - s * 0.3; S.ekor.rotation.x = Math.sin(t * 7 + f) * 0.06;
  S.selendang.forEach((q, i) => { q.rotation.x = 0.9 - 0.95 * getar + Math.sin(t * 15 + i * 1.7 + f) * 0.2 * (0.3 + getar); q.rotation.y = (i ? -0.18 : 0.18) - s * 0.35 + Math.sin(t * 12 + i) * 0.1; });
  if (k.senang) { m.ayun.position.y += Math.abs(Math.sin(t * 7 + f)) * 0.14; S.kepala.rotation.x = -0.12 + Math.sin(t * 7) * 0.1; a.rotation.x = -1.7 + Math.sin(t * 14) * 0.25; b.rotation.x = -1.7 - Math.sin(t * 14) * 0.25; } else S.kepala.rotation.x = 0;
}
