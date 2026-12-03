// DEFENSE EARTH — game pertahanan Bumi untuk siswa SD (main sendiri atau bersama secara real-time)
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { ambilSoal } from './soal.js?v=1.2.0';
import { INTRO, ENDING, KARAKTER, BAB, bosUntukLevel, babUntukLevel } from './cerita.js?v=1.2.0';
import { buatMusuh, buatBos, buatKristal, G, mat, sinar } from './alien.js?v=1.2.0';
import { siapkanAudio, suara, aturSuara } from './audio.js?v=1.2.0';
import { buatRuang, gabungRuang, kirim, tutupJaringan } from './jaringan.js?v=1.2.0';

const VERSI = '1.2.0';
const $ = (id) => document.getElementById(id);
const R_ARENA = 40;
const TOTAL_LEVEL = 50;
const acak = (a, b) => a + Math.random() * (b - a);
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const sudutBeda = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
$('versi').textContent = 'v' + VERSI;

// ---------------- Simpanan ----------------
const KUNCI = 'defenseEarth.simpan';
const simpan = { kelas: 0, karakter: 'prahara', terbuka: 1, bintang: {}, skorTinggi: 0, introDilihat: false, suara: true, nama: '' };
try { Object.assign(simpan, JSON.parse(localStorage.getItem(KUNCI)) || {}); } catch (e) { /* abaikan */ }
const simpanData = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch (e) { /* abaikan */ } };
aturSuara(simpan.suara);

// ---------------- Renderer & adegan ----------------
const renderer = new THREE.WebGLRenderer({ canvas: $('kanvas'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
function ukuranLayar() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, true);
  kamera.aspect = w / h; kamera.updateProjectionMatrix();
  pMat.uniforms.skala.value = h * renderer.getPixelRatio() / 2;
}
const hemi = new THREE.HemisphereLight(0xffffff, 0x4a5568, 1.5);
scene.add(hemi);
const matahari = new THREE.DirectionalLight(0xffffff, 2.1);
matahari.position.set(25, 45, 30);
scene.add(matahari);

// ---------------- Partikel (satu draw call) ----------------
const MAX_P = 2000;
const pPos = new Float32Array(MAX_P * 3), pWarna = new Float32Array(MAX_P * 4), pUkuran = new Float32Array(MAX_P);
const pData = { vx: new Float32Array(MAX_P), vy: new Float32Array(MAX_P), vz: new Float32Array(MAX_P), umur: new Float32Array(MAX_P), maks: new Float32Array(MAX_P),
  u0: new Float32Array(MAX_P), u1: new Float32Array(MAX_P), grav: new Float32Array(MAX_P), r: new Float32Array(MAX_P), g: new Float32Array(MAX_P), b: new Float32Array(MAX_P) };
let pJumlah = 0;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('warna', new THREE.BufferAttribute(pWarna, 4).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('ukuran', new THREE.BufferAttribute(pUkuran, 1).setUsage(THREE.DynamicDrawUsage));
const pMat = new THREE.ShaderMaterial({
  uniforms: { skala: { value: 400 } },
  vertexShader: 'attribute float ukuran; attribute vec4 warna; varying vec4 vW; uniform float skala; void main(){ vW = warna; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = ukuran * skala / -mv.z; gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec4 vW; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard; gl_FragColor = vec4(vW.rgb, vW.a * smoothstep(0.5, 0.05, d)); \n#include <colorspace_fragment>\n }',
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
const pTitik = new THREE.Points(pGeo, pMat);
pTitik.frustumCulled = false;
scene.add(pTitik);
const _w = new THREE.Color();
function semprot(x, y, z, n, o = {}) {
  _w.set(o.warna ?? 0xffffff);
  const kec = o.kec ?? 4, umur = o.umur ?? 0.6, uk = o.ukuran ?? 0.5;
  for (let i = 0; i < n && pJumlah < MAX_P; i++) {
    const k = pJumlah++;
    pPos[k * 3] = x + (o.lebar ? acak(-o.lebar, o.lebar) : 0); pPos[k * 3 + 1] = y; pPos[k * 3 + 2] = z + (o.lebar ? acak(-o.lebar, o.lebar) : 0);
    let vx, vy, vz;
    if (o.arah) {
      const s = o.sebar ?? 0.3;
      vx = o.arah.x + acak(-s, s); vy = o.arah.y + acak(-s, s); vz = o.arah.z + acak(-s, s);
      const L = Math.hypot(vx, vy, vz) || 1; const v = kec * acak(0.6, 1.2); vx = vx / L * v; vy = vy / L * v; vz = vz / L * v;
    } else {
      const a = Math.random() * Math.PI * 2, e = acak(-1, 1), v = kec * acak(0.3, 1);
      vx = Math.cos(a) * Math.sqrt(1 - e * e) * v; vy = Math.abs(e) * v * (o.keAtas ? 1 : Math.sign(e)); vz = Math.sin(a) * Math.sqrt(1 - e * e) * v;
    }
    pData.vx[k] = vx; pData.vy[k] = vy; pData.vz[k] = vz;
    pData.umur[k] = 0; pData.maks[k] = umur * acak(0.7, 1.3);
    pData.u0[k] = uk * acak(0.7, 1.3); pData.u1[k] = o.ukuranAkhir ?? uk * 0.2;
    pData.grav[k] = o.grav ?? 0;
    const variasi = o.variasi ?? 0.15;
    pData.r[k] = jepit(_w.r + acak(-variasi, variasi), 0, 1); pData.g[k] = jepit(_w.g + acak(-variasi, variasi), 0, 1); pData.b[k] = jepit(_w.b + acak(-variasi, variasi), 0, 1);
  }
}
function updatePartikel(dt) {
  for (let k = 0; k < pJumlah; k++) {
    pData.umur[k] += dt;
    if (pData.umur[k] >= pData.maks[k]) {
      const j = --pJumlah;
      if (k !== j) {
        pPos[k * 3] = pPos[j * 3]; pPos[k * 3 + 1] = pPos[j * 3 + 1]; pPos[k * 3 + 2] = pPos[j * 3 + 2];
        for (const key in pData) pData[key][k] = pData[key][j];
      }
      k--; continue;
    }
    pData.vy[k] -= pData.grav[k] * dt;
    const hambat = Math.exp(-1.8 * dt);
    pData.vx[k] *= hambat; pData.vz[k] *= hambat;
    pPos[k * 3] += pData.vx[k] * dt; pPos[k * 3 + 1] += pData.vy[k] * dt; pPos[k * 3 + 2] += pData.vz[k] * dt;
    const f = pData.umur[k] / pData.maks[k];
    pUkuran[k] = pData.u0[k] + (pData.u1[k] - pData.u0[k]) * f;
    pWarna[k * 4] = pData.r[k]; pWarna[k * 4 + 1] = pData.g[k]; pWarna[k * 4 + 2] = pData.b[k]; pWarna[k * 4 + 3] = 1 - f * f;
  }
  pGeo.setDrawRange(0, pJumlah);
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.warna.needsUpdate = true; pGeo.attributes.ukuran.needsUpdate = true;
}

// ---------------- Efek sementara ----------------
const efek = [];
function tambahEfek(obj, dur, upd, induk = scene) {
  if (obj) induk.add(obj);
  const e = { obj, t: 0, dur, upd, induk };
  efek.push(e);
  return e;
}
function updateEfek(dt) {
  for (let i = efek.length - 1; i >= 0; i--) {
    const e = efek[i];
    e.t += dt;
    const k = Math.min(1, e.t / e.dur);
    if (e.upd) e.upd(e, k, dt);
    if (k >= 1 || e.hapus) {
      if (e.obj) { e.induk.remove(e.obj); e.obj.traverse((o) => { if (o.material && o.material.userData.sekali) o.material.dispose(); }); }
      efek.splice(i, 1);
    }
  }
}
function bahanSekali(warna, opacity = 0.6, additive = true) {
  const m = new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  m.userData.sekali = true;
  return m;
}
const geoCincin = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
const geoLingkaran = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
const geoGaris = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);

function efekPortal(x, z, warna = 0xb14cff) {
  const g = new THREE.Group();
  const tiang = new THREE.Mesh(G.tabung, bahanSekali(warna, 0.5));
  tiang.scale.set(1.1, 14, 1.1); tiang.position.y = 7; g.add(tiang);
  const c = new THREE.Mesh(geoCincin, bahanSekali(warna, 0.9)); c.position.y = 0.05; g.add(c);
  g.position.set(x, 0, z);
  tambahEfek(g, 0.9, (e, k) => { tiang.material.opacity = 0.55 * (1 - k); tiang.scale.x = tiang.scale.z = 1.1 * (1 - k * 0.7); c.scale.setScalar(1 + k * 1.5); c.material.opacity = 0.9 * (1 - k); });
  semprot(x, 1, z, 18, { warna, kec: 5, umur: 0.6, ukuran: 0.5, keAtas: true });
}
function ledakan(x, y, z, besar = 1, warna = 0xff9e00) {
  semprot(x, y, z, Math.floor(26 * besar), { warna, kec: 7 * besar, umur: 0.7, ukuran: 0.9 * besar, grav: 2 });
  semprot(x, y, z, Math.floor(12 * besar), { warna: 0xfff3b0, kec: 3 * besar, umur: 0.4, ukuran: 1.3 * besar });
  const c = new THREE.Mesh(geoCincin, bahanSekali(warna, 0.8));
  c.position.set(x, 0.1, z);
  tambahEfek(c, 0.45, (e, k) => { c.scale.setScalar(0.5 + k * 3.5 * besar); c.material.opacity = 0.8 * (1 - k); });
}

// ---------------- Angka melayang ----------------
const lapisAngka = $('angka');
const angkaList = [];
const _v = new THREE.Vector3();
function angka(teks, x, y, z, warna = '#fff', ukuran = 20) {
  if (angkaList.length > 36) { const o = angkaList.shift(); o.el.remove(); }
  const el = document.createElement('div');
  el.className = 'ang'; el.textContent = teks; el.style.color = warna; el.style.fontSize = ukuran + 'px';
  lapisAngka.appendChild(el);
  angkaList.push({ el, x: x + acak(-0.4, 0.4), y, z, t: 0 });
}
function updateAngka(dt) {
  for (let i = angkaList.length - 1; i >= 0; i--) {
    const a = angkaList[i];
    a.t += dt; a.y += dt * 1.6;
    if (a.t > 0.9) { a.el.remove(); angkaList.splice(i, 1); continue; }
    _v.set(a.x, a.y, a.z).project(kamera);
    a.el.style.left = ((_v.x + 1) / 2 * innerWidth) + 'px';
    a.el.style.top = ((1 - _v.y) / 2 * innerHeight) + 'px';
    a.el.style.opacity = String(1 - Math.max(0, (a.t - 0.5) / 0.4));
  }
}

// ---------------- Tekstur buatan ----------------
function teksturKanvas(w, h, gambar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  gambar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const teksturBumi = teksturKanvas(256, 128, (g, w, h) => {
  g.fillStyle = '#1f6fd1'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3fae49';
  const benua = [[40, 40, 30, 22], [70, 80, 18, 26], [130, 38, 40, 20], [150, 70, 22, 28], [200, 85, 24, 14], [215, 45, 16, 12]];
  for (const [x, y, rx, ry] of benua) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f4f9ff'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
});
function teksturLantai(dasar, garis) {
  const t = teksturKanvas(256, 256, (g, w, h) => {
    g.fillStyle = dasar; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; g.fillRect(Math.random() * w, Math.random() * h, 6, 6); }
    g.strokeStyle = garis; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
    g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.globalAlpha = 0.4; g.stroke();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function teksturJendela(malam) {
  return teksturKanvas(64, 128, (g, w, h) => {
    g.fillStyle = malam ? '#141a33' : '#8aa4bf'; g.fillRect(0, 0, w, h);
    for (let y = 6; y < h - 6; y += 12) for (let x = 5; x < w - 5; x += 12) {
      g.fillStyle = malam ? (Math.random() < 0.55 ? '#ffd166' : '#222a4d') : (Math.random() < 0.3 ? '#dff3ff' : '#4f6d8f');
      g.fillRect(x, y, 7, 8);
    }
  });
}

// ---------------- Arena ----------------
const arena = new THREE.Group();
scene.add(arena);
let babAktif = -1;
let bintangLangit = null;
function acakBenih(s) { return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function bangunArena(iBab) {
  babAktif = iBab;
  const bab = BAB[iBab];
  arena.traverse((o) => { if (o.material && o.material.userData.arena) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  arena.clear();
  const A = (opsi) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.05, flatShading: true, ...opsi }); m.userData.arena = true; return m; };
  const rnd = acakBenih(iBab * 977 + 13);
  // langit
  const langitMat = new THREE.ShaderMaterial({
    uniforms: { atas: { value: new THREE.Color(bab.langit[0]) }, bawah: { value: new THREE.Color(bab.langit[1]) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 atas; uniform vec3 bawah; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6 + 0.15, 0.0, 1.0); gl_FragColor = vec4(mix(bawah, atas, h), 1.0); \n#include <colorspace_fragment>\n }',
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  langitMat.userData.arena = true;
  const langit = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), langitMat);
  langit.renderOrder = -10;
  arena.add(langit);
  const malam = ['gedung_malam', 'bulan', 'mars', 'kapal'].includes(bab.dekor);
  if (malam) {
    const n = 900, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = rnd() * 0.95 + 0.03; const r = 450; p[i * 3] = Math.cos(a) * Math.sqrt(1 - e * e) * r; p[i * 3 + 1] = e * r; p[i * 3 + 2] = Math.sin(a) * Math.sqrt(1 - e * e) * r; }
    const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pm = new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false }); pm.userData.arena = true;
    bintangLangit = new THREE.Points(gb, pm); arena.add(bintangLangit);
  }
  scene.fog = new THREE.Fog(bab.kabut, 70, 230);
  hemi.intensity = 1.5 * bab.terang; matahari.intensity = 2.1 * bab.terang;
  hemi.color.set(malam ? 0xb8c4ff : 0xffffff);
  // lantai arena dan luar
  const tl = teksturLantai(bab.tanah, bab.garis); tl.repeat.set(14, 14);
  const lantai = new THREE.Mesh(new THREE.CircleGeometry(R_ARENA + 5, 72).rotateX(-Math.PI / 2), A({ map: tl }));
  arena.add(lantai);
  const luar = new THREE.Mesh(new THREE.RingGeometry(R_ARENA + 5, 420, 72, 1).rotateX(-Math.PI / 2), A({ color: new THREE.Color(bab.tanah).multiplyScalar(0.8) }));
  luar.position.y = -0.02;
  arena.add(luar);
  // batas arena
  const tiangMat = A({ color: 0x2b2d42, metalness: 0.6 });
  const lampuMat = new THREE.MeshBasicMaterial({ color: 0x4cf2ff }); lampuMat.userData.arena = true;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2, x = Math.sin(a) * (R_ARENA + 1.5), z = Math.cos(a) * (R_ARENA + 1.5);
    const tg = new THREE.Mesh(G.tabung, tiangMat); tg.scale.set(0.25, 2.2, 0.25); tg.position.set(x, 1.1, z); arena.add(tg);
    const lp = new THREE.Mesh(G.bolaK, lampuMat); lp.scale.setScalar(0.28); lp.position.set(x, 2.3, z); arena.add(lp);
  }
  const garisBatas = new THREE.Mesh(new THREE.RingGeometry(R_ARENA + 1.2, R_ARENA + 1.8, 96).rotateX(-Math.PI / 2), lampuMat);
  garisBatas.position.y = 0.03; arena.add(garisBatas);
  // dekorasi
  const posisi = (rMin = 52, rMax = 140) => { const a = rnd() * Math.PI * 2, r = rMin + rnd() * (rMax - rMin); return [Math.sin(a) * r, Math.cos(a) * r]; };
  const tambah = (geo, m, x, y, z, sx, sy, sz, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = ry; arena.add(o); return o; };
  const d = bab.dekor;
  if (d === 'gedung' || d === 'gedung_malam') {
    const tj = teksturJendela(d === 'gedung_malam');
    const mg = [A({ map: tj, color: 0xffffff }), A({ map: tj, color: 0xc9d6ff }), A({ map: tj, color: 0xffe8d6 })];
    if (d === 'gedung_malam') mg.forEach((m) => { m.emissiveMap = tj; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = 0.9; });
    for (let i = 0; i < 70; i++) { const [x, z] = posisi(54, 150); const h = 8 + rnd() * 30; const w = 6 + rnd() * 8; tambah(G.kotak, mg[i % 3], x, h / 2, z, w, h, w, rnd() * Math.PI); }
  } else if (d === 'pohon' || d === 'salju') {
    const batang = A({ color: 0x6b4423 }), daun = [A({ color: d === 'salju' ? 0x2d6a4f : 0x2d9a3f }), A({ color: d === 'salju' ? 0xf1f8ff : 0x52b84f })];
    for (let i = 0; i < 110; i++) {
      const [x, z] = posisi(50, 130); const s = 1.2 + rnd() * 1.6;
      tambah(G.tabung, batang, x, 1.5 * s, z, 0.35 * s, 3 * s, 0.35 * s);
      if (d === 'salju') { tambah(G.kerucut, daun[0], x, 4.2 * s, z, 1.8 * s, 4 * s, 1.8 * s); tambah(G.kerucut, daun[1], x, 5.6 * s, z, 1.1 * s, 2 * s, 1.1 * s); }
      else { tambah(G.ikosa, daun[i % 2], x, 4.5 * s, z, 2.2 * s, 2 * s, 2.2 * s, rnd() * 3); tambah(G.ikosa, daun[(i + 1) % 2], x + 0.6 * s, 5.8 * s, z, 1.4 * s, 1.3 * s, 1.4 * s); }
    }
    if (d === 'salju') { const es = A({ color: 0xbde0fe, metalness: 0.3, roughness: 0.15 }); for (let i = 0; i < 8; i++) { const [x, z] = posisi(55, 120); tambah(geoLingkaran, es, x, 0.05, z, 8 + rnd() * 8, 1, 5 + rnd() * 6); } }
  } else if (d === 'gurun') {
    const kaktus = A({ color: 0x4f772d }), pasir = A({ color: 0xe0b870 }), logam = A({ color: 0xdfe7ef, metalness: 0.5, roughness: 0.3 });
    for (let i = 0; i < 40; i++) { const [x, z] = posisi(50, 120); const s = 1 + rnd(); tambah(G.tabung, kaktus, x, 2 * s, z, 0.5 * s, 4 * s, 0.5 * s); tambah(G.tabung, kaktus, x + 0.8 * s, 2.6 * s, z, 0.3 * s, 1.6 * s, 0.3 * s); }
    for (let i = 0; i < 25; i++) { const [x, z] = posisi(60, 160); tambah(G.bola, pasir, x, 0, z, 10 + rnd() * 12, 3 + rnd() * 3, 8 + rnd() * 10); }
    for (let i = 0; i < 8; i++) { const [x, z] = posisi(55, 90); tambah(G.tabung, logam, x, 3, z, 0.4, 6, 0.4); const p = tambah(G.setengahBola, logam, x, 6.5, z, 4, 1.5, 4); p.rotation.x = -2.2; p.rotation.z = rnd(); }
  } else if (d === 'vulkan') {
    const batu = A({ color: 0x2b2118 }), lava = new THREE.MeshBasicMaterial({ color: 0xff5400 }); lava.userData.arena = true;
    for (let i = 0; i < 5; i++) { const [x, z] = posisi(110, 200); const s = 20 + rnd() * 20; tambah(G.kerucut, batu, x, s * 0.7, z, s, s * 1.4, s); tambah(G.bola, lava, x, s * 1.35, z, s * 0.25, s * 0.08, s * 0.25); }
    for (let i = 0; i < 45; i++) { const [x, z] = posisi(50, 120); const s = 1 + rnd() * 3; tambah(G.dodeka, batu, x, s * 0.5, z, s, s, s, rnd() * 3); }
    for (let i = 0; i < 10; i++) { const [x, z] = posisi(52, 100); tambah(geoLingkaran, lava, x, 0.05, z, 3 + rnd() * 5, 1, 2 + rnd() * 4); }
  } else if (d === 'pantai') {
    const laut = A({ color: 0x1b98e0, metalness: 0.2, roughness: 0.2, transparent: true, opacity: 0.92 });
    const lautM = new THREE.Mesh(new THREE.PlaneGeometry(600, 300).rotateX(-Math.PI / 2), laut); lautM.position.set(0, 0.06, -200); arena.add(lautM);
    const batang = A({ color: 0x8d6e4a }), daun = A({ color: 0x2a9d47, side: THREE.DoubleSide });
    for (let i = 0; i < 45; i++) {
      const [x, z] = posisi(50, 120); if (z < -55) continue; const s = 1 + rnd() * 0.8;
      const btg = tambah(G.tabung, batang, x, 3.5 * s, z, 0.3 * s, 7 * s, 0.3 * s); btg.rotation.z = (rnd() - 0.5) * 0.3;
      for (let j = 0; j < 6; j++) { const dn = tambah(G.kerucut, daun, x, 7 * s, z, 0.5 * s, 3.5 * s, 0.15 * s, (j / 6) * Math.PI * 2); dn.rotation.x = 1.9; }
    }
    const rumah = [A({ color: 0xf4a261 }), A({ color: 0xe9f5db }), A({ color: 0x90e0ef })], atap = A({ color: 0xc1121f });
    for (let i = 0; i < 18; i++) { const [x, z] = posisi(55, 110); if (z < -50) continue; tambah(G.kotak, rumah[i % 3], x, 2, z, 5, 4, 5); tambah(G.kerucut, atap, x, 5, z, 4, 2.2, 4, Math.PI / 4); }
  } else if (d === 'bulan' || d === 'mars') {
    const batu = A({ color: d === 'bulan' ? 0x6c6f7a : 0x7f2f1a }), kawah = A({ color: d === 'bulan' ? 0x5d606b : 0x8c3a22 });
    for (let i = 0; i < 50; i++) { const [x, z] = posisi(50, 140); const s = 1 + rnd() * 3.5; tambah(G.dodeka, batu, x, s * 0.4, z, s, s * 0.8, s, rnd() * 3); }
    for (let i = 0; i < 16; i++) { const [x, z] = posisi(52, 140); const s = 5 + rnd() * 10; tambah(new THREE.TorusGeometry(1, 0.15, 6, 24).rotateX(Math.PI / 2), kawah, x, 0.1, z, s, 2, s); }
    if (d === 'bulan') { const bumi = new THREE.Mesh(new THREE.SphereGeometry(45, 32, 20), new THREE.MeshBasicMaterial({ map: teksturBumi, fog: false })); bumi.material.userData.arena = true; bumi.position.set(-120, 140, -330); arena.add(bumi); }
    else { const kubah = A({ color: 0xe9ecef, metalness: 0.4, roughness: 0.3 }); for (let i = 0; i < 8; i++) { const [x, z] = posisi(55, 100); tambah(G.setengahBola, kubah, x, 0, z, 6, 5, 6); } }
  } else if (d === 'kapal') {
    const panel = A({ color: 0x3a3a5a, metalness: 0.7, roughness: 0.35 }), neon = new THREE.MeshBasicMaterial({ color: 0xb14cff }); neon.userData.arena = true;
    for (let i = 0; i < 40; i++) { const [x, z] = posisi(52, 120); const h = 4 + rnd() * 18; tambah(G.kotak, panel, x, h / 2, z, 4 + rnd() * 6, h, 4 + rnd() * 6, rnd() * 3); tambah(G.kotak, neon, x, h + 0.1, z, 2, 0.3, 2); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; tambah(G.kotak, neon, Math.sin(a) * 47, 0.05, Math.cos(a) * 47, 0.4, 0.1, 10, a); }
  }
}

// ---------------- Menara Perisai ----------------
const menara = { grup: new THREE.Group(), hp: 1, maks: 1, cincin: [], kedip: 0, tembakT: 2, radius: 3.2 };
(function bangunMenara() {
  const g = menara.grup;
  const logam = mat(0xc9d6e3, { metalness: 0.7, roughness: 0.3 }), gelap = mat(0x2b2d42, { metalness: 0.6 });
  const dasar = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1, 6), gelap); dasar.position.y = 0.5; g.add(dasar);
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 7, 8), logam); tiang.position.y = 4.5; g.add(tiang);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; const p = new THREE.Mesh(G.kotak, logam); p.scale.set(0.4, 5, 0.4); p.position.set(Math.sin(a) * 2, 3.2, Math.cos(a) * 2); p.rotation.z = Math.cos(a) * 0.25; p.rotation.x = -Math.sin(a) * 0.25; g.add(p); }
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(G.torus, sinar(0x4cf2ff)); c.scale.setScalar(1.6 + i * 0.4); c.position.y = 3 + i * 1.6; c.rotation.x = Math.PI / 2; g.add(c); menara.cincin.push(c); }
  menara.bola = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 20), new THREE.MeshStandardMaterial({ map: teksturBumi, roughness: 0.6, emissive: 0x112244, emissiveIntensity: 0.4 }));
  menara.bola.position.y = 9.6; g.add(menara.bola);
  menara.kubah = new THREE.Mesh(new THREE.SphereGeometry(4.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4cf2ff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  g.add(menara.kubah);
  scene.add(g);
})();

