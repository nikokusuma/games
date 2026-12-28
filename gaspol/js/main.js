// Gaspol Nusantara: layar, lobi, satu layar 1-4 pemain, ruang online, dan HP sebagai stik.
import * as THREE from 'three';
import qrcode from 'qrcode-generator';
import { VERSI, PEMBALAP, GOKART, ITEM, KELAS, NILAI, WARNA_PEMAIN, NAMA_ACAK } from './data.js';
import { LINTASAN, buatLintasan } from './lintasan.js';
import { Sesi, el, waktu } from './sesi.js';
import { buatGokart, buatPembalap, hidupkan } from './model.js';
import { ambilBentuk } from './efek.js';
import { temaWarna } from './dunia.js';
import { PAPAN, jauh, sentuh, saatAksi, modeMain, pantauStik, stikGim, pasangSentuh } from './input.js';
import * as Suara from './suara.js';
import * as Net from './jaringan.js';
import { pengacak } from './util.js';
import { BAB, PETUALANGAN, JUDUL_CERITA, GAGAL } from './cerita.js';
import { P, tokohTerbuka, stageTerbuka, rivalSiap, lulus, jumlahBintang, urutanSampai, beli, tambahKoin, ulangDariAwal, catat as catatP } from './simpanan.js';

const $ = (s) => document.querySelector(s), layar = $('#layar'), kanvas = $('#kanvas'), Q = new URLSearchParams(location.search);
const setelan = { musik: 0.6, efek: 0.8, mutu: 'otomatis', racer: 'rimba', kart: 'bemo', nama: '', bantuan: false, lintasan: 0, kelas: 1, putaran: 3, bot: true, piala: false };
try { Object.assign(setelan, JSON.parse(localStorage.getItem('gaspol') || '{}')); } catch { /* penyimpanan dimatikan */ }
const simpan = () => { try { localStorage.setItem('gaspol', JSON.stringify(setelan)); } catch { /* penyimpanan dimatikan */ } };
const namaAcak = () => `${NAMA_ACAK[Math.floor(Math.random() * NAMA_ACAK.length)]} ${10 + Math.floor(Math.random() * 90)}`;
const namaSah = (n) => (typeof n === 'string' && NAMA_ACAK.includes(n.split(' ')[0]) && /^[A-Za-z]+ \d\d$/.test(n) ? n : namaAcak());
const racerSah = (r) => (PEMBALAP.some((p) => p.id === r) ? r : 'rimba'), kartSah = (r) => (GOKART.some((p) => p.id === r) ? r : 'bemo');
if (!setelan.nama) setelan.nama = namaAcak(); setelan.racer = racerSah(setelan.racer); setelan.kart = kartSah(setelan.kart); setelan.lintasan = setelan.lintasan % LINTASAN.length | 0; if (!stageTerbuka(LINTASAN[setelan.lintasan].id)) setelan.lintasan = 0; if (!tokohTerbuka(setelan.racer)) setelan.racer = 'rimba';
const BUKA = () => PEMBALAP.filter((p) => tokohTerbuka(p.id)), stageBuka = () => LINTASAN.map((l, i) => i).filter((i) => stageTerbuka(LINTASAN[i].id)); setelan.kelas = setelan.kelas % 3 | 0;
Object.assign(Suara.atur, { musik: setelan.musik, efek: setelan.efek });

const S = { mode: 'judul', pemain: [], sesi: null, kode: null, ruang: new Map(), klien: null, aku: 'H', poin: {}, seri: 0, urutanLalu: null, balapan: false, tualang: null, pilih: 0 };
let R;
try { R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { layar.className = 'ada pekat'; layar.append(el('div', { klas: 'sempit' }, el('div', { klas: 'papan' }, el('h2', {}, 'Grafik 3D belum aktif'), el('p', {}, 'Buka game ini di Chrome atau Edge terbaru, lalu aktifkan akselerasi perangkat keras.')))); throw new Error('WebGL tidak tersedia'); }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = true;
const mutuAngka = () => ({ rendah: 0, sedang: 1, tinggi: 2 })[setelan.mutu] ?? (matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) < 4 ? 1 : 2);
let rasio = 1; const rasioMaks = () => Math.min(devicePixelRatio || 1, [1, 1.25, 1.75][mutuAngka()]);
function ukuran() { R.setPixelRatio(rasio * rasioMaks()); R.setSize(innerWidth, innerHeight, false); if (S.sesi) S.sesi.ukur = ''; } addEventListener('resize', ukuran);

// ---------- gambar ikon dari model 3D ----------
const gambar = {};
function buatIkon() {
  const s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#fff', '#8a7a66', 2.3)); const l = new THREE.DirectionalLight('#fff2d8', 2.6); l.position.set(3, 6, 6); s.add(l); const c = new THREE.PerspectiveCamera(28, 1, 0.1, 50), m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  R.setPixelRatio(1); R.setSize(144, 144, false); R.setClearColor(0, 0); R.setScissorTest(false); R.setViewport(0, 0, 144, 144); const jepret = (n) => { R.render(s, c); gambar[n] = kanvas.toDataURL('image/png'); };
  for (const p of PEMBALAP) { const g = buatPembalap(p.id); g.g.rotation.y = 0.45; s.add(g.g); c.position.set(0, 1.15, 3.7); c.lookAt(0, 0.94, 0); jepret(p.id); s.remove(g.g); }
  for (const n of [...Object.keys(ITEM), 'rempah', 'koin']) { const g = new THREE.Mesh(ambilBentuk(n), m), b = ambilBentuk(n).boundingSphere; g.rotation.set(n === 'rempah' ? 1.2 : 0.15, n === 'rempah' ? 0 : n === 'koin' ? -0.3 : -0.45, n === 'angklung' || n === 'rempah' ? 0 : 0.12); s.add(g); g.position.copy(b.center).applyEuler(g.rotation).negate(); c.position.set(0, 0.4, b.radius * 4.1); c.lookAt(0, 0, 0); jepret(n); s.remove(g); }
}

// ---------- ruang pamer (gokart berputar di kartu pemain) ----------
const pamer = { s: new THREE.Scene(), c: new THREE.PerspectiveCamera(30, 1, 0.1, 60), m: new Map() };
{ pamer.s.add(new THREE.HemisphereLight('#fff', '#8a7a66', 2.1)); const l = new THREE.DirectionalLight('#fff2d8', 2.7); l.position.set(4, 7, 5); pamer.s.add(l); }
function gambarPamer(t, dt, diAtas) {
  const j = layar.querySelectorAll('.jendela'); if (!diAtas) { R.setClearColor(0, 0); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); R.clear(); } if (!j.length) return; R.setScissorTest(true); R.autoClear = !diAtas;
  j.forEach((e) => { const r = e.getBoundingClientRect(); if (r.width < 8 || r.bottom < 0 || r.top > innerHeight) return; if (e.dataset.tokoh) return potretTokoh(e, r, t); const k = e.dataset.racer + e.dataset.kart; let m = pamer.m.get(k); if (!m) { m = buatGokart(e.dataset.racer, e.dataset.kart); pamer.m.set(k, m); pamer.s.add(m.akar); } for (const q of pamer.m.values()) q.akar.visible = q === m; for (const q of pamer.t.values()) q.g.visible = false; m.akar.rotation.y = 0.55 + Math.sin(t * 0.55) * 0.75; hidupkan(m, { v: 4, setir: Math.sin(t * 1.1) * 0.5 }, t, dt); const y = innerHeight - r.bottom; R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); const a = r.width / r.height; pamer.c.aspect = a; const d = Math.max(5.7, 8.4 / a); pamer.c.position.set(0, d * 0.28 + 0.7, d); pamer.c.lookAt(0, 0.86, 0); pamer.c.updateProjectionMatrix(); R.render(pamer.s, pamer.c); });
  R.autoClear = true;
}
pamer.t = new Map();
function potretTokoh(e, r, t) { // satu tokoh, bergerak seperti sedang berbicara
  const id = e.dataset.tokoh; let m = pamer.t.get(id); if (!m) { m = buatPembalap(id); m.lengan[0].rotation.x = 0.9; m.lengan[1].rotation.x = 0.9; pamer.t.set(id, m); pamer.s.add(m.g); } for (const q of pamer.m.values()) q.akar.visible = false; for (const q of pamer.t.values()) q.g.visible = q === m;
  const b = e.dataset.bicara === '1' && t < (+e.dataset.sampai || 0) ? 1 : 0, kunci = e.dataset.kunci === '1'; m.g.rotation.y = kunci ? 0.4 : +(e.dataset.hadap || 0.35) + Math.sin(t * 0.8) * 0.12; m.badan.position.y = Math.abs(Math.sin(t * 7)) * 0.05 * b + Math.sin(t * 2) * 0.012; m.kepala.rotation.x = Math.sin(t * 9) * 0.09 * b; m.kepala.rotation.z = Math.sin(t * 2.6) * 0.05; m.telinga.forEach((q, i) => { q.rotation.z = Math.sin(t * 3 + i) * 0.08; }); m.ekor.rotation.y = Math.sin(t * 2.4) * 0.25; m.lengan[0].rotation.x = 0.9 - b * Math.max(0, Math.sin(t * 5)) * 1.1; m.selendang.forEach((q, i) => { q.rotation.x = 1.25 + Math.sin(t * 2 + i) * 0.08; });
  const y = innerHeight - r.bottom, a = r.width / r.height; R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); pamer.c.aspect = a; const d = Math.max(4.1, 3.6 / a); pamer.c.position.set(0, 1.0, d); pamer.c.lookAt(0, 0.82, 0); pamer.c.updateProjectionMatrix(); pamer.gelap ||= new THREE.MeshBasicMaterial({ color: '#06211f' }); pamer.s.overrideMaterial = kunci ? pamer.gelap : null; if (!R.autoClear) R.clearDepth(); R.render(pamer.s, pamer.c); pamer.s.overrideMaterial = null;
}

