// Model 3D alien Zorg dan bos, lengkap dengan tulang (rig) dan animasi prosedural.
// Setiap model terdiri dari kelompok "tulang" (THREE.Group) yang diputar oleh fungsi animasi.
import * as THREE from 'three';

export const G = {
  bola: new THREE.SphereGeometry(1, 16, 12),
  bolaK: new THREE.SphereGeometry(1, 8, 6),
  kotak: new THREE.BoxGeometry(1, 1, 1),
  tabung: new THREE.CylinderGeometry(1, 1, 1, 12),
  anggota: new THREE.CylinderGeometry(1, 0.72, 1, 8),
  kerucut: new THREE.ConeGeometry(1, 1, 10),
  okta: new THREE.OctahedronGeometry(1, 0),
  ikosa: new THREE.IcosahedronGeometry(1, 0),
  dodeka: new THREE.DodecahedronGeometry(1, 0),
  torus: new THREE.TorusGeometry(1, 0.06, 6, 40),
  setengahBola: new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  bidang: new THREE.PlaneGeometry(1, 1),
};

const cache = new Map();
export function mat(warna, opsi = {}) {
  const key = warna + '|' + JSON.stringify(opsi);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color: warna, roughness: 0.55, metalness: 0.15, flatShading: true, ...opsi }));
  return cache.get(key);
}
export function sinar(warna, opsi = {}) {
  const key = 'S' + warna + '|' + JSON.stringify(opsi);
  if (!cache.has(key)) cache.set(key, new THREE.MeshBasicMaterial({ color: warna, ...opsi }));
  return cache.get(key);
}

// pembantu pembuat bagian
function m(induk, geo, material, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
  const o = new THREE.Mesh(geo, material);
  o.position.set(p[0], p[1], p[2]);
  if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(s[0], s[1], s[2]);
  o.rotation.set(r[0], r[1], r[2]);
  induk.add(o);
  return o;
}
function t(induk, p, nama = '') {
  const g = new THREE.Group();
  g.position.set(p[0], p[1], p[2]);
  g.name = nama;
  induk.add(g);
  return g;
}
// anggota tubuh menggantung ke bawah dari titik sendi
function ang(induk, panjang, tebal, material, geo = G.anggota) {
  return m(induk, geo, material, [0, -panjang / 2, 0], [tebal, panjang, tebal]);
}