// ---------------- Main bersama (keadaan jaringan) ----------------
const mp = {
  aktif: false, host: false, klien: false, kode: '', pidSaya: 'H', pemain: [], conns: new Map(), hostConn: null,
  idSeq: 0, kirimT: 0, antrian: [], menu: false, nomor: 1,
};
const jumlahPemain = () => (mp.aktif ? Math.max(1, mp.pemain.length) : 1);
const kesulitanUntuk = (n) => 1 + 0.3 * (Math.max(1, n) - 1);
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
function kirimKePid(pid, pesan) { const c = mp.conns.get(pid); if (c) kirim(c, pesan); }
function siarkan(pesan) { for (const c of mp.conns.values()) kirim(c, pesan); }
function kirimHost(pesan) { kirim(mp.hostConn, pesan); }
function antri(ev) { if (mp.host) mp.antrian.push(ev); }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- Model pahlawan ----------------
const MODEL = {};
const DATA_HERO = {
  prahara: { hp: 320, armor: 0.45, cepat: 3.9, putar: 1.7, skala: 1.0, radius: 1.3, kam: 1.1, tinggiLabel: 4.1 },
  rexantara: { hp: 230, armor: 0.25, cepat: 6.3, cepatRobot: 5.6, putar: 12, skala: 0.85, radius: 1.3, kam: 1.15, tinggiLabel: 4.7 },
  botika: { hp: 140, armor: 0, cepat: 9.2, putar: 18, skala: 1.65, radius: 0.8, kam: 0.95, tinggiLabel: 2.9 },
};
const WARNA_HERO = { prahara: '#2ec4b6', rexantara: '#e63946', botika: '#f77f00' };
const STAT_KARTU = { prahara: [100, 95, 25, 80, 100], rexantara: [70, 60, 60, 95, 45], botika: [38, 15, 100, 45, 35] };
const NAMA_HERO = ['prahara', 'rexantara', 'botika'];

// Membuat klip animasi baru dari pose awal klip dasar (rotasi tulang tambahan dalam radian)
function klipKustom(nama, dasar, durasi, kunci) {
  const tracks = [];
  for (const tr of dasar.tracks) {
    const [node, prop] = tr.name.split('.');
    const n = tr.getValueSize();
    const v0 = Array.from(tr.values.slice(0, n));
    if (prop === 'quaternion' && kunci[node]) {
      const qb = new THREE.Quaternion().fromArray(v0);
      const waktu = [], nilai = [];
      for (const [tt, x, y, z] of kunci[node]) {
        const q = qb.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
        waktu.push(tt); nilai.push(q.x, q.y, q.z, q.w);
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(tr.name, waktu, nilai));
    } else {
      tracks.push(new tr.constructor(tr.name, [0, durasi], [...v0, ...v0]));
    }
  }
  return new THREE.AnimationClip(nama, durasi, tracks);
}

const pahlawan = []; // semua pahlawan di arena (pemain lokal + teman)
let hero = null; // pahlawan yang dikendalikan di komputer ini
function buatHero(nama, pid = 'H', lokal = true) {
  const d = DATA_HERO[nama], gltf = MODEL[nama];
  const holder = new THREE.Group();
  const model = gltf.scene;
  model.scale.setScalar(d.skala);
  model.rotation.set(0, 0, 0); model.position.set(0, 0, 0);
  holder.add(model);
  const emisi = [];
  model.traverse((o) => {
    if (o.isMesh) {
      o.frustumCulled = false;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => { if (m.name === 'laser_emitter' || m.name === 'cahaya' || m.name === 'layar') { if (m.userData.int0 === undefined) m.userData.int0 = m.emissiveIntensity; emisi.push(m); } });
    }
  });
  const mixer = new THREE.AnimationMixer(model);
  const klip = {};
  gltf.animations.forEach((c) => { klip[c.name] = c; });
  const tulang = (n) => model.getObjectByName(n);
  if (nama === 'rexantara') {
    const dasar = klip.Robot_Diam;
    klip.Robot_PukulKa = klipKustom('Robot_PukulKa', dasar, 0.42, {
      lengan_atas_kanan: [[0, 0, 0, 0], [0.12, -1.55, 0, 0.15], [0.26, -1.55, 0, 0.15], [0.42, 0, 0, 0]],
      lengan_bawah_kanan: [[0, -0.6, 0, 0], [0.12, -0.05, 0, 0], [0.26, -0.05, 0, 0], [0.42, -0.6, 0, 0]],
      badan: [[0, 0, 0, 0], [0.12, 0, 0.35, 0], [0.42, 0, 0, 0]],
    });
    klip.Robot_PukulKi = klipKustom('Robot_PukulKi', dasar, 0.42, {
      lengan_atas_kiri: [[0, 0, 0, 0], [0.12, -1.55, 0, -0.15], [0.26, -1.55, 0, -0.15], [0.42, 0, 0, 0]],
      lengan_bawah_kiri: [[0, -0.6, 0, 0], [0.12, -0.05, 0, 0], [0.26, -0.05, 0, 0], [0.42, -0.6, 0, 0]],
      badan: [[0, 0, 0, 0], [0.12, 0, -0.35, 0], [0.42, 0, 0, 0]],
    });
    klip.Robot_Tendang = klipKustom('Robot_Tendang', dasar, 0.7, {
      paha_kanan: [[0, 0, 0, 0], [0.15, 0.5, 0, 0], [0.3, -1.45, 0, 0], [0.45, -1.45, 0, 0], [0.7, 0, 0, 0]],
      betis_kanan: [[0, 0, 0, 0], [0.15, 1.2, 0, 0], [0.3, 0.05, 0, 0], [0.45, 0.05, 0, 0], [0.7, 0, 0, 0]],
      badan: [[0, 0, 0, 0], [0.3, 0.3, 0, 0], [0.45, 0.3, 0, 0], [0.7, 0, 0, 0]],
      lengan_atas_kanan: [[0, 0, 0, 0], [0.3, 0.5, 0, 0.4], [0.7, 0, 0, 0]],
      lengan_atas_kiri: [[0, 0, 0, 0], [0.3, 0.5, 0, -0.4], [0.7, 0, 0, 0]],
    });
  }
  if (nama === 'botika') {
    const dasar = klip.Diam;
    klip.TebasA = klipKustom('TebasA', dasar, 0.26, {
      lengan_atas_kanan: [[0, -2.6, 0, -0.5], [0.09, -0.4, 0, 0.6], [0.26, -1.0, 0, 0.1]],
      lengan_bawah_kanan: [[0, -0.3, 0, 0], [0.09, 0, 0, 0], [0.26, -0.4, 0, 0]],
      badan: [[0, 0, 0.4, 0], [0.09, 0, -0.5, 0], [0.26, 0, 0, 0]],
    });
    klip.TebasB = klipKustom('TebasB', dasar, 0.26, {
      lengan_atas_kanan: [[0, -1.5, 0, 1.3], [0.09, -1.5, 0, -0.6], [0.26, -1.0, 0, 0.1]],
      lengan_bawah_kanan: [[0, 0, 0, 0], [0.26, -0.4, 0, 0]],
      badan: [[0, 0, -0.5, 0], [0.09, 0, 0.6, 0], [0.26, 0, 0, 0]],
    });
    klip.Siaga = klipKustom('Siaga', dasar, 1.0, { lengan_atas_kanan: [[0, -1.0, 0, 0.1], [1, -1.0, 0, 0.1]], lengan_bawah_kanan: [[0, -0.4, 0, 0], [1, -0.4, 0, 0]] });
    // pedang energi Botika
    if (!gltf.pedang) {
      const p = new THREE.Group();
      const gagang = new THREE.Mesh(G.tabung, mat(0x22223b, { metalness: 0.6 })); gagang.scale.set(0.025, 0.12, 0.025); gagang.rotation.x = Math.PI / 2; gagang.position.z = 0.02; p.add(gagang);
      const pelindung = new THREE.Mesh(G.kotak, mat(0xf77f00, { metalness: 0.5 })); pelindung.scale.set(0.12, 0.03, 0.03); pelindung.position.z = 0.09; p.add(pelindung);
      const bilah = new THREE.Mesh(G.kotak, sinar(0xc8fbff)); bilah.scale.set(0.035, 0.012, 0.62); bilah.position.z = 0.42; p.add(bilah);
      const cahaya = new THREE.Mesh(G.kotak, new THREE.MeshBasicMaterial({ color: 0x4cf2ff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      cahaya.scale.set(0.08, 0.05, 0.68); cahaya.position.z = 0.42; p.add(cahaya);
      p.position.set(0, -0.04, 0.02);
      tulang('tangan_kanan').add(p);
      gltf.pedang = p;
    }
  }
  const h = {
    nama, pid, lokal, d, holder, model, mixer, klip, aksi: {}, aksiNow: null, emisi, namaPemain: '',
    tangan: [tulang('tangan_kanan'), tulang('tangan_kiri')], badan: tulang('badan'), rahang: tulang('rahang_trex'), pedang: gltf.pedang || null,
    pos: new THREE.Vector3(0, 0, 9), arah: 0, hp: d.hp, maks: d.hp, perisai: 0, buff: {}, cd: { J: 0, K: 0, L: 0 }, cdMaks: { J: 1, K: 1, L: 1 },
    keadaan: 'normal', tKeadaan: 0, kunciAnim: 0, kebal: 0, mode: 'trex', menembak: 0, tebasKe: 0, pukulKe: 0, jadwal: [], kenaSet: new Set(),
    dmgMul: 1, tik: 0, kx: 0, kz: 0, tenang: 0, tumbang: 0, menjawab: false, net: null, netAnim: '', netT: 0,
  };
  holder.position.copy(h.pos);
  scene.add(holder);
  if (nama === 'prahara') {
    const s = new THREE.Group();
    const luar = new THREE.Mesh(G.tabung, new THREE.MeshBasicMaterial({ color: 0xff4fd8, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    luar.scale.set(0.75, 34, 0.75); luar.rotation.x = Math.PI / 2; luar.position.z = 17; s.add(luar);
    const inti = new THREE.Mesh(G.tabung, new THREE.MeshBasicMaterial({ color: 0xffffff })); inti.scale.set(0.25, 34, 0.25); inti.rotation.x = Math.PI / 2; inti.position.z = 17; s.add(inti);
    s.visible = false; s.userData.luar = luar;
    scene.add(s); h.sinar = s;
  }
  mainkan(idleNama(h), {}, h);
  return h;
}
function hapusHero(h) {
  scene.remove(h.holder);
  if (h.sinar) scene.remove(h.sinar);
  if (h.label) { h.holder.remove(h.label); h.label.material.map.dispose(); h.label.material.dispose(); }
  h.mixer.stopAllAction(); h.mixer.uncacheRoot(h.model);
  h.model.rotation.set(0, 0, 0);
}
function aturPahlawan(daftar, label = false) {
  for (const h of pahlawan) hapusHero(h);
  pahlawan.length = 0; hero = null;
  for (const p of daftar) {
    const h = buatHero(p.hero, p.pid, p.pid === mp.pidSaya);
    h.namaPemain = p.nama || '';
    if (label) pasangLabel(h);
    pahlawan.push(h);
    if (h.lokal) hero = h;
  }
  if (!hero && pahlawan.length) hero = pahlawan[0];
}
function pasangLabel(h) {
  const teks = (h.lokal ? '★ ' : '') + (h.namaPemain || KARAKTER[h.nama].nama);
  const t = teksturKanvas(256, 64, (g, w, hh) => {
    g.fillStyle = 'rgba(8,12,36,0.78)'; g.fillRect(4, 6, w - 8, hh - 12);
    g.strokeStyle = WARNA_HERO[h.nama]; g.lineWidth = 4; g.strokeRect(4, 6, w - 8, hh - 12);
    g.font = 'bold 30px Nunito, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffffff'; g.fillText(teks.slice(0, 14), w / 2, hh / 2 + 1);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(3.0, 0.75, 1); s.position.y = h.d.tinggiLabel; s.renderOrder = 6;
  h.holder.add(s); h.label = s;
}
function idleNama(h = hero) { if (h.nama === 'rexantara') return h.mode === 'trex' ? 'TRex_Diam' : 'Robot_Diam'; return h.nama === 'botika' && keadaan === 'main' ? 'Siaga' : 'Diam'; }
function jalanNama(h = hero) { if (h.nama === 'rexantara') return h.mode === 'trex' ? 'TRex_Jalan' : 'Robot_Jalan'; return 'Jalan'; }
function mainkan(nama, { ulang = true, fade = 0.15, skala = 1, waktu = 0 } = {}, h = hero) {
  let a = h.aksi[nama];
  if (!a) { if (!h.klip[nama]) return null; a = h.mixer.clipAction(h.klip[nama]); h.aksi[nama] = a; }
  if (h.aksiNow === a && ulang && !a.paused) { a.timeScale = skala; return a; }
  const lama = h.aksiNow;
  a.reset();
  a.setLoop(ulang ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
  a.clampWhenFinished = !ulang;
  a.timeScale = skala; a.time = waktu;
  a.play();
  if (lama && lama !== a) { a.crossFadeFrom(lama, fade, false); }
  h.aksiNow = a;
  return a;
}
function nyalakanEmisi(k, h = hero) { h.emisi.forEach((m) => { m.emissiveIntensity = (m.userData.int0 || 1) * k; }); }

// ---------------- Input ----------------
const tombol = {};
let tahanJ = false, tekanK = false, tekanL = false, mouseJ = false;
const joy = { x: 0, y: 0, id: null };
const sentuh = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (sentuh) $('hud').classList.add('sentuh');
const inputDiblok = () => !!soalAktif || mp.menu || (hero && hero.tumbang > 0);
addEventListener('keydown', (e) => {
  siapkanAudio();
  const diGame = keadaan === 'main' || keadaan === 'soal';
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && diGame && !(e.target && e.target.tagName === 'INPUT')) e.preventDefault();
  tombol[e.code] = true;
  if (soalAktif) {
    const peta = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
    if (e.repeat || performance.now() - soalAktif.mulai < 500) return;
    if (e.code in peta && !soalAktif.dijawab) jawabSoal(peta[e.code]);
    else if (e.code === 'Enter' && soalAktif.dijawab) { e.preventDefault(); lanjutSoal(); }
    return;
  }
  if (e.repeat && (e.code === 'KeyK' || e.code === 'KeyL')) return;
  if (keadaan === 'main' && !mp.menu) {
    if (e.code === 'KeyK' || e.code === 'KeyX') tekanK = true;
    if (e.code === 'KeyL' || e.code === 'KeyC') tekanL = true;
    if (e.code === 'KeyP' || e.code === 'Escape') jeda();
  } else if (keadaan === 'dialog' || keadaan === 'jeda' || keadaan === 'selesai' || (keadaan === 'main' && mp.menu)) {
    if (e.code === 'Enter') { const b = $('dlgTombol').querySelector('button'); if (b) { e.preventDefault(); b.click(); } }
    if ((e.code === 'KeyP' || e.code === 'Escape') && keadaan === 'jeda') lanjutkan();
    if ((e.code === 'KeyP' || e.code === 'Escape') && keadaan === 'main' && mp.menu) tutupMenuMP();
  }
});
addEventListener('keyup', (e) => { tombol[e.code] = false; });
const kanvas = $('kanvas');
kanvas.addEventListener('mousedown', (e) => { siapkanAudio(); if (keadaan !== 'main') return; if (e.button === 0) mouseJ = true; if (e.button === 2) tekanK = true; });
addEventListener('mouseup', (e) => { if (e.button === 0) mouseJ = false; });
kanvas.addEventListener('contextmenu', (e) => e.preventDefault());
$('hud').addEventListener('contextmenu', (e) => e.preventDefault());
const joyEl = $('joy'), joyIsi = joyEl.querySelector('i');
joyEl.addEventListener('pointerdown', (e) => { siapkanAudio(); joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); gerakJoy(e); });
joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) gerakJoy(e); });
const lepasJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joyIsi.style.transform = ''; } };
joyEl.addEventListener('pointerup', lepasJoy); joyEl.addEventListener('pointercancel', lepasJoy);
function gerakJoy(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const L = Math.hypot(dx, dy), maks = r.width / 2 - 20;
  if (L > maks) { dx = dx / L * maks; dy = dy / L * maks; }
  joy.x = dx / maks; joy.y = dy / maks;
  joyIsi.style.transform = `translate(${dx}px,${dy}px)`;
}
for (const [id, fn] of [['skJ', (on) => { tahanJ = on; }], ['skK', (on) => { if (on) tekanK = true; }], ['skL', (on) => { if (on) tekanL = true; }]]) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); siapkanAudio(); fn(true); });
  el.addEventListener('pointerup', () => fn(false));
  el.addEventListener('pointerleave', () => fn(false));
}
function inputGerak() {
  if (inputDiblok()) return { x: 0, z: 0, L: 0 };
  let x = (tombol.KeyD || tombol.ArrowRight ? 1 : 0) - (tombol.KeyA || tombol.ArrowLeft ? 1 : 0) + joy.x;
  let z = (tombol.KeyS || tombol.ArrowDown ? 1 : 0) - (tombol.KeyW || tombol.ArrowUp ? 1 : 0) + joy.y;
  const L = Math.hypot(x, z);
  if (L > 1) { x /= L; z /= L; }
  return { x, z, L: Math.min(1, L) };
}
const seranganDitahan = () => !inputDiblok() && (tombol.KeyJ || tombol.Space || tombol.KeyZ || mouseJ || tahanJ);

// ---------------- Keadaan permainan ----------------
let keadaan = 'muat';
let L = 1, cfg = null, skor = 0, skorLevel = 0, terbunuh = 0, jawabBenar = 0, jawabTotal = 0;
let spawnSisa = 0, spawnT = 0, kristalT = 0, bosT = -1, menangT = -1, waktuMain = 0, getar = 0;
const musuh = [], bosList = [], proyektil = [], kristalList = [];
const petaMusuh = new Map(), petaBos = new Map(), petaKristal = new Map();

const JENIS = {
  prajurit: { hp: 40, cepat: 2.7, dmg: 7, jangkau: 1.3, cd: 1.3, durSerang: 0.6, radius: 0.7, skor: 10, target: 'menara', aggro: 7 },
  drone: { hp: 24, cepat: 4.0, dmg: 4.5, tembak: 11, cd: 2.8, durSerang: 0.5, radius: 0.8, skor: 12, target: 'pemain', peluru: 0x9dff00, terbang: true },
  penembak: { hp: 48, cepat: 2.2, dmg: 8, tembak: 13, cd: 2.3, durSerang: 0.6, radius: 0.75, skor: 15, target: 'campur', peluru: 0xd36bff },
  raksasa: { hp: 180, cepat: 1.6, dmg: 12, jangkau: 2.2, cd: 1.9, durSerang: 0.9, radius: 1.5, skor: 30, target: 'menara', aggro: 5 },
  bom: { hp: 26, cepat: 5.0, dmg: 26, ledak: 3.4, radius: 0.65, skor: 12, target: 'pemain', durSerang: 1 },
};
const JENIS_NAMA = Object.keys(JENIS);
const PU = {
  nyawa: { ikon: '❤️', nama: 'Nyawa', warna: 0xff4d6d },
  perisai: { ikon: '🛡️', nama: 'Perisai', warna: 0x4cc9f0 },
  kekuatan: { ikon: '💪', nama: 'Kekuatan', warna: 0xff9f1c },
  kilat: { ikon: '⚡', nama: 'Kilat', warna: 0xffe14d },
  menara: { ikon: '🔧', nama: 'Perbaikan Menara', warna: 0x80ed99 },
  meteor: { ikon: '☄️', nama: 'Hujan Meteor', warna: 0xf15bb5 },
  beku: { ikon: '❄️', nama: 'Pembeku', warna: 0xa0e7ff },
};