// ---------- perangkat layar ----------
const kabar = (t) => { const e = el('div', {}, t); $('#kabar').append(e); setTimeout(() => e.remove(), 3600); };
const tb = (teks, f, klas = '', a = {}) => el('button', { type: 'button', klas: 'tb ' + klas, onclick: (e) => { if (e.detail) e.currentTarget.blur(); Suara.bangun(); Suara.bunyi('klik'); f(e); }, ...a }, ...[].concat(teks));
let gambarUlang = null;
function pasang(nama, isi, { pekat = true, pamer: p = false, aksi = null } = {}) { S.layar = nama; const f = document.activeElement?.dataset?.f, g = layar.scrollTop; layar.className = 'ada' + (pekat ? ' pekat' : ''); layar.replaceChildren(isi); kanvas.classList.toggle('depan', p); S.pamer = p; saatAksi(aksi); if (f) layar.querySelector(`[data-f="${f}"]`)?.focus(); layar.scrollTop = g; }
const tutupLayar = () => { S.layar = ''; layar.className = ''; layar.replaceChildren(); kanvas.classList.remove('depan'); S.pamer = false; saatAksi(null); };
const pil = (opsi, nilai, f, nama) => el('div', { klas: 'pil', role: 'group', 'aria-label': nama }, opsi.map(([v, t]) => el('button', { type: 'button', klas: v === nilai ? 'on' : '', 'aria-pressed': String(v === nilai), 'data-f': nama + v, onclick: () => { Suara.bunyi('klik'); f(v); } }, t)));
const geserPilih = (d, id, n) => d[(d.findIndex((q) => q.id === id) + n + d.length) % d.length].id;
const pemilih = (d, id, f, label) => { const v = d.find((q) => q.id === id); return el('div', { klas: 'pilih' }, el('button', { type: 'button', 'aria-label': label + ' sebelumnya', 'data-f': label + '<', onclick: () => { Suara.bangun(); Suara.bunyi('klik'); f(geserPilih(d, id, -1)); } }, '‹'), el('div', {}, el('b', {}, v.nama), el('small', {}, v.ket)), el('button', { type: 'button', 'aria-label': label + ' berikutnya', 'data-f': label + '>', onclick: () => { Suara.bangun(); Suara.bunyi('klik'); f(geserPilih(d, id, 1)); } }, '›')); };

// ---------- judul ----------
function layarJudul() {
  keluarRuang(); S.mode = 'judul'; S.pemain = []; S.tualang = null; modeMain(false); Suara.musik('judul'); if (!S.sesi?.demo) mulaiDemo();
  pasang('judul', el('div', { klas: 'judul' }, el('h1', { klas: 'logo' }, 'Gaspol', el('span', {}, 'Nusantara')),
    el('div', { klas: 'menu' }, tb(el('div', {}, 'Petualangan', el('small', {}, JUDUL_CERITA + ', 15 lintasan')), layarPeta, 'merah lebar'), tb(el('div', {}, 'Satu layar', el('small', {}, '1–4 pemain')), layarLobi, 'kuning besar'), tb(el('div', {}, 'Online', el('small', {}, 'Sampai 8 pemain')), layarOnline, 'kuning besar'), tb(el('div', {}, 'Koleksi', el('small', {}, `${BUKA().length} dari 20 pembalap`)), () => layarKoleksi(layarJudul)), tb('Cara main', () => layarCara(layarJudul))),
    el('div', { klas: 'kaki' }, kantong(), tb('Pengaturan', () => layarSetel(layarJudul), 'polos kecil'), document.fullscreenEnabled && tb('Layar penuh', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})), 'polos kecil'), el('small', {}, `Versi ${VERSI}`))), { pekat: false });
}
const kantong = () => el('span', { klas: 'kantong' }, el('img', { src: gambar.koin, alt: 'Koin' }), String(P.koin));
function mulaiDemo() { buangSesi(); const a = pengacak(Date.now()); S.sesi = new Sesi({ renderer: R, demo: true, gambar, mutu: Math.min(1, mutuAngka()), konfig: { lintasan: Q.has('lintasan') ? +Q.get('lintasan') : stageBuka()[Math.floor(a() * stageBuka().length)], kelas: 1, putaran: 99, benih: Math.floor(a() * 1e6), peserta: PEMBALAP.slice().sort(() => a() - 0.5).slice(0, 8).map((p, i) => ({ id: 'd' + i, nama: p.nama, racer: p.id, kart: GOKART[i % 4].id, jenis: 'bot' })) } }); for (let i = 0; i < 700; i++) S.sesi.B.langkah(1 / 60); S.sesi.B.kejadian.length = 0; }
function buangSesi() { S.sesi?.buang(); S.sesi = null; }

// ---------- lobi satu layar ----------
const kendaliNama = (k) => PAPAN[k]?.nama || (k.startsWith('pad') ? 'Stik gim ' + (+k.slice(3) + 1) : k === 'sentuh' ? 'Layar sentuh' : 'HP');
const kendaliBebas = () => [...(sentuh.ada ? ['sentuh'] : []), 'kb1', 'kb2', ...stikGim().map((g) => 'pad' + g.index), 'kb3'].filter((k) => !S.pemain.some((p) => p.kendali === k));
function tambahPemain(kendali, d = {}) { if (S.pemain.length >= 4) return null; const pakai = S.pemain.map((p) => p.racer), r = d.racer && racerSah(d.racer) || (S.pemain.length ? (BUKA().find((q) => !pakai.includes(q.id)) || PEMBALAP[0]).id : setelan.racer); const p = { id: 'P' + Date.now().toString(36) + Math.floor(Math.random() * 999), racer: r, kart: d.kart ? kartSah(d.kart) : S.pemain.length ? GOKART[S.pemain.length % 4].id : setelan.kart, kendali, bantuan: S.pemain.length ? false : setelan.bantuan }; S.pemain.push(p); Suara.bunyi('ikut'); return p; }
function layarLobi() {
  S.mode = 'lokal'; modeMain(false); if (!S.pemain.length) tambahPemain(kendaliBebas()[0]);
  const kartu = [0, 1, 2, 3].map((i) => { const p = S.pemain[i]; if (!p) return kartuKosong(i);
    return el('div', { klas: 'kartu', gaya: { '--w': WARNA_PEMAIN[i] } }, el('div', { klas: 'nm' }, el('b', {}, 'Pemain ' + (i + 1)), el('span', {}, kendaliNama(p.kendali))), el('div', { klas: 'jendela', 'data-racer': p.racer, 'data-kart': p.kart }),
      el('div', { klas: 'isi' }, pemilih(BUKA(), p.racer, (v) => { p.racer = v; ingat(); layarLobi(); }, 'Pembalap pemain ' + (i + 1)), pemilih(GOKART, p.kart, (v) => { p.kart = v; ingat(); layarLobi(); }, 'Gokart pemain ' + (i + 1)),
        el('label', { klas: 'cek' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { p.bantuan = e.target.checked; ingat(); } }); c.checked = p.bantuan; return c; })(), 'Bantuan setir dan gas'),
        S.pemain.length > 1 && tb('Keluar', () => { lepasPemain(p); layarLobi(); }, 'polos kecil'))); });
  pasang('lobi', el('div', { klas: 'lobi' }, el('div', { klas: 'atas' }, tb('Kembali', S.tualang !== null ? layarPeta : layarJudul, 'polos kecil'), el('h2', {}, 'Siapa yang balapan?'), kantong(), tb('Koleksi', () => layarKoleksi(layarLobi), 'polos kecil')), el('div', { klas: 'kursi' }, kartu),
    el('div', { klas: 'bawah' }, S.kode ? el('p', {}, 'HP lain bisa ikut dengan kode ', el('kbd', {}, S.kode)) : tb('Pakai HP jadi stik', bukaStik, 'kuning'), S.tualang !== null ? tb('Ke peta', layarPeta, 'merah') : tb('Pilih lintasan', () => layarAtur(layarLobi), 'merah'))), { pamer: true, aksi: aksiLobi });
}
function ingat() { const p = S.pemain[0]; if (S.mode === 'lokal' && p) Object.assign(setelan, { racer: p.racer, kart: p.kart, bantuan: p.bantuan }); simpan(); }
function lepasPemain(p) { S.pemain = S.pemain.filter((q) => q !== p); if (jauh.has(p.kendali)) { Net.kirimKe(p.kendali, { t: 'bubar' }); jauh.delete(p.kendali); } }
const urlDasar = () => (location.protocol.startsWith('http') ? location.origin + location.pathname : Net.RESMI) + (Q.has('peerhost') ? `?peerhost=${Q.get('peerhost')}&peerport=${Q.get('peerport')}&peerice=0&` : '?');
const qr = (u) => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return el('div', { klas: 'qr', role: 'img', 'aria-label': 'Kode QR untuk ikut bermain', html: q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) }); };
function kartuKosong(i) {
  const b = kendaliBebas(); if (S.kode && i === S.pemain.length) return el('div', { klas: 'kartu kosong' }, qr(urlDasar() + 'stik=' + S.kode), el('p', {}, 'Pindai dengan kamera HP, atau buka game ini di HP, pilih Main online, lalu masukkan kode ', el('kbd', {}, S.kode)));
  if (i !== S.pemain.length + (S.kode ? 1 : 0)) return el('div', { klas: 'kartu kosong' }, el('p', {}, 'Kursi kosong'));
  const k = b[0], p = PAPAN[k]; return el('div', { klas: 'kartu kosong' }, el('p', {}, ...(p ? ['Tekan ', el('kbd', {}, p.drift), ' untuk ikut dengan ' + p.nama] : k ? ['Tekan tombol A di stik gim untuk ikut'] : ['Sambungkan stik gim atau HP'])), k && tb('Tambah pemain', () => { tambahPemain(k); layarLobi(); }, 'kecil'));
}
function aksiLobi(kendali, aksi) {
  const p = S.pemain.find((q) => q.kendali === kendali); if (!p) { if (aksi === 'drift') { if (S.pemain.length === 1 && kendali.startsWith('pad') && S.pemain[0].kendali.startsWith('kb') && !S.pemain[0].tetap) S.pemain[0].tetap = true; if (tambahPemain(kendali)) layarLobi(); } return; }
  if (aksi === 'kiri' || aksi === 'kanan') p.racer = geserPilih(BUKA(), p.racer, aksi === 'kiri' ? -1 : 1); else if (aksi === 'atas' || aksi === 'bawah') p.kart = geserPilih(GOKART, p.kart, aksi === 'atas' ? -1 : 1); else if (aksi === 'batal' && S.pemain.length > 1) lepasPemain(p); else if (aksi === 'mulai') return S.tualang !== null ? layarPeta() : layarAtur(layarLobi); else return; Suara.bunyi('klik'); ingat(); layarLobi();
}
async function bukaStik() {
  kabar('Menyiapkan kode untuk HP…');
  try { S.kode = await Net.buka({ pesan: pesanStik, putus: (id) => { jauh.delete(id); const p = S.pemain.find((q) => q.kendali === id); if (!p) return; const k = S.sesi?.lokal.find((q) => q.kendali === id); if (k && !S.sesi.demo) { k.jenis = 'bot'; k.eksManusia = true; kabar('Satu HP terputus. Komputer mengambil alih gokartnya.'); } S.pemain = S.pemain.filter((q) => q !== p); if (S.layar === 'lobi') layarLobi(); } }); if (S.layar === 'lobi') layarLobi(); } catch (e) { kabar(e.message); }
}
function pesanStik(id, d) {
  if (d.t === 'hai') { if (d.peran !== 'stik') return Net.kirimKe(id, { t: 'tolak', stik: true, p: 'Kode ini untuk HP sebagai stik.' }); if (S.pemain.length >= 4) return Net.kirimKe(id, { t: 'tolak', p: 'Sudah ada 4 pemain.' }); if (S.balapan) return Net.kirimKe(id, { t: 'tolak', p: 'Balapan sedang berjalan. Coba lagi setelah selesai.' }); jauh.set(id, { x: 0 }); const p = tambahPemain(id, d); p.bantuan = !!d.bantuan; Net.kirimKe(id, { t: 'kursi', n: S.pemain.length, racer: p.racer, kart: p.kart }); if (S.layar === 'lobi') layarLobi(); }
  else if (d.t === 'st') { const h = jauh.get(id); if (h) Object.assign(h, { x: Math.max(-1, Math.min(1, +d.x || 0)), d: !!d.d, i: !!d.i, r: !!d.r }); }
  else if (d.t === 'ubah') { const p = S.pemain.find((q) => q.kendali === id); if (p && !S.balapan) { p.racer = racerSah(d.racer); p.kart = kartSah(d.kart); if (S.layar === 'lobi') layarLobi(); } }
}