// ---------- Kerangka humanoid alien ----------
// o: kulit, zirah, mata(material), jmlMata, kepala(skala), lebar, lengan(tebal), geo(bentuk bagian), tanduk, senjata
function humanoid(o) {
  const root = new THREE.Group();
  const b = {};
  const kulit = o.kulit, zirah = o.zirah || o.kulit, geo = o.geo || G.bola;
  const lb = o.lebar || 1, kp = o.kepala || 1, tl = o.lengan || 1;
  b.pinggul = t(root, [0, 1.0, 0], 'pinggul');
  m(b.pinggul, geo, zirah, [0, 0, 0], [0.32 * lb, 0.2, 0.25]);
  b.badan = t(b.pinggul, [0, 0.08, 0], 'badan');
  m(b.badan, geo, kulit, [0, 0.38, 0], [0.4 * lb, 0.46, 0.3]);
  m(b.badan, G.kotak, zirah, [0, 0.46, 0.17], [0.5 * lb, 0.36, 0.14]);
  b.kepala = t(b.badan, [0, 0.84, 0], 'kepala');
  m(b.kepala, geo, kulit, [0, 0.24 * kp, 0.02], [0.3 * kp, 0.33 * kp, 0.3 * kp]);
  const mataMat = o.mata || sinar(0xffffff);
  const n = o.jmlMata || 2;
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.3 * kp;
    const y = (n === 3 && i === 1 ? 0.36 : 0.27) * kp;
    m(b.kepala, G.bolaK, mataMat, [x, y, 0.27 * kp], [0.065 * kp, 0.065 * kp, 0.04]);
  }
  if (o.antena) {
    for (const s of [-1, 1]) {
      m(b.kepala, G.tabung, kulit, [s * 0.12 * kp, 0.62 * kp, 0], [0.02, 0.3, 0.02], [0, 0, -s * 0.4]);
      m(b.kepala, G.bolaK, mataMat, [s * 0.18 * kp, 0.76 * kp, 0], 0.05);
    }
  }
  if (o.tanduk) {
    for (const s of [-1, 1]) m(b.kepala, G.kerucut, o.tanduk, [s * 0.22 * kp, 0.5 * kp, 0], [0.07, 0.4, 0.07], [0, 0, -s * 0.6]);
  }
  for (const [sisi, nm] of [[-1, 'Ka'], [1, 'Ki']]) {
    const bahu = t(b.badan, [sisi * (0.42 * lb + 0.06), 0.68, 0], 'lengan' + nm);
    m(bahu, geo, zirah, [0, 0, 0], [0.16 * tl, 0.14 * tl, 0.16 * tl]);
    ang(bahu, 0.48, 0.1 * tl, kulit);
    const siku = t(bahu, [0, -0.48, 0], 'siku' + nm);
    ang(siku, 0.44, 0.085 * tl, zirah);
    m(siku, geo, kulit, [0, -0.5, 0], [0.11 * tl, 0.11 * tl, 0.11 * tl]);
    b['lengan' + nm] = bahu; b['siku' + nm] = siku;
    const paha = t(b.pinggul, [sisi * 0.17 * lb, -0.05, 0], 'paha' + nm);
    ang(paha, 0.48, 0.12, zirah);
    const betis = t(paha, [0, -0.48, 0], 'betis' + nm);
    ang(betis, 0.44, 0.1, kulit);
    m(betis, G.kotak, zirah, [0, -0.47, 0.06], [0.17, 0.08, 0.3]);
    b['paha' + nm] = paha; b['betis' + nm] = betis;
  }
  if (o.senjata === 'blaster') {
    m(b.sikuKa, G.kotak, mat(0x2b2d42, { metalness: 0.6 }), [0, -0.52, 0.12], [0.1, 0.12, 0.34]);
    m(b.sikuKa, G.bolaK, o.mata || sinar(0x9dff00), [0, -0.52, 0.31], 0.05);
  } else if (o.senjata === 'meriam') {
    m(b.sikuKa, G.tabung, mat(0x3d405b, { metalness: 0.6 }), [0, -0.6, 0], [0.12, 0.5, 0.12]);
    m(b.sikuKa, G.torus, sinar(0xff4fd8), [0, -0.85, 0], [0.12, 0.12, 0.12], [Math.PI / 2, 0, 0]);
  } else if (o.senjata === 'pedang') {
    for (const nm of ['Ka', 'Ki']) m(b['siku' + nm], G.kotak, sinar(0xffe066), [0, -0.9, 0.05], [0.04, 0.8, 0.1]);
  }
  b.dasarY = b.pinggul.position.y;
  return { root, b };
}

// animasi humanoid: k = { w: waktu fase, gerak 0..1, serang 0..1 atau -1, gaya }
function animHumanoid(b, k) {
  const f = Math.sin(k.w * 7.5) * 0.65 * k.gerak;
  b.pahaKa.rotation.x = f; b.pahaKi.rotation.x = -f;
  b.betisKa.rotation.x = Math.max(0, Math.sin(k.w * 7.5 + 1.3)) * 0.8 * k.gerak;
  b.betisKi.rotation.x = Math.max(0, Math.sin(k.w * 7.5 + 1.3 + Math.PI)) * 0.8 * k.gerak;
  b.pinggul.position.y = b.dasarY + Math.abs(Math.sin(k.w * 7.5)) * 0.06 * k.gerak + Math.sin(k.w * 2) * 0.02;
  b.badan.rotation.y = Math.sin(k.w * 7.5) * 0.1 * k.gerak;
  b.badan.rotation.x = (k.bungkuk || 0) + Math.sin(k.w * 2) * 0.03;
  let ka = -f * 0.8, ki = f * 0.8, sKa = -0.25, sKi = -0.25;
  if (k.serang >= 0) {
    const s = k.serang;
    if (k.gaya === 'tembak') { ka = -1.45; sKa = -0.1; }
    else if (k.gaya === 'hantam') {
      const a = s < 0.45 ? (s / 0.45) * -2.7 : -2.7 + ((s - 0.45) / 0.55) * 2.2;
      ka = ki = a; sKa = sKi = -0.2;
    } else {
      ka = s < 0.4 ? (s / 0.4) * -2.4 : -2.4 + ((s - 0.4) / 0.6) * 1.9; sKa = -0.4;
    }
  }
  b.lenganKa.rotation.x = ka; b.lenganKi.rotation.x = ki;
  b.sikuKa.rotation.x = sKa; b.sikuKi.rotation.x = sKi;
  b.lenganKa.rotation.z = -0.12; b.lenganKi.rotation.z = 0.12;
}