// Kesulitan: 1 pemain x1, 2 pemain x1,3, 3 pemain x1,6 (jumlah, nyawa, dan serangan alien)
function konfigurasiLevel(lv) {
  const bos = bosUntukLevel(lv);
  const k = kesulitanUntuk(jumlahPemain());
  const bobot = [['prajurit', 10]];
  if (lv >= 3) bobot.push(['drone', 5]);
  if (lv >= 6) bobot.push(['penembak', 4]);
  if (lv >= 9) bobot.push(['raksasa', 2 + lv / 15]);
  if (lv >= 12) bobot.push(['bom', 3]);
  return {
    bos, bobot, k,
    jumlah: Math.round((bos ? 3 + Math.floor(lv / 6) : 11 + Math.round(lv * 1.4)) * k),
    jedaSpawn: Math.max(0.5, 2.3 - lv * 0.035) / Math.sqrt(k),
    maxHidup: Math.min(30, Math.round((6 + Math.floor(lv / 2.5)) * k)),
    hpMul: (1 + (lv - 1) * 0.08) * k, dmgMul: (1 + (lv - 1) * 0.04) * k, cepatMul: 1 + (lv - 1) * 0.007,
    eliteP: lv >= 16 ? Math.min(0.3, (lv - 15) * 0.012) : 0,
  };
}

// ---------------- Pahlawan sebagai sasaran ----------------
const heroAktif = (h) => h && h.tumbang <= 0 && !h.menjawab;
function heroTerdekat(x, z) {
  let best = null, dMin = Infinity;
  for (const h of pahlawan) if (heroAktif(h)) { const d = Math.hypot(h.pos.x - x, h.pos.z - z); if (d < dMin) { dMin = d; best = h; } }
  return best;
}
// Pukulan ke pahlawan: langsung bila pahlawan lokal, dikirim lewat jaringan bila milik teman
function pukulHero(h, dmg, dari, tag, kx = 0, kz = 0) {
  if (!heroAktif(h)) return;
  if (h.lokal) { heroKena(dmg, dari, tag); if (kx || kz) { h.kx = kx; h.kz = kz; } }
  else kirimKePid(h.pid, { t: 'kena', d: r1(dmg), g: tag, kx: r1(kx), kz: r1(kz) });
}

// ---------------- Musuh ----------------
const esMat = new THREE.MeshStandardMaterial({ color: 0xbde0fe, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.2 });
function pilihBobot(list) { const tot = list.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot; for (const [n, w] of list) { r -= w; if (r <= 0) return n; } return list[0][0]; }
function spawnMusuh(jenis, x, z, elite = false, id) {
  const J = JENIS[jenis];
  if (x === undefined) {
    let a = Math.random() * Math.PI * 2;
    const acuan = hero || { pos: new THREE.Vector3() };
    const ah = Math.atan2(acuan.pos.x, acuan.pos.z);
    if (Math.hypot(acuan.pos.x, acuan.pos.z) > 20 && Math.abs(sudutBeda(a, ah)) < 0.5) a += Math.PI;
    x = Math.sin(a) * (R_ARENA - 2); z = Math.cos(a) * (R_ARENA - 2);
  }
  const mdl = buatMusuh(jenis, elite);
  const es = new THREE.Mesh(G.ikosa, esMat); es.scale.set(J.radius * 1.4, J.terbang ? 1.2 : 2.2 * (jenis === 'raksasa' ? 1.5 : 1), J.radius * 1.4); es.position.y = J.terbang ? 2.6 : 1.1; es.visible = false; mdl.root.add(es);
  const e = {
    id: id ?? ++mp.idSeq, jenis, J, obj: mdl.root, anim: mdl.anim, pos: new THREE.Vector3(x, 0, z), arah: Math.atan2(-x, -z),
    hp: J.hp * cfg.hpMul * (elite ? 2.2 : 1), dmg: J.dmg * cfg.dmgMul * (elite ? 1.3 : 1), cepat: J.cepat * cfg.cepatMul * acak(0.9, 1.1),
    radius: J.radius * (elite ? 1.22 : 1), cd: acak(0.5, 1.5), serangT: -1, kenaSudah: false, w: Math.random() * 10, kx: 0, kz: 0, beku: 0, es,
    mati: false, matiT: 0, elite, skala0: mdl.root.scale.x, denyut: 0, isBos: false, sasaran: null, tx: x, tz: z, tArah: 0, sNet: -1,
  };
  e.maks = e.hp;
  e.obj.position.copy(e.pos);
  scene.add(e.obj);
  musuh.push(e);
  petaMusuh.set(e.id, e);
  efekPortal(x, z, elite ? 0xffd23f : 0xb14cff);
  return e;
}
function animasiMati(e, dt) {
  e.matiT += dt;
  const k = e.matiT / 0.45;
  e.obj.scale.setScalar(e.skala0 * Math.max(0.01, 1 - k));
  e.obj.rotation.x = -k * 1.2;
  return k >= 1;
}
function updateMusuh(dt) {
  for (let i = musuh.length - 1; i >= 0; i--) {
    const e = musuh[i];
    if (e.mati) { if (animasiMati(e, dt)) { scene.remove(e.obj); musuh.splice(i, 1); petaMusuh.delete(e.id); } continue; }
    e.w += dt;
    e.pos.x += e.kx * dt; e.pos.z += e.kz * dt;
    const redam = Math.exp(-7 * dt); e.kx *= redam; e.kz *= redam;
    if (e.denyut > 0) e.denyut -= dt;
    e.obj.scale.setScalar(e.skala0 * (1 + Math.max(0, e.denyut) * 1.2));
    if (e.beku > 0) {
      e.beku -= dt; e.es.visible = e.beku > 0;
      e.obj.position.copy(e.pos);
      continue;
    }
    const J = e.J;
    // pilih sasaran: pahlawan terdekat atau menara
    const tH = heroTerdekat(e.pos.x, e.pos.z);
    const dPemain = tH ? Math.hypot(tH.pos.x - e.pos.x, tH.pos.z - e.pos.z) : Infinity;
    let keMenara;
    if (!tH) keMenara = true;
    else if (e.pemburu) keMenara = false;
    else if (J.target === 'menara') keMenara = dPemain > (J.aggro || 6);
    else if (J.target === 'pemain') keMenara = e.jenis === 'bom' ? dPemain > 26 : false;
    else keMenara = dPemain > 18;
    const tx = keMenara ? 0 : tH.pos.x, tz = keMenara ? 0 : tH.pos.z;
    const rT = keMenara ? menara.radius : tH.d.radius;
    const dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz) || 0.001;
    const jarakSerang = J.tembak ? J.tembak * (keMenara ? 0.8 : 1) : rT + e.radius + J.jangkau * 0.8;
    let gerak = 0;
    if (e.serangT < 0) {
      if (e.jenis === 'drone' && !keMenara) {
        // drone mengitari pahlawan
        const ang = Math.atan2(e.pos.x - tx, e.pos.z - tz) + dt * 0.5;
        const r = jepit(d, 7, 12) + (d > 10 ? -dt * e.cepat : 0);
        const nx = tx + Math.sin(ang) * r, nz = tz + Math.cos(ang) * r;
        const mx = nx - e.pos.x, mz = nz - e.pos.z, ml = Math.hypot(mx, mz) || 1;
        const v = Math.min(ml / dt, e.cepat);
        e.pos.x += mx / ml * v * dt; e.pos.z += mz / ml * v * dt; gerak = 1;
      } else if (d > jarakSerang) {
        e.pos.x += dx / d * e.cepat * dt; e.pos.z += dz / d * e.cepat * dt; gerak = 1;
      }
      e.arah += sudutBeda(e.arah, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
    }
    // jaga jarak antar musuh, dari menara dan dari semua pahlawan
    for (let j = 0; j < musuh.length; j++) {
      const o = musuh[j]; if (o === e || o.mati) continue;
      const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz), min = (e.radius + o.radius) * 0.95;
      if (od < min && od > 0.001) { const f = (min - od) / od * 0.5; e.pos.x += ox * f; e.pos.z += oz * f; }
    }
    const dm = Math.hypot(e.pos.x, e.pos.z), minM = menara.radius + e.radius;
    if (dm < minM && !J.terbang) { e.pos.x *= minM / dm; e.pos.z *= minM / dm; }
    if (!J.terbang) for (const h of pahlawan) {
      if (h.tumbang > 0) continue;
      const px = e.pos.x - h.pos.x, pz = e.pos.z - h.pos.z, pd = Math.hypot(px, pz), minP = e.radius + h.d.radius;
      if (pd < minP && pd > 0.001) { e.pos.x = h.pos.x + px / pd * minP; e.pos.z = h.pos.z + pz / pd * minP; }
    }
    const rmax = R_ARENA + 2; const rr = Math.hypot(e.pos.x, e.pos.z); if (rr > rmax) { e.pos.x *= rmax / rr; e.pos.z *= rmax / rr; }
    // serangan
    e.cd -= dt;
    if (e.jenis === 'bom') {
      if ((tH && dPemain < tH.d.radius + 1.4) || (keMenara && Math.hypot(e.pos.x, e.pos.z) < menara.radius + 1.6)) { ledakkanBom(e); continue; }
    } else if (e.serangT < 0 && e.cd <= 0 && d <= jarakSerang + 0.4) {
      e.serangT = 0; e.kenaSudah = false; e.keMenara = keMenara; e.sasaran = keMenara ? null : tH;
    }
    if (e.serangT >= 0) {
      e.serangT += dt;
      const dur = J.durSerang;
      if (!e.kenaSudah && e.serangT >= dur * 0.5) {
        e.kenaSudah = true;
        const s = e.sasaran;
        if (J.tembak) {
          const asal = new THREE.Vector3(e.pos.x + Math.sin(e.arah) * 0.8, J.terbang ? 2.5 : 1.4, e.pos.z + Math.cos(e.arah) * 0.8);
          const sasaran = e.keMenara || !s ? new THREE.Vector3(0, 3, 0) : new THREE.Vector3(s.pos.x, 1.4, s.pos.z);
          tembakMusuh(asal, sasaran.sub(asal).normalize(), 13, e.dmg, J.peluru, 0.32);
        } else if (e.keMenara) {
          if (Math.hypot(e.pos.x, e.pos.z) <= menara.radius + e.radius + J.jangkau + 0.6) menaraKena(e.dmg);
        } else if (s && Math.hypot(s.pos.x - e.pos.x, s.pos.z - e.pos.z) <= s.d.radius + e.radius + J.jangkau + 0.5) pukulHero(s, e.dmg, e.pos, 'melee_' + e.jenis);
      }
      if (e.serangT >= dur) { e.serangT = -1; e.cd = J.cd * acak(0.85, 1.15); }
    }
    e.anim({ w: e.w, gerak, serang: e.serangT >= 0 ? e.serangT / J.durSerang : -1 });
    e.obj.position.copy(e.pos);
    e.obj.rotation.y = e.arah;
  }
}
function ledakkanBom(e) {
  for (const h of pahlawan) if (Math.hypot(h.pos.x - e.pos.x, h.pos.z - e.pos.z) < e.J.ledak + h.d.radius) pukulHero(h, e.dmg, e.pos, 'bom');
  if (Math.hypot(e.pos.x, e.pos.z) < e.J.ledak + menara.radius) menaraKena(e.dmg);
  e.hp = 0;
  bunuhMusuhVisual(e);
  e.matiT = 0.3;
}

// ---------------- Bos ----------------
const RADIUS_BOS = { kumbang: 2.8, ratu: 2.0, bola: 2.4, kristal: 2.0, lava: 2.2, jenderal: 1.8, kembar: 1.4, bayangan: 1.5, naga: 1.8, kaisar: 2.7 };
function spawnBos(c, varian = 0, id) {
  const mdl = buatBos(c, varian);
  const acuan = hero ? hero.pos : new THREE.Vector3(0, 0, 9);
  const a = Math.atan2(acuan.x, acuan.z) + Math.PI + (varian ? 0.6 : 0);
  const x = Math.sin(a) * 20, z = Math.cos(a) * 20;
  let pola = c.pola;
  if (c.kembar) pola = varian ? ['spiral', 'tembak', 'teleport', 'tembak'] : ['serbu', 'gempa', 'tembak', 'serbu'];
  const b = {
    id: id ?? ++mp.idSeq, varian, cfg: c, mdl, obj: mdl.root, anim: mdl.anim, pos: new THREE.Vector3(x, 0, z), arah: Math.atan2(-x, -z), isBos: true,
    hp: 1200 * c.hp * cfg.hpMul, dmg: 12 * cfg.dmgMul, cepat: c.cepat, radius: RADIUS_BOS[c.bentuk] || 2,
    pola, iPola: Math.floor(Math.random() * pola.length), jedaT: 2.2, aksi: null, perisaiT: 0, w: 0, kedip: 0, beku: 0, mati: false, kx: 0, kz: 0, serang: -1,
    nama: c.kembar ? (varian ? 'Zora' : 'Zeta') : c.nama, sasaran: null, vis: 0, sudutVis: 0, tx: x, tz: z,
  };
  b.maks = b.hp;
  b.obj.position.copy(b.pos);
  scene.add(b.obj);
  const kubah = new THREE.Mesh(G.bola, new THREE.MeshBasicMaterial({ color: 0x9ff3ff, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }));
  kubah.scale.setScalar(b.radius + 1.6); kubah.position.y = (mdl.tinggi || 3) * 0.5; kubah.visible = false; b.obj.add(kubah); b.kubah = kubah;
  if (mdl.segmen) {
    b.segmen = []; b.jejak = [];
    for (let i = 0; i < mdl.segmen.jumlah; i++) {
      const s = new THREE.Group();
      const r = 1.05 - i * 0.05;
      const badan = new THREE.Mesh(G.bola, mdl.segmen.sisik); badan.scale.set(r, r * 0.85, r * 1.1); s.add(badan);
      const sirip = new THREE.Mesh(G.kerucut, mdl.segmen.sirip); sirip.scale.set(0.12, r * 1.1, r * 0.6); sirip.position.y = r * 0.9; s.add(sirip);
      scene.add(s); b.segmen.push(s);
    }
  }
  bosList.push(b);
  petaBos.set(b.id, b);
  efekPortal(x, z, 0xff4fd8);
  ledakan(x, 1, z, 2, 0xff4fd8);
  suara('bos'); getar = 0.6;
  tampilPesan(`⚠️ ${b.nama} datang!`, '#ff9ef0', 2);
  return b;
}
function tembakMusuh(asal, arah, kec, dmg, warna, ukuran = 0.32) {
  const m = new THREE.Mesh(G.bolaK, sinar(warna)); m.scale.setScalar(ukuran);
  m.position.copy(asal);
  scene.add(m);
  const v = arah.clone().multiplyScalar(kec);
  const p = { id: ++mp.idSeq, m, pos: m.position, v, dmg, pemain: false, umur: 0, maks: 3.5, radius: ukuran };
  proyektil.push(p);
  antri(['pr', p.id, r2(asal.x), r2(asal.y), r2(asal.z), r2(v.x), r2(v.y), r2(v.z), warna, ukuran, 3.5, 0, '']);
  suara('plasma');
}
function tembakCincin(b, n, kec, y = 1.6, offset = 0, warna = 0xff9e00) {
  for (let i = 0; i < n; i++) { const a = offset + (i / n) * Math.PI * 2; tembakMusuh(new THREE.Vector3(b.pos.x + Math.sin(a) * b.radius, y, b.pos.z + Math.cos(a) * b.radius), new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), kec, b.dmg * 0.6, warna, 0.42); }
}
const posSasaran = (b) => (b.sasaran ? b.sasaran.pos : (hero ? hero.pos : new THREE.Vector3()));
function arahKePemain(b) { const p = posSasaran(b); return Math.atan2(p.x - b.pos.x, p.z - b.pos.z); }
// efek visual bos yang juga dikirim ke teman
function efekGaris(x, z, a, lebar, dur = 0.85) {
  const garis = new THREE.Mesh(geoGaris, bahanSekali(0xff2244, 0.35, false)); garis.scale.set(lebar, 1, 26); garis.position.set(x, 0.06, z); garis.rotation.y = a;
  tambahEfek(garis, dur, (e, k) => { garis.material.opacity = 0.2 + 0.3 * Math.abs(Math.sin(k * 18)); });
  suara('peringatan');
  antri(['garis', r1(x), r1(z), r2(a), r1(lebar), dur]);
}
function efekGempa(x, z) {
  getar = 0.7; suara('ledakBesar');
  const c = new THREE.Mesh(geoCincin, bahanSekali(0xffb703, 0.85)); c.position.set(x, 0.12, z);
  tambahEfek(c, 1.1, (e, k) => { c.scale.setScalar(1 + k * 15); c.material.opacity = 0.85 * (1 - k); });
  semprot(x, 0.5, z, 40, { warna: 0xd9c9a3, kec: 10, umur: 0.7, ukuran: 1.2, variasi: 0.05 });
  antri(['gempa', r1(x), r1(z)]);
}
function pesanSemua(teks, warna = '#fff', dur = 1.5) { tampilPesan(teks, warna, dur); antri(['pesan', teks, warna, dur]); }
function mulaiAksi(b, nama) {
  const [jenis, arg] = nama.split(':');
  b.aksi = { jenis, arg, t: 0, n: 0, data: {} };
  b.serang = 0;
  if (jenis === 'serbu') {
    const a = arahKePemain(b); b.aksi.data.a = a; b.arah = a; b.aksi.data.kena = new Set();
    efekGaris(b.pos.x, b.pos.z, a, b.radius * 2, 0.85);
  } else if (jenis === 'meteor') {
    const n = 5 + (b.hp < b.maks / 2 ? 3 : 0) + (jumlahPemain() - 1) * 2;
    const titik = [];
    const sasaranMeteor = pahlawan.filter(heroAktif);
    for (let i = 0; i < n; i++) {
      const acuan = sasaranMeteor.length ? sasaranMeteor[i % sasaranMeteor.length].pos : posSasaran(b);
      const tepat = i < sasaranMeteor.length;
      const x = tepat ? acuan.x : jepit(acuan.x + acak(-11, 11), -R_ARENA, R_ARENA), z = tepat ? acuan.z : jepit(acuan.z + acak(-11, 11), -R_ARENA, R_ARENA);
      titik.push([x, z, i * 0.12]);
    }
    for (const [x, z, tunda] of titik) jatuhkanMeteor(x, z, 1.35 + tunda, 2.4, b.dmg * 1.2, false);
    suara('peringatan');
  } else if (jenis === 'gempa') {
    suara('peringatan'); b.aksi.data.kena = new Set();
  } else if (jenis === 'perisai') {
    b.perisaiT = 4.5; suara('perisai'); pesanSemua(`🛡️ ${b.nama} memasang perisai!`, '#9ff3ff', 1.5);
  } else if (jenis === 'sapuan') {
    const a0 = arahKePemain(b) - 1.2;
    b.aksi.data.a0 = a0;
    b.vis = 1; b.sudutVis = a0;
    suara('peringatan');
  } else if (jenis === 'teleport') {
    b.aksi.data.pindah = false;
  }
}
function selesaiAksi(b) {
  b.aksi = null; b.serang = -1; b.vis = 0;
  const marah = b.hp < b.maks / 2;
  b.jedaT = (marah ? 0.9 : 1.5) * acak(0.8, 1.2);
}
// objek sinar sapuan dibuat dari keadaan vis (dipakai host dan teman)
function aturSapuan(b) {
  if (!b.vis) { if (b.objSapuan) { scene.remove(b.objSapuan); b.objSapuan = null; } return; }
  if (!b.objSapuan) {
    const s = new THREE.Group();
    const garis = new THREE.Mesh(geoGaris, bahanSekali(0xff2244, 0.4, false)); garis.scale.set(0.5, 1, 26); s.add(garis);
    const sb = new THREE.Mesh(G.tabung, bahanSekali(0x80ffdb, 0.7)); sb.scale.set(0.8, 26, 0.8); sb.rotation.x = Math.PI / 2; sb.position.set(0, 2.2, 13); s.add(sb);
    s.userData = { garis, sb };
    scene.add(s); b.objSapuan = s;
  }
  const { garis, sb } = b.objSapuan.userData;
  b.objSapuan.position.set(b.pos.x, 0, b.pos.z);
  b.objSapuan.rotation.y = b.sudutVis;
  garis.visible = b.vis === 1; sb.visible = b.vis === 2;
  if (b.vis === 1) garis.material.opacity = 0.2 + 0.3 * Math.abs(Math.sin(b.w * 20));
  else { sb.material.opacity = 0.5 + Math.random() * 0.3; semprot(b.pos.x + Math.sin(b.sudutVis) * 26, 1, b.pos.z + Math.cos(b.sudutVis) * 26, 2, { warna: 0x80ffdb, kec: 4, umur: 0.3, ukuran: 0.7 }); }
}
function updateAksi(b, dt) {
  const a = b.aksi; a.t += dt;
  const marah = b.hp < b.maks / 2;
  b.serang = Math.min(1, a.t / 0.8);
  switch (a.jenis) {
    case 'tembak': {
      b.arah = arahKePemain(b);
      if (a.t >= 0.3 + a.n * 0.4 && a.n < (marah ? 4 : 3)) {
        a.n++;
        const asal = new THREE.Vector3(b.pos.x + Math.sin(b.arah) * b.radius, 1.8, b.pos.z + Math.cos(b.arah) * b.radius);
        for (let i = -2; i <= 2; i++) { const s = b.arah + i * 0.22; tembakMusuh(asal, new THREE.Vector3(Math.sin(s), 0, Math.cos(s)), 12.5, b.dmg * 0.5, 0xff4fd8, 0.4); }
      }
      if (a.t > 1.9) selesaiAksi(b);
      break;
    }
    case 'cincin':
      if ((a.n === 0 && a.t > 0.25) || (a.n === 1 && a.t > 0.8) || (marah && a.n === 2 && a.t > 1.3)) { tembakCincin(b, 18, 11, 1.6, a.n * 0.17); a.n++; }
      if (a.t > 1.6) selesaiAksi(b);
      break;
    case 'spiral':
      a.data.s = (a.data.s || 0) - dt;
      if (a.data.s <= 0) {
        a.data.s = 0.09; a.data.sud = (a.data.sud || 0) + 0.33;
        for (const off of [0, Math.PI, ...(marah ? [Math.PI / 2, -Math.PI / 2] : [])]) { const s = a.data.sud + off; tembakMusuh(new THREE.Vector3(b.pos.x, 2, b.pos.z), new THREE.Vector3(Math.sin(s), 0, Math.cos(s)), 8.5, b.dmg * 0.45, 0x7df9ff, 0.38); }
      }
      if (a.t > 2.6) selesaiAksi(b);
      break;
    case 'serbu':
      if (a.t > 0.85) {
        const v = 21 * dt;
        b.pos.x += Math.sin(a.data.a) * v; b.pos.z += Math.cos(a.data.a) * v;
        semprot(b.pos.x, 0.5, b.pos.z, 2, { warna: 0xd9c9a3, kec: 2, umur: 0.5, ukuran: 1.2, variasi: 0.05 });
        for (const h of pahlawan) {
          if (!a.data.kena.has(h) && heroAktif(h) && Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z) < b.radius + h.d.radius + 0.4) {
            a.data.kena.add(h); pukulHero(h, b.dmg * 1.4, b.pos, 'serbu', Math.sin(a.data.a) * 14, Math.cos(a.data.a) * 14);
          }
        }
        const r = Math.hypot(b.pos.x, b.pos.z);
        if (r < menara.radius + b.radius) { menaraKena(b.dmg); getar = 0.5; selesaiAksi(b); break; }
        if (r > R_ARENA - 1 || a.t > 1.85) selesaiAksi(b);
      }
      break;
    case 'panggil':
      if (a.t > 0.3 + a.n * 0.25 && a.n < (a.arg === 'raksasa' ? 1 + Math.floor(L / 20) : 2 + Math.floor(L / 15))) {
        a.n++;
        const s = Math.random() * Math.PI * 2, r = b.radius + 2.5;
        spawnMusuh(a.arg || 'prajurit', jepit(b.pos.x + Math.sin(s) * r, -R_ARENA + 2, R_ARENA - 2), jepit(b.pos.z + Math.cos(s) * r, -R_ARENA + 2, R_ARENA - 2)).pemburu = true;
      }
      if (a.t > 1.6) selesaiAksi(b);
      break;
    case 'meteor':
      if (a.t > 1.9) selesaiAksi(b);
      break;
    case 'teleport':
      if (a.t < 0.35) b.obj.scale.setScalar(Math.max(0.01, 1 - a.t / 0.35));
      else if (!a.data.pindah) {
        a.data.pindah = true;
        semprot(b.pos.x, 2, b.pos.z, 30, { warna: 0xb5179e, kec: 6, umur: 0.5, ukuran: 0.8 });
        const p = posSasaran(b), s = Math.random() * Math.PI * 2, r = acak(8, 11);
        b.pos.x = jepit(p.x + Math.sin(s) * r, -R_ARENA + 3, R_ARENA - 3); b.pos.z = jepit(p.z + Math.cos(s) * r, -R_ARENA + 3, R_ARENA - 3);
        const m = Math.hypot(b.pos.x, b.pos.z); if (m < menara.radius + b.radius + 1) { b.pos.x *= 8 / (m || 1); b.pos.z *= 8 / (m || 1); }
        semprot(b.pos.x, 2, b.pos.z, 30, { warna: 0xb5179e, kec: 6, umur: 0.5, ukuran: 0.8 });
      } else if (a.t < 0.7) b.obj.scale.setScalar(Math.min(1, (a.t - 0.35) / 0.35));
      else { b.obj.scale.setScalar(1); mulaiAksi(b, 'tembak'); }
      break;
    case 'perisai':
      if (a.t > 0.4 && a.n < 2) { a.n++; const s = a.n * 3.1; spawnMusuh('prajurit', jepit(b.pos.x + Math.sin(s) * 4, -38, 38), jepit(b.pos.z + Math.cos(s) * 4, -38, 38)).pemburu = true; }
      if (a.t > 1.2) selesaiAksi(b);
      break;
    case 'sapuan': {
      const a0 = a.data.a0;
      if (a.t < 0.75) { b.vis = 1; b.sudutVis = a0; b.arah = a0; }
      else {
        const k = Math.min(1, (a.t - 0.75) / 2.2);
        const sud = a0 + k * 2.4 * (marah ? 1.3 : 1);
        b.vis = 2; b.sudutVis = sud; b.arah = sud;
        a.data.tik = (a.data.tik || 0) - dt;
        if (a.data.tik <= 0) {
          a.data.tik = 0.15;
          for (const h of pahlawan) {
            if (!heroAktif(h)) continue;
            const hx = h.pos.x - b.pos.x, hz = h.pos.z - b.pos.z;
            const proy = hx * Math.sin(sud) + hz * Math.cos(sud), tegak = Math.abs(hx * Math.cos(sud) - hz * Math.sin(sud));
            if (proy > 0 && proy < 26 && tegak < 0.9 + h.d.radius) pukulHero(h, b.dmg * 0.45, b.pos, 'sapuan');
          }
        }
        if (k >= 1) selesaiAksi(b);
      }
      break;
    }
    case 'gempa':
      if (a.t < 0.6) { b.obj.position.y = Math.sin(a.t / 0.6 * Math.PI) * 2; }
      else {
        if (!a.data.cincin) { a.data.cincin = true; b.obj.position.y = 0; efekGempa(b.pos.x, b.pos.z); }
        const r = 1 + Math.min(1, (a.t - 0.6) / 1.1) * 15;
        for (const h of pahlawan) {
          if (a.data.kena.has(h) || !heroAktif(h)) continue;
          const dp = Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z);
          if (Math.abs(dp - r) < 1.1 + h.d.radius * 0.5) { a.data.kena.add(h); pukulHero(h, b.dmg * 1.1, b.pos, 'gempa'); }
        }
        if (a.t > 1.75) selesaiAksi(b);
      }
      break;
    default: selesaiAksi(b);
  }
}
function warnaBos(b, dt) {
  if (b.kedip > 0) { b.kedip -= dt; const on = b.kedip > 0; b.mdl.mats.forEach((m) => { if (on) { m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.5; } else { m.emissive.copy(m.userData.emisAsli); m.emissiveIntensity = m.userData.intAsli; } }); }
  else if (b.hp < b.maks / 2 && Math.sin(b.w * 6) > 0.6) b.mdl.mats.forEach((m) => { m.emissive.setHex(0x550000); m.emissiveIntensity = 1; });
  else if (b.hp < b.maks / 2) b.mdl.mats.forEach((m) => { m.emissive.copy(m.userData.emisAsli); m.emissiveIntensity = m.userData.intAsli; });
  b.kubah.visible = b.perisaiT > 0;
  if (b.kubah.visible) b.kubah.material.opacity = 0.2 + Math.sin(b.w * 10) * 0.08;
}
function updateSegmen(b) {
  if (!b.segmen) return;
  const kepala = new THREE.Vector3(b.pos.x, 2.4 + Math.sin(b.w * 2) * 0.3, b.pos.z);
  const akhir = b.jejak[b.jejak.length - 1];
  if (!akhir || akhir.distanceTo(kepala) > 0.3) { b.jejak.push(kepala); if (b.jejak.length > 120) b.jejak.shift(); }
  b.segmen.forEach((s, k) => {
    const idx = b.jejak.length - 1 - (k + 1) * 5;
    const p = b.jejak[Math.max(0, idx)] || kepala;
    s.position.set(p.x, p.y - 0.25 * Math.sin(b.w * 3 - k * 0.6) - k * 0.05, p.z);
    const q = b.jejak[Math.max(0, idx + 1)] || kepala;
    s.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
  });
}
function updateBos(dt) {
  for (let i = bosList.length - 1; i >= 0; i--) {
    const b = bosList[i];
    if (b.mati) continue;
    b.w += dt;
    b.sasaran = heroTerdekat(b.pos.x, b.pos.z);
    if (b.perisaiT > 0) b.perisaiT -= dt;
    warnaBos(b, dt);
    b.pos.x += b.kx * dt; b.pos.z += b.kz * dt; const rd = Math.exp(-6 * dt); b.kx *= rd; b.kz *= rd;
    let gerak = 0;
    if (b.beku > 0) { b.beku -= dt; }
    else if (b.aksi) updateAksi(b, dt);
    else {
      b.jedaT -= dt;
      const p = posSasaran(b);
      const dx = p.x - b.pos.x, dz = p.z - b.pos.z, d = Math.hypot(dx, dz) || 1;
      if (b.cfg.bentuk === 'naga') {
        const ang = Math.atan2(b.pos.x - p.x, b.pos.z - p.z) + dt * 0.45;
        const r = 11 + Math.sin(b.w) * 2;
        const tx = p.x + Math.sin(ang) * r, tz = p.z + Math.cos(ang) * r;
        const mx = tx - b.pos.x, mz = tz - b.pos.z, ml = Math.hypot(mx, mz) || 1;
        b.pos.x += mx / ml * Math.min(ml, b.cepat * 1.4 * dt); b.pos.z += mz / ml * Math.min(ml, b.cepat * 1.4 * dt); gerak = 1;
        b.arah += sudutBeda(b.arah, Math.atan2(mx, mz)) * Math.min(1, dt * 4);
      } else {
        if (d > 8) { b.pos.x += dx / d * b.cepat * dt; b.pos.z += dz / d * b.cepat * dt; gerak = 1; }
        b.arah += sudutBeda(b.arah, Math.atan2(dx, dz)) * Math.min(1, dt * 5);
      }
      if (b.jedaT <= 0) { mulaiAksi(b, b.pola[b.iPola % b.pola.length]); b.iPola++; }
    }
    // tetap di arena, tidak masuk menara
    const r = Math.hypot(b.pos.x, b.pos.z);
    if (r > R_ARENA - 1) { b.pos.x *= (R_ARENA - 1) / r; b.pos.z *= (R_ARENA - 1) / r; }
    const minM = menara.radius + b.radius;
    if (r < minM && r > 0.01) { b.pos.x *= minM / r; b.pos.z *= minM / r; }
    b.gerak = gerak;
    b.obj.position.x = b.pos.x; b.obj.position.z = b.pos.z;
    b.obj.rotation.y = b.arah;
    if (b.beku <= 0) b.anim({ w: b.w, gerak, serang: b.serang });
    aturSapuan(b);
    updateSegmen(b);
  }
}