// ---------- pilih lintasan ----------
const petaSvg = new Map();
function jalurSvg(i) { if (!petaSvg.has(i)) { const L = buatLintasan(LINTASAN[i]); let d = ''; for (let q = 0; q < L.n; q += 3) d += (q ? 'L' : 'M') + L.x[q].toFixed(0) + ' ' + L.z[q].toFixed(0); petaSvg.set(i, `<svg viewBox="-160 -150 320 300" aria-hidden="true"><path d="${d}Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="25" stroke-linejoin="round"/><path d="${d}Z" fill="none" stroke="#fff1d0" stroke-width="14" stroke-linejoin="round"/><circle cx="${L.x[0]}" cy="${L.z[0]}" r="12" fill="#d8232a"/></svg>`); } return petaSvg.get(i); }
const fitur = (l) => [l.pintas?.length && 'jalan pintas', l.celah?.length && 'lompatan', l.jurang?.length && 'jurang', l.rintangan?.length && 'jebakan', l.petak?.some((q) => q.jenis === 'angin') && 'angin'].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.';
function layarAtur(kembali) {
  const u = () => layarAtur(kembali), ubah = (o) => { Object.assign(setelan, o); simpan(); u(); if (S.mode === 'host') siarLobi(); };
  pasang('atur', el('div', { klas: 'lobi' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Pilih lintasan'), kantong()),
    el('div', { klas: 'atur' }, LINTASAN.map((l, i) => { const w = temaWarna[l.id].langit, b = stageTerbuka(l.id), hg = PETUALANGAN[i].harga; return el('button', { type: 'button', klas: 'lint' + (b ? '' : ' kunci') + (i === setelan.lintasan ? ' on' : ''), 'data-f': 'l' + i, 'aria-pressed': String(i === setelan.lintasan), 'aria-label': b ? l.nama : `${l.nama}, terkunci, ${hg} koin`, onclick: () => { Suara.bunyi('klik'); if (b) return ubah({ lintasan: i }); if (P.koin < hg) return kabar(`Butuh ${hg} koin. Kamu punya ${P.koin}. Kumpulkan di balapan mana saja.`); if (S.niat !== l.id) { S.niat = l.id; return kabar(`Ketuk ${l.nama} sekali lagi untuk membukanya dengan ${hg} koin.`); } if (beli('stage', l.id)) { S.niat = null; Suara.bunyi('buka'); ubah({ lintasan: i }); } } }, el('div', { klas: 'gb', gaya: { background: `linear-gradient(180deg,${w[0]},${w[1]})` }, html: jalurSvg(i) }), el('div', { klas: 'kt' }, el('b', {}, l.nama), b ? el('span', {}, '★'.repeat(l.sulit) + '☆'.repeat(5 - l.sulit)) : el('span', { klas: 'hg' }, el('img', { src: gambar.koin, alt: '' }), String(hg)))); })),
    el('p', { klas: 'ketl' }, LINTASAN[setelan.lintasan].ket, ' ', fitur(LINTASAN[setelan.lintasan])),
    el('div', { klas: 'bawah' }, el('div', { klas: 'baris' }, el('div', { klas: 'grup' }, el('span', {}, 'Balapan'), pil([[false, 'Satu lintasan'], [true, 'Piala (4)']], setelan.piala, (v) => ubah({ piala: v }), 'Balapan')), el('div', { klas: 'grup' }, el('span', {}, 'Kecepatan'), pil(KELAS.map((k, i) => [i, k.nama]), setelan.kelas, (v) => ubah({ kelas: v }), 'Kecepatan')), el('div', { klas: 'grup' }, el('span', {}, 'Putaran'), pil([[2, '2'], [3, '3'], [5, '5']], setelan.putaran, (v) => ubah({ putaran: v }), 'Putaran')), el('div', { klas: 'grup' }, el('span', {}, 'Lawan komputer'), pil([[true, 'Ada'], [false, 'Tidak']], setelan.bot, (v) => ubah({ bot: v }), 'Lawan'))),
      tb(S.mode === 'host' ? 'Simpan' : 'Mulai balapan', () => (S.mode === 'host' ? kembali() : mulaiSeri()), 'merah'))), { aksi: (k, a) => { if (a === 'kiri' || a === 'kanan') { const b = stageBuka(), n = b.indexOf(setelan.lintasan); ubah({ lintasan: b[(n + (a === 'kiri' ? b.length - 1 : 1)) % b.length] }); } else if (a === 'mulai' && S.mode === 'lokal') mulaiSeri(); else if (a === 'batal') kembali(); } });
}

// ---------- menjalankan balapan ----------
function mulaiSeri() { const b = stageBuka(), q = b.filter((i) => i !== setelan.lintasan).sort(() => Math.random() - 0.5); S.rute = [setelan.lintasan, ...q]; while (S.rute.length < 4) S.rute.push(...b); S.poin = {}; S.seri = 0; S.urutanLalu = null; mulaiBerikut(); }
function pesertaManusia() { return S.mode === 'host' ? [{ id: 'H', nama: setelan.nama, racer: setelan.racer, kart: setelan.kart }, ...[...S.ruang.values()].map((p) => ({ id: p.id, nama: p.nama, racer: p.racer, kart: p.kart }))] : S.pemain.map((p, i) => ({ id: p.id, nama: 'Pemain ' + (i + 1), racer: p.racer, kart: p.kart })); }
function mulaiTualang(i) { // balapan cerita: lawan, kecepatan, dan rival mengikuti lintasannya
  const s = PETUALANGAN[i], m = pesertaManusia(), a = pengacak(Math.floor(Math.random() * 1e9)), pk = new Set(m.map((p) => p.racer)), rv = s.rival && PEMBALAP.find((p) => p.id === s.rival); S.tualang = i;
  const lain = PEMBALAP.filter((p) => !pk.has(p.id) && p.id !== s.rival && p.id !== 'baron' && !(p.rival && !lulus(p.rival))).sort(() => a() - 0.5), semua = [...m]; if (rv) semua.push({ id: 'R-' + rv.id, nama: rv.nama, racer: rv.id, kart: GOKART[i % 4].id, bot: true, rival: true }); while (semua.length < 8) { const p = lain.pop() || PEMBALAP[semua.length]; semua.push({ id: 'B-' + p.id, nama: p.nama, racer: p.id, kart: GOKART[Math.floor(a() * 4)].id, bot: true }); }
  for (let q = semua.length - 1; q > 0; q--) { const j = Math.floor(a() * (q + 1)); [semua[q], semua[j]] = [semua[j], semua[q]]; }
  jalankan({ lintasan: i, kelas: s.kelas, putaran: s.putaran, benih: Math.floor(a() * 1e9), piala: false, seri: 0, peserta: semua, bakat: s.bakat - Math.min(0.09, (P.gagal[s.id] || 0) * 0.022), tujuan: rv ? `Kalahkan ${rv.nama}!` : 'Masuk 3 besar!' });
}
function mulaiBerikut() {
  const m = pesertaManusia(), benih = Math.floor(Math.random() * 1e9), a = pengacak(benih), semua = m.slice();
  if (setelan.bot) { const pk = new Set(m.map((p) => p.racer)), sisa = [...PEMBALAP.filter((p) => !pk.has(p.id)).map((p) => [a(), p]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), ...PEMBALAP.filter((p) => pk.has(p.id))]; while (semua.length < 8) { const p = sisa[semua.length - m.length]; semua.push({ id: 'B-' + p.id, nama: p.nama, racer: p.id, kart: GOKART[Math.floor(a() * 4)].id, bot: true }); } }
  if (S.urutanLalu) semua.sort((x, y) => (S.urutanLalu.indexOf(y.id) + 99) % 99 - (S.urutanLalu.indexOf(x.id) + 99) % 99); else for (let i = semua.length - 1; i > 0; i--) { const j = Math.floor(a() * (i + 1)); [semua[i], semua[j]] = [semua[j], semua[i]]; }
  const konfig = { lintasan: setelan.piala ? S.rute[S.seri % 4] : setelan.lintasan, kelas: setelan.kelas, putaran: setelan.putaran, benih, piala: setelan.piala, seri: S.seri, peserta: semua };
  if (S.mode === 'host') { S.siap = new Set(); Net.siarkan({ t: 'mulai', k: konfig }); } jalankan(konfig);
}
const KIAT = ['Tahan drift di tikungan. Makin lama, makin kencang saat dilepas.', 'Tekan drift saat melayang di udara untuk bergaya dan melesat ketika mendarat.', 'Kumpulkan rempah: tiap buah menambah kecepatan.', 'Tekan gas tepat saat angka 1 muncul untuk start melesat.', 'Payung menahan satu serangan. Simpan untuk putaran terakhir.', 'Jatuhkan durian di tikungan sempit agar sulit dihindari.'];
function jalankan(konfig) {
  S.balapan = true; const l = LINTASAN[konfig.lintasan] || LINTASAN[0]; buangSesi(); modeMain(true); for (const p of S.pemain) if (jauh.has(p.kendali)) Net.kirimKe(p.kendali, { t: 'balap' });
  pasang('muat', el('div', { klas: 'sempit' }, el('div', { klas: 'papan', gaya: { 'text-align': 'center', display: 'grid', gap: '14px' } }, konfig.piala ? el('p', {}, `Piala, balapan ${konfig.seri + 1} dari 4`) : S.tualang !== null && el('p', {}, `Lintasan ${S.tualang + 1} dari 15`), el('h2', { gaya: { 'font-size': 'clamp(36px,7vw,66px)' } }, l.nama), el('p', {}, KIAT[Math.floor(Math.random() * KIAT.length)]))));
  if (sentuh.ada && S.mode !== 'stik' && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  setTimeout(() => {
    if (!S.balapan) return; const aku = S.mode === 'tamu' ? S.aku : 'H', peserta = konfig.peserta.slice(0, 8).map((p) => { const lk = S.mode === 'lokal' ? S.pemain.find((q) => q.id === p.id) : null; if (S.mode === 'lokal') return { ...p, jenis: lk ? 'lokal' : 'bot', kendali: lk?.kendali, bantuan: lk?.bantuan, kursi: S.pemain.indexOf(lk) }; const saya = p.id === aku; return { ...p, jenis: saya ? 'lokal' : p.bot && S.mode === 'host' ? 'bot' : 'jauh', kendali: saya ? kendaliSendiri() : undefined, bantuan: saya && setelan.bantuan }; });
    const online = S.mode !== 'lokal'; S.sesi = new Sesi({ renderer: R, gambar, mutu: Math.max(0, mutuAngka() - (S.pemain.length > 2 && setelan.mutu === 'otomatis' ? 1 : 0)), konfig: { ...konfig, peserta }, wasit: S.mode !== 'tamu', saatUsai: (h) => usai(h), siar: online ? (e) => (S.mode === 'host' ? Net.siarkan({ t: 'e', e }) : S.klien?.kirim({ t: 'e', e })) : null });
    S.konfig = konfig; S.sesi.saatGetar = (k) => jauh.has(k) && Net.kirimKe(k, { t: 'getar' }); ukuran(); if (online) { S.sesi.jeda = true; S.sesi.tunggu = true; } S.sesi.gambar(innerWidth, innerHeight, 0.016);
    const jalan = () => { tutupLayar(); Suara.musik(l.id); tombolBalapan(); };
    if (S.mode === 'lokal') jalan(); else if (S.mode === 'host') { S.siap.add('H'); S.jalan = () => { if (!S.sesi?.tunggu) return; clearTimeout(S.jamTunggu); S.sesi.tunggu = S.sesi.jeda = false; Net.siarkan({ t: 'aba' }); jalan(); }; S.jamTunggu = setTimeout(() => S.jalan(), 15000); cekSiap(); } else { S.jalan = () => { if (S.sesi) { S.sesi.tunggu = S.sesi.jeda = false; jalan(); } }; S.klien?.kirim({ t: 'muat' }); if (S.abaDini) { S.abaDini = false; S.jalan(); } }
  }, 60);
}
const cekSiap = () => { if (S.sesi?.tunggu && S.konfig.peserta.every((p) => p.bot || S.siap.has(p.id) || (p.id !== 'H' && !S.ruang.has(p.id)))) S.jalan?.(); };
const kendaliSendiri = () => (sentuh.ada ? 'sentuh' : stikGim().length ? 'pad' + stikGim()[0].index : 'kb1');
function tombolBalapan() {
  const h = $('#hud'); h.append(tb(S.mode === 'lokal' ? 'Jeda' : 'Menu', jeda, 'polos kecil jeda')); S.sesi.ukur = ''; if (!S.sesi.lokal.some((k) => k.kendali === 'sentuh')) return;
  const a = el('div', { klas: 'sentuh' }, el('div', { klas: 'kemudi', role: 'slider', 'aria-label': 'Kemudi', 'aria-valuenow': '0' }), el('button', { type: 'button', klas: 'd', 'data-t': 'd' }, 'Drift'), el('button', { type: 'button', klas: 'i', 'data-t': 'i' }, 'Item'), el('button', { type: 'button', klas: 'r', 'data-t': 'r' }, 'Rem')); Object.assign(sentuh, { x: 0, d: false, i: false, r: false }); pasangSentuh(a, sentuh); h.append(a);
}
function jeda() {
  if (!S.sesi || S.sesi.demo || S.sesi.hasil || S.layar) return; if (S.mode === 'lokal') { S.sesi.jeda = true; Suara.mesinHenti(); } modeMain(false); const lanjut = () => { tutupLayar(); modeMain(true); if (S.mode === 'lokal') { S.sesi.jeda = false; Suara.mesinMulai(S.sesi.lokal.length); } };
  pasang('jeda', el('div', { klas: 'sempit' }, el('div', { klas: 'papan', gaya: { display: 'grid', gap: '14px' } }, el('h2', { gaya: { 'font-size': '44px' } }, S.mode === 'lokal' ? 'Jeda dulu' : 'Menu'), S.mode !== 'lokal' && el('p', {}, 'Balapan online tetap berjalan.'), tb('Lanjut', lanjut, 'merah'), S.mode === 'lokal' && tb('Ulangi balapan', () => { const k = S.konfig; jalankan({ ...k, benih: Math.floor(Math.random() * 1e9) }); }), S.tualang !== null && tb('Kembali ke peta', () => { S.balapan = false; layarPeta(); }), tb('Pengaturan', () => layarSetel(() => { S.layar = ''; jeda2(); })), tb(S.mode === 'lokal' ? 'Selesai, ke menu utama' : 'Keluar dari ruang', () => { S.balapan = false; layarJudul(); }, 'polos'))), { pekat: false, aksi: (k, a) => a === 'mulai' && lanjut() }); const jeda2 = () => { S.sesi.jeda = false; jeda(); };
}
addEventListener('keydown', (e) => { if (e.code === 'Escape' && !e.repeat) { if (S.layar === 'jeda') layar.querySelector('.tb')?.click(); else jeda(); } });

function panen(h) { // koin dari jalan ditambah hadiah posisi, masuk ke simpanan perangkat ini
  if (S.sesi.panen) return S.sesi.panen; let jalan = 0, hadiah = 0; for (const k of S.sesi.lokal) { jalan += k.koin; const r = h.find((q) => q.id === k.id); hadiah = Math.max(hadiah, r && S.sesi.B.kart.length > 2 ? (S.tualang !== null ? [50, 35, 25, 12, 10, 8, 6, 5] : [20, 14, 10, 6, 4, 3, 2, 2])[r.pos - 1] || 0 : 0); } tambahKoin(jalan + hadiah); return (S.sesi.panen = { jalan, hadiah }); }
function usai(h) { // dipanggil di perangkat wasit (satu layar atau tuan rumah)
  for (const r of h) { r.nilai = NILAI[r.pos - 1] || 0; S.poin[r.id] = (S.poin[r.id] || 0) + r.nilai; r.total = S.poin[r.id]; } S.urutanLalu = h.map((r) => r.id); S.seri++; const d = { h, piala: S.konfig.piala, akhir: S.konfig.piala && S.seri >= 4 }; if (S.mode === 'host') Net.siarkan({ t: 'hasil', d }); if (S.tualang !== null && S.mode === 'lokal') hasilTualang(d); else layarHasil(d);
}
function layarHasil(d) {
  const pn = panen(d.h); S.balapan = false; S.sesi.tampilHasil(); modeMain(false); Suara.musik('judul'); for (const p of S.pemain) if (jauh.has(p.kendali)) Net.kirimKe(p.kendali, { t: 'hasil', pos: d.h.find((r) => r.id === p.id)?.pos });
  const K = new Map(S.sesi.B.kart.map((k) => [k.id, k])), ku = (id) => K.get(id)?.jenis === 'lokal', baris = d.akhir ? d.h.slice().sort((a, b) => b.total - a.total || a.pos - b.pos) : d.h, juara = K.get(baris[0].id), bisa = S.mode !== 'tamu';
  if (!K.size) return;
  pasang('hasil', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'papan', gaya: { display: 'grid', gap: '16px' } }, el('div', {}, el('h2', { gaya: { 'font-size': 'clamp(32px,5.4vw,58px)' } }, d.akhir ? `${juara.nama} juara piala!` : `${juara.nama} menang!`), el('p', {}, d.akhir ? 'Nilai gabungan empat lintasan' : LINTASAN[S.konfig.lintasan].nama + (d.piala ? `, balapan ${S.konfig.seri + 1} dari 4` : '')), el('p', { klas: 'panen' }, el('img', { src: gambar.koin, alt: '' }), `+${pn.jalan + pn.hadiah} koin, simpananmu sekarang ${P.koin}`)),
    el('ol', { klas: 'daftar gulir', gaya: { gap: '6px', 'max-height': 'min(60vh,480px,calc(100vh - 238px))' } }, baris.map((r, i) => { const k = K.get(r.id); return k && el('li', { klas: ku(r.id) ? 'ku' : '' }, el('span', { klas: 'ps' }, String(i + 1)), el('img', { src: gambar[k.racer], alt: '' }), el('b', {}, k.nama), el('div', { klas: 'ak' }, d.akhir ? `${r.total} poin` : [d.piala && el('small', {}, `+${r.nilai} (${r.total} poin)`), ' ', r.kira ? 'Belum selesai' : waktu(r.t)])); })),
    el('div', { klas: 'baris' }, bisa ? [d.piala && !d.akhir ? tb('Lintasan berikutnya', mulaiBerikut, 'merah') : tb('Main lagi', mulaiSeri, 'merah'), S.mode === 'lokal' ? tb('Ganti lintasan', () => { buangSesi(); layarAtur(layarLobi); }) : tb('Kembali ke ruang', () => { buangSesi(); S.poin = {}; Net.siarkan({ t: 'keruang' }); siarLobi(); layarRuang(); })] : el('p', {}, 'Menunggu tuan rumah memulai balapan berikutnya…'), tb('Menu utama', layarJudul, 'polos')))), { pekat: false, aksi: (k, a) => { if (a === 'mulai' && bisa) layar.querySelector('.tb.merah')?.click(); } });
}