// ---------- Musuh biasa ----------
const WARNA_ELITE = { kulit: 0xffd23f, zirah: 0xb8860b };
export function buatMusuh(jenis, elite = false) {
  let hasil;
  const mataHijau = sinar(elite ? 0xff2d2d : 0x9dff00);
  if (jenis === 'prajurit') {
    hasil = humanoid({ kulit: mat(elite ? WARNA_ELITE.kulit : 0x57cc99), zirah: mat(elite ? WARNA_ELITE.zirah : 0x22577a, { metalness: 0.5 }),
      mata: sinar(0x111111), jmlMata: 3, kepala: 1.35, antena: true, senjata: 'blaster' });
    hasil.root.scale.setScalar(0.85);
    hasil.anim = (k) => animHumanoid(hasil.b, k);
  } else if (jenis === 'penembak') {
    hasil = humanoid({ kulit: mat(elite ? WARNA_ELITE.kulit : 0x9d4edd), zirah: mat(elite ? WARNA_ELITE.zirah : 0x3c096c, { metalness: 0.5 }),
      mata: sinar(0xff4fd8), jmlMata: 1, kepala: 1.1, lebar: 0.85, lengan: 0.9, senjata: 'meriam' });
    hasil.root.scale.set(0.9, 1.05, 0.9);
    hasil.anim = (k) => animHumanoid(hasil.b, { ...k, gaya: 'tembak' });
  } else if (jenis === 'raksasa') {
    hasil = humanoid({ kulit: mat(elite ? WARNA_ELITE.kulit : 0xbc4749), zirah: mat(elite ? WARNA_ELITE.zirah : 0x6a040f, { metalness: 0.4 }),
      mata: sinar(0xffe066), jmlMata: 2, kepala: 0.85, lebar: 1.5, lengan: 1.9, tanduk: mat(0xf2e8cf) });
    hasil.root.scale.setScalar(1.45);
    hasil.anim = (k) => animHumanoid(hasil.b, { ...k, gaya: 'hantam', bungkuk: 0.28 });
  } else if (jenis === 'drone') {
    const root = new THREE.Group();
    const b = {};
    b.badan = t(root, [0, 2.6, 0], 'badan');
    m(b.badan, G.tabung, mat(elite ? 0xffd23f : 0xadb5bd, { metalness: 0.7, roughness: 0.3 }), [0, 0, 0], [0.9, 0.16, 0.9]);
    m(b.badan, G.setengahBola, mat(elite ? 0xff9e00 : 0x4361ee, { transparent: true, opacity: 0.8 }), [0, 0.08, 0], [0.5, 0.42, 0.5]);
    m(b.badan, G.bolaK, sinar(0xff2244), [0, 0.18, 0.32], 0.13);
    b.lampu = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.lampu.push(m(b.badan, G.bolaK, mataHijau, [Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9], 0.07)); }
    b.tentakel = [];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const tg = t(b.badan, [Math.sin(a) * 0.4, -0.1, Math.cos(a) * 0.4]); ang(tg, 0.7, 0.05, mat(0x7209b7)); b.tentakel.push(tg); }
    hasil = { root, b, anim: (k) => {
      b.badan.position.y = 2.6 + Math.sin(k.w * 3) * 0.2;
      b.badan.rotation.y = k.w * 1.5;
      b.badan.rotation.z = k.serang >= 0 ? 0.25 : 0;
      b.tentakel.forEach((tg, i) => { tg.rotation.x = Math.sin(k.w * 4 + i * 2) * 0.5; tg.rotation.z = Math.cos(k.w * 3 + i) * 0.4; });
    } };
  } else if (jenis === 'bom') {
    const root = new THREE.Group();
    const b = {};
    b.badan = t(root, [0, 0.62, 0], 'badan');
    m(b.badan, G.bola, mat(elite ? 0xffd23f : 0xff7b00, { roughness: 0.4 }), [0, 0, 0], 0.55);
    m(b.badan, G.torus, mat(0x3d405b), [0, 0, 0], [0.56, 0.56, 1.4], [Math.PI / 2, 0, 0]);
    m(b.badan, G.tabung, mat(0x333333), [0, 0.6, 0], [0.06, 0.22, 0.06]);
    b.api = m(b.badan, G.bolaK, sinar(0xfff275), [0, 0.74, 0], 0.11);
    for (const s of [-1, 1]) m(b.badan, G.bolaK, sinar(0x111111), [s * 0.17, 0.15, 0.47], [0.08, 0.11, 0.05]);
    b.kaki = [];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; const tg = t(b.badan, [Math.sin(a) * 0.35, -0.3, Math.cos(a) * 0.35]); ang(tg, 0.36, 0.06, mat(0x3d405b)); b.kaki.push(tg); }
    hasil = { root, b, anim: (k) => {
      b.badan.position.y = 0.62 + Math.abs(Math.sin(k.w * 14)) * 0.08 * k.gerak;
      b.kaki.forEach((tg, i) => { tg.rotation.x = Math.sin(k.w * 14 + i * Math.PI / 2) * 0.6 * k.gerak; });
      b.api.visible = Math.sin(k.w * 20) > -0.3;
    } };
  }
  if (elite) hasil.root.scale.multiplyScalar(1.22);
  hasil.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return hasil;
}