// ---------------- Meteor ----------------
// visual=true: hanya tampilan (meteor milik teman atau bos di komputer teman)
function jatuhkanMeteor(x, z, tunda, radius, dmg, dariPemain, visual = false) {
  const g = new THREE.Group();
  const tanda = new THREE.Mesh(geoLingkaran, bahanSekali(dariPemain ? 0xf15bb5 : 0xff2244, 0.25, false)); tanda.scale.setScalar(radius); tanda.position.y = 0.07; g.add(tanda);
  const tepi = new THREE.Mesh(geoCincin, bahanSekali(dariPemain ? 0xf15bb5 : 0xff2244, 0.8, false)); tepi.scale.setScalar(radius); tepi.position.y = 0.08; g.add(tepi);
  const batu = new THREE.Mesh(G.dodeka, sinar(dariPemain ? 0xffb3e6 : 0xff9e00)); batu.scale.setScalar(0.8); batu.visible = false; g.add(batu);
  g.position.set(x, 0, z);
  let meledak = false;
  if (!visual) antri(['meteor', r1(x), r1(z), r2(tunda), radius, dariPemain ? 1 : 0, dariPemain ? mp.pidSaya : '']);
  tambahEfek(g, tunda + 0.05, (e) => {
    const t = e.t;
    tanda.material.opacity = 0.15 + 0.25 * (t / tunda);
    if (t > tunda - 0.55) { batu.visible = true; const f = (tunda - t) / 0.55; batu.position.set(f * 6, Math.max(0, f) * 26, f * -4); batu.rotation.x += 0.3; semprot(x + f * 6, f * 26, z - f * 4, 2, { warna: 0xffb703, kec: 1, umur: 0.4, ukuran: 1 }); }
    if (!meledak && t >= tunda) {
      meledak = true;
      ledakan(x, 0.5, z, 1.2, dariPemain ? 0xf15bb5 : 0xff6d00); suara('ledak'); getar = Math.max(getar, 0.35);
      if (visual) return;
      if (dariPemain) {
        untukSetiapTarget((tg) => { if (Math.hypot(tg.pos.x - x, tg.pos.z - z) < radius + tg.radius) kenaiTarget(tg, dmg, { warna: '#ff9ef0' }); });
      } else for (const h of pahlawan) if (Math.hypot(h.pos.x - x, h.pos.z - z) < radius + h.d.radius * 0.6) pukulHero(h, dmg, new THREE.Vector3(x, 0, z), 'meteor');
    }
  });
}

// ---------------- Proyektil ----------------
const geoBaut = new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6).rotateX(Math.PI / 2);
const matBaut = new THREE.MeshBasicMaterial({ color: 0xff6be6 });
const matBautMenara = new THREE.MeshBasicMaterial({ color: 0x7df9ff });
let seqLokal = 0;
function tembakPemain(asal, arah, dmg, tembus = 3, matB = matBaut) {
  const m = new THREE.Mesh(geoBaut, matB);
  m.position.copy(asal); m.rotation.y = Math.atan2(arah.x, arah.z);
  scene.add(m);
  const v = arah.clone().multiplyScalar(42);
  const p = { id: mp.host ? ++mp.idSeq : -(++seqLokal), m, pos: m.position, v, dmg, pemain: true, umur: 0, maks: 0.85, radius: 0.4, tembus, kena: new Set() };
  proyektil.push(p);
  if (mp.aktif) {
    const ev = ['pr', p.id, r2(asal.x), r2(asal.y), r2(asal.z), r2(v.x), r2(v.y), r2(v.z), matB === matBautMenara ? 'M' : 'B', 0.4, 0.85, 1, matB === matBautMenara ? '' : mp.pidSaya];
    if (mp.host) antri(ev); else kirimHost({ t: 'fx', e: ev });
  }
}
// proyektil tampilan saja (dari host atau teman)
function proyektilVisual(ev) {
  const [, id, x, y, z, vx, vy, vz, w, uk, maks, pemain] = ev;
  let m;
  if (pemain) { m = new THREE.Mesh(geoBaut, w === 'M' ? matBautMenara : matBaut); m.rotation.y = Math.atan2(vx, vz); }
  else { m = new THREE.Mesh(G.bolaK, sinar(w)); m.scale.setScalar(uk); }
  m.position.set(x, y, z);
  scene.add(m);
  proyektil.push({ id, m, pos: m.position, v: new THREE.Vector3(vx, vy, vz), dmg: 0, pemain: !!pemain, visual: true, umur: 0, maks, radius: uk });
}
function hapusProyektilId(id) {
  const i = proyektil.findIndex((p) => p.id === id && p.visual);
  if (i >= 0) { scene.remove(proyektil[i].m); proyektil.splice(i, 1); }
}
function updateProyektil(dt) {
  for (let i = proyektil.length - 1; i >= 0; i--) {
    const p = proyektil[i];
    p.umur += dt;
    const ax = p.pos.x, az = p.pos.z;
    p.pos.addScaledVector(p.v, dt);
    let hapus = p.umur > p.maks || p.pos.y < 0 || Math.hypot(p.pos.x, p.pos.z) > R_ARENA + 8;
    if (!hapus && !p.visual && p.pemain) {
      untukSetiapTarget((t) => {
        if (hapus || p.kena.has(t)) return;
        const sx = p.pos.x - ax, sz = p.pos.z - az, L2 = sx * sx + sz * sz || 1e-6;
        const u = jepit(((t.pos.x - ax) * sx + (t.pos.z - az) * sz) / L2, 0, 1);
        if (Math.hypot(t.pos.x - (ax + sx * u), t.pos.z - (az + sz * u)) < t.radius + p.radius) {
          p.kena.add(t);
          kenaiTarget(t, p.dmg, { kx: p.v.x * 0.08, kz: p.v.z * 0.08, warna: '#ffd6f8' });
          semprot(p.pos.x, p.pos.y, p.pos.z, 6, { warna: 0xff6be6, kec: 5, umur: 0.25, ukuran: 0.35 });
          if (--p.tembus <= 0) hapus = true;
        }
      });
    } else if (!hapus && !p.visual) {
      // peluru alien (hanya dihitung di host)
      for (const h of pahlawan) {
        if (!heroAktif(h)) continue;
        if (Math.hypot(h.pos.x - p.pos.x, h.pos.z - p.pos.z) < h.d.radius + p.radius && p.pos.y < 4.5) { pukulHero(h, p.dmg, p.pos, p.radius > 0.35 ? 'peluruBos' : 'peluru'); hapus = true; semprot(p.pos.x, p.pos.y, p.pos.z, 6, { warna: 0xffffff, kec: 4, umur: 0.25, ukuran: 0.4 }); break; }
      }
      if (!hapus && Math.hypot(p.pos.x, p.pos.z) < menara.radius + p.radius && p.pos.y < 11) { menaraKena(p.dmg); hapus = true; semprot(p.pos.x, p.pos.y, p.pos.z, 6, { warna: 0x4cf2ff, kec: 4, umur: 0.25, ukuran: 0.4 }); }
    }
    if (hapus) {
      scene.remove(p.m); proyektil.splice(i, 1);
      if (mp.host && !p.visual && p.umur <= p.maks) antri(['prx', p.id]);
    }
  }
}

// ---------------- Kerusakan ----------------
function untukSetiapTarget(fn) {
  for (const e of musuh) if (!e.mati) fn(e);
  for (const b of bosList) if (!b.mati) fn(b);
}
function dmgHero(dasar) { return dasar * hero.dmgMul * (hero.buff.kuat ? hero.buff.kuat.nilai : 1); }
function kenaiTarget(t, dmg, o = {}) {
  if (t.mati) return;
  if (t.isBos && t.perisaiT > 0) { if (Math.random() < 0.3) angka('KEBAL', t.pos.x, 4, t.pos.z, '#9ff3ff', 18); return; }
  if (t.isBos) t.kedip = 0.07; else t.denyut = 0.12;
  angka(String(Math.max(1, Math.round(dmg))), t.pos.x, t.isBos ? (t.mdl.tinggi || 3) : (t.J.terbang ? 3.4 : 2.4), t.pos.z, o.warna || '#fff', t.isBos ? 24 : 19);
  if (mp.klien) {
    // teman: kirim pukulan ke host, host yang menghitung nyawa alien
    t.hp -= dmg;
    kirimHost({ t: 'hit', i: t.id, b: t.isBos ? 1 : 0, d: r1(dmg), kx: r1(o.kx || 0), kz: r1(o.kz || 0) });
    return;
  }
  t.hp -= dmg;
  if (o.kx) { const kb = t.isBos ? 0.15 : (t.jenis === 'raksasa' ? 0.4 : 1); t.kx += o.kx * kb; t.kz += o.kz * kb; }
  if (t.hp <= 0) { if (t.isBos) bosKalah(t); else bunuhMusuh(t); }
}
function bunuhMusuhVisual(e) {
  if (e.mati) return;
  e.mati = true; e.matiT = 0; e.es.visible = false;
  if (e.jenis === 'bom') { ledakan(e.pos.x, 1, e.pos.z, 1.3, 0xff7b00); getar = Math.max(getar, 0.3); }
  else ledakan(e.pos.x, e.J.terbang ? 2.6 : 1.2, e.pos.z, e.jenis === 'raksasa' ? 1.4 : 0.8, e.elite ? 0xffd23f : 0x9dff00);
  suara('ledak');
}
function bunuhMusuh(e, beriSkor = true) {
  if (e.mati) return;
  bunuhMusuhVisual(e);
  terbunuh++;
  if (beriSkor) tambahSkor(Math.round(e.J.skor * (1 + L * 0.05) * (e.elite ? 2 : 1)));
  if (beriSkor && Math.random() < 0.07 && kristalList.length < jumlahPemain() + 2) spawnKristal(pilihPU(), e.pos.x, e.pos.z);
}
function bosKalahVisual(b) {
  if (b.mati) return;
  b.mati = true; b.vis = 0; aturSapuan(b);
  for (let i = 0; i < 6; i++) setTimeout(() => ledakan(b.pos.x + acak(-2, 2), acak(1, 4), b.pos.z + acak(-2, 2), 2, [0xff4fd8, 0xff9e00, 0xffffff][i % 3]), i * 160);
  suara('ledakBesar'); getar = 1.0;
  tambahEfek(null, 1.0, (e, k) => { b.obj.scale.setScalar(Math.max(0.01, 1 - k)); b.obj.rotation.y += 0.2; if (k >= 1) { scene.remove(b.obj); (b.segmen || []).forEach((s) => scene.remove(s)); } });
  (b.segmen || []).forEach((s, i) => setTimeout(() => { ledakan(s.position.x, s.position.y, s.position.z, 1, 0x80ffdb); s.visible = false; }, i * 80));
}
function bosKalah(b) {
  if (b.mati) return;
  bosKalahVisual(b);
  tambahSkor(Math.round(500 * (1 + L * 0.1)));
  if (bosList.every((x) => x.mati)) {
    for (const e of musuh) if (!e.mati) bunuhMusuh(e, false);
    spawnSisa = 0;
    pesanSemua(`${cfg.bos.nama} kalah!`, '#ffd23f', 2.2);
    menangT = 2.4;
  } else pesanSemua(`${b.nama} kalah! Satu lagi!`, '#ffd23f', 1.8);
}
const statKena = {};
function heroKena(dmg, dari, tag = 'lain') {
  const h = hero;
  if (!h || h.kebal > 0 || h.keadaan === 'lesat' || h.menjawab || h.tumbang > 0 || keadaan !== 'main') return;
  let x = dmg * (1 - h.d.armor);
  if (h.keadaan === 'ubah') x *= 1.6;
  if (h.perisai > 0) { const s = Math.min(h.perisai, x); h.perisai -= s; x -= s; semprot(h.pos.x, 2, h.pos.z, 6, { warna: 0x4cc9f0, kec: 4, umur: 0.3, ukuran: 0.6 }); }
  if (x <= 0) return;
  h.hp -= x; h.kebal = 0.3; h.tenang = 0; statKena[tag] = (statKena[tag] || 0) + x;
  angka('-' + Math.round(x), h.pos.x, 3.2, h.pos.z, '#ff6b7a', 22);
  $('kilau').style.opacity = '1'; setTimeout(() => { $('kilau').style.opacity = '0'; }, 120);
  suara('kena');
  if (h.hp <= 0) { h.hp = 0; if (mp.aktif) tumbangkan(); else kalah('pahlawan'); }
}
function tumbangkan() {
  const h = hero;
  h.tumbang = 8; h.keadaan = 'normal'; h.buff = {}; h.perisai = 0; h.jadwal = [];
  if (h.sinar) h.sinar.visible = false;
  nyalakanEmisi(1);
  mainkan(idleNama(), {});
  suara('kalah');
  tampilPesan('💫 Kamu tumbang! Bangkit dalam 8 detik', '#ffb4bc', 2.5);
}
function menaraKena(dmg) {
  if (keadaan !== 'main' || mp.klien) return;
  menara.hp -= dmg; menara.kedip = 0.25; suara('menara');
  if (menara.hp <= 0) { menara.hp = 0; ledakan(0, 6, 0, 3, 0x4cf2ff); kalah('menara'); }
}
function perbaikiMenara(f) { menara.hp = Math.min(menara.maks, menara.hp + menara.maks * 0.35 * f); semprot(0, 8, 0, 40, { warna: 0x80ed99, kec: 6, umur: 0.8, ukuran: 0.8 }); }
function bekukanSemua(f) {
  for (const e of musuh) if (!e.mati) { e.beku = 6 * f; e.es.visible = true; }
  for (const b of bosList) if (!b.mati) b.beku = 2.5 * f;
  suara('beku');
}
function tambahSkor(n) { skor += n; skorLevel += n; }