// ---------- online ----------
function kartuSendiri(ubah) { return el('div', { klas: 'kartu', gaya: { '--w': '#ffc629' } }, el('div', { klas: 'nm' }, el('b', {}, setelan.nama), tb('Ganti nama', () => { setelan.nama = namaAcak(); simpan(); ubah(); }, 'polos kecil')), el('div', { klas: 'jendela', 'data-racer': setelan.racer, 'data-kart': setelan.kart }), el('div', { klas: 'isi' }, pemilih(BUKA(), setelan.racer, (v) => { setelan.racer = v; simpan(); ubah(); }, 'Pembalap'), pemilih(GOKART, setelan.kart, (v) => { setelan.kart = v; simpan(); ubah(); }, 'Gokart'), el('label', { klas: 'cek' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { setelan.bantuan = e.target.checked; simpan(); } }); c.checked = setelan.bantuan; return c; })(), 'Bantuan setir dan gas'))); }
const aksiSendiri = (ubah) => (k, a) => { if (a === 'kiri' || a === 'kanan') setelan.racer = geserPilih(BUKA(), setelan.racer, a === 'kiri' ? -1 : 1); else if (a === 'atas' || a === 'bawah') setelan.kart = geserPilih(GOKART, setelan.kart, a === 'atas' ? -1 : 1); else return; simpan(); Suara.bunyi('klik'); ubah(); };
function layarOnline(galat = '', kodeAwal = '') {
  if (typeof galat !== 'string') galat = ''; S.mode = 'online'; modeMain(false); const inp = el('input', { klas: 'inputkode', maxlength: 4, placeholder: 'KODE', 'aria-label': 'Kode ruang', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', value: kodeAwal, oninput: (e) => { e.target.value = Net.rapikan(e.target.value); S.kodeKetik = e.target.value; }, onkeydown: (e) => e.key === 'Enter' && masuk() }), g = el('p', { klas: 'galat', role: 'alert' }, galat), ulang = () => layarOnline('', inp.value);
  const sibuk = (t) => { g.textContent = t; layar.querySelectorAll('.duo .tb.merah,.duo .tb.kuning').forEach((b) => (b.disabled = true)); };
  const masuk = async () => { if (Net.rapikan(inp.value).length !== 4) { g.textContent = 'Kode ruang terdiri dari 4 huruf atau angka.'; return; } sibuk('Menyambung ke ruang…'); const kd = inp.value; try { await masukRuang(kd); } catch (e) { if (e.stik) { S.klien = null; layarStik(Net.rapikan(kd)); } else layarOnline(e.message, kd); } }, buat = async () => { sibuk('Membuat ruang…'); try { await buatRuang(); } catch (e) { layarOnline(e.message); } };
  pasang('online', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'atas' }, tb('Kembali', layarJudul, 'polos kecil'), el('h2', {}, 'Main online')), el('div', { klas: 'duo' }, kartuSendiri(ulang), el('div', { klas: 'papan', gaya: { display: 'grid', gap: '14px', 'align-content': 'center' } }, tb('Buat ruang baru', buat, 'merah'), el('p', { gaya: { 'text-align': 'center' } }, 'atau masuk ke ruang teman'), inp, tb('Masuk ruang', masuk, 'kuning'), g))), { pamer: true, aksi: aksiSendiri(ulang) });
}
const dataLobi = () => ({ t: 'lobi', kode: S.kode, p: pesertaManusia(), a: { lintasan: setelan.lintasan, kelas: setelan.kelas, putaran: setelan.putaran, piala: setelan.piala, bot: setelan.bot }, main: S.balapan });
const siarLobi = () => Net.siarkan(dataLobi());
async function buatRuang() { S.ruang = new Map(); S.kode = await Net.buka({ pesan: pesanTamu, putus: tamuPutus }); S.mode = 'host'; S.aku = 'H'; Suara.bunyi('ikut'); layarRuang(); }
function pesanTamu(id, d) { // tuan rumah menerima kabar dari tamu
  const p = S.ruang.get(id);
  if (d.t === 'hai') { if (d.peran === 'stik') return Net.kirimKe(id, { t: 'tolak', p: 'Ini ruang online. Buka menu Main online di HP, lalu masukkan kode ini.' }); if (d.v !== VERSI) return Net.kirimKe(id, { t: 'tolak', p: 'Versi game berbeda. Muat ulang halaman di kedua perangkat.' }); if (S.ruang.size >= 7) return Net.kirimKe(id, { t: 'tolak', p: 'Ruang sudah penuh (8 pemain).' }); const ada = new Set(pesertaManusia().map((q) => q.nama)); let n = namaSah(d.nama); while (ada.has(n)) n = namaAcak(); S.ruang.set(id, { id, nama: n, racer: racerSah(d.racer), kart: kartSah(d.kart) }); Net.kirimKe(id, { t: 'terima', id, nama: n }); Suara.bunyi('ikut'); siarLobi(); if (S.layar === 'ruang') layarRuang(); return; }
  if (!p) return;
  if (d.t === 'ubah') { Object.assign(p, { racer: racerSah(d.racer), kart: kartSah(d.kart), nama: namaSah(d.nama) }); siarLobi(); if (S.layar === 'ruang') layarRuang(); }
  else if (d.t === 'muat') { S.siap?.add(id); cekSiap(); }
  else if (d.t === 'k' && Array.isArray(d.d) && d.d[0]?.[0] === id && d.d[0].slice(1, 11).every(Number.isFinite)) { (S.kabarJauh ||= new Map()).set(id, d.d[0]); if (S.sesi && !S.sesi.demo) S.sesi.B.terimaKeadaan([d.d[0]]); }
  else if (d.t === 'e' && d.e && S.sesi && !S.sesi.demo) { Net.siarkan({ t: 'e', e: d.e }, id); S.sesi.B.terima(d.e); }
}
function tamuPutus(id) { const p = S.ruang.get(id); if (!p) return; S.ruang.delete(id); S.kabarJauh?.delete(id); kabar(`${p.nama} keluar.`); const k = S.sesi && !S.sesi.demo && S.sesi.B.kart.find((q) => q.id === id); if (k && !k.selesai) { k.jenis = 'bot'; k.pernah = false; } siarLobi(); cekSiap(); if (S.layar === 'ruang') layarRuang(); }
async function masukRuang(kode) {
  let terima, tolak; const janji = new Promise((a, b) => { terima = a; tolak = b; });
  const c = await Net.gabung(kode, {}, { putus: () => { tolak(new Error('Ruang ditutup.')); if (S.mode === 'tamu') { S.balapan = false; buangSesi(); mulaiDemo(); keluarRuang(); layarOnline('Tuan rumah keluar, jadi ruang ditutup.'); } }, pesan: (d) => pesanHost(d, terima, tolak) }); S.klien = c; c.kirim({ t: 'hai', v: VERSI, nama: setelan.nama, racer: setelan.racer, kart: setelan.kart }); const jam = setTimeout(() => tolak(new Error('Tuan rumah tidak menjawab. Coba lagi.')), 9000); try { await janji; } finally { clearTimeout(jam); }
  S.mode = 'tamu'; S.kode = Net.rapikan(kode); Suara.bunyi('ikut'); layarRuang();
}
function pesanHost(d, terima, tolak) { // tamu menerima kabar dari tuan rumah
  if (d.t === 'terima') { S.aku = d.id; setelan.nama = d.nama; simpan(); terima(); } else if (d.t === 'tolak') { tolak(Object.assign(new Error(String(d.p)), { stik: d.stik })); Net.tutup(); }
  else if (d.t === 'lobi') { S.lobi = d; if (S.layar === 'ruang') layarRuang(); }
  else if (d.t === 'mulai') { S.konfigBaru = d.k; S.abaDini = false; if (d.k.peserta.some((p) => p.id === S.aku)) jalankan(d.k); }
  else if (d.t === 'aba') { if (S.sesi?.tunggu) S.jalan(); else S.abaDini = true; }
  else if (d.t === 'k' && S.sesi && !S.sesi.demo) { S.sesi.B.terimaKeadaan(d.d.filter((a) => a[0] !== S.aku)); if (Math.abs(d.w - S.sesi.B.t) > 0.25 && !S.sesi.jeda) S.sesi.B.t += (d.w + 0.05 - S.sesi.B.t) * 0.2; if (d.b !== undefined) S.sesi.batas = d.b; }
  else if (d.t === 'e' && S.sesi && !S.sesi.demo) S.sesi.B.terima(d.e); else if (d.t === 'hasil' && S.sesi && !S.sesi.demo) { S.konfig ||= S.konfigBaru; layarHasil(d.d); } else if (d.t === 'keruang') { S.balapan = false; buangSesi(); layarRuang(); }
}
function layarRuang() {
  S.pemain = []; modeMain(false); const host = S.mode === 'host', d = host ? dataLobi() : S.lobi || { p: [], a: setelan }, kirimUbah = () => { if (host) siarLobi(); else S.klien?.kirim({ t: 'ubah', nama: setelan.nama, racer: setelan.racer, kart: setelan.kart }); layarRuang(); }; if (!S.sesi) mulaiDemo();
  pasang('ruang', el('div', { klas: 'lobi', gaya: { width: 'min(1060px,100%)' } }, el('div', { klas: 'atas' }, tb('Keluar', layarJudul, 'polos kecil'), el('h2', {}, host ? 'Ruang balap kamu' : 'Ruang balap')), el('div', { klas: 'duo', gaya: { 'grid-template-columns': innerWidth > 760 ? 'minmax(0,1fr) minmax(0,1.6fr)' : '1fr' } }, kartuSendiri(kirimUbah), el('div', { klas: 'papan', gaya: { display: 'grid', gap: '14px', 'align-content': 'start' } },
    el('div', { klas: 'baris', gaya: { 'align-items': 'center', 'flex-wrap': 'nowrap', 'justify-content': 'space-between' } }, el('div', {}, el('p', {}, host ? 'Bagikan kode ini ke temanmu' : 'Kode ruang'), el('div', { klas: 'kode' }, S.kode)), host && qr(urlDasar() + 'ruang=' + S.kode)),
    el('ul', { klas: 'daftar' }, d.p.map((p, i) => el('li', { klas: p.id === S.aku ? 'ku' : '' }, el('span', { klas: 'ps' }, String(i + 1)), el('img', { src: gambar[racerSah(p.racer)], alt: '' }), el('b', {}, String(p.nama)), el('span', { klas: 'ak' }, p.id === 'H' ? 'Tuan rumah' : '')))),
    el('p', {}, d.main ? 'Balapan sedang berjalan. Kamu ikut di balapan berikutnya.' : `${d.a.piala ? 'Piala empat lintasan' : LINTASAN[d.a.lintasan]?.nama}, ${KELAS[d.a.kelas]?.nama}, ${d.a.putaran} putaran${d.a.bot ? ', dengan lawan komputer' : ''}`),
    host ? el('div', { klas: 'baris' }, tb('Mulai balapan', mulaiSeri, 'merah'), tb('Ganti lintasan', () => layarAtur(layarRuang))) : el('p', {}, el('b', {}, 'Menunggu tuan rumah memulai…'))))), { pamer: true, aksi: aksiSendiri(kirimUbah) });
}
function keluarRuang() { if (S.kode || S.klien) Net.tutup(); S.kode = null; S.klien = null; S.lobi = null; S.ruang = new Map(); S.kabarJauh = null; S.balapan = false; jauh.clear(); clearTimeout(S.jamTunggu); }