// ---------- Bos ----------
// Bos memakai bahan sendiri agar bisa berkedip ketika terkena serangan
export function buatBos(cfg, varian = 0) {
  const mats = [];
  const M = (warna, opsi = {}) => { const x = new THREE.MeshStandardMaterial({ color: warna, roughness: 0.5, metalness: 0.2, flatShading: true, ...opsi }); mats.push(x); return x; };
  const S = (warna, opsi = {}) => new THREE.MeshBasicMaterial({ color: warna, ...opsi });
  const w1 = cfg.warna, w2 = cfg.warna2;
  let h; // { root, b, anim, tinggi, terbang }
  switch (cfg.bentuk) {
    case 'kumbang': {
      const root = new THREE.Group(); const b = {};
      b.badan = t(root, [0, 1.5, 0], 'badan');
      const cangkang = M(w1, { metalness: 0.6, roughness: 0.3 });
      m(b.badan, G.bola, cangkang, [0, 0.25, -0.3], [1.6, 1.05, 2.1]);
      m(b.badan, G.kotak, M(w2), [0, 1.25, -0.3], [0.18, 0.18, 3.4]);
      m(b.badan, G.bola, M(0x3a5a40), [0, -0.25, 0], [1.25, 0.6, 1.7]);
      b.kepala = t(b.badan, [0, 0.15, 1.75], 'kepala');
      m(b.kepala, G.bola, M(0x3a5a40), [0, 0, 0.3], [0.85, 0.65, 0.75]);
      m(b.kepala, G.kerucut, M(w2, { metalness: 0.5 }), [0, 0.75, 0.55], [0.25, 1.4, 0.25], [0.55, 0, 0]);
      for (const s of [-1, 1]) m(b.kepala, G.bolaK, S(0xff3b30), [s * 0.38, 0.22, 0.85], 0.13);
      b.rahang = [];
      for (const s of [-1, 1]) { const r = t(b.kepala, [s * 0.4, -0.3, 0.8]); m(r, G.kerucut, M(w2), [0, 0, 0.45], [0.14, 0.9, 0.14], [Math.PI / 2, 0, 0]); b.rahang.push(r); }
      b.kaki = [];
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const pang = t(b.badan, [s * 1.25, -0.25, (i - 1) * 1.05]); pang.rotation.z = s * 1.15;
        ang(pang, 1.2, 0.16, cangkang);
        const lutut = t(pang, [0, -1.2, 0]); lutut.rotation.z = -s * 1.05; ang(lutut, 1.5, 0.12, M(0x3a5a40));
        b.kaki.push({ pang, s, i });
      }
      h = { root, b, tinggi: 3.2, anim: (k) => {
        b.kaki.forEach(({ pang, s, i }) => { pang.rotation.y = Math.sin(k.w * 8 + i * 2 + (s > 0 ? Math.PI : 0)) * 0.35 * k.gerak; });
        b.badan.position.y = 1.5 + Math.sin(k.w * 16) * 0.05 * k.gerak;
        const buka = k.serang >= 0 ? Math.sin(k.serang * Math.PI) * 0.7 : Math.sin(k.w * 3) * 0.15;
        b.rahang[0].rotation.y = -buka; b.rahang[1].rotation.y = buka;
        b.kepala.rotation.x = k.serang >= 0 ? -Math.sin(k.serang * Math.PI) * 0.4 : 0;
      } };
      break;
    }
    case 'ratu': {
      const root = new THREE.Group(); const b = {};
      b.badan = t(root, [0, 1.8, 0], 'badan');
      const kulit = M(w1), aksen = M(w2, { emissive: w2, emissiveIntensity: 0.25 });
      m(b.badan, G.bola, kulit, [0, 0, -1.4], [1.0, 0.9, 1.6]);
      for (let i = 0; i < 3; i++) m(b.badan, G.torus, aksen, [0, 0, -0.9 - i * 0.6], [0.95 - i * 0.12, 0.85 - i * 0.12, 1], [0, 0, 0]);
      m(b.badan, G.bola, kulit, [0, 0.9, 0], [0.55, 0.85, 0.5]);
      b.kepala = t(b.badan, [0, 1.85, 0.1], 'kepala');
      m(b.kepala, G.bola, kulit, [0, 0.2, 0], [0.45, 0.5, 0.42]);
      for (const s of [-1, 1]) m(b.kepala, G.bola, S(0x00f5d4), [s * 0.2, 0.28, 0.32], [0.13, 0.17, 0.08]);
      for (let i = 0; i < 5; i++) m(b.kepala, G.kerucut, M(0xffd60a, { metalness: 0.8, roughness: 0.2 }), [(i - 2) * 0.17, 0.75 + (i === 2 ? 0.12 : 0), -0.05], [0.07, 0.4, 0.07]);
      b.sayap = [];
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
        const sg = t(b.badan, [s * 0.35, 1.1 - j * 0.35, -0.35]);
        m(sg, G.bidang, new THREE.MeshBasicMaterial({ color: j ? 0xff9ef0 : 0xc77dff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), [s * 1.2, 0, -0.2], [2.4, 0.9, 1], [0.2, 0, 0]);
        b.sayap.push({ sg, s, j });
      }
      b.lengan = [];
      for (const s of [-1, 1]) { const l = t(b.badan, [s * 0.55, 1.35, 0.1]); ang(l, 1.0, 0.1, kulit); const c = t(l, [0, -1.0, 0]); m(c, G.kerucut, aksen, [0, -0.35, 0], [0.1, 0.7, 0.1], [Math.PI, 0, 0]); b.lengan.push({ l, s }); }
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const kk = t(b.badan, [s * 0.4, 0.2, -0.2 - i * 0.6]); kk.rotation.z = s * 0.5; ang(kk, 1.9, 0.06, kulit); }
      h = { root, b, tinggi: 4, anim: (k) => {
        b.badan.position.y = 1.8 + Math.sin(k.w * 2.5) * 0.15;
        b.sayap.forEach(({ sg, s, j }) => { sg.rotation.y = s * (0.3 + Math.sin(k.w * 30 + j) * 0.35); });
        b.lengan.forEach(({ l, s }) => { l.rotation.x = k.serang >= 0 ? -2.2 * Math.sin(k.serang * Math.PI) : -0.3 + Math.sin(k.w * 2 + s) * 0.1; l.rotation.z = s * 0.25; });
      } };
      break;
    }
    case 'bola': {
      const root = new THREE.Group(); const b = {};
      b.badan = t(root, [0, 3.0, 0], 'badan');
      m(b.badan, G.ikosa, S(w2), [0, 0, 0], 0.9);
      m(b.badan, G.bola, M(w1, { transparent: true, opacity: 0.55, emissive: w1, emissiveIntensity: 0.4 }), [0, 0, 0], 1.45);
      m(b.badan, G.bolaK, S(0xffffff), [0, 0.1, 1.3], 0.22);
      b.cincin = [];
      for (let i = 0; i < 3; i++) { const c = t(b.badan, [0, 0, 0]); c.rotation.set(i * 1.1, i * 0.7, 0); m(c, G.torus, S(w2), [0, 0, 0], 2.0 + i * 0.25); b.cincin.push(c); }
      b.orbit = t(b.badan, [0, 0, 0]);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; m(b.orbit, G.okta, S(0xffffff), [Math.sin(a) * 2.6, Math.cos(a * 2) * 0.4, Math.cos(a) * 2.6], 0.18); }
      h = { root, b, tinggi: 4.5, terbang: true, anim: (k) => {
        b.badan.position.y = 3.0 + Math.sin(k.w * 2) * 0.3;
        b.cincin.forEach((c, i) => { c.rotation.x += 0.02 * (i + 1); c.rotation.y += 0.015 * (3 - i); });
        b.orbit.rotation.y = k.w * (k.serang >= 0 ? 4 : 1.2);
        b.badan.scale.setScalar(1 + (k.serang >= 0 ? Math.sin(k.serang * Math.PI) * 0.15 : 0));
      } };
      break;
    }
    case 'kristal': case 'lava': case 'jenderal': case 'kembar': {
      const kristal = cfg.bentuk === 'kristal', lava = cfg.bentuk === 'lava', jenderal = cfg.bentuk === 'jenderal';
      const zora = cfg.bentuk === 'kembar' && varian === 1;
      let kulit, zirah, geo = G.bola, mata = S(0xffffff);
      if (kristal) { kulit = M(w1, { transparent: true, opacity: 0.9, emissive: w1, emissiveIntensity: 0.35, metalness: 0.1, roughness: 0.1 }); zirah = M(w2, { emissive: w2, emissiveIntensity: 0.3 }); geo = G.okta; mata = S(0x00b4d8); }
      else if (lava) { kulit = M(w1, { roughness: 0.95 }); zirah = M(w2, { emissive: w2, emissiveIntensity: 0.9 }); geo = G.dodeka; mata = S(0xffd166); }
      else if (jenderal) { kulit = M(w1); zirah = M(w2, { metalness: 0.8, roughness: 0.25 }); mata = S(0xff0054); }
      else { kulit = M(zora ? 0xe9c46a : 0x2a9d8f); zirah = M(zora ? 0x9c6644 : 0x264653, { metalness: 0.5 }); mata = S(zora ? 0xff006e : 0x80ffdb); }
      const hu = humanoid({ kulit, zirah, geo, mata, jmlMata: jenderal ? 1 : 2, kepala: kristal || lava ? 0.9 : 1.1, lebar: lava ? 1.5 : kristal ? 1.35 : zora ? 0.9 : 1.2,
        lengan: lava ? 2.0 : kristal ? 1.6 : zora ? 1.0 : 1.5, senjata: zora ? 'pedang' : jenderal ? 'meriam' : null, tanduk: cfg.bentuk === 'kembar' && !zora ? M(0xf4f1de) : null });
      const b = hu.b;
      if (kristal) for (let i = 0; i < 5; i++) m(b.badan, G.okta, zirah, [(i - 2) * 0.22, 1.0 + Math.abs(i - 2) * -0.1, -0.3], [0.12, 0.55 - Math.abs(i - 2) * 0.1, 0.12], [-0.4, 0, (i - 2) * 0.25]);
      if (lava) for (let i = 0; i < 6; i++) m(b.badan, G.dodeka, zirah, [Math.sin(i) * 0.35, 0.2 + i * 0.13, 0.25], 0.09);
      if (jenderal) {
        m(b.kepala, G.kerucut, zirah, [0, 0.72, -0.05], [0.1, 0.5, 0.35]);
        for (const s of [-1, 1]) m(b.badan, G.bola, zirah, [s * 0.62, 0.72, 0], [0.32, 0.2, 0.3]);
        b.jubah = t(b.badan, [0, 0.75, -0.25]);
        m(b.jubah, G.bidang, M(0x9d0208, { side: THREE.DoubleSide }), [0, -0.75, 0], [1.1, 1.6, 1]);
      }
      const sk = cfg.ukuran;
      hu.root.scale.setScalar(sk);
      const gaya = jenderal ? 'tembak' : zora ? 'pukul' : 'hantam';
      h = { root: hu.root, b, tinggi: 2.6 * sk, anim: (k) => {
        animHumanoid(b, { ...k, gaya: k.gayaKhusus || gaya, bungkuk: lava || kristal ? 0.15 : 0 });
        if (b.jubah) b.jubah.rotation.x = 0.15 + k.gerak * 0.35 + Math.sin(k.w * 3) * 0.05;
      } };
      break;
    }
    case 'bayangan': {
      const root = new THREE.Group(); const b = {};
      b.badan = t(root, [0, 0.6, 0], 'badan');
      const jubah = M(w1, { transparent: true, opacity: 0.92, roughness: 0.9 });
      m(b.badan, G.kerucut, jubah, [0, 1.6, 0], [1.1, 3.2, 1.0]);
      b.kepala = t(b.badan, [0, 3.1, 0.1], 'kepala');
      m(b.kepala, G.bola, jubah, [0, 0.1, 0], [0.62, 0.7, 0.62]);
      m(b.kepala, G.bola, S(0x05030a), [0, 0.02, 0.3], [0.45, 0.5, 0.4]);
      for (const s of [-1, 1]) m(b.kepala, G.bola, S(w2), [s * 0.17, 0.08, 0.66], [0.09, 0.05, 0.04]);
      b.lengan = [];
      for (const s of [-1, 1]) { const l = t(b.badan, [s * 0.65, 2.55, 0.1]); ang(l, 1.4, 0.16, jubah); for (let i = 0; i < 3; i++) m(l, G.kerucut, S(w2), [(i - 1) * 0.08, -1.55, 0.05], [0.04, 0.35, 0.04], [Math.PI, 0, 0]); b.lengan.push({ l, s }); }
      h = { root, b, tinggi: 4, terbang: true, anim: (k) => {
        b.badan.position.y = 0.6 + Math.sin(k.w * 2.2) * 0.25;
        b.lengan.forEach(({ l, s }) => { l.rotation.x = k.serang >= 0 ? -1.6 - Math.sin(k.serang * Math.PI) * 0.6 : -0.3 + Math.sin(k.w * 1.5 + s) * 0.15; l.rotation.z = s * 0.35; });
      } };
      break;
    }
    case 'naga': {
      const root = new THREE.Group(); const b = {};
      b.badan = t(root, [0, 2.4, 0], 'kepala');
      const sisik = M(w1, { metalness: 0.4, roughness: 0.35 }), sirip = M(w2, { emissive: w2, emissiveIntensity: 0.5, side: THREE.DoubleSide });
      m(b.badan, G.kotak, sisik, [0, 0, 0], [1.3, 0.9, 1.6]);
      m(b.badan, G.kotak, sisik, [0, -0.1, 1.1], [0.9, 0.55, 1.1]);
      b.rahang = t(b.badan, [0, -0.35, 0.5]);
      m(b.rahang, G.kotak, sisik, [0, -0.1, 0.65], [0.8, 0.25, 1.2]);
      for (const s of [-1, 1]) {
        m(b.badan, G.kerucut, sirip, [s * 0.45, 0.65, -0.5], [0.15, 1.0, 0.15], [-0.9, 0, s * 0.3]);
        m(b.badan, G.bolaK, S(w2), [s * 0.5, 0.2, 0.75], 0.14);
      }
      h = { root, b, tinggi: 3.5, terbang: true, segmen: { jumlah: 12, sisik, sirip }, anim: (k) => {
        b.rahang.rotation.x = k.serang >= 0 ? 0.6 * Math.sin(k.serang * Math.PI) : 0.1 + Math.sin(k.w * 3) * 0.05;
        b.badan.position.y = 2.4 + Math.sin(k.w * 2) * 0.3;
      } };
      break;
    }
    case 'kaisar': {
      const root = new THREE.Group(); const b = {};
      b.takhta = t(root, [0, 1.2, 0], 'takhta');
      const emas = M(w2, { metalness: 0.85, roughness: 0.25 }), ungu = M(w1);
      m(b.takhta, G.tabung, emas, [0, 0, 0], [2.4, 0.35, 2.4]);
      m(b.takhta, G.torus, S(0xff4fd8), [0, -0.25, 0], [2.3, 2.3, 2.3], [Math.PI / 2, 0, 0]);
      m(b.takhta, G.kotak, ungu, [0, 2.0, -1.3], [2.6, 3.8, 0.35]);
      m(b.takhta, G.kerucut, emas, [0, 4.2, -1.3], [0.5, 1.0, 0.3]);
      const hu = humanoid({ kulit: M(0x7b2cbf), zirah: emas, mata: S(0xff9e00), jmlMata: 3, kepala: 1.2, lebar: 1.3, lengan: 1.4, antena: false });
      hu.root.position.set(0, 0.0, -0.2); hu.root.scale.setScalar(1.6);
      b.takhta.add(hu.root);
      const hb = hu.b;
      for (let i = 0; i < 5; i++) m(hb.kepala, G.kerucut, emas, [(i - 2) * 0.15, 0.68 + (i === 2 ? 0.1 : 0), 0], [0.07, 0.34, 0.07]);
      // sepasang lengan tambahan
      b.lenganEkstra = [];
      for (const s of [-1, 1]) { const l = t(hb.badan, [s * 0.65, 0.4, 0.05]); m(l, G.bola, emas, [0, 0, 0], 0.12); ang(l, 0.85, 0.09, M(0x7b2cbf)); b.lenganEkstra.push({ l, s }); }
      hb.jubah = t(hb.badan, [0, 0.75, -0.28]);
      m(hb.jubah, G.bidang, M(0xd00000, { side: THREE.DoubleSide }), [0, -0.6, 0], [1.3, 1.3, 1]);
      h = { root, b, tinggi: 5.5, terbang: true, anim: (k) => {
        b.takhta.position.y = 1.2 + Math.sin(k.w * 1.8) * 0.2;
        animHumanoid(hb, { ...k, gerak: 0, gaya: k.gayaKhusus || 'tembak' });
        hb.pahaKa.rotation.x = hb.pahaKi.rotation.x = -1.45; hb.betisKa.rotation.x = hb.betisKi.rotation.x = 1.45;
        hb.pinggul.position.y = hb.dasarY + 0.15;
        b.lenganEkstra.forEach(({ l, s }) => { l.rotation.x = k.serang >= 0 ? -1.8 : -0.6 + Math.sin(k.w * 2 + s) * 0.3; l.rotation.z = s * 0.6; });
      } };
      break;
    }
  }
  if (!h.terbang && h.tinggi === undefined) h.tinggi = 3;
  h.mats = mats;
  h.mats.forEach((x) => { x.userData.emisAsli = x.emissive.clone(); x.userData.intAsli = x.emissiveIntensity; });
  return h;
}

// Kristal Kekuatan (power-up) — permata melayang dengan cincin
export function buatKristal(warna) {
  const root = new THREE.Group();
  const inti = m(root, G.okta, new THREE.MeshStandardMaterial({ color: warna, emissive: warna, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.2, flatShading: true }), [0, 1.3, 0], [0.45, 0.7, 0.45]);
  const cincin = m(root, G.torus, sinar(warna), [0, 0.12, 0], [0.9, 0.9, 0.9], [Math.PI / 2, 0, 0]);
  const tiang = m(root, G.tabung, new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0.18, depthWrite: false }), [0, 2.5, 0], [0.5, 5, 0.5]);
  return { root, inti, cincin, tiang };
}