// ---------------- Serangan pahlawan lokal ----------------
const _p = new THREE.Vector3();
function majuDari(h, jarak, y) { return new THREE.Vector3(h.pos.x + Math.sin(h.arah) * jarak, y, h.pos.z + Math.cos(h.arah) * jarak); }
function serangBusur(jangkau, busur, dmg, o = {}) {
  const h = hero, dx0 = Math.sin(h.arah), dz0 = Math.cos(h.arah), cb = Math.cos(busur / 2);
  let n = 0;
  untukSetiapTarget((t) => {
    const dx = t.pos.x - h.pos.x, dz = t.pos.z - h.pos.z, d = Math.hypot(dx, dz) || 0.01;
    if (d - t.radius > jangkau) return;
    if (d > t.radius + 0.8 && (dx * dx0 + dz * dz0) / d < cb) return;
    kenaiTarget(t, dmg, { kx: dx / d * (o.dorong || 3), kz: dz / d * (o.dorong || 3), warna: o.warna });
    n++;
  });
  return n;
}
function bidikOtomatis(jangkau) {
  const h = hero; let terbaik = null, dMin = jangkau;
  untukSetiapTarget((t) => { const d = Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z) - t.radius; if (d < dMin) { dMin = d; terbaik = t; } });
  if (terbaik) h.arah = Math.atan2(terbaik.pos.x - h.pos.x, terbaik.pos.z - h.pos.z);
}
function jadwalkan(h, tunda, fn) { h.jadwal.push({ t: tunda, fn }); }
function kilatMul() { return hero.buff.kilat ? hero.buff.kilat.nilai : 1; }

function serangJ() {
  const h = hero, km = kilatMul();
  if (h.nama === 'prahara') {
    h.menembak = 0.3;
    if (h.cd.J > 0) return;
    h.cd.J = h.cdMaks.J = 0.26 / km;
    const fx = Math.sin(h.arah), fz = Math.cos(h.arah);
    for (const tg of h.tangan) {
      tg.getWorldPosition(_p);
      const lat = (_p.x - h.pos.x) * fz - (_p.z - h.pos.z) * fx;
      const lebar = jepit(lat, -0.9, 0.9);
      const asal = new THREE.Vector3(h.pos.x + fz * lebar + fx * 0.4, Math.max(1.6, _p.y), h.pos.z - fx * lebar + fz * 0.4);
      tembakPemain(asal, new THREE.Vector3(fx, 0, fz), dmgHero(16), 3);
      semprot(asal.x, asal.y, asal.z, 3, { warna: 0xff6be6, kec: 2, umur: 0.15, ukuran: 0.7 });
    }
    suara('laser');
    return;
  }
  if (h.cd.J > 0 || h.kunciAnim > 0) return;
  if (h.nama === 'rexantara') {
    if (h.mode === 'trex') {
      bidikOtomatis(6);
      h.cd.J = h.cdMaks.J = 0.8 / km; h.kunciAnim = 0.75 / km;
      mainkan('TRex_Gigit', { ulang: false, skala: 2 * km, fade: 0.08 });
      jadwalkan(h, 0.28 / km, () => { const n = serangBusur(4.8, 1.5, dmgHero(52), { dorong: 4, warna: '#ffd166' }); suara('gigit'); const m = majuDari(h, 3.6, 1.6); semprot(m.x, m.y, m.z, n ? 10 : 4, { warna: 0xffffff, kec: 4, umur: 0.25, ukuran: 0.5 }); });
    } else {
      bidikOtomatis(5);
      h.cd.J = h.cdMaks.J = 0.42 / km; h.kunciAnim = 0.4 / km;
      h.pukulKe ^= 1;
      mainkan(h.pukulKe ? 'Robot_PukulKa' : 'Robot_PukulKi', { ulang: false, skala: km, fade: 0.06 });
      jadwalkan(h, 0.13 / km, () => { serangBusur(3.8, 1.6, dmgHero(30), { dorong: 5, warna: '#ffd166' }); suara('pukul'); const m = majuDari(h, 3, 2.4); semprot(m.x, m.y, m.z, 6, { warna: 0xffd166, kec: 4, umur: 0.2, ukuran: 0.5 }); });
    }
  } else if (h.nama === 'botika') {
    bidikOtomatis(4.5);
    h.cd.J = h.cdMaks.J = 0.2 / km; h.kunciAnim = 0.18 / km;
    h.tebasKe ^= 1;
    mainkan(h.tebasKe ? 'TebasA' : 'TebasB', { ulang: false, skala: km, fade: 0.04 });
    jadwalkan(h, 0.07 / km, () => {
      serangBusur(3.1, 2.4, dmgHero(13), { dorong: 2, warna: '#c8fbff' });
      suara('tebas');
      for (let i = -3; i <= 3; i++) { const s = h.arah + i * 0.3, r = 2.4; semprot(h.pos.x + Math.sin(s) * r, 1.4, h.pos.z + Math.cos(s) * r, 1, { warna: 0x4cf2ff, kec: 1, umur: 0.18, ukuran: 0.6 }); }
    });
  }
}
function jurusK() {
  const h = hero;
  if (h.cd.K > 0 || h.keadaan !== 'normal' || h.kunciAnim > 0) return;
  if (h.nama === 'prahara') {
    h.cd.K = h.cdMaks.K = 9; h.keadaan = 'sinar'; h.tKeadaan = 2.4; h.tik = 0;
    h.sinar.visible = true; nyalakanEmisi(4);
    tampilPesan('LASER SERIBU!', '#ff6be6', 1.2); suara('sinar');
  } else if (h.nama === 'rexantara') {
    if (h.mode === 'trex') {
      h.cd.K = h.cdMaks.K = 6.5; h.keadaan = 'sembur'; h.tKeadaan = 1.9; h.tik = 0;
      const a = mainkan('TRex_Gigit', { ulang: false, skala: 1, fade: 0.08, waktu: 0.3 }); if (a) a.paused = true;
      tampilPesan('SEMBURAN API!', '#ff9e00', 1);
    } else {
      bidikOtomatis(5.5);
      h.cd.K = h.cdMaks.K = 2.6; h.kunciAnim = 0.68;
      mainkan('Robot_Tendang', { ulang: false, fade: 0.06 });
      jadwalkan(h, 0.27, () => { serangBusur(4.4, 2.1, dmgHero(60), { dorong: 12, warna: '#ffb703' }); suara('tendang'); getar = 0.25; const m = majuDari(h, 3.2, 1.2); semprot(m.x, m.y, m.z, 14, { warna: 0xffb703, kec: 6, umur: 0.3, ukuran: 0.7 }); });
    }
  } else if (h.nama === 'botika') {
    const inp = inputGerak();
    if (inp.L > 0.2) h.arah = Math.atan2(inp.x, inp.z);
    h.cd.K = h.cdMaks.K = 2.0; h.keadaan = 'lesat'; h.tKeadaan = 0.22; h.kenaSet.clear();
    mainkan('TebasA', { ulang: false, fade: 0.03 });
    suara('lesat');
  }
}
function ubahMode() {
  const h = hero;
  if (h.nama !== 'rexantara' || h.keadaan !== 'normal' || h.cd.L > 0 || h.kunciAnim > 0) return;
  h.keadaan = 'ubah'; h.tKeadaan = 3.0 / 1.35;
  mainkan(h.mode === 'trex' ? 'Transformasi' : 'Kembali_TRex', { ulang: false, skala: 1.35, fade: 0.1 });
  nyalakanEmisi(3);
  tampilPesan('BERUBAH... RENTAN!', '#ff4d5e', 1.6);
  suara('ubah');
}

// Efek tampilan keadaan khusus (dipakai pahlawan lokal dan pahlawan teman)
function visualSinar(h) {
  const asal = h.badan.getWorldPosition(_p);
  const y = asal.y + 0.3, ox = h.pos.x + Math.sin(h.arah) * 1.0, oz = h.pos.z + Math.cos(h.arah) * 1.0;
  h.sinar.visible = true;
  h.sinar.position.set(ox, y, oz); h.sinar.rotation.y = h.arah;
  h.sinar.userData.luar.scale.x = h.sinar.userData.luar.scale.z = 0.7 + Math.sin(waktuMain * 40) * 0.12;
  semprot(ox, y, oz, 3, { warna: 0xff6be6, kec: 3, umur: 0.25, ukuran: 1.2 });
  for (let k = 0; k < 3; k++) { const r = Math.random() * 34; semprot(ox + Math.sin(h.arah) * r, y, oz + Math.cos(h.arah) * r, 1, { warna: 0xffd6f8, kec: 2, umur: 0.3, ukuran: 0.8 }); }
  return { ox, y, oz };
}
function visualSembur(h) {
  h.rahang.getWorldPosition(_p);
  const sx = Math.sin(h.arah), sz = Math.cos(h.arah);
  semprot(_p.x + sx * 0.8, _p.y, _p.z + sz * 0.8, 9, { warna: Math.random() < 0.5 ? 0xff6d00 : 0xffd166, kec: 16, umur: 0.55, ukuran: 0.7, ukuranAkhir: 2.4, arah: new THREE.Vector3(sx, -0.12, sz), sebar: 0.28, variasi: 0.1 });
}
const visualLesat = (h) => semprot(h.pos.x, 1.6, h.pos.z, 6, { warna: 0x4cf2ff, kec: 1, umur: 0.35, ukuran: 1.2, lebar: 0.4 });
const visualUbah = (h) => semprot(h.pos.x + acak(-1.5, 1.5), acak(0.5, 4), h.pos.z + acak(-1.5, 1.5), 2, { warna: 0xffd23f, kec: 2, umur: 0.4, ukuran: 0.5 });

function updateHero(dt) {
  const h = hero, d = h.d, km = kilatMul();
  for (const k of ['J', 'K', 'L']) h.cd[k] = Math.max(0, h.cd[k] - dt);
  h.kebal = Math.max(0, h.kebal - dt);
  h.tenang += dt;
  // tumbang (main bersama): menunggu bangkit
  if (h.tumbang > 0) {
    h.tumbang -= dt;
    h.model.rotation.x = -1.35;
    if (h.tumbang <= 0) {
      h.tumbang = 0; h.hp = h.maks * 0.5; h.kebal = 2; h.model.rotation.x = 0;
      tampilPesan('✨ BANGKIT LAGI!', '#7dff9a', 1.4); suara('perisai');
    }
    tekanK = tekanL = false;
    h.holder.position.copy(h.pos); h.holder.rotation.y = h.arah;
    return;
  }
  if (h.tenang > 4 && h.hp > 0 && h.hp < h.maks) h.hp = Math.min(h.maks, h.hp + h.maks * 0.015 * dt);
  h.kunciAnim = Math.max(0, h.kunciAnim - dt);
  for (const nm in h.buff) { h.buff[nm].t -= dt; if (h.buff[nm].t <= 0) { delete h.buff[nm]; if (nm === 'perisai') h.perisai = 0; } }
  for (let i = h.jadwal.length - 1; i >= 0; i--) { const j = h.jadwal[i]; j.t -= dt; if (j.t <= 0) { h.jadwal.splice(i, 1); j.fn(); } }
  const inp = inputGerak();
  let kec = (h.nama === 'rexantara' && h.mode === 'robot' ? d.cepatRobot : d.cepat) * km;
  let putar = d.putar;
  // keadaan khusus
  if (h.keadaan === 'sinar') {
    kec = 0; putar = 0.6;
    h.tKeadaan -= dt; h.tik -= dt;
    const { ox, oz } = visualSinar(h);
    if (h.tik <= 0) {
      h.tik = 0.1;
      const sx = Math.sin(h.arah), sz = Math.cos(h.arah);
      untukSetiapTarget((t) => {
        const hx = t.pos.x - ox, hz = t.pos.z - oz, proy = hx * sx + hz * sz, tegak = Math.abs(hx * sz - hz * sx);
        if (proy > -t.radius && proy < 34 && tegak < 1.1 + t.radius) kenaiTarget(t, dmgHero(12), { kx: sx * 3, kz: sz * 3, warna: '#ff9ef0' });
      });
      suara('sinar');
    }
    if (h.tKeadaan <= 0) { h.keadaan = 'normal'; h.sinar.visible = false; nyalakanEmisi(1); }
    mainkan('Tembak', { skala: 0.5 });
    if (h.aksiNow && h.aksiNow.time > 1.1) h.aksiNow.time = 0.6;
  } else if (h.keadaan === 'sembur') {
    kec *= 0.35; h.tKeadaan -= dt; h.tik -= dt;
    visualSembur(h);
    if (h.tik <= 0) {
      h.tik = 0.1; suara('api');
      const sx = Math.sin(h.arah), sz = Math.cos(h.arah), cb = Math.cos(0.45);
      untukSetiapTarget((t) => {
        const dx = t.pos.x - h.pos.x, dz = t.pos.z - h.pos.z, dd = Math.hypot(dx, dz) || 0.01;
        if (dd - t.radius < 11 && ((dx * sx + dz * sz) / dd > cb || dd < t.radius + 2.5)) kenaiTarget(t, dmgHero(6.5), { warna: '#ffb703' });
      });
    }
    if (h.tKeadaan <= 0) { h.keadaan = 'normal'; mainkan('TRex_Diam', { fade: 0.15 }); }
  } else if (h.keadaan === 'ubah') {
    kec = 0; putar = 0; h.tKeadaan -= dt;
    visualUbah(h);
    if (h.tKeadaan <= 0) {
      h.mode = h.mode === 'trex' ? 'robot' : 'trex'; h.keadaan = 'normal'; h.cd.L = h.cdMaks.L = 1.0; nyalakanEmisi(1);
      mainkan(idleNama(), { fade: 0.2 });
      tampilPesan(h.mode === 'trex' ? 'MODE T-REX!' : 'MODE ROBOT!', '#ffd23f', 1);
      perbaruiTombolJurus();
    }
  } else if (h.keadaan === 'lesat') {
    h.tKeadaan -= dt;
    const v = 42 * dt, sx = Math.sin(h.arah), sz = Math.cos(h.arah);
    h.pos.x += sx * v; h.pos.z += sz * v;
    visualLesat(h);
    untukSetiapTarget((t) => { if (!h.kenaSet.has(t) && Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z) < t.radius + 2.2) { h.kenaSet.add(t); kenaiTarget(t, dmgHero(32), { kx: sx * 6, kz: sz * 6, warna: '#c8fbff' }); } });
    if (h.tKeadaan <= 0) { h.keadaan = 'normal'; h.kebal = 0.25; }
    kec = 0; putar = 0;
  }
  // serangan & jurus
  if (h.keadaan === 'normal' && !inputDiblok()) {
    if (seranganDitahan()) serangJ();
    if (tekanK) jurusK();
    if (tekanL) ubahMode();
  }
  tekanK = false; tekanL = false;
  if (h.menembak > 0) h.menembak -= dt;
  // putar & gerak
  if (inp.L > 0.15 && putar > 0 && h.kunciAnim <= 0) {
    const tuju = Math.atan2(inp.x, inp.z);
    h.arah += jepit(sudutBeda(h.arah, tuju), -putar * dt, putar * dt);
  }
  if (h.nama === 'prahara' && h.menembak > 0) kec *= 0.7;
  if (h.kunciAnim > 0) kec *= h.nama === 'botika' ? 0.8 : 0.3;
  let bergerak = false;
  if (inp.L > 0.15 && kec > 0) {
    let f = 1;
    if (h.nama === 'prahara') { const beda = Math.abs(sudutBeda(h.arah, Math.atan2(inp.x, inp.z))); f = 0.45 + 0.55 * Math.max(0, Math.cos(beda)); }
    h.pos.x += inp.x * kec * f * dt; h.pos.z += inp.z * kec * f * dt; bergerak = true;
  }
  h.pos.x += h.kx * dt; h.pos.z += h.kz * dt; h.kx *= Math.exp(-6 * dt); h.kz *= Math.exp(-6 * dt);
  // tidak menembus bos (dan alien di komputer teman)
  for (const b of bosList) {
    if (b.mati || (b.aksi && b.aksi.jenis === 'serbu')) continue;
    const px = h.pos.x - b.pos.x, pz = h.pos.z - b.pos.z, pd = Math.hypot(px, pz), minP = b.radius + d.radius;
    if (pd < minP && pd > 0.01) { h.pos.x = b.pos.x + px / pd * minP; h.pos.z = b.pos.z + pz / pd * minP; }
  }
  if (mp.klien) for (const e of musuh) {
    if (e.mati || e.J.terbang) continue;
    const px = h.pos.x - e.pos.x, pz = h.pos.z - e.pos.z, pd = Math.hypot(px, pz), minP = e.radius + d.radius;
    if (pd < minP && pd > 0.01) { h.pos.x = e.pos.x + px / pd * minP; h.pos.z = e.pos.z + pz / pd * minP; }
  }
  const r = Math.hypot(h.pos.x, h.pos.z);
  if (r > R_ARENA) { h.pos.x *= R_ARENA / r; h.pos.z *= R_ARENA / r; }
  const minM = menara.radius + d.radius;
  if (r < minM) { if (r < 0.01) { h.pos.x = minM; h.pos.z = 0; } else { h.pos.x *= minM / r; h.pos.z *= minM / r; } }
  // animasi gerak
  if (h.keadaan === 'normal' && h.kunciAnim <= 0) {
    if (h.nama === 'prahara' && h.menembak > 0) {
      mainkan('Tembak', { skala: 1, fade: 0.1 });
      if (h.aksiNow && h.aksiNow.time > 1.15) h.aksiNow.time = 0.55;
      nyalakanEmisi(2.5);
    } else {
      if (h.nama === 'prahara') nyalakanEmisi(1);
      const jalanSkala = h.nama === 'botika' ? 2.2 * km : h.nama === 'prahara' ? 0.9 * km : 1.1 * km;
      if (bergerak) mainkan(jalanNama(), { skala: jalanSkala }); else mainkan(idleNama(), {});
    }
  }
  h.holder.position.copy(h.pos);
  h.holder.rotation.y = h.arah;
  if (h.pedang) h.pedang.children[3].material.opacity = 0.35 + Math.sin(waktuMain * 20) * 0.1;
}

// ---------------- Pahlawan teman (boneka jaringan) ----------------
// status: [pid, x, z, arah, klip, waktu, jeda, ulang, bendera, hp, maks, robot, skalaWaktu]
function statusHero(h) {
  if (!h.lokal) {
    const n = h.net;
    if (!n) return [h.pid, r1(h.pos.x), r1(h.pos.z), r2(h.arah), '', 0, 0, 1, (h.tumbang > 0 ? 16 : 0) | (h.menjawab ? 32 : 0), Math.round(h.hp), Math.round(h.maks), h.mode === 'robot' ? 1 : 0, 1];
    return [h.pid, n.x, n.z, n.arah, n.anim, n.t, n.p, n.loop, n.f | (h.menjawab ? 32 : 0), Math.round(h.hp), Math.round(h.maks), h.mode === 'robot' ? 1 : 0, n.ts];
  }
  const a = h.aksiNow;
  const f = (h.keadaan === 'sinar' ? 1 : 0) | (h.keadaan === 'sembur' ? 2 : 0) | (h.keadaan === 'lesat' ? 4 : 0) | (h.keadaan === 'ubah' ? 8 : 0)
    | (h.tumbang > 0 ? 16 : 0) | (h.menjawab ? 32 : 0) | (h.perisai > 0 ? 64 : 0);
  return [h.pid, r1(h.pos.x), r1(h.pos.z), r2(h.arah), a ? a.getClip().name : '', a ? r2(a.time) : 0, a && a.paused ? 1 : 0,
    a && a.loop === THREE.LoopOnce ? 0 : 1, f, Math.round(h.hp), Math.round(h.maks), h.mode === 'robot' ? 1 : 0, a ? r2(a.timeScale) : 1];
}
function terapkanStatus(h, s) {
  if (!h || !s) return;
  if (!h.net) { h.pos.set(s[1], 0, s[2]); h.arah = s[3]; }
  h.net = { x: s[1], z: s[2], arah: s[3], anim: s[4], t: s[5], p: s[6], loop: s[7], f: s[8], ts: s[12] };
  h.hp = s[9]; h.maks = s[10]; h.mode = s[11] ? 'robot' : 'trex';
  h.tumbang = s[8] & 16 ? 1 : 0;
  h.menjawab = !!(s[8] & 32) || (h.menungguSoal > performance.now());
  h.perisai = s[8] & 64 ? 1 : 0;
}
function updateBoneka(h, dt) {
  const n = h.net;
  if (n) {
    const k = 1 - Math.exp(-dt * 12);
    if (Math.hypot(n.x - h.pos.x, n.z - h.pos.z) > 6) { h.pos.x = n.x; h.pos.z = n.z; }
    h.pos.x += (n.x - h.pos.x) * k; h.pos.z += (n.z - h.pos.z) * k;
    h.arah += sudutBeda(h.arah, n.arah) * k;
    if (n.anim && h.klip[n.anim]) {
      const ganti = n.anim !== h.netAnim || (!n.loop && n.t < h.netT - 0.08);
      if (ganti) mainkan(n.anim, { ulang: !!n.loop, skala: n.ts || 1, waktu: n.p ? n.t : 0 }, h);
      const a = h.aksiNow;
      if (a) {
        a.timeScale = n.ts || 1;
        if (n.p) { a.paused = true; a.time = n.t; }
        else { a.paused = false; if (n.loop && Math.abs(a.time - n.t) > 0.35) a.time = n.t; }
      }
      h.netAnim = n.anim; h.netT = n.t;
    }
    const f = n.f;
    if (h.sinar) { if (f & 1) visualSinar(h); else h.sinar.visible = false; }
    if (h.nama === 'prahara') nyalakanEmisi(f & 1 ? 4 : n.anim === 'Tembak' ? 2.5 : 1, h);
    if ((f & 2) && h.rahang) visualSembur(h);
    if (f & 4) visualLesat(h);
    if (f & 8) visualUbah(h);
    h.model.rotation.x = f & 16 ? -1.35 : 0;
    if (h.label) h.label.material.opacity = f & 32 ? 0.5 : 1;
  }
  h.holder.position.copy(h.pos);
  h.holder.rotation.y = h.arah;
  h.mixer.update(dt);
}