// ---------- petualangan ----------
// Letak 15 simpul di peta (persen lebar, persen tinggi) dan lima pulau.
const SIMPUL = [[7, 72], [15, 84], [23, 66], [31, 80], [40, 68], [36, 47], [48, 42], [57, 55], [65, 38], [62, 74], [73, 84], [80, 66], [88, 46], [78, 25], [91.5, 27]];
const PULAU = [['#7fc06a', 'M20 420C10 330 90 300 160 320 250 300 300 360 270 430 250 520 90 530 40 490 20 470 22 450 20 420Z'], ['#4f9a57', 'M285 470C260 400 300 210 370 190 440 180 470 260 450 330 470 400 450 470 390 480 340 500 300 500 285 470Z'], ['#a8704f', 'M455 330C440 240 450 180 540 190 600 150 700 150 710 220 720 280 640 350 580 340 520 370 465 380 455 330Z'], ['#7d73b5', 'M585 440C570 380 640 360 700 390 760 330 850 330 860 390 850 470 800 520 720 510 640 520 595 490 585 440Z'], ['#dbe6f2', 'M745 160C760 90 850 30 930 40 1000 60 990 150 960 200 960 290 890 320 840 280 780 290 735 220 745 160Z']];
const HIAS_PETA = '<g fill="none" stroke="#fff1d0" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"><path d="M120 120q14-14 28 0t28 0M300 90q14-14 28 0t28 0M600 80q14-14 28 0t28 0M470 480q14-14 28 0t28 0M910 440q14-14 28 0t28 0M60 230q14-14 28 0t28 0"/></g><g fill="#3d8450"><path d="M95 370l14-34 14 34zM118 378l12-28 12 28zM330 300l16-40 16 40zM420 300l13-32 13 32zM345 420l13-32 13 32z"/></g><g fill="#6a3f33"><path d="M560 300l42-74 42 74z"/></g><path d="M590 246l12-20 12 20-6 6-6-5-6 5z" fill="#ff8a3d"/><g fill="#5a4f96"><path d="M690 480v-46h20v46zM716 480v-62h22v62zM744 480v-34h18v34z"/></g><g fill="#8fa9c4"><path d="M770 258l34-62 34 62z"/></g><path d="M793 216l11-20 11 20-6 6-5-5-5 5z" fill="#fff"/><g><path d="M905 118h22v-60h-22z" fill="#3a2f3a"/><path d="M900 58h32l-16-26z" fill="#d8432f"/><circle cx="916" cy="80" r="6" fill="#ffe14d"/></g>';
function layarPeta() {
  S.mode = 'lokal'; S.balapan = false; modeMain(false); Suara.musik('judul'); const sampai = urutanSampai(); if (S.tualang === null) S.pilih = sampai; S.tualang ??= S.pilih; if (S.sesi && !S.sesi.demo) buangSesi(); if (!S.pemain.length) tambahPemain(kendaliBebas()[0]); S.pemain.forEach((p) => { if (!tokohTerbuka(p.racer)) p.racer = 'rimba'; });
  const i = S.pilih, s = PETUALANGAN[i], l = LINTASAN[i], buka = stageTerbuka(s.id), boleh = i === 0 || lulus(PETUALANGAN[i - 1].id), b = P.bintang[s.id] || 0, total = PETUALANGAN.reduce((a, q) => a + jumlahBintang(P.bintang[q.id] || 0), 0), pilih = (n) => { S.pilih = n; S.tualang = n; Suara.bunyi('klik'); layarPeta(); }, w = temaWarna[l.id].langit;
  const jalur = 'M' + SIMPUL.map(([x, y]) => `${x * 10} ${y * 5.6}`).join('L'), lewat = 'M' + SIMPUL.slice(0, sampai + 1).map(([x, y]) => `${x * 10} ${y * 5.6}`).join('L'), rv = s.rival && PEMBALAP.find((p) => p.id === s.rival);
  const bint = (ada, t) => el('li', { klas: ada ? 'ada' : '' }, el('span', { 'aria-label': ada ? 'Sudah didapat' : 'Belum' }, ada ? '★' : '☆'), t);
  pasang('peta', el('div', { klas: 'lobi peta' }, el('div', { klas: 'atas' }, tb('Kembali', layarJudul, 'polos kecil'), el('h2', {}, JUDUL_CERITA), el('span', { klas: 'kantong' }, '★ ' + total + '/45'), kantong(), tb('Koleksi', () => layarKoleksi(layarPeta), 'kuning kecil')),
    el('div', { klas: 'petawadah' }, el('div', { klas: 'petadalam' }, el('div', { klas: 'laut', html: `<svg viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">${PULAU.map(([c, d]) => `<path d="${d}" fill="#f0dca4" stroke="#f0dca4" stroke-width="22"/><path d="${d}" fill="${c}"/>`).join('')}${HIAS_PETA}<path d="${jalur}" fill="none" stroke="#17212b" stroke-opacity=".45" stroke-width="7" stroke-dasharray="2 15" stroke-linecap="round" stroke-linejoin="round"/><path d="${lewat}" fill="none" stroke="#ffc629" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>` }),
      SIMPUL.map(([x, y], n) => { const q = PETUALANGAN[n], bn = jumlahBintang(P.bintang[q.id] || 0), kn = n > sampai; return el('button', { type: 'button', klas: 'simpul' + (n === i ? ' on' : '') + (kn ? ' kunci' : lulus(q.id) ? ' lulus' : ' kini') + (q.rival ? ' rival' : ''), 'data-f': 's' + n, gaya: { left: x + '%', top: y + '%' }, 'aria-label': `Lintasan ${n + 1}, ${LINTASAN[n].nama}${kn ? ', belum terbuka' : `, ${bn} bintang`}`, onclick: () => pilih(n) }, el('b', {}, String(n + 1)), el('small', {}, kn ? '' : '★'.repeat(bn) || '☆')); }))),
    el('div', { klas: 'papan rinci' }, el('div', { klas: 'gb', gaya: { background: `linear-gradient(180deg,${w[0]},${w[1]})` }, html: jalurSvg(i) }), el('div', { klas: 'isi2' }, el('p', { klas: 'bab' }, `Bab ${Math.floor(i / 3) + 1}, ${BAB[Math.floor(i / 3)].nama}`), el('h2', {}, `${i + 1}. ${l.nama}`), el('p', {}, l.ket), el('p', { klas: 'fit' }, fitur(l))),
      el('ul', { klas: 'bint' }, bint(b & 1, rv ? `Finis di depan ${rv.nama}` : 'Masuk 3 besar'), bint(b & 2, 'Juara 1'), bint(b & 4, `Kumpulkan ${s.koin} koin`)),
      el('div', { klas: 'aksi' }, !boleh ? el('p', {}, `Selesaikan ${LINTASAN[i - 1].nama} dulu.`) : !buka ? tb([el('img', { src: gambar.koin, alt: '' }), P.koin >= s.harga ? `Buka dengan ${s.harga} koin` : `Butuh ${s.harga} koin`], () => { if (beli('stage', s.id)) { Suara.bunyi('buka'); layarPeta(); } else kabar('Koinmu belum cukup. Ulangi lintasan yang sudah terbuka untuk mengumpulkan koin.'); }, P.koin >= s.harga ? 'merah' : 'polos') : tb('Mulai', () => mulaiCerita(i), 'merah'), tb(`Atur pemain (${S.pemain.length})`, layarLobi, 'kecil'), P.dibaca[s.id] && lulus(s.id) && tb('Baca cerita', () => layarCerita(i, [...s.pra, ...s.pasca], layarPeta), 'polos kecil')))),
  { aksi: (k, a) => { if (a === 'kanan' && i < 14) pilih(i + 1); else if (a === 'kiri' && i) pilih(i - 1); else if (a === 'mulai' || (a === 'drift' && k.startsWith('pad'))) layar.querySelector('.aksi .tb')?.click(); else if (a === 'batal') layarJudul(); } });
  const pw = layar.querySelector('.petawadah'); if (pw.scrollWidth > pw.clientWidth) pw.scrollLeft = SIMPUL[i][0] / 100 * pw.scrollWidth - pw.clientWidth / 2;
}
function mulaiCerita(i) { const s = PETUALANGAN[i]; S.tualang = i; if (P.dibaca[s.id]) return mulaiTualang(i); layarCerita(i, s.pra, () => { P.dibaca[s.id] = 1; catatP(); mulaiTualang(i); }, 'Mulai balapan'); }
function layarCerita(i, baris, selesai, akhir = 'Selesai') { // dialog di atas pemandangan lintasannya
  let n = 0; Suara.musik('cerita'); pasang('muat', el('div', { klas: 'sempit' }, el('div', { klas: 'papan', gaya: { 'text-align': 'center' } }, el('h2', {}, LINTASAN[i].nama)))); setTimeout(() => {
    buangSesi(); S.sesi = new Sesi({ renderer: R, demo: true, gambar, mutu: Math.min(1, mutuAngka()), konfig: { lintasan: i, pemandangan: true, kelas: 0, putaran: 99, benih: 5, peserta: PEMBALAP.slice(0, 5).map((p, q) => ({ id: 'c' + q, nama: p.nama, racer: p.id, kart: GOKART[q % 4].id, jenis: 'bot' })) } }); ukuran();
    const tampil = () => { const [siapa, kata] = baris[n], id = siapa === 'aku' ? S.pemain[0]?.racer || setelan.racer : siapa, d = PEMBALAP.find((p) => p.id === id), maju = () => { if (++n < baris.length) { Suara.bunyi('klik'); tampil(); } else { saatAksi(null); selesai(); } };
      Suara.bunyi('bicara', d ? PEMBALAP.indexOf(d) % 9 : 3); pasang('cerita', el('div', { klas: 'cerita' + (siapa === 'aku' ? ' kanan' : ''), onclick: maju }, d ? el('div', { klas: 'jendela', 'data-tokoh': id, 'data-bicara': '1', 'data-sampai': performance.now() / 1000 + Math.min(3.2, kata.length * 0.045), 'data-hadap': siapa === 'aku' ? -0.35 : 0.35 }) : el('div', { klas: 'jendela kosong2' }), el('div', { klas: 'papan ucap', 'aria-live': 'polite' }, el('b', { klas: 'siapa' }, d ? d.nama : 'Cerita'), el('p', {}, kata), el('div', { klas: 'baris' }, el('small', {}, `${n + 1}/${baris.length}`), n < baris.length - 1 && tb('Lewati', (e) => { e.stopPropagation(); saatAksi(null); selesai(); }, 'polos kecil'), tb(n < baris.length - 1 ? 'Lanjut' : akhir, (e) => { e.stopPropagation(); maju(); }, 'kuning kecil', { 'data-f': 'maju' })))), { pekat: false, aksi: (k, a) => { if (a === 'drift' || a === 'kanan' || a === 'mulai') maju(); } }); layar.querySelector('[data-f=maju]')?.focus({ preventScroll: true }); }; tampil(); }, 50);
}
function hasilTualang(d) {
  const i = S.tualang, s = PETUALANGAN[i], K = new Map(S.sesi.B.kart.map((k) => [k.id, k])), ku = d.h.filter((r) => K.get(r.id)?.jenis === 'lokal' || S.pemain.some((p) => p.id === r.id)), terbaik = Math.min(...ku.map((r) => r.pos)), rv = d.h.find((r) => K.get(r.id)?.rival), dapat = S.sesi.lokal.reduce((a, k) => a + k.koin, 0), menang = rv ? terbaik < rv.pos : terbaik <= 3, lama = P.bintang[s.id] || 0, pertama = !lama && menang;
  const baru = menang ? 1 | (terbaik === 1 ? 2 : 0) | (dapat >= s.koin ? 4 : 0) : 0, tambah = jumlahBintang(baru | lama) - jumlahBintang(lama), pn = panen(d.h); if (menang) { P.bintang[s.id] = lama | baru; P.gagal[s.id] = 0; } else P.gagal[s.id] = (P.gagal[s.id] || 0) + 1; const bonus = tambah * 15; tambahKoin(bonus); catatP();
  S.balapan = false; S.sesi.tampilHasil(); modeMain(false); Suara.musik('judul'); if (menang) Suara.bunyi('bintang'); for (const p of S.pemain) if (jauh.has(p.kendali)) Net.kirimKe(p.kendali, { t: 'hasil', pos: d.h.find((r) => r.id === p.id)?.pos });
  const lanjut = () => { const ke = () => { S.pilih = S.tualang = Math.min(14, menang && i < 14 ? i + 1 : i); layarPeta(); }; if (pertama) layarCerita(i, s.pasca, ke, i === 14 ? 'Tamat' : 'Lanjut ke peta'); else ke(); }, st = P.bintang[s.id] || 0, teks = [rv ? `Finis di depan ${K.get(rv.id).nama}` : 'Masuk 3 besar', 'Juara 1', `Koin ${dapat}/${s.koin}`];
  pasang('hasil', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'papan', gaya: { display: 'grid', gap: '14px' } }, el('h2', { gaya: { 'font-size': 'clamp(32px,5.4vw,58px)' } }, menang ? (terbaik === 1 ? 'Juara 1!' : `Posisi ${terbaik}, berhasil!`) : rv ? `${K.get(rv.id).nama} lebih cepat` : `Posisi ${terbaik}`), !menang && el('p', {}, GAGAL[(P.gagal[s.id] - 1) % GAGAL.length]),
    el('div', { klas: 'tigabintang' }, teks.map((t, q) => el('div', { klas: baru & (1 << q) ? 'ada' : st & (1 << q) ? 'lama' : '' }, el('i', {}, '★'), el('span', {}, t)))), el('p', { klas: 'panen' }, el('img', { src: gambar.koin, alt: '' }), `Koin di jalan ${pn.jalan}, hadiah posisi ${pn.hadiah}${bonus ? `, bintang baru ${bonus}` : ''}. Simpananmu ${P.koin}.`),
    el('ol', { klas: 'daftar gulir', gaya: { gap: '5px', 'max-height': 'min(34vh,300px,calc(100vh - 330px))' } }, d.h.map((r, q) => { const k = K.get(r.id); return el('li', { klas: S.pemain.some((p) => p.id === r.id) ? 'ku' : '' }, el('span', { klas: 'ps' }, String(q + 1)), el('img', { src: gambar[k.racer], alt: '' }), el('b', {}, k.nama), el('span', { klas: 'ak' }, r.kira ? 'Belum selesai' : waktu(r.t))); })),
    el('div', { klas: 'baris' }, menang ? tb('Lanjut', lanjut, 'merah') : tb('Coba lagi', () => mulaiTualang(i), 'merah'), menang ? tb('Ulangi', () => mulaiTualang(i)) : tb('Ke peta', lanjut), !menang && tb('Atur pemain', layarLobi, 'polos')))), { pekat: false, aksi: (k, a) => { if (a === 'mulai' || (a === 'drift' && k.startsWith('pad'))) layar.querySelector('.tb.merah')?.click(); } }); layar.querySelector('.daftar .ku')?.scrollIntoView({ block: 'nearest' });
}