// ---------------- Kristal Kekuatan ----------------
function pilihPU() {
  const h = hero;
  const b = [['nyawa', h && h.hp < h.maks * 0.5 ? 6 : 2], ['perisai', 2], ['kekuatan', 3], ['kilat', 2], ['menara', menara.hp < menara.maks * 0.6 ? 5 : 1], ['meteor', 2], ['beku', 2]];
  return pilihBobot(b);
}
function spawnKristal(jenis, x, z, id) {
  if (x === undefined) {
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2, r = acak(7, 30);
      x = Math.sin(a) * r; z = Math.cos(a) * r;
      if (pahlawan.every((h) => Math.hypot(x - h.pos.x, z - h.pos.z) > 6)) break;
    }
  }
  const k = buatKristal(PU[jenis].warna);
  k.root.position.set(x, 0, z);
  scene.add(k.root);
  const label = buatLabel(PU[jenis].ikon);
  label.position.y = 2.6; label.scale.setScalar(1.3); k.root.add(label);
  const kr = { ...k, id: id ?? ++mp.idSeq, jenis, pos: new THREE.Vector3(x, 0, z), t: 0 };
  kristalList.push(kr);
  petaKristal.set(kr.id, kr);
  semprot(x, 1, z, 14, { warna: PU[jenis].warna, kec: 4, umur: 0.6, ukuran: 0.5, keAtas: true });
  return kr;
}
function hapusKristal(k, kilau = true) {
  scene.remove(k.root);
  const i = kristalList.indexOf(k); if (i >= 0) kristalList.splice(i, 1);
  petaKristal.delete(k.id);
  if (kilau) semprot(k.pos.x, 1.5, k.pos.z, 30, { warna: PU[k.jenis].warna, kec: 6, umur: 0.6, ukuran: 0.6 });
}
const labelCache = {};
function buatLabel(teks) {
  if (!labelCache[teks]) {
    const t = teksturKanvas(128, 128, (g) => { g.font = '92px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, 64, 70); });
    labelCache[teks] = new THREE.SpriteMaterial({ map: t, depthTest: false });
  }
  const s = new THREE.Sprite(labelCache[teks]);
  s.renderOrder = 5;
  return s;
}
function animasiKristal(k, dt) {
  k.t += dt;
  k.inti.rotation.y += dt * 2; k.inti.position.y = 1.3 + Math.sin(k.t * 3) * 0.25;
  k.cincin.scale.setScalar(0.9 + Math.sin(k.t * 4) * 0.1);
  k.root.visible = k.t < 25 || Math.sin(k.t * 20) > 0;
}
function updateKristal(dt) {
  kristalT -= dt;
  if (kristalT <= 0) { kristalT = cfg.bos ? acak(9, 13) : acak(13, 18); if (kristalList.length < jumlahPemain() + 1) spawnKristal(pilihPU()); }
  for (let i = kristalList.length - 1; i >= 0; i--) {
    const k = kristalList[i];
    animasiKristal(k, dt);
    if (k.t > 30) { hapusKristal(k, false); continue; }
    for (const h of pahlawan) {
      if (!heroAktif(h) || Math.hypot(k.pos.x - h.pos.x, k.pos.z - h.pos.z) >= h.d.radius + 1.3) continue;
      hapusKristal(k);
      if (h.lokal) { suara('ambil'); bukaSoal(k.jenis); if (!mp.aktif) return; }
      else { h.menjawab = true; h.menungguSoal = performance.now() + 1500; kirimKePid(h.pid, { t: 'soal', j: k.jenis }); }
      break;
    }
  }
}
function terapkanPU(jenis, f) {
  const h = hero;
  switch (jenis) {
    case 'nyawa': { const n = h.maks * 0.45 * f; h.hp = Math.min(h.maks, h.hp + n); angka('+' + Math.round(n), h.pos.x, 3.5, h.pos.z, '#7dff9a', 26); break; }
    case 'perisai': h.perisai = Math.max(h.perisai, h.maks * 0.6 * f); h.buff.perisai = { t: 20, nilai: f }; suara('perisai'); break;
    case 'kekuatan': h.buff.kuat = { t: 15, nilai: 1 + f }; break;
    case 'kilat': h.buff.kilat = { t: 15, nilai: 1 + 0.5 * f }; break;
    case 'menara':
      if (mp.klien) kirimHost({ t: 'pu', k: 'menara', f }); else perbaikiMenara(f);
      break;
    case 'meteor': {
      const sasaran = [];
      untukSetiapTarget((t) => { if (Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z) < 24) sasaran.push(t); });
      const kirimFx = (x, z, tunda) => { if (mp.klien) kirimHost({ t: 'fx', e: ['meteor', r1(x), r1(z), r2(tunda), 2.6, 1, mp.pidSaya] }); };
      sasaran.slice(0, 14).forEach((t, i) => { jatuhkanMeteor(t.pos.x, t.pos.z, 0.6 + i * 0.12, 2.6, dmgHero(220 * f), true); kirimFx(t.pos.x, t.pos.z, 0.6 + i * 0.12); });
      if (!sasaran.length) for (let i = 0; i < 5; i++) { const x = h.pos.x + acak(-10, 10), z = h.pos.z + acak(-10, 10); jatuhkanMeteor(x, z, 0.6 + i * 0.12, 2.6, 0, true); kirimFx(x, z, 0.6 + i * 0.12); }
      break;
    }
    case 'beku':
      if (mp.klien) kirimHost({ t: 'pu', k: 'beku', f }); else bekukanSemua(f);
      semprot(h.pos.x, 2, h.pos.z, 60, { warna: 0xa0e7ff, kec: 14, umur: 0.8, ukuran: 0.8 });
      break;
  }
}

// ---------------- Soal power-up ----------------
let soalAktif = null;
function bukaSoal(jenis) {
  if (!mp.aktif) keadaan = 'soal';
  else hero.menjawab = true;
  mouseJ = false; tahanJ = false;
  const kelas = simpan.kelas || 1;
  // soal makin sulit sesuai level, dan soal yang pernah keluar tidak diberikan lagi
  simpan.soalDipakai = simpan.soalDipakai || {};
  const dipakai = simpan.soalDipakai[kelas] || (simpan.soalDipakai[kelas] = []);
  const s = ambilSoal(kelas, L, new Set(dipakai));
  dipakai.push(s.kunci);
  if (dipakai.length > 5000) dipakai.splice(0, dipakai.length - 5000);
  simpanData();
  soalAktif = { s, jenis, dijawab: false, mulai: performance.now() };
  $('soalIkon').textContent = PU[jenis].ikon;
  $('soalPU').textContent = `Kristal ${PU[jenis].nama}! Jawab untuk membukanya`;
  $('soalMapel').textContent = `${s.mapel} · Kelas ${kelas} · Tingkat ${'⭐'.repeat(s.tingkat)}${s.label ? ' · ' + s.label : ''}`;
  $('soalTanya').textContent = s.tanya;
  $('soalBersama').style.display = mp.aktif ? 'block' : 'none';
  const wadah = $('soalPilihan'); wadah.innerHTML = '';
  s.pilihan.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'pil';
    b.innerHTML = `<b>${'ABCD'[i]}</b><span></span>`; b.querySelector('span').textContent = p;
    b.onclick = () => jawabSoal(i);
    wadah.appendChild(b);
  });
  $('soalHasil').textContent = ''; $('soalHasil').className = 'hasil';
  $('soalLanjut').style.display = 'none';
  tampilLayar('layarSoal');
}
function jawabSoal(i) {
  if (!soalAktif || soalAktif.dijawab) return;
  soalAktif.dijawab = true;
  const { s, jenis } = soalAktif;
  const benar = i === s.benar;
  jawabTotal++; if (benar) jawabBenar++;
  const tombolP = $('soalPilihan').querySelectorAll('.pil');
  tombolP.forEach((b, k) => { b.disabled = true; if (k === s.benar) b.classList.add('benar'); else if (k === i) b.classList.add('salah'); });
  const hasil = $('soalHasil');
  if (benar) { hasil.textContent = `✅ Benar! Kamu mendapat ${PU[jenis].nama} penuh!`; hasil.className = 'hasil ok'; suara('benar'); if (mp.klien) kirimHost({ t: 'benar' }); else tambahSkor(50); }
  else { hasil.textContent = `❌ Belum tepat. Jawaban benar: ${s.jawaban}. Kamu mendapat setengah kekuatan.`; hasil.className = 'hasil no'; suara('salah'); }
  terapkanPU(jenis, benar ? 1 : 0.5);
  soalAktif.benar = benar;
  $('soalLanjut').style.display = 'flex';
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function lanjutSoal() {
  if (!soalAktif) return;
  const { jenis, benar, dijawab } = soalAktif;
  soalAktif = null;
  tampilLayar(null);
  if (!mp.aktif) keadaan = 'main';
  else { hero.menjawab = false; hero.kebal = Math.max(hero.kebal, 1); }
  if (dijawab) tampilPesan(`${PU[jenis].ikon} ${PU[jenis].nama}${benar ? '' : ' (setengah)'}!`, benar ? '#7dff9a' : '#ffd23f', 1.4);
}
function tutupSoal() {
  if (!soalAktif) return;
  soalAktif = null;
  if (hero) hero.menjawab = false;
  if (window.speechSynthesis) speechSynthesis.cancel();
}
$('btnSoalLanjut').onclick = lanjutSoal;
$('btnBaca').onclick = () => {
  if (!window.speechSynthesis || !soalAktif) return;
  speechSynthesis.cancel();
  const s = soalAktif.s;
  const u = new SpeechSynthesisUtterance(s.tanya.replace(/\.\.\./g, ' titik titik ') + '. ' + s.pilihan.map((p, i) => `${'ABCD'[i]}. ${p}`).join('. '));
  u.lang = 'id-ID'; u.rate = 0.9;
  speechSynthesis.speak(u);
};

// ---------------- HUD ----------------
let pesanT = 0;
function tampilPesan(teks, warna = '#fff', dur = 1.5) { const el = $('pesan'); el.textContent = teks; el.style.color = warna; el.style.opacity = '1'; pesanT = dur; }
const labelJurus = {
  prahara: { J: 'Laser', K: 'Laser Seribu' },
  rexantara_trex: { J: 'Gigit', K: 'Sembur Api', L: 'Jadi Robot' },
  rexantara_robot: { J: 'Pukul', K: 'Tendang', L: 'Jadi T-rex' },
  botika: { J: 'Tebas', K: 'Lesatan' },
};
function perbaruiTombolJurus() {
  const h = hero;
  const lb = labelJurus[h.nama === 'rexantara' ? 'rexantara_' + h.mode : h.nama];
  $('skJ').querySelector('.n').textContent = lb.J;
  $('skK').querySelector('.n').textContent = lb.K;
  $('skL').classList.toggle('sembunyi', h.nama !== 'rexantara');
  if (lb.L) $('skL').querySelector('.n').textContent = lb.L;
  $('petL').style.display = h.nama === 'rexantara' ? '' : 'none';
  $('hudMode').style.display = h.nama === 'rexantara' ? '' : 'none';
  $('hudMode').textContent = h.mode === 'trex' ? 'T-REX' : 'ROBOT';
  $('hudNama').textContent = KARAKTER[h.nama].nama + (mp.aktif && h.namaPemain ? ` (${h.namaPemain})` : '');
}
let hudT = 0;
const radar = $('radar').getContext('2d');
function updateHUD(dt) {
  if (pesanT > 0) { pesanT -= dt; if (pesanT <= 0) $('pesan').style.opacity = '0'; }
  hudT -= dt;
  if (hudT > 0) return;
  hudT = 0.08;
  const h = hero;
  $('hpIsi').style.width = (h.hp / h.maks * 100) + '%';
  $('hpLapis').style.width = Math.min(100, h.perisai / h.maks * 100) + '%';
  $('hpTeks').textContent = h.tumbang > 0 ? `💫 Bangkit dalam ${Math.ceil(h.tumbang)} detik` : `${Math.ceil(h.hp)} / ${Math.round(h.maks)}${h.perisai > 0 ? `  +🛡️${Math.round(h.perisai)}` : ''}`;
  $('hpIsi').style.background = h.hp / h.maks < 0.3 ? 'linear-gradient(90deg,#ff4d5e,#ff9e00)' : '';
  $('menaraIsi').style.width = (menara.hp / menara.maks * 100) + '%';
  $('menaraTeks').textContent = `${Math.ceil(menara.hp)} / ${Math.round(menara.maks)}`;
  $('hudSkor').textContent = skor.toLocaleString('id-ID');
  const hidup = musuh.filter((e) => !e.mati).length;
  $('hudInfo').textContent = (cfg.bos ? `👾 Lawan bos! · Alien: ${hidup}` : `👾 Alien tersisa: ${spawnSisa + hidup}`) + (mp.aktif ? ` · 👥 ×${cfg.k.toFixed(1)}` : '');
  const buff = [];
  if (h.buff.kuat) buff.push(`💪 x${h.buff.kuat.nilai} ${Math.ceil(h.buff.kuat.t)}s`);
  if (h.buff.kilat) buff.push(`⚡ ${Math.ceil(h.buff.kilat.t)}s`);
  if (h.buff.perisai && h.perisai > 0) buff.push(`🛡️ ${Math.ceil(h.buff.perisai.t)}s`);
  if (h.keadaan === 'ubah') buff.push('⚠️ RENTAN');
  $('hudBuff').innerHTML = buff.map((b) => `<span>${b}</span>`).join('');
  // daftar teman
  const teman = pahlawan.filter((x) => !x.lokal);
  $('hudTim').innerHTML = teman.map((x) => `<div class="tm"><span style="color:${WARNA_HERO[x.nama]}">${esc(x.namaPemain || KARAKTER[x.nama].nama)}</span>`
    + `<i><b style="width:${Math.max(0, x.hp / (x.maks || 1) * 100)}%"></b></i>${x.tumbang > 0 ? '💫' : x.menjawab ? '📝' : ''}</div>`).join('');
  for (const k of ['J', 'K', 'L']) $('sk' + k).querySelector('.cd').style.setProperty('--p', (h.cd[k] / (h.cdMaks[k] || 1) * 100) + '%');
  const bosHidup = bosList.filter((b) => !b.mati);
  $('barBos').style.display = bosList.length ? 'block' : 'none';
  if (bosList.length) {
    const tot = bosList.reduce((a, b) => a + Math.max(0, b.mati ? 0 : b.hp), 0), maks = bosList.reduce((a, b) => a + b.maks, 0);
    $('bosNama').textContent = `${cfg.bos.nama} — ${cfg.bos.julukan}${bosHidup.some((b) => b.perisaiT > 0) ? ' 🛡️' : ''}`;
    $('bosIsi').style.width = (tot / maks * 100) + '%';
    $('bosTeks').textContent = `${Math.ceil(tot)} / ${Math.round(maks)}`;
  }
  // radar
  const R = 60, s = (R - 6) / (R_ARENA + 2);
  radar.clearRect(0, 0, 120, 120);
  radar.strokeStyle = 'rgba(76,242,255,.35)'; radar.beginPath(); radar.arc(R, R, R - 4, 0, Math.PI * 2); radar.stroke();
  radar.fillStyle = '#4cf2ff'; radar.fillRect(R - 3, R - 3, 6, 6);
  radar.fillStyle = '#ff4d5e';
  for (const e of musuh) if (!e.mati) { radar.beginPath(); radar.arc(R + e.pos.x * s, R + e.pos.z * s, e.jenis === 'raksasa' ? 3 : 2, 0, Math.PI * 2); radar.fill(); }
  radar.fillStyle = '#ff4fd8';
  for (const b of bosHidup) { radar.beginPath(); radar.arc(R + b.pos.x * s, R + b.pos.z * s, 5, 0, Math.PI * 2); radar.fill(); }
  radar.fillStyle = '#ffd23f';
  for (const k of kristalList) radar.fillRect(R + k.pos.x * s - 2.5, R + k.pos.z * s - 2.5, 5, 5);
  for (const x of pahlawan) {
    radar.save(); radar.translate(R + x.pos.x * s, R + x.pos.z * s); radar.rotate(-x.arah + Math.PI);
    radar.fillStyle = x.lokal ? '#fff' : WARNA_HERO[x.nama];
    radar.beginPath(); radar.moveTo(0, -6); radar.lineTo(4, 4); radar.lineTo(-4, 4); radar.closePath(); radar.fill(); radar.restore();
  }
}

// ---------------- Kamera: pahlawan selalu di tengah layar ----------------
const fokus = new THREE.Vector3();
const KAM = { tinggi: 13.5, jarak: 13, bebas: false };
function updateKamera(dt, langsung = false) {
  if (KAM.bebas) return;
  const h = hero;
  const potret = innerHeight > innerWidth ? 1.35 : 1;
  const z = h.d.kam * potret;
  const k = langsung ? 1 : 1 - Math.exp(-dt * 16);
  if (kamera.view && kamera.view.enabled) kamera.clearViewOffset();
  fokus.x += (h.pos.x - fokus.x) * k; fokus.z += (h.pos.z - fokus.z) * k; fokus.y = 1.2;
  kamera.position.set(fokus.x, KAM.tinggi * z, fokus.z + KAM.jarak * z);
  if (getar > 0) { getar = Math.max(0, getar - dt * 1.6); kamera.position.x += acak(-1, 1) * getar * 0.6; kamera.position.y += acak(-1, 1) * getar * 0.6; }
  kamera.lookAt(fokus);
}

// ---------------- Alur level ----------------
function bersihkan() {
  for (const e of musuh) scene.remove(e.obj); musuh.length = 0; petaMusuh.clear();
  for (const b of bosList) { scene.remove(b.obj); (b.segmen || []).forEach((s) => scene.remove(s)); if (b.objSapuan) scene.remove(b.objSapuan); } bosList.length = 0; petaBos.clear();
  for (const p of proyektil) scene.remove(p.m); proyektil.length = 0;
  for (const k of kristalList) scene.remove(k.root); kristalList.length = 0; petaKristal.clear();
  for (const e of efek) { if (e.obj) e.induk.remove(e.obj); } efek.length = 0;
  pJumlah = 0;
  angkaList.forEach((a) => a.el.remove()); angkaList.length = 0;
  mp.antrian.length = 0;
}
function resetHero(h, i, n) {
  const posisi = n === 1 ? [0] : n === 2 ? [-3, 3] : [-4.5, 0, 4.5];
  h.pos.set(posisi[i] || 0, 0, 9); h.arah = Math.PI; h.kx = h.kz = 0;
  h.dmgMul = 1 + (L - 1) * 0.05;
  h.maks = h.d.hp * (1 + (L - 1) * 0.05); h.hp = h.maks; h.perisai = 0; h.buff = {};
  h.cd = { J: 0, K: 0, L: 0 }; h.keadaan = 'normal'; h.kunciAnim = 0; h.jadwal = []; h.mode = 'trex'; h.menembak = 0;
  h.tumbang = 0; h.menjawab = false; h.kebal = 0; h.tenang = 0; h.net = null; h.netAnim = '';
  if (h.sinar) h.sinar.visible = false;
  nyalakanEmisi(1, h);
  h.model.rotation.set(0, 0, 0);
  h.aksiNow = null; h.mixer.stopAllAction();
  mainkan(idleNama(h), {}, h);
  h.mixer.update(0);
  h.holder.position.copy(h.pos); h.holder.rotation.y = h.arah;
}
function mulaiLevel(lv) {
  keadaan = 'dialog';
  mp.menu = false;
  tutupSoal();
  if (kamera.view && kamera.view.enabled) kamera.clearViewOffset();
  L = lv; cfg = konfigurasiLevel(L);
  bersihkan();
  const iBab = Math.min(9, Math.floor((L - 1) / 5));
  if (iBab !== babAktif) bangunArena(iBab);
  const daftar = mp.aktif ? mp.pemain.map((p) => ({ pid: p.pid, hero: p.hero, nama: p.nama })) : [{ pid: 'H', hero: simpan.karakter, nama: '' }];
  aturPahlawan(daftar, mp.aktif);
  pahlawan.forEach((h, i) => resetHero(h, i, pahlawan.length));
  menara.maks = 900 * (1 + (L - 1) * 0.05) * (cfg.bos ? 1.4 : 1) * cfg.k; menara.hp = menara.maks;
  spawnSisa = cfg.jumlah; spawnT = 1.2; kristalT = 7; bosT = cfg.bos ? 2.5 : -1; menangT = -1; skorLevel = 0; terbunuh = 0; jawabBenar = 0; jawabTotal = 0;
  mouseJ = tahanJ = tekanK = tekanL = false;
  perbaruiTombolJurus();
  $('hudLevel').textContent = `LEVEL ${L} · ${babUntukLevel(L).nama}`;
  $('hud').classList.add('tampil');
  fokus.set(hero.pos.x, 1.2, hero.pos.z);
  updateKamera(0, true);
  updateHUD(1);
  if (mp.host) siarkan({ t: 'level', L, p: daftar, sk: skor });
  const bab = babUntukLevel(L);
  const tunggu = mp.klien ? [{ label: '🚪 Keluar', kelas: 'abu', aksi: () => keluarMP() }] : null;
  const subTunggu = mp.klien ? ' · Menunggu host memulai…' : '';
  if (cfg.bos) {
    dialog({ ikon: '👾', judul: cfg.bos.nama, sub: `${cfg.bos.julukan} · Level ${L}${subTunggu}`, teks: cfg.bos.cerita.join(' '), tombol: tunggu || [{ label: '⚔️ Lawan!', aksi: mulaiMainSemua }] });
  } else if ((L - 1) % 5 === 0) {
    dialog({ ikon: '🗺️', judul: `Bab ${iBab + 1}: ${bab.nama}`, sub: `Level ${L} dari ${TOTAL_LEVEL}${subTunggu}`, teks: bab.ket, tombol: tunggu || [{ label: '▶ Mulai!', aksi: mulaiMainSemua }] });
  } else if (mp.klien) tampilLayar(null);
  else mulaiMainSemua();
}
function mulaiMain() {
  tampilLayar(null);
  keadaan = 'main';
  tampilPesan(`LEVEL ${L}`, '#ffd23f', 1.5);
}
function mulaiMainSemua() { mulaiMain(); if (mp.host) siarkan({ t: 'main' }); }
function updateGame(dt) {
  waktuMain += dt;
  const host = !mp.klien;
  if (host) {
    spawnT -= dt;
    const hidup = musuh.reduce((n, e) => n + (e.mati ? 0 : 1), 0);
    if (spawnSisa > 0 && spawnT <= 0 && hidup < cfg.maxHidup) {
      spawnMusuh(pilihBobot(cfg.bobot), undefined, undefined, Math.random() < cfg.eliteP);
      spawnSisa--;
      spawnT = cfg.jedaSpawn * acak(0.6, 1.4) * (cfg.bos ? 3.5 : 1);
    }
    if (bosT > 0) {
      bosT -= dt;
      if (bosT <= 0) { spawnBos(cfg.bos, 0); if (cfg.bos.kembar) spawnBos(cfg.bos, 1); }
    }
  }
  if (hero) updateHero(dt);
  for (const h of pahlawan) if (!h.lokal) updateBoneka(h, dt);
  if (keadaan !== 'main') return;
  if (host) {
    updateMusuh(dt);
    updateBos(dt);
    updateProyektil(dt);
    updateKristal(dt);
    if (keadaan !== 'main') return;
    // menara menembak otomatis
    menara.tembakT -= dt;
    if (menara.tembakT <= 0) {
      menara.tembakT = 1.1;
      let tg = null, dMin = 16;
      for (const e of musuh) if (!e.mati) { const d = Math.hypot(e.pos.x, e.pos.z); if (d < dMin) { dMin = d; tg = e; } }
      if (tg) {
        const asal = new THREE.Vector3(0, 9.6, 0), arah = new THREE.Vector3(tg.pos.x, tg.J.terbang ? 2.6 : 1, tg.pos.z).sub(asal).normalize();
        tembakPemain(asal, arah, 14 * (1 + (L - 1) * 0.05), 1, matBautMenara);
        suara('laser');
      }
    }
    // semua pahlawan tumbang = kalah
    if (mp.aktif && pahlawan.length && pahlawan.every((h) => h.tumbang > 0)) { kalah('semua'); return; }
    if (menangT < 0 && !cfg.bos && spawnSisa <= 0 && !musuh.some((e) => !e.mati)) menangT = 1.2;
    if (menangT > 0) { menangT -= dt; if (menangT <= 0) { levelMenang(); return; } }
  } else {
    updateReplika(dt);
    updateProyektil(dt);
    for (const k of kristalList) animasiKristal(k, dt);
  }
  if (mp.aktif) {
    mp.kirimT -= dt;
    if (mp.kirimT <= 0) { mp.kirimT = 1 / 15; if (mp.host) kirimSnapshot(); else kirimHost({ t: 'st', s: statusHero(hero) }); }
  }
}
function levelMenang() {
  keadaan = 'selesai';
  tutupSoal();
  suara('menang');
  const persen = menara.hp / menara.maks;
  const bintang = persen >= 0.7 ? 3 : persen >= 0.4 ? 2 : 1;
  const bonus = 100 + Math.round(persen * 200);
  tambahSkor(bonus);
  simpanKemenangan(bintang);
  if (mp.host) siarkan({ t: 'akhir', ok: 1, L, bt: bintang, bonus, sl: skorLevel, tb: terbunuh, sk: skor });
  if (hero.nama === 'botika') mainkan('Lambai', {}); else mainkan(idleNama(), {});
  const hasil = () => {
    const tombol = [];
    if (L < TOTAL_LEVEL) tombol.push({ label: `Level ${L + 1} ➜`, aksi: () => mulaiLevel(L + 1) });
    tombol.push(mp.aktif ? { label: '👥 Kembali ke Ruang', kelas: 'abu', aksi: keRuangSemua } : { label: '🏠 Menu', kelas: 'abu', aksi: keMenu });
    dialog({ ikon: '🎉', judul: `Level ${L} selesai!`, sub: `Bonus menara +${bonus}`, bintang: '⭐'.repeat(bintang) + '☆'.repeat(3 - bintang),
      teks: `Skor level: ${skorLevel.toLocaleString('id-ID')} · Alien dikalahkan: ${terbunuh} · Jawaban benarmu: ${jawabBenar}/${jawabTotal}`, tombol });
  };
  if (cfg.bos) dialog({ ikon: '🏆', judul: `${cfg.bos.nama} kalah!`, sub: cfg.bos.julukan, teks: cfg.bos.kalah, tombol: [{ label: 'Lanjut ➜', aksi: () => (L === TOTAL_LEVEL ? tamat() : hasil()) }] });
  else hasil();
}
function simpanKemenangan(bintang) {
  simpan.terbuka = Math.max(simpan.terbuka, Math.min(TOTAL_LEVEL, L + 1));
  simpan.bintang[L] = Math.max(simpan.bintang[L] || 0, bintang);
  simpan.skorTinggi = Math.max(simpan.skorTinggi, skor);
  simpanData();
}
const JUDUL_KALAH = (sebab) => (sebab === 'menara' ? 'Menara Perisai hancur!' : sebab === 'semua' ? 'Semua pahlawan tumbang!' : `${KARAKTER[hero.nama].nama} tumbang!`);
function kalah(sebab) {
  if (keadaan !== 'main') return;
  keadaan = 'selesai';
  tutupSoal();
  suara('kalah');
  ledakan(hero.pos.x, 1.5, hero.pos.z, 1.5, 0xff4d5e);
  if (mp.host) siarkan({ t: 'akhir', ok: 0, sebab });
  const levelKalah = L;
  setTimeout(() => {
    if (keadaan !== 'selesai' || L !== levelKalah) return;
    const tombol = mp.aktif
      ? [{ label: '🔁 Coba Lagi', aksi: () => mulaiLevel(L) }, { label: '👥 Kembali ke Ruang', kelas: 'abu', aksi: keRuangSemua }]
      : [{ label: '🔁 Coba Lagi', aksi: () => mulaiLevel(L) }, { label: '🦸 Ganti Pahlawan', kelas: 'biru', aksi: () => { keMenu(); isiPahlawan(); tampilLayar('layarPahlawan'); } }, { label: '🏠 Menu', kelas: 'abu', aksi: keMenu }];
    dialog({ ikon: sebab === 'menara' ? '💥' : '🤕', judul: JUDUL_KALAH(sebab), sub: `Level ${L}`,
      teks: 'Jangan menyerah! Lindungi menara, ambil Kristal Kekuatan, dan jawab pertanyaannya dengan benar agar kekuatanmu penuh.', tombol });
  }, 900);
}
function tamat(akhirTombol) {
  ceritaSlide(ENDING, 'Akhir Cerita', () => {
    dialog({ ikon: '🌏', judul: 'TAMAT', sub: 'Kalian telah menyelamatkan Bumi!', teks: `Skor akhir: ${skor.toLocaleString('id-ID')}. Terima kasih sudah bermain dan belajar bersama Prahara, Rexantara, dan Botika!`,
      tombol: akhirTombol || [mp.aktif ? { label: '👥 Kembali ke Ruang', aksi: keRuangSemua } : { label: '🏠 Menu', aksi: keMenu }] });
  });
}
function jeda() {
  if (keadaan !== 'main') return;
  if (mp.aktif) {
    mp.menu = true; mouseJ = tahanJ = false;
    dialog({ ikon: '👥', judul: 'Main Bersama', sub: `Ruang ${mp.kode}`, teks: 'Main bersama tidak bisa dijeda karena teman-temanmu masih bertarung.', tombol: [
      { label: '▶ Kembali bertarung', aksi: tutupMenuMP },
      { label: '🚪 Keluar dari permainan', kelas: 'abu', aksi: () => keluarMP() }] });
    return;
  }
  keadaan = 'jeda';
  dialog({ ikon: '⏸️', judul: 'Jeda', sub: `Level ${L}`, teks: 'Istirahat sebentar. Tekan Lanjut untuk kembali bertarung.', tombol: [
    { label: '▶ Lanjut', aksi: lanjutkan },
    { label: '🔁 Ulangi Level', kelas: 'biru', aksi: () => mulaiLevel(L) },
    { label: '🏠 Keluar ke Menu', kelas: 'abu', aksi: keMenu }] });
}
function tutupMenuMP() { mp.menu = false; if (soalAktif) tampilLayar('layarSoal'); else tampilLayar(null); }
function lanjutkan() { tampilLayar(null); keadaan = 'main'; }
$('btnJeda').onclick = () => { siapkanAudio(); jeda(); };
function perbaruiIkonSuara() { $('btnSuara').textContent = simpan.suara ? '🔊' : '🔇'; }
$('btnSuara').onclick = () => { simpan.suara = !simpan.suara; aturSuara(simpan.suara); simpanData(); perbaruiIkonSuara(); };
perbaruiIkonSuara();
document.addEventListener('visibilitychange', () => { if (document.hidden && keadaan === 'main' && !mp.aktif) jeda(); });

// ---------------- Sinkronisasi host -> teman ----------------
function kirimSnapshot() {
  const s = {
    t: 's',
    m: musuh.map((e) => [e.id, JENIS_NAMA.indexOf(e.jenis), e.elite ? 1 : 0, r1(e.pos.x), r1(e.pos.z), r2(e.arah), e.mati ? 1 : 0, e.beku > 0 ? 1 : 0, e.serangT >= 0 ? r2(e.serangT / e.J.durSerang) : -1]),
    b: bosList.map((b) => [b.id, b.varian, r1(b.pos.x), r1(b.pos.z), r2(b.arah), Math.round(b.hp), Math.round(b.maks), b.mati ? 1 : 0, b.perisaiT > 0 ? 1 : 0, r2(b.serang), r2(b.obj.position.y), r2(b.obj.scale.x), b.vis, r2(b.sudutVis), b.beku > 0 ? 1 : 0, b.gerak || 0]),
    k: kristalList.map((k) => [k.id, k.jenis, r1(k.pos.x), r1(k.pos.z)]),
    h: pahlawan.map(statusHero),
    mh: Math.round(menara.hp), mm: Math.round(menara.maks), sk: skor, ss: spawnSisa, mk: menara.kedip > 0 ? 1 : 0,
    ev: mp.antrian.splice(0),
  };
  siarkan(s);
}
function terimaSnapshot(s) {
  if (keadaan !== 'main') return;
  // alien
  const ada = new Set();
  for (const r of s.m) {
    const [id, ji, el, x, z, arah, mati, beku, serang] = r;
    ada.add(id);
    let e = petaMusuh.get(id);
    if (!e) { if (mati) continue; e = spawnMusuh(JENIS_NAMA[ji], x, z, !!el, id); e.arah = arah; }
    e.tx = x; e.tz = z; e.tArah = arah; e.sNet = serang; e.beku = beku;
    if (mati && !e.mati) bunuhMusuhVisual(e);
  }
  for (const e of musuh) if (!e.mati && !ada.has(e.id)) { e.mati = true; e.matiT = 0; }
  // bos
  for (const r of s.b) {
    const [id, varian, x, z, arah, hp, maks, mati, perisai, serang, y, skala, vis, sudut, beku, gerak] = r;
    let b = petaBos.get(id);
    if (!b) { if (mati) continue; b = spawnBos(cfg.bos, varian, id); b.pos.set(x, 0, z); b.tx = x; b.tz = z; }
    if (Math.hypot(x - b.tx, z - b.tz) > 5) { semprot(b.pos.x, 2, b.pos.z, 20, { warna: 0xb5179e, kec: 6, umur: 0.5, ukuran: 0.8 }); b.pos.set(x, 0, z); }
    b.tx = x; b.tz = z; b.tArah = arah; b.hp = hp; b.maks = maks; b.perisaiT = perisai ? 1 : 0; b.serang = serang;
    b.ty = y; b.tSkala = skala; b.vis = vis; b.sudutVis = sudut; b.beku = beku; b.gerak = gerak;
    if (mati && !b.mati) bosKalahVisual(b);
  }
  // kristal
  const adaK = new Set();
  for (const [id, jenis, x, z] of s.k) { adaK.add(id); if (!petaKristal.has(id)) spawnKristal(jenis, x, z, id); }
  for (const k of [...kristalList]) if (!adaK.has(k.id)) hapusKristal(k);
  // pahlawan teman
  for (const st of s.h) {
    if (st[0] === mp.pidSaya) continue;
    terapkanStatus(pahlawan.find((h) => h.pid === st[0]), st);
  }
  menara.hp = s.mh; menara.maks = s.mm; skor = s.sk; spawnSisa = s.ss; if (s.mk) menara.kedip = 0.2;
  for (const ev of s.ev || []) prosesEvent(ev);
}
function prosesEvent(ev) {
  switch (ev[0]) {
    case 'pr': if (ev[12] !== mp.pidSaya) proyektilVisual(ev); break;
    case 'prx': hapusProyektilId(ev[1]); break;
    case 'garis': efekGaris(ev[1], ev[2], ev[3], ev[4], ev[5]); break;
    case 'meteor': if (ev[6] !== mp.pidSaya) jatuhkanMeteor(ev[1], ev[2], ev[3], ev[4], 0, !!ev[5], true); break;
    case 'gempa': efekGempa(ev[1], ev[2]); break;
    case 'pesan': tampilPesan(ev[1], ev[2], ev[3]); break;
  }
}
function updateReplika(dt) {
  const k = 1 - Math.exp(-dt * 10);
  for (let i = musuh.length - 1; i >= 0; i--) {
    const e = musuh[i];
    if (e.mati) { if (animasiMati(e, dt)) { scene.remove(e.obj); musuh.splice(i, 1); petaMusuh.delete(e.id); } continue; }
    e.w += dt;
    if (e.denyut > 0) e.denyut -= dt;
    const px = e.pos.x, pz = e.pos.z;
    if (Math.hypot(e.tx - e.pos.x, e.tz - e.pos.z) > 8) e.pos.set(e.tx, 0, e.tz);
    e.pos.x += (e.tx - e.pos.x) * k; e.pos.z += (e.tz - e.pos.z) * k;
    const v = Math.hypot(e.pos.x - px, e.pos.z - pz) / Math.max(dt, 0.001);
    e.arah += sudutBeda(e.arah, e.tArah) * k;
    e.es.visible = !!e.beku;
    if (!e.beku) e.anim({ w: e.w, gerak: v > 0.4 ? 1 : 0, serang: e.sNet ?? -1 });
    e.obj.position.copy(e.pos); e.obj.rotation.y = e.arah;
    e.obj.scale.setScalar(e.skala0 * (1 + Math.max(0, e.denyut) * 1.2));
  }
  for (const b of bosList) {
    if (b.mati) continue;
    b.w += dt;
    b.pos.x += (b.tx - b.pos.x) * k; b.pos.z += (b.tz - b.pos.z) * k;
    b.arah += sudutBeda(b.arah, b.tArah) * k;
    warnaBos(b, dt);
    b.obj.position.set(b.pos.x, b.ty || 0, b.pos.z);
    b.obj.rotation.y = b.arah;
    b.obj.scale.setScalar(Math.max(0.01, b.tSkala ?? 1));
    if (!b.beku) b.anim({ w: b.w, gerak: b.gerak || 0, serang: b.serang });
    aturSapuan(b);
    updateSegmen(b);
  }
}

// ---------------- Main bersama: ruang (lobi) ----------------
let levelRuang = 1;
const namaSaya = () => (simpan.nama || '').trim().slice(0, 12) || 'Pemain';
const bersihkanNama = (s) => String(s || '').replace(/[<>]/g, '').trim().slice(0, 12);
function statusMP(teks, buruk = false) { const el = $('mpStatus'); el.textContent = teks; el.style.color = buruk ? '#ffb4bc' : ''; }
async function mulaiHost() {
  siapkanAudio();
  simpanNama();
  statusMP('Membuat ruang…');
  $('btnBuatRuang').disabled = true;
  try {
    const kode = await buatRuang(terimaKoneksi);
    Object.assign(mp, { aktif: true, host: true, klien: false, kode, pidSaya: 'H', nomor: 1, conns: new Map(), hostConn: null, antrian: [], menu: false });
    mp.pemain = [{ pid: 'H', nama: namaSaya(), kelas: simpan.kelas || 1, hero: simpan.karakter }];
    levelRuang = Math.min(simpan.terbuka, TOTAL_LEVEL);
    skor = 0;
    statusMP('');
    keRuang();
  } catch (e) { statusMP(e.message || 'Gagal membuat ruang.', true); }
  $('btnBuatRuang').disabled = false;
}
function terimaKoneksi(conn) {
  conn.dengar = performance.now();
  conn.on('data', (d) => { conn.dengar = performance.now(); pesanDariKlien(conn, d); });
  conn.on('close', () => klienPutus(conn));
  conn.on('error', () => klienPutus(conn));
}
function tolak(conn, alasan) { kirim(conn, { t: 'tolak', alasan }); setTimeout(() => { try { conn.close(); } catch (e) { /* abaikan */ } }, 500); }
function daftarLobi() { return mp.pemain.map(({ pid, nama, kelas, hero: h }) => ({ pid, nama, kelas, hero: h })); }
function siarkanLobi() { siarkan({ t: 'lobi', p: daftarLobi(), L: levelRuang }); renderRuang(); }
function pesanDariKlien(conn, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'halo') {
    if (d.v !== VERSI) return tolak(conn, `Versi game berbeda (host memakai v${VERSI}). Muat ulang halaman lalu gabung lagi.`);
    if (keadaan !== 'menu') return tolak(conn, 'Permainan sudah dimulai. Tunggu sampai host kembali ke ruang.');
    if (mp.pemain.length >= 3) return tolak(conn, 'Ruang sudah penuh (maksimal 3 pemain).');
    const pid = 'P' + (++mp.nomor);
    conn.pidDE = pid;
    mp.conns.set(pid, conn);
    const bebas = NAMA_HERO.find((n) => !mp.pemain.some((p) => p.hero === n));
    mp.pemain.push({ pid, nama: bersihkanNama(d.nama) || 'Pemain ' + mp.nomor, kelas: Math.min(6, Math.max(1, d.kelas | 0)) || 1, hero: bebas });
    kirim(conn, { t: 'selamat', pid, kode: mp.kode });
    siarkanLobi();
    suara('ambil');
    return;
  }
  const pid = conn.pidDE;
  if (!pid) return;
  const p = mp.pemain.find((x) => x.pid === pid);
  switch (d.t) {
    case 'pilih':
      if (keadaan === 'menu' && p && NAMA_HERO.includes(d.h) && !mp.pemain.some((x) => x.hero === d.h && x.pid !== pid)) { p.hero = d.h; }
      siarkanLobi();
      break;
    case 'st': { const h = pahlawan.find((x) => x.pid === pid); if (h && keadaan === 'main') terapkanStatus(h, d.s); break; }
    case 'hit': {
      if (keadaan !== 'main') break;
      const t = d.b ? petaBos.get(d.i) : petaMusuh.get(d.i);
      if (t && !t.mati) kenaiTarget(t, Math.min(d.d, 5000), { kx: d.kx, kz: d.kz, warna: '#ffffff' });
      break;
    }
    case 'fx':
      if (keadaan !== 'main' || !Array.isArray(d.e)) break;
      if (d.e[0] === 'pr') { d.e[1] = ++mp.idSeq; d.e[12] = pid; proyektilVisual(d.e); antri(d.e); }
      else if (d.e[0] === 'meteor') { d.e[6] = pid; jatuhkanMeteor(d.e[1], d.e[2], d.e[3], d.e[4], 0, true, true); antri(d.e); }
      break;
    case 'benar': if (keadaan === 'main') tambahSkor(50); break;
    case 'pu':
      if (keadaan !== 'main') break;
      if (d.k === 'menara') { perbaikiMenara(d.f); pesanSemua(`🔧 ${p ? p.nama : 'Teman'} memperbaiki menara!`, '#80ed99', 1.5); }
      else if (d.k === 'beku') { bekukanSemua(d.f); pesanSemua(`❄️ ${p ? p.nama : 'Teman'} membekukan alien!`, '#a0e7ff', 1.5); }
      break;
  }
}
function klienPutus(conn) {
  const pid = conn.pidDE;
  if (!pid || !mp.conns.has(pid)) return;
  mp.conns.delete(pid);
  const p = mp.pemain.find((x) => x.pid === pid);
  mp.pemain = mp.pemain.filter((x) => x.pid !== pid);
  const h = pahlawan.find((x) => x.pid === pid);
  if (h && keadaan !== 'menu') { hapusHero(h); pahlawan.splice(pahlawan.indexOf(h), 1); }
  siarkan({ t: 'keluar', pid, p: daftarLobi(), nama: p ? p.nama : '' });
  if (keadaan === 'menu') renderRuang();
  tampilPesan(`${p ? p.nama : 'Pemain'} keluar`, '#ffb4bc', 2);
}
async function mulaiGabung() {
  siapkanAudio();
  simpanNama();
  const kode = $('inKode').value.trim().toUpperCase();
  statusMP('Menghubungkan ke ruang ' + kode + '…');
  $('btnGabung').disabled = true;
  try {
    const conn = await gabungRuang(kode);
    Object.assign(mp, { aktif: true, host: false, klien: true, kode, pidSaya: '?', conns: new Map(), hostConn: conn, antrian: [], menu: false });
    mp.pemain = [];
    mp.dengarHost = performance.now();
    conn.on('data', (d) => { mp.dengarHost = performance.now(); pesanDariHost(d); });
    conn.on('close', hostPutus);
    conn.on('error', hostPutus);
    kirim(conn, { t: 'halo', nama: namaSaya(), kelas: simpan.kelas || 1, v: VERSI });
    statusMP('Tersambung! Menunggu host…');
  } catch (e) { statusMP(e.message || 'Tidak bisa bergabung.', true); }
  $('btnGabung').disabled = false;
}
function pesanDariHost(d) {
  if (!d || typeof d !== 'object') return;
  switch (d.t) {
    case 'selamat': mp.pidSaya = d.pid; mp.kode = d.kode; skor = 0; break;
    case 'tolak': statusMP(d.alasan, true); tutupMP(); break;
    case 'lobi': {
      mp.pemain = d.p; levelRuang = d.L;
      if (keadaan === 'menu') { if (!$('layarRuang').classList.contains('tampil')) keRuang(); else { renderRuang(); perbaruiShowroomRuang(); } }
      break;
    }
    case 'level': mp.pemain = d.p; skor = d.sk || 0; mulaiLevel(d.L); break;
    case 'main': if (keadaan === 'dialog') mulaiMain(); break;
    case 's': terimaSnapshot(d); break;
    case 'kena': if (keadaan === 'main') { heroKena(d.d, null, d.g); if (d.kx || d.kz) { hero.kx = d.kx; hero.kz = d.kz; } } break;
    case 'soal': if (keadaan === 'main' && !soalAktif) { suara('ambil'); bukaSoal(d.j); } break;
    case 'akhir': akhirKlien(d); break;
    case 'ruang': keRuang(); break;
    case 'keluar': {
      mp.pemain = d.p;
      const h = pahlawan.find((x) => x.pid === d.pid);
      if (h && keadaan !== 'menu') { hapusHero(h); pahlawan.splice(pahlawan.indexOf(h), 1); }
      if (keadaan === 'menu') renderRuang();
      tampilPesan(`${d.nama || 'Pemain'} keluar`, '#ffb4bc', 2);
      break;
    }
    case 'tutup': hostPutus(); break;
  }
}
function akhirKlien(d) {
  if (keadaan === 'menu') return;
  keadaan = 'selesai';
  tutupSoal(); mp.menu = false;
  const keluar = { label: '🚪 Keluar', kelas: 'abu', aksi: () => keluarMP() };
  if (!d.ok) {
    suara('kalah');
    dialog({ ikon: d.sebab === 'menara' ? '💥' : '🤕', judul: JUDUL_KALAH(d.sebab), sub: `Level ${L} · Menunggu host…`, teks: 'Jangan menyerah! Host bisa memilih untuk mencoba lagi.', tombol: [keluar] });
    return;
  }
  suara('menang');
  skor = d.sk; skorLevel = d.sl;
  simpanKemenangan(d.bt);
  if (hero.nama === 'botika') mainkan('Lambai', {});
  const hasil = () => dialog({ ikon: '🎉', judul: `Level ${L} selesai!`, sub: 'Menunggu host memilih level berikutnya…', bintang: '⭐'.repeat(d.bt) + '☆'.repeat(3 - d.bt),
    teks: `Skor level: ${d.sl.toLocaleString('id-ID')} · Alien dikalahkan: ${d.tb} · Jawaban benarmu: ${jawabBenar}/${jawabTotal}`, tombol: [keluar] });
  if (cfg.bos) dialog({ ikon: '🏆', judul: `${cfg.bos.nama} kalah!`, sub: cfg.bos.julukan, teks: cfg.bos.kalah, tombol: [{ label: 'Lanjut ➜', aksi: () => (L === TOTAL_LEVEL ? tamat([keluar]) : hasil()) }] });
  else hasil();
}
function hostPutus() {
  if (!mp.klien) return;
  tutupMP();
  keMenu();
  dialog({ ikon: '📡', judul: 'Terputus dari ruang', teks: 'Host keluar atau koneksi terputus. Permainan bersama berakhir.', tombol: [{ label: 'OK', aksi: () => tampilLayar('layarJudul') }] });
}
function tutupMP() {
  tutupJaringan();
  Object.assign(mp, { aktif: false, host: false, klien: false, kode: '', pidSaya: 'H', pemain: [], conns: new Map(), hostConn: null, antrian: [], menu: false });
}
function keluarMP() {
  if (mp.host) siarkan({ t: 'tutup' });
  setTimeout(() => { tutupMP(); keMenu(); }, mp.host ? 150 : 0);
}
// detak jantung jaringan (tetap jalan walau tab tidak aktif)
let detakT = 0;
setInterval(() => {
  if (!mp.aktif) return;
  const kini = performance.now();
  detakT++;
  if (mp.host) {
    if (detakT % 2 === 0) siarkan({ t: 'p' });
    for (const c of [...mp.conns.values()]) if (kini - (c.dengar || kini) > 9000) { try { c.close(); } catch (e) { /* abaikan */ } klienPutus(c); }
  } else if (mp.klien) {
    if (detakT % 2 === 0) kirimHost({ t: 'p' });
    if (mp.dengarHost && kini - mp.dengarHost > 9000) hostPutus();
  }
}, 1000);
function keRuangSemua() { if (mp.host) siarkan({ t: 'ruang' }); keRuang(); }
function keRuang() {
  bersihkan(); tutupSoal();
  keadaan = 'menu'; mp.menu = false;
  $('hud').classList.remove('tampil');
  if (babAktif !== 0) bangunArena(0);
  menara.hp = menara.maks;
  perbaruiShowroomRuang(true);
  tampilLayar('layarRuang');
  renderRuang();
}
function perbaruiShowroomRuang(paksa = false) {
  const saya = mp.pemain.find((p) => p.pid === mp.pidSaya);
  const nama = (saya && saya.hero) || simpan.karakter;
  if (paksa || !hero || hero.nama !== nama || pahlawan.length !== 1) tampilkanShowroom(nama);
}
function tampilkanShowroom(nama) {
  aturPahlawan([{ pid: mp.pidSaya, hero: nama, nama: '' }]);
  hero.pos.set(0, 0, 10); hero.arah = 0;
  hero.holder.position.copy(hero.pos); hero.holder.rotation.y = 0;
}
function renderRuang() {
  if (!mp.aktif) return;
  $('ruangKode').textContent = mp.kode;
  const n = mp.pemain.length, k = kesulitanUntuk(n);
  $('ruangKesulitan').textContent = `👥 ${n} pemain · Kesulitan ×${k.toFixed(1)}`;
  $('ruangPemain').innerHTML = mp.pemain.map((p) => `<div class="pemain${p.pid === mp.pidSaya ? ' saya' : ''}"><b>${esc(p.nama)}${p.pid === 'H' ? ' 👑' : ''}${p.pid === mp.pidSaya ? ' (kamu)' : ''}</b>`
    + `<span>Kelas ${p.kelas}</span><span style="color:${WARNA_HERO[p.hero] || '#aab6c8'}">${p.hero ? KARAKTER[p.hero].nama : 'belum memilih'}</span></div>`).join('')
    + (n < 3 ? `<div class="pemain kosong">Menunggu teman bergabung… (${n}/3)</div>` : '');
  const saya = mp.pemain.find((p) => p.pid === mp.pidSaya);
  const wadah = $('ruangHero'); wadah.innerHTML = '';
  for (const nm of NAMA_HERO) {
    const pemakai = mp.pemain.find((p) => p.hero === nm);
    const milikSaya = saya && saya.hero === nm;
    const b = document.createElement('button');
    b.className = 'hero-btn' + (milikSaya ? ' aktif' : '');
    b.style.setProperty('--warna', WARNA_HERO[nm]);
    b.disabled = !!pemakai && !milikSaya;
    b.innerHTML = `<b>${KARAKTER[nm].nama}</b><small>${milikSaya ? '✔ pilihanmu' : pemakai ? 'dipakai ' + esc(pemakai.nama) : KARAKTER[nm].julukan}</small>`;
    b.onclick = () => pilihHeroRuang(nm);
    wadah.appendChild(b);
  }
  const sel = $('ruangLevel');
  if (mp.host) {
    sel.disabled = false;
    const maks = Math.min(simpan.terbuka, TOTAL_LEVEL);
    if (sel.options.length !== maks) {
      sel.innerHTML = '';
      for (let lv = 1; lv <= maks; lv++) { const o = document.createElement('option'); o.value = lv; o.textContent = `Level ${lv}${lv % 5 === 0 ? ' 👾 ' + bosUntukLevel(lv).nama : ' · ' + babUntukLevel(lv).nama}`; sel.appendChild(o); }
    }
    sel.value = String(levelRuang);
  } else {
    sel.innerHTML = `<option>Level ${levelRuang}${levelRuang % 5 === 0 ? ' 👾 ' + bosUntukLevel(levelRuang).nama : ' · ' + babUntukLevel(levelRuang).nama}</option>`;
    sel.disabled = true;
  }
  const semuaSiap = mp.pemain.every((p) => p.hero);
  $('btnMulaiRuang').style.display = mp.host ? '' : 'none';
  $('btnMulaiRuang').disabled = !semuaSiap;
  $('ruangStatus').textContent = mp.host ? (semuaSiap ? (n < 2 ? 'Kamu bisa mulai sendiri, atau tunggu teman bergabung.' : 'Semua siap! Tekan Mulai.') : 'Menunggu semua pemain memilih pahlawan…') : 'Menunggu host memulai permainan…';
}
function pilihHeroRuang(nm) {
  suara('klik');
  if (mp.host) {
    const saya = mp.pemain.find((p) => p.pid === 'H');
    if (mp.pemain.some((p) => p.hero === nm && p.pid !== 'H')) return;
    saya.hero = nm; simpan.karakter = nm; simpanData();
    siarkanLobi();
    perbaruiShowroomRuang();
  } else {
    simpan.karakter = nm; simpanData();
    kirimHost({ t: 'pilih', h: nm });
  }
}
function simpanNama() { simpan.nama = bersihkanNama($('inNama').value); simpanData(); }
$('btnBersama').onclick = () => { siapkanAudio(); suara('klik'); modeKelas = 'bersama'; isiKelas(); tampilLayar('layarKelas'); };
$('btnBuatRuang').onclick = mulaiHost;
$('btnGabung').onclick = mulaiGabung;
$('inKode').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
$('inKode').addEventListener('keydown', (e) => { if (e.key === 'Enter') mulaiGabung(); });
$('btnMultiKembali').onclick = () => { suara('klik'); tampilLayar('layarJudul'); };
$('btnKeluarRuang').onclick = () => { suara('klik'); keluarMP(); };
$('ruangLevel').onchange = (e) => { if (!mp.host) return; levelRuang = Number(e.target.value) || 1; siarkanLobi(); };
$('btnMulaiRuang').onclick = () => {
  siapkanAudio(); suara('klik');
  if (!mp.host || !mp.pemain.every((p) => p.hero)) return;
  skor = 0;
  mulaiLevel(levelRuang);
};

// ---------------- Layar & dialog ----------------
function tampilLayar(id) {
  document.querySelectorAll('.layar').forEach((el) => el.classList.toggle('tampil', el.id === id));
}
function dialog(o) {
  $('dlgIkon').textContent = o.ikon || '';
  $('dlgJudul').textContent = o.judul || '';
  $('dlgSub').textContent = o.sub || '';
  $('dlgTeks').textContent = o.teks || '';
  $('dlgBintang').style.display = o.bintang ? 'block' : 'none';
  $('dlgBintang').textContent = o.bintang || '';
  $('dlgTitik').innerHTML = o.titik ? Array.from({ length: o.titik[0] }, (_, i) => `<i class="${i === o.titik[1] ? 'on' : ''}"></i>`).join('') : '';
  const wadah = $('dlgTombol'); wadah.innerHTML = '';
  for (const t of o.tombol || []) {
    const b = document.createElement('button');
    b.className = 'tombol ' + (t.kelas || '') + (o.tombol.length > 2 ? ' kecil' : '');
    b.textContent = t.label;
    b.onclick = () => { suara('klik'); t.aksi(); };
    wadah.appendChild(b);
  }
  tampilLayar('layarDialog');
}
function ceritaSlide(list, judul, selesai, i = 0) {
  const s = list[i];
  const akhir = i === list.length - 1;
  dialog({ ikon: s.ikon, judul, teks: s.teks, titik: [list.length, i], tombol: [
    ...(akhir ? [] : [{ label: 'Lewati', kelas: 'abu', aksi: selesai }]),
    { label: akhir ? 'Ayo! ➜' : 'Lanjut ➜', aksi: () => (akhir ? selesai() : ceritaSlide(list, judul, selesai, i + 1)) }] });
}