// ---------- koleksi pembalap ----------
function layarKoleksi(kembali) {
  S.lihat ||= setelan.racer; const d = PEMBALAP.find((p) => p.id === S.lihat), buka = tokohTerbuka(d.id), siap = rivalSiap(d), nilai = (n, v) => el('div', { klas: 'nilai' }, el('span', {}, n), el('i', { gaya: { '--v': Math.max(8, Math.min(100, v)) + '%' } })), u = () => layarKoleksi(kembali);
  pasang('koleksi', el('div', { klas: 'lobi koleksi' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Koleksi'), el('span', { klas: 'kantong' }, `${BUKA().length}/20`), kantong()), el('div', { klas: 'duo2' },
    el('div', { klas: 'kartu', gaya: { '--w': d.aksen } }, el('div', { klas: 'nm' }, el('b', {}, d.nama), el('span', {}, d.jenis)), buka ? el('div', { klas: 'jendela', 'data-racer': d.id, 'data-kart': setelan.kart }) : el('div', { klas: 'jendela', 'data-tokoh': d.id, 'data-kunci': siap ? '0' : '1' }), el('div', { klas: 'isi' }, el('p', {}, d.ket), nilai('Laju', 50 + d.laju * 1300), nilai('Tarikan', 50 + d.tarik * 380), nilai('Belok', 50 + d.belok * 480), nilai('Bobot', d.bobot * 58),
      buka ? tb(setelan.racer === d.id ? 'Sedang dipakai' : 'Pakai pembalap ini', () => { setelan.racer = d.id; if (S.pemain[0]) S.pemain[0].racer = d.id; simpan(); u(); }, setelan.racer === d.id ? 'polos' : 'merah') : !siap ? el('p', { klas: 'galat' }, `Kalahkan ${d.nama} di ${LINTASAN.find((l) => l.id === d.rival).nama} dulu.`) : tb([el('img', { src: gambar.koin, alt: '' }), P.koin >= d.harga ? `Buka dengan ${d.harga} koin` : `Butuh ${d.harga} koin`], () => { if (beli('tokoh', d.id)) { Suara.bunyi('buka'); setelan.racer = d.id; if (S.pemain[0]) S.pemain[0].racer = d.id; simpan(); kabar(`${d.nama} bergabung!`); u(); } else kabar(`Koinmu ${P.koin}. Kumpulkan ${d.harga - P.koin} lagi.`); }, P.koin >= d.harga ? 'merah' : 'polos'))),
    el('div', { klas: 'kisi' }, PEMBALAP.map((p) => { const b = tokohTerbuka(p.id); return el('button', { type: 'button', klas: 'ubin' + (b ? '' : ' kunci') + (p.id === d.id ? ' on' : ''), 'data-f': 'k' + p.id, gaya: { '--w': p.aksen }, 'aria-label': p.nama + (b ? '' : `, terkunci, ${p.harga} koin`), onclick: () => { S.lihat = p.id; Suara.bunyi('klik'); u(); } }, el('img', { src: gambar[p.id], alt: '' }), el('b', {}, p.nama.split(' ')[0]), b ? null : el('span', { klas: 'hg' }, el('img', { src: gambar.koin, alt: '' }), String(p.harga))); })))),
  { pamer: true, aksi: (k, a) => { const n = PEMBALAP.findIndex((p) => p.id === S.lihat), g = { kiri: -1, kanan: 1, atas: -5, bawah: 5 }[a]; if (g) { S.lihat = PEMBALAP[(n + g + 20) % 20].id; Suara.bunyi('klik'); u(); } else if (a === 'batal') kembali(); } });
}

// ---------- cara main & pengaturan ----------
function layarCara(kembali) {
  pasang('cara', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Cara main')), el('div', { klas: 'papan' }, el('div', { klas: 'gulir' },
    el('div', { klas: 'tabel' }, ...[['Pemain 1', ['W A S D', 'Spasi', 'Q']], ['Pemain 2', ['Panah', 'Enter', '/']], ['Pemain 3', ['I J K L', 'B', 'N']], ['Stik gim', ['Gas A', 'RB', 'X']]].flatMap(([n, k]) => [el('b', {}, n), el('div', {}, 'Setir ', el('kbd', {}, k[0]), '\u2003Drift ', el('kbd', {}, k[1]), '\u2003Item ', el('kbd', {}, k[2]))])),
    el('p', {}, 'Di HP, gas berjalan sendiri. Geser kemudi di kiri, tekan Drift dan Item di kanan.'), el('p', {}, el('b', {}, 'Drift: '), 'tahan sambil menikung. Percikan berubah hijau, kuning, lalu merah muda. Lepaskan untuk melesat.'), el('p', {}, el('b', {}, 'Koin kepeng: '), 'kumpulkan di mode apa saja untuk membuka pembalap dan lintasan baru.'), el('p', {}, el('b', {}, 'Jalan pintas: '), 'ikuti papan kuning. Lebih pendek, tapi sempit dan sering tanpa pagar.'), el('p', {}, el('b', {}, 'Jurang: '), 'patok merah berarti tidak ada pagar. Kalau jatuh, lampion mengangkatmu kembali.'), el('p', {}, el('b', {}, 'Lingkaran merah: '), 'sesuatu akan jatuh di situ. Menghindarlah.'), el('p', {}, el('b', {}, 'Rempah: '), 'kumpulkan sampai 10 untuk menambah kecepatan. Terkena serangan menghilangkan 3.'),
    el('div', { klas: 'item-daftar' }, Object.entries(ITEM).map(([id, i]) => el('div', {}, el('img', { src: gambar[id], alt: '' }), el('span', {}, el('b', {}, i.nama), el('br'), i.ket))))))));
}
function layarSetel(kembali) {
  const u = () => layarSetel(kembali), geser = (n, l) => el('label', { klas: 'grup' }, el('span', {}, l), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: setelan[n], oninput: (e) => { setelan[n] = Suara.atur[n] = +e.target.value; Suara.bangun(); Suara.volume(); simpan(); }, onchange: () => n === 'efek' && Suara.bunyi('dapat') }));
  pasang('setel', el('div', { klas: 'sempit' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Pengaturan')), el('div', { klas: 'papan', gaya: { display: 'grid', gap: '18px' } }, geser('musik', 'Musik'), geser('efek', 'Suara mesin dan item'), el('div', { klas: 'grup' }, el('span', {}, 'Kualitas gambar'), pil([['otomatis', 'Otomatis'], ['rendah', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']], setelan.mutu, (v) => { setelan.mutu = v; simpan(); rasio = 1; ukuran(); u(); }, 'Kualitas'), el('small', {}, 'Pilih Ringan bila gambar tersendat. Berlaku mulai balapan berikutnya.')), el('div', { klas: 'grup' }, el('span', {}, 'Kemajuan petualangan'), tb(S.hapus ? 'Ketuk lagi untuk menghapus semua koin dan bintang' : 'Mulai dari awal', () => { if (!S.hapus) { S.hapus = true; u(); setTimeout(() => { S.hapus = false; if (S.layar === 'setel') u(); }, 4000); } else { S.hapus = false; ulangDariAwal(); setelan.racer = 'rimba'; setelan.lintasan = 0; simpan(); kabar('Kemajuan dihapus.'); u(); } }, 'kecil'), el('small', {}, 'Koin dan bintang tersimpan di perangkat ini saja.')))));
}