// ---------------- Menu ----------------
let levelDipilih = 1;
let modeKelas = 'sendiri';
function keMenu() {
  if (mp.aktif) tutupMP();
  bersihkan();
  tutupSoal();
  keadaan = 'menu';
  KAM.bebas = false;
  $('hud').classList.remove('tampil');
  if (babAktif !== 0) bangunArena(0);
  menara.hp = menara.maks;
  tampilkanShowroom(simpan.karakter);
  tampilLayar('layarJudul');
}
function updateMenu(dt) {
  const h = hero;
  const t = performance.now() / 1000;
  const a = Math.sin(t * 0.25) * 0.5;
  const tinggi = { prahara: 3.4, rexantara: 3.6, botika: 2.2 }[h.nama];
  const R = tinggi * 2.4 + 2;
  const naik = document.querySelector('#layarPahlawan.tampil') ? tinggi * 0.55 : 0;
  kamera.position.set(h.pos.x + Math.sin(a) * R, tinggi * 0.75 + 1 - naik * 0.3, h.pos.z + Math.cos(a) * R);
  kamera.lookAt(h.pos.x, tinggi * 0.55 - naik, h.pos.z);
  h.holder.rotation.y = Math.sin(t * 0.4) * 0.3;
  // di layar judul dan ruang, pahlawan digeser ke kanan supaya tidak tertutup panel
  const geser = (document.querySelector('#layarJudul.tampil') || document.querySelector('#layarRuang.tampil')) && innerWidth > innerHeight * 1.2;
  if (geser) kamera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.24, 0, innerWidth, innerHeight);
  else if (kamera.view && kamera.view.enabled) kamera.clearViewOffset();
}
function isiKelas() {
  const g = $('gridKelas'); g.innerHTML = '';
  for (let k = 1; k <= 6; k++) {
    const b = document.createElement('button');
    b.className = 'kelas-btn' + (simpan.kelas === k ? ' aktif' : '');
    b.innerHTML = `Kelas ${k}<small>${['Pemula', 'Penjelajah', 'Petualang', 'Pemberani', 'Jagoan', 'Pahlawan'][k - 1]}</small>`;
    b.onclick = () => {
      suara('klik'); simpan.kelas = k; simpanData();
      if (modeKelas === 'bersama') { $('inNama').value = simpan.nama || ''; statusMP(''); tampilLayar('layarMulti'); }
      else { isiPahlawan(); tampilLayar('layarPahlawan'); }
    };
    g.appendChild(b);
  }
}
function isiPahlawan() {
  const g = $('gridPahlawan'); g.innerHTML = '';
  for (const nama of NAMA_HERO) {
    const k = KARAKTER[nama], st = STAT_KARTU[nama];
    const el = document.createElement('button');
    el.className = 'kartu' + (simpan.karakter === nama ? ' aktif' : '');
    el.style.setProperty('--warna', k.warna);
    el.innerHTML = `<h3>${k.nama}</h3><div class="jl">${k.julukan}</div>
      <div class="stat">${['HP', 'Pertahanan', 'Kecepatan', 'Serangan', 'Jangkauan'].map((n, i) => `<span>${n}</span><div class="bar"><i style="width:${st[i]}%"></i></div>`).join('')}</div>
      <ul class="p">${k.plus.map((x) => `<li>${x}</li>`).join('')}</ul><ul class="m">${k.minus.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    el.onclick = () => {
      suara('klik'); simpan.karakter = nama; simpanData();
      g.querySelectorAll('.kartu').forEach((x) => x.classList.remove('aktif')); el.classList.add('aktif');
      tampilkanShowroom(nama);
      if (nama === 'botika') mainkan('Lambai', {}); else if (nama === 'rexantara') mainkan('Transformasi', {}); else mainkan('Tembak', {});
    };
    g.appendChild(el);
  }
}
function isiLevel() {
  const g = $('gridLevel'); g.innerHTML = '';
  levelDipilih = Math.min(simpan.terbuka, TOTAL_LEVEL);
  for (let lv = 1; lv <= TOTAL_LEVEL; lv++) {
    const b = document.createElement('button');
    const bos = lv % 5 === 0, kunci = lv > simpan.terbuka;
    b.className = 'lv' + (bos ? ' bos' : '') + (kunci ? ' kunci' : '') + (lv === levelDipilih ? ' pilih' : '');
    const bt = simpan.bintang[lv] || 0;
    b.innerHTML = `${kunci ? '🔒' : lv}${bt ? `<small>${'★'.repeat(bt)}</small>` : ''}${bos ? '<span class="tb">👾</span>' : ''}`;
    b.title = bos ? `Level ${lv}: Bos ${bosUntukLevel(lv).nama}` : `Level ${lv}: ${babUntukLevel(lv).nama}`;
    b.onclick = () => { if (kunci) return; suara('klik'); levelDipilih = lv; g.querySelectorAll('.lv').forEach((x) => x.classList.remove('pilih')); b.classList.add('pilih'); $('btnMainLevel').textContent = `Mulai Level ${lv} ➜`; };
    g.appendChild(b);
  }
  $('btnMainLevel').textContent = `Mulai Level ${levelDipilih} ➜`;
  $('infoSimpan').textContent = `Kelas ${simpan.kelas} · ${KARAKTER[simpan.karakter].nama} · Skor tertinggi: ${simpan.skorTinggi.toLocaleString('id-ID')}`;
}
document.querySelectorAll('[data-ke]').forEach((b) => { b.onclick = () => { suara('klik'); const ke = b.dataset.ke; if (ke === 'layarKelas') isiKelas(); if (ke === 'layarPahlawan') isiPahlawan(); tampilLayar(ke); }; });
$('btnMulai').onclick = () => { siapkanAudio(); suara('klik'); modeKelas = 'sendiri'; isiKelas(); tampilLayar('layarKelas'); };
$('btnCerita').onclick = () => { siapkanAudio(); ceritaSlide(INTRO, 'Cerita Defense Earth', () => tampilLayar('layarJudul')); };
$('btnCara').onclick = () => { siapkanAudio(); tampilLayar('layarCara'); };
$('btnPilihHero').onclick = () => { suara('klik'); isiLevel(); tampilLayar('layarLevel'); };
$('btnMainLevel').onclick = () => {
  siapkanAudio(); suara('klik');
  const mulai = () => { simpan.introDilihat = true; simpanData(); keadaan = 'dialog'; mulaiLevel(levelDipilih); };
  if (!simpan.introDilihat) ceritaSlide(INTRO, 'Cerita Defense Earth', mulai); else mulai();
};

// ---------------- Loop utama ----------------
const jam = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(jam.getDelta(), 0.05);
  if (keadaan === 'main') {
    updateGame(dt);
    if (hero) { hero.mixer.update(dt); updateKamera(dt); }
    updateEfek(dt);
    updatePartikel(dt);
    if (keadaan === 'main' || keadaan === 'selesai') updateHUD(dt);
  } else if (keadaan === 'menu') {
    if (hero) { hero.mixer.update(dt); updateMenu(dt); }
    updatePartikel(dt);
  } else if (keadaan === 'selesai') {
    if (hero) hero.mixer.update(dt);
    updateEfek(dt); updatePartikel(dt); updateHUD(dt);
    for (const e of musuh) if (e.mati && e.matiT < 0.45) { e.matiT += dt; e.obj.scale.setScalar(e.skala0 * Math.max(0.01, 1 - e.matiT / 0.45)); }
  }
  if (hero && (keadaan === 'dialog' || keadaan === 'jeda')) hero.mixer.update(dt * 0.5);
  updateAngka(dt);
  menara.cincin.forEach((c, i) => { c.rotation.z += dt * (0.6 + i * 0.4) * (i % 2 ? -1 : 1); });
  menara.bola.rotation.y += dt * 0.3;
  if (menara.kedip > 0) menara.kedip -= dt;
  menara.kubah.material.opacity = menara.kedip > 0 ? 0.35 : 0.07 + (menara.hp / menara.maks < 0.3 ? Math.abs(Math.sin(performance.now() / 150)) * 0.1 : 0);
  if (bintangLangit) bintangLangit.rotation.y += dt * 0.003;
  renderer.render(scene, kamera);
}

// ---------------- Memuat model ----------------
async function muat() {
  ukuranLayar();
  addEventListener('resize', ukuranLayar);
  const loader = new GLTFLoader();
  const progres = { prahara: 0, rexantara: 0, botika: 0 };
  const total = { prahara: 1391232, rexantara: 849140, botika: 252068 };
  const perbarui = () => { const p = NAMA_HERO.reduce((a, n) => a + Math.min(progres[n], total[n]), 0) / NAMA_HERO.reduce((a, n) => a + total[n], 0); $('muatIsi').style.width = Math.round(p * 100) + '%'; };
  try {
    await Promise.all(NAMA_HERO.map((n) => new Promise((ok, gagal) => loader.load(`model/${n}.glb?v=1.0.0`, (g) => { MODEL[n] = g; progres[n] = total[n]; perbarui(); ok(); }, (e) => { progres[n] = e.loaded; perbarui(); }, gagal))));
  } catch (e) {
    $('muatTeks').textContent = 'Gagal memuat model 3D. Pastikan game dibuka dari internet (GitHub Pages), lalu muat ulang halaman.';
    console.error(e);
    return;
  }
  bangunArena(0);
  keMenu();
  loop();
}
muat();

// Akses untuk pengujian otomatis
window.__de = {
  get keadaan() { return keadaan; }, get hero() { return hero; }, pahlawan, musuh, bosList, kristalList, simpan, mulaiLevel, spawnMusuh, spawnKristal, bukaSoal, jawabSoal, lanjutSoal,
  set level(v) { simpan.terbuka = v; }, kunci: tombol, setTahan(v) { tahanJ = v; }, tekanK() { tekanK = true; }, tekanL() { tekanL = true; },
  menara, statKena, mp, get cfg() { return cfg; }, get soalAktif() { return soalAktif; }, mulaiMain, keMenu, kamera, KAM, render: () => renderer.render(scene, kamera),
  majukan(dt, n) { for (let i = 0; i < n; i++) { if (keadaan !== 'main') break; updateGame(dt); if (hero) hero.mixer.update(dt); updateEfek(dt); updatePartikel(dt); } },
};