// ---------- HP sebagai stik ----------
function layarStik(kode) {
  S.mode = 'stik'; buangSesi(); const u = () => layarStik(kode), g = el('p', { klas: 'galat', role: 'alert' });
  pasang('stik', el('div', { klas: 'sempit samping' }, el('div', { klas: 'atas' }, el('h2', {}, 'HP jadi stik'), tb('Ikut balapan', async (e) => { e.currentTarget.disabled = true; g.textContent = 'Menyambung…'; try { await sambungStik(kode); } catch (x) { g.textContent = x.message; layar.querySelector('.tb.merah').disabled = false; } }, 'merah')), g, kartuSendiri(u)), { pamer: true });
}
async function sambungStik(kode) {
  let terima, tolak; const janji = new Promise((a, b) => { terima = a; tolak = b; }); const c = await Net.gabung(kode, {}, { putus: () => { kabar('Sambungan ke layar utama terputus.'); layarStik(kode); }, pesan: (d) => { if (d.t === 'kursi') terima(d); else if (d.t === 'tolak') { tolak(new Error(String(d.p))); Net.tutup(); } else if (d.t === 'getar') navigator.vibrate?.(180); else if (d.t === 'hasil' && d.pos) kabar(`Kamu di posisi ${+d.pos}.`); else if (d.t === 'bubar') { Net.tutup(); layarStik(kode); } } });
  c.kirim({ t: 'hai', peran: 'stik', racer: setelan.racer, kart: setelan.kart, bantuan: setelan.bantuan }); const k = await janji, st = { x: 0, d: false, i: false, r: false }; let kotor = true; tutupLayar(); layar.className = 'ada pekat'; S.layar = 'stikmain'; navigator.wakeLock?.request('screen').catch(() => {}); document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  const nama = el('b'), ganti = (n) => { setelan.racer = geserPilih(BUKA(), setelan.racer, n); simpan(); c.kirim({ t: 'ubah', racer: setelan.racer, kart: setelan.kart }); nama.textContent = PEMBALAP.find((p) => p.id === setelan.racer).nama; }; ganti(0);
  const a = el('div', { klas: 'stik sentuh', gaya: { '--w': WARNA_PEMAIN[(k.n - 1) % 4] } }, el('div', { klas: 'nama' }, `Pemain ${+k.n}`), el('div', { klas: 'ganti' }, tb('‹', () => ganti(-1), 'polos kecil', { 'aria-label': 'Pembalap sebelumnya' }), nama, tb('›', () => ganti(1), 'polos kecil', { 'aria-label': 'Pembalap berikutnya' })), el('p', { klas: 'putar', gaya: { position: 'absolute', top: '120px', left: 0, right: 0, 'text-align': 'center' } }, 'Miringkan HP agar lebih nyaman.'), el('div', { klas: 'kemudi', role: 'slider', 'aria-label': 'Kemudi', 'aria-valuenow': '0' }), el('button', { type: 'button', klas: 'd', 'data-t': 'd' }, 'Drift'), el('button', { type: 'button', klas: 'i', 'data-t': 'i' }, 'Item'), el('button', { type: 'button', klas: 'r', 'data-t': 'r' }, 'Rem')); layar.replaceChildren(a); pasangSentuh(a, st, () => (kotor = true));
  const jam = setInterval(() => { if (S.layar !== 'stikmain') return clearInterval(jam); if (kotor) { kotor = false; c.kirim({ t: 'st', x: +st.x.toFixed(2), d: st.d, i: st.i, r: st.r }); } }, 33);
}

// ---------- putaran utama ----------
let lalu = 0, kirimT = 0, ukurN = 0, ukurT = 0;
function denyut(ms, gambarkan = true) {
  const dt = Math.min((ms - lalu) / 1000, gambarkan ? 0.1 : 1.2); lalu = ms; if (!(dt > 0)) return; pantauStik(); const s = S.sesi;
  if (s && S.layar === 'cerita') { s.langkah(dt); if (gambarkan && S.sesi === s) { s.gambar(innerWidth, innerHeight, dt); gambarPamer(ms / 1000, dt, true); } } else if (s && !(S.pamer || S.layar === 'peta' || S.layar === 'cara' || S.layar === 'setel' || S.layar === 'atur' || S.layar === 'koleksi' || S.layar === 'muat' && s.demo)) { s.langkah(dt); if (gambarkan && S.sesi === s) s.gambar(innerWidth, innerHeight, s.jeda ? 0 : dt); } else if (S.pamer && gambarkan) gambarPamer(ms / 1000, dt);
  if (s && !s.demo && S.mode !== 'lokal' && !s.tunggu && (kirimT += dt) > 1 / 15) { kirimT = 0; if (S.mode === 'host') Net.siarkan({ t: 'k', w: +s.B.t.toFixed(3), b: s.batas ?? undefined, d: [...s.B.keadaan(), ...(S.kabarJauh?.values() || [])] }); else S.klien?.kirim({ t: 'k', d: s.B.keadaan() }); }
  // ketajaman menyesuaikan kecepatan komputer
  if (gambarkan && s && !S.pamer) { ukurN++; ukurT += dt; if (ukurN >= 90) { const r = ukurT / ukurN, l = rasio; if (r > 0.024) rasio = Math.max(0.55, rasio * 0.86); else if (r < 0.0175) rasio = Math.min(1, rasio * 1.06); if (Math.abs(l - rasio) > 0.02 && !Q.has('uji')) ukuran(); ukurN = ukurT = 0; } }
}
addEventListener('pointerdown', () => { Suara.bangun(); if (Suara.musik.tunda) { const m = Suara.musik.tunda; Suara.musik.tunda = null; Suara.musik(m); } }, true); addEventListener('keydown', () => { Suara.bangun(); if (Suara.musik.tunda) { const m = Suara.musik.tunda; Suara.musik.tunda = null; Suara.musik(m); } }, true);
setInterval(() => { if (document.hidden && S.sesi && S.mode !== 'lokal' && S.mode !== 'judul') denyut(performance.now(), false); }, 250);   // tuan rumah tetap jalan walau tab tertutup
document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'lokal' && S.balapan) jeda(); });
addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('gamepadconnected', () => { if (S.layar === 'lobi') layarLobi(); });

(async () => {
  try { await Promise.race([Promise.all(['400 40px Shrikhand', '800 20px "Barlow Semi Condensed"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch { /* pakai huruf cadangan */ }
  buatIkon(); ukuran(); if (Q.has('stik')) layarStik(Net.rapikan(Q.get('stik'))); else { layarJudul(); if (Q.has('ruang')) layarOnline('', Net.rapikan(Q.get('ruang'))); }
  if (Q.has('uji')) window.GN = { S, P, setelan, tambahKoin, layarPeta, layarKoleksi, layarCerita, mulaiTualang, usai, denyut, layarLobi, layarAtur, layarRuang, tambahPemain, mulaiSeri, layarHasil, layarJudul, R, gambar }; if (!Q.has('beku')) R.setAnimationLoop((t) => denyut(t));
  document.documentElement.dataset.siap = '1';
})();
