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

const $ = (s) => document.querySelector(s), layar = $('#layar'), kanvas = $('#kanvas'), Q = new URLSearchParams(location.search);
const setelan = { musik: 0.6, efek: 0.8, mutu: 'otomatis', racer: 'rimba', kart: 'bemo', nama: '', bantuan: false, lintasan: 0, kelas: 1, putaran: 3, bot: true, piala: false };
try { Object.assign(setelan, JSON.parse(localStorage.getItem('gaspol') || '{}')); } catch { /* penyimpanan dimatikan */ }
const simpan = () => { try { localStorage.setItem('gaspol', JSON.stringify(setelan)); } catch { /* penyimpanan dimatikan */ } };
const namaAcak = () => `${NAMA_ACAK[Math.floor(Math.random() * NAMA_ACAK.length)]} ${10 + Math.floor(Math.random() * 90)}`;
const namaSah = (n) => (typeof n === 'string' && NAMA_ACAK.includes(n.split(' ')[0]) && /^[A-Za-z]+ \d\d$/.test(n) ? n : namaAcak());
const racerSah = (r) => (PEMBALAP.some((p) => p.id === r) ? r : 'rimba'), kartSah = (r) => (GOKART.some((p) => p.id === r) ? r : 'bemo');
if (!setelan.nama) setelan.nama = namaAcak(); setelan.racer = racerSah(setelan.racer); setelan.kart = kartSah(setelan.kart); setelan.lintasan = setelan.lintasan % 4 | 0; setelan.kelas = setelan.kelas % 3 | 0;
Object.assign(Suara.atur, { musik: setelan.musik, efek: setelan.efek });

const S = { mode: 'judul', pemain: [], sesi: null, kode: null, ruang: new Map(), klien: null, aku: 'H', poin: {}, seri: 0, urutanLalu: null, balapan: false };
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
  for (const n of [...Object.keys(ITEM), 'rempah']) { const g = new THREE.Mesh(ambilBentuk(n), m), b = ambilBentuk(n).boundingSphere; g.rotation.set(n === 'rempah' ? 1.2 : 0.15, n === 'rempah' ? 0 : -0.45, n === 'angklung' || n === 'rempah' ? 0 : 0.12); s.add(g); g.position.copy(b.center).applyEuler(g.rotation).negate(); c.position.set(0, 0.4, b.radius * 4.1); c.lookAt(0, 0, 0); jepret(n); s.remove(g); }
}

// ---------- ruang pamer (gokart berputar di kartu pemain) ----------
const pamer = { s: new THREE.Scene(), c: new THREE.PerspectiveCamera(30, 1, 0.1, 60), m: new Map() };
{ pamer.s.add(new THREE.HemisphereLight('#fff', '#8a7a66', 2.1)); const l = new THREE.DirectionalLight('#fff2d8', 2.7); l.position.set(4, 7, 5); pamer.s.add(l); }
function gambarPamer(t, dt) {
  const j = layar.querySelectorAll('.jendela'); R.setClearColor(0, 0); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); R.clear(); if (!j.length) return; R.setScissorTest(true);
  j.forEach((e) => { const r = e.getBoundingClientRect(); if (r.width < 8 || r.bottom < 0 || r.top > innerHeight) return; const k = e.dataset.racer + e.dataset.kart; let m = pamer.m.get(k); if (!m) { m = buatGokart(e.dataset.racer, e.dataset.kart); pamer.m.set(k, m); pamer.s.add(m.akar); } for (const q of pamer.m.values()) q.akar.visible = q === m; m.akar.rotation.y = 0.55 + Math.sin(t * 0.55) * 0.75; hidupkan(m, { v: 4, setir: Math.sin(t * 1.1) * 0.5 }, t, dt); const y = innerHeight - r.bottom; R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); const a = r.width / r.height; pamer.c.aspect = a; const d = Math.max(5.7, 8.4 / a); pamer.c.position.set(0, d * 0.28 + 0.7, d); pamer.c.lookAt(0, 0.86, 0); pamer.c.updateProjectionMatrix(); R.render(pamer.s, pamer.c); });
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
  keluarRuang(); S.mode = 'judul'; S.pemain = []; modeMain(false); Suara.musik('judul'); if (!S.sesi?.demo) mulaiDemo();
  pasang('judul', el('div', { klas: 'judul' }, el('h1', { klas: 'logo' }, 'Gaspol', el('span', {}, 'Nusantara')),
    el('div', { klas: 'menu' }, tb(el('div', {}, 'Main satu layar', el('small', {}, '1–4 pemain di perangkat ini')), layarLobi, 'merah lebar'), tb(el('div', {}, 'Main online', el('small', {}, 'Sampai 8 pemain, pakai kode ruang')), layarOnline, 'kuning lebar'), tb('Cara main', () => layarCara(layarJudul)), tb('Pengaturan', () => layarSetel(layarJudul))),
    el('div', { klas: 'kaki' }, el('small', {}, `Versi ${VERSI}`), document.fullscreenEnabled && tb('Layar penuh', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})), 'polos kecil'))), { pekat: false });
}
function mulaiDemo() { buangSesi(); const a = pengacak(Date.now()); S.sesi = new Sesi({ renderer: R, demo: true, gambar, mutu: Math.min(1, mutuAngka()), konfig: { lintasan: Q.has('lintasan') ? +Q.get('lintasan') : Math.floor(a() * 4), kelas: 1, putaran: 99, benih: Math.floor(a() * 1e6), peserta: PEMBALAP.map((p, i) => ({ id: 'd' + i, nama: p.nama, racer: p.id, kart: GOKART[i % 4].id, jenis: 'bot' })) } }); for (let i = 0; i < 700; i++) S.sesi.B.langkah(1 / 60); S.sesi.B.kejadian.length = 0; }
function buangSesi() { S.sesi?.buang(); S.sesi = null; }

// ---------- lobi satu layar ----------
const kendaliNama = (k) => PAPAN[k]?.nama || (k.startsWith('pad') ? 'Stik gim ' + (+k.slice(3) + 1) : k === 'sentuh' ? 'Layar sentuh' : 'HP');
const kendaliBebas = () => [...(sentuh.ada ? ['sentuh'] : []), 'kb1', 'kb2', ...stikGim().map((g) => 'pad' + g.index), 'kb3'].filter((k) => !S.pemain.some((p) => p.kendali === k));
function tambahPemain(kendali, d = {}) { if (S.pemain.length >= 4) return null; const pakai = S.pemain.map((p) => p.racer), r = d.racer && racerSah(d.racer) || (S.pemain.length ? PEMBALAP.find((q) => !pakai.includes(q.id)).id : setelan.racer); const p = { id: 'P' + Date.now().toString(36) + Math.floor(Math.random() * 999), racer: r, kart: d.kart ? kartSah(d.kart) : S.pemain.length ? GOKART[S.pemain.length % 4].id : setelan.kart, kendali, bantuan: S.pemain.length ? false : setelan.bantuan }; S.pemain.push(p); Suara.bunyi('ikut'); return p; }
function layarLobi() {
  S.mode = 'lokal'; modeMain(false); if (!S.pemain.length) tambahPemain(kendaliBebas()[0]);
  const kartu = [0, 1, 2, 3].map((i) => { const p = S.pemain[i]; if (!p) return kartuKosong(i);
    return el('div', { klas: 'kartu', gaya: { '--w': WARNA_PEMAIN[i] } }, el('div', { klas: 'nm' }, el('b', {}, 'Pemain ' + (i + 1)), el('span', {}, kendaliNama(p.kendali))), el('div', { klas: 'jendela', 'data-racer': p.racer, 'data-kart': p.kart }),
      el('div', { klas: 'isi' }, pemilih(PEMBALAP, p.racer, (v) => { p.racer = v; ingat(); layarLobi(); }, 'Pembalap pemain ' + (i + 1)), pemilih(GOKART, p.kart, (v) => { p.kart = v; ingat(); layarLobi(); }, 'Gokart pemain ' + (i + 1)),
        el('label', { klas: 'cek' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { p.bantuan = e.target.checked; ingat(); } }); c.checked = p.bantuan; return c; })(), 'Bantuan setir dan gas'),
        S.pemain.length > 1 && tb('Keluar', () => { lepasPemain(p); layarLobi(); }, 'polos kecil'))); });
  pasang('lobi', el('div', { klas: 'lobi' }, el('div', { klas: 'atas' }, tb('Kembali', layarJudul, 'polos kecil'), el('h2', {}, 'Siapa yang balapan?')), el('div', { klas: 'kursi' }, kartu),
    el('div', { klas: 'bawah' }, S.kode ? el('p', {}, 'HP lain bisa ikut dengan kode ', el('kbd', {}, S.kode)) : tb('Pakai HP jadi stik', bukaStik, 'kuning'), tb('Pilih lintasan', () => layarAtur(layarLobi), 'merah'))), { pamer: true, aksi: aksiLobi });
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
  if (aksi === 'kiri' || aksi === 'kanan') p.racer = geserPilih(PEMBALAP, p.racer, aksi === 'kiri' ? -1 : 1); else if (aksi === 'atas' || aksi === 'bawah') p.kart = geserPilih(GOKART, p.kart, aksi === 'atas' ? -1 : 1); else if (aksi === 'batal' && S.pemain.length > 1) lepasPemain(p); else if (aksi === 'mulai') return layarAtur(layarLobi); else return; Suara.bunyi('klik'); ingat(); layarLobi();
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
function layarAtur(kembali) {
  const u = () => layarAtur(kembali), ubah = (o) => { Object.assign(setelan, o); simpan(); u(); if (S.mode === 'host') siarLobi(); };
  pasang('atur', el('div', { klas: 'lobi' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, setelan.piala ? 'Piala empat lintasan' : 'Pilih lintasan')),
    el('div', { klas: 'atur' }, LINTASAN.map((l, i) => { const w = temaWarna[l.id].langit; return el('button', { type: 'button', klas: 'lint' + (setelan.piala || i === setelan.lintasan ? ' on' : ''), 'data-f': 'l' + i, 'aria-pressed': String(i === setelan.lintasan), onclick: () => { Suara.bunyi('klik'); ubah({ lintasan: i, piala: false }); } }, el('div', { klas: 'gb', gaya: { background: `linear-gradient(180deg,${w[0]},${w[1]})` }, html: jalurSvg(i) }), el('div', { klas: 'kt' }, el('b', {}, l.nama), el('span', {}, l.ket))); })),
    el('div', { klas: 'bawah' }, el('div', { klas: 'baris' }, el('div', { klas: 'grup' }, el('span', {}, 'Balapan'), pil([[false, 'Satu lintasan'], [true, 'Piala']], setelan.piala, (v) => ubah({ piala: v }), 'Balapan')), el('div', { klas: 'grup' }, el('span', {}, 'Kecepatan'), pil(KELAS.map((k, i) => [i, k.nama]), setelan.kelas, (v) => ubah({ kelas: v }), 'Kecepatan')), el('div', { klas: 'grup' }, el('span', {}, 'Putaran'), pil([[2, '2'], [3, '3'], [5, '5']], setelan.putaran, (v) => ubah({ putaran: v }), 'Putaran')), el('div', { klas: 'grup' }, el('span', {}, 'Lawan komputer'), pil([[true, 'Ada'], [false, 'Tidak']], setelan.bot, (v) => ubah({ bot: v }), 'Lawan'))),
      tb(S.mode === 'host' ? 'Simpan' : 'Mulai balapan', () => (S.mode === 'host' ? kembali() : mulaiSeri()), 'merah'))), { aksi: (k, a) => { if (a === 'kiri' || a === 'kanan') ubah({ lintasan: (setelan.lintasan + (a === 'kiri' ? 3 : 1)) % 4, piala: false }); else if (a === 'mulai' && S.mode === 'lokal') mulaiSeri(); else if (a === 'batal') kembali(); } });
}

// ---------- menjalankan balapan ----------
function mulaiSeri() { S.poin = {}; S.seri = 0; S.urutanLalu = null; mulaiBerikut(); }
function pesertaManusia() { return S.mode === 'host' ? [{ id: 'H', nama: setelan.nama, racer: setelan.racer, kart: setelan.kart }, ...[...S.ruang.values()].map((p) => ({ id: p.id, nama: p.nama, racer: p.racer, kart: p.kart }))] : S.pemain.map((p, i) => ({ id: p.id, nama: 'Pemain ' + (i + 1), racer: p.racer, kart: p.kart })); }
function mulaiBerikut() {
  const m = pesertaManusia(), benih = Math.floor(Math.random() * 1e9), a = pengacak(benih), semua = m.slice();
  if (setelan.bot) { const pk = new Set(m.map((p) => p.racer)), sisa = [...PEMBALAP.filter((p) => !pk.has(p.id)), ...PEMBALAP.filter((p) => pk.has(p.id))]; while (semua.length < 8) { const p = sisa[semua.length - m.length]; semua.push({ id: 'B-' + p.id, nama: p.nama, racer: p.id, kart: GOKART[Math.floor(a() * 4)].id, bot: true }); } }
  if (S.urutanLalu) semua.sort((x, y) => (S.urutanLalu.indexOf(y.id) + 99) % 99 - (S.urutanLalu.indexOf(x.id) + 99) % 99); else for (let i = semua.length - 1; i > 0; i--) { const j = Math.floor(a() * (i + 1)); [semua[i], semua[j]] = [semua[j], semua[i]]; }
  const konfig = { lintasan: setelan.piala ? S.seri % 4 : setelan.lintasan, kelas: setelan.kelas, putaran: setelan.putaran, benih, piala: setelan.piala, seri: S.seri, peserta: semua };
  if (S.mode === 'host') { S.siap = new Set(); Net.siarkan({ t: 'mulai', k: konfig }); } jalankan(konfig);
}
const KIAT = ['Tahan drift di tikungan. Makin lama, makin kencang saat dilepas.', 'Tekan drift saat melayang di udara untuk bergaya dan melesat ketika mendarat.', 'Kumpulkan rempah: tiap buah menambah kecepatan.', 'Tekan gas tepat saat angka 1 muncul untuk start melesat.', 'Payung menahan satu serangan. Simpan untuk putaran terakhir.', 'Jatuhkan durian di tikungan sempit agar sulit dihindari.'];
function jalankan(konfig) {
  S.balapan = true; const l = LINTASAN[konfig.lintasan]; buangSesi(); modeMain(true); for (const p of S.pemain) if (jauh.has(p.kendali)) Net.kirimKe(p.kendali, { t: 'balap' });
  pasang('muat', el('div', { klas: 'sempit' }, el('div', { klas: 'papan', gaya: { 'text-align': 'center', display: 'grid', gap: '14px' } }, konfig.piala && el('p', {}, `Piala, balapan ${konfig.seri + 1} dari 4`), el('h2', { gaya: { 'font-size': 'clamp(36px,7vw,66px)' } }, l.nama), el('p', {}, KIAT[Math.floor(Math.random() * KIAT.length)]))));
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
  pasang('jeda', el('div', { klas: 'sempit' }, el('div', { klas: 'papan', gaya: { display: 'grid', gap: '14px' } }, el('h2', { gaya: { 'font-size': '44px' } }, S.mode === 'lokal' ? 'Jeda dulu' : 'Menu'), S.mode !== 'lokal' && el('p', {}, 'Balapan online tetap berjalan.'), tb('Lanjut', lanjut, 'merah'), S.mode === 'lokal' && tb('Ulangi balapan', () => { const k = S.konfig; jalankan({ ...k, benih: Math.floor(Math.random() * 1e9) }); }), tb('Pengaturan', () => layarSetel(() => { S.layar = ''; jeda2(); })), tb(S.mode === 'lokal' ? 'Selesai, ke menu utama' : 'Keluar dari ruang', () => { S.balapan = false; layarJudul(); }, 'polos'))), { pekat: false, aksi: (k, a) => a === 'mulai' && lanjut() }); const jeda2 = () => { S.sesi.jeda = false; jeda(); };
}
addEventListener('keydown', (e) => { if (e.code === 'Escape' && !e.repeat) { if (S.layar === 'jeda') layar.querySelector('.tb')?.click(); else jeda(); } });

function usai(h) { // dipanggil di perangkat wasit (satu layar atau tuan rumah)
  for (const r of h) { r.nilai = NILAI[r.pos - 1] || 0; S.poin[r.id] = (S.poin[r.id] || 0) + r.nilai; r.total = S.poin[r.id]; } S.urutanLalu = h.map((r) => r.id); S.seri++; const d = { h, piala: S.konfig.piala, akhir: S.konfig.piala && S.seri >= 4 }; if (S.mode === 'host') Net.siarkan({ t: 'hasil', d }); layarHasil(d);
}
function layarHasil(d) {
  S.balapan = false; S.sesi.tampilHasil(); modeMain(false); Suara.musik('judul'); for (const p of S.pemain) if (jauh.has(p.kendali)) Net.kirimKe(p.kendali, { t: 'hasil', pos: d.h.find((r) => r.id === p.id)?.pos });
  const K = new Map(S.sesi.B.kart.map((k) => [k.id, k])), ku = (id) => K.get(id)?.jenis === 'lokal', baris = d.akhir ? d.h.slice().sort((a, b) => b.total - a.total || a.pos - b.pos) : d.h, juara = K.get(baris[0].id), bisa = S.mode !== 'tamu';
  if (!K.size) return;
  pasang('hasil', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'papan', gaya: { display: 'grid', gap: '16px' } }, el('div', {}, el('h2', { gaya: { 'font-size': 'clamp(32px,5.4vw,58px)' } }, d.akhir ? `${juara.nama} juara piala!` : `${juara.nama} menang!`), el('p', {}, d.akhir ? 'Nilai gabungan empat lintasan' : LINTASAN[S.konfig.lintasan].nama + (d.piala ? `, balapan ${S.konfig.seri + 1} dari 4` : ''))),
    el('ol', { klas: 'daftar gulir', gaya: { gap: '6px', 'max-height': 'min(60vh,480px,calc(100vh - 238px))' } }, baris.map((r, i) => { const k = K.get(r.id); return k && el('li', { klas: ku(r.id) ? 'ku' : '' }, el('span', { klas: 'ps' }, String(i + 1)), el('img', { src: gambar[k.racer], alt: '' }), el('b', {}, k.nama), el('div', { klas: 'ak' }, d.akhir ? `${r.total} poin` : [d.piala && el('small', {}, `+${r.nilai} (${r.total} poin)`), ' ', r.kira ? 'Belum selesai' : waktu(r.t)])); })),
    el('div', { klas: 'baris' }, bisa ? [d.piala && !d.akhir ? tb('Lintasan berikutnya', mulaiBerikut, 'merah') : tb('Main lagi', mulaiSeri, 'merah'), S.mode === 'lokal' ? tb('Ganti lintasan', () => { buangSesi(); layarAtur(layarLobi); }) : tb('Kembali ke ruang', () => { buangSesi(); S.poin = {}; Net.siarkan({ t: 'keruang' }); siarLobi(); layarRuang(); })] : el('p', {}, 'Menunggu tuan rumah memulai balapan berikutnya…'), tb('Menu utama', layarJudul, 'polos')))), { pekat: false, aksi: (k, a) => { if (a === 'mulai' && bisa) layar.querySelector('.tb.merah')?.click(); } });
}

// ---------- online ----------
function kartuSendiri(ubah) { return el('div', { klas: 'kartu', gaya: { '--w': '#ffc629' } }, el('div', { klas: 'nm' }, el('b', {}, setelan.nama), tb('Ganti nama', () => { setelan.nama = namaAcak(); simpan(); ubah(); }, 'polos kecil')), el('div', { klas: 'jendela', 'data-racer': setelan.racer, 'data-kart': setelan.kart }), el('div', { klas: 'isi' }, pemilih(PEMBALAP, setelan.racer, (v) => { setelan.racer = v; simpan(); ubah(); }, 'Pembalap'), pemilih(GOKART, setelan.kart, (v) => { setelan.kart = v; simpan(); ubah(); }, 'Gokart'), el('label', { klas: 'cek' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { setelan.bantuan = e.target.checked; simpan(); } }); c.checked = setelan.bantuan; return c; })(), 'Bantuan setir dan gas'))); }
const aksiSendiri = (ubah) => (k, a) => { if (a === 'kiri' || a === 'kanan') setelan.racer = geserPilih(PEMBALAP, setelan.racer, a === 'kiri' ? -1 : 1); else if (a === 'atas' || a === 'bawah') setelan.kart = geserPilih(GOKART, setelan.kart, a === 'atas' ? -1 : 1); else return; simpan(); Suara.bunyi('klik'); ubah(); };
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

// ---------- cara main & pengaturan ----------
function layarCara(kembali) {
  pasang('cara', el('div', { klas: 'sempit lapang' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Cara main')), el('div', { klas: 'papan' }, el('div', { klas: 'gulir' },
    el('div', { klas: 'tabel' }, ...[['Pemain 1', ['W A S D', 'Spasi', 'Q']], ['Pemain 2', ['Panah', 'Enter', '/']], ['Pemain 3', ['I J K L', 'B', 'N']], ['Stik gim', ['Gas A', 'RB', 'X']]].flatMap(([n, k]) => [el('b', {}, n), el('div', {}, 'Setir ', el('kbd', {}, k[0]), '\u2003Drift ', el('kbd', {}, k[1]), '\u2003Item ', el('kbd', {}, k[2]))])),
    el('p', {}, 'Di HP, gas berjalan sendiri. Geser kemudi di kiri, tekan Drift dan Item di kanan.'), el('p', {}, el('b', {}, 'Drift: '), 'tahan sambil menikung. Percikan berubah hijau, kuning, lalu merah muda. Lepaskan untuk melesat.'), el('p', {}, el('b', {}, 'Rempah: '), 'kumpulkan sampai 10 untuk menambah kecepatan. Terkena serangan menghilangkan 3.'),
    el('div', { klas: 'item-daftar' }, Object.entries(ITEM).map(([id, i]) => el('div', {}, el('img', { src: gambar[id], alt: '' }), el('span', {}, el('b', {}, i.nama), el('br'), i.ket))))))));
}
function layarSetel(kembali) {
  const u = () => layarSetel(kembali), geser = (n, l) => el('label', { klas: 'grup' }, el('span', {}, l), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: setelan[n], oninput: (e) => { setelan[n] = Suara.atur[n] = +e.target.value; Suara.bangun(); Suara.volume(); simpan(); }, onchange: () => n === 'efek' && Suara.bunyi('dapat') }));
  pasang('setel', el('div', { klas: 'sempit' }, el('div', { klas: 'atas' }, tb('Kembali', kembali, 'polos kecil'), el('h2', {}, 'Pengaturan')), el('div', { klas: 'papan', gaya: { display: 'grid', gap: '18px' } }, geser('musik', 'Musik'), geser('efek', 'Suara mesin dan item'), el('div', { klas: 'grup' }, el('span', {}, 'Kualitas gambar'), pil([['otomatis', 'Otomatis'], ['rendah', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']], setelan.mutu, (v) => { setelan.mutu = v; simpan(); rasio = 1; ukuran(); u(); }, 'Kualitas'), el('small', {}, 'Pilih Ringan bila gambar tersendat. Berlaku mulai balapan berikutnya.')))));
}

// ---------- HP sebagai stik ----------
function layarStik(kode) {
  S.mode = 'stik'; buangSesi(); const u = () => layarStik(kode), g = el('p', { klas: 'galat', role: 'alert' });
  pasang('stik', el('div', { klas: 'sempit samping' }, el('div', { klas: 'atas' }, el('h2', {}, 'HP jadi stik'), tb('Ikut balapan', async (e) => { e.currentTarget.disabled = true; g.textContent = 'Menyambung…'; try { await sambungStik(kode); } catch (x) { g.textContent = x.message; layar.querySelector('.tb.merah').disabled = false; } }, 'merah')), g, kartuSendiri(u)), { pamer: true });
}
async function sambungStik(kode) {
  let terima, tolak; const janji = new Promise((a, b) => { terima = a; tolak = b; }); const c = await Net.gabung(kode, {}, { putus: () => { kabar('Sambungan ke layar utama terputus.'); layarStik(kode); }, pesan: (d) => { if (d.t === 'kursi') terima(d); else if (d.t === 'tolak') { tolak(new Error(String(d.p))); Net.tutup(); } else if (d.t === 'getar') navigator.vibrate?.(180); else if (d.t === 'hasil' && d.pos) kabar(`Kamu di posisi ${+d.pos}.`); else if (d.t === 'bubar') { Net.tutup(); layarStik(kode); } } });
  c.kirim({ t: 'hai', peran: 'stik', racer: setelan.racer, kart: setelan.kart, bantuan: setelan.bantuan }); const k = await janji, st = { x: 0, d: false, i: false, r: false }; let kotor = true; tutupLayar(); layar.className = 'ada pekat'; S.layar = 'stikmain'; navigator.wakeLock?.request('screen').catch(() => {}); document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  const nama = el('b'), ganti = (n) => { setelan.racer = geserPilih(PEMBALAP, setelan.racer, n); simpan(); c.kirim({ t: 'ubah', racer: setelan.racer, kart: setelan.kart }); nama.textContent = PEMBALAP.find((p) => p.id === setelan.racer).nama; }; ganti(0);
  const a = el('div', { klas: 'stik sentuh', gaya: { '--w': WARNA_PEMAIN[(k.n - 1) % 4] } }, el('div', { klas: 'nama' }, `Pemain ${+k.n}`), el('div', { klas: 'ganti' }, tb('‹', () => ganti(-1), 'polos kecil', { 'aria-label': 'Pembalap sebelumnya' }), nama, tb('›', () => ganti(1), 'polos kecil', { 'aria-label': 'Pembalap berikutnya' })), el('p', { klas: 'putar', gaya: { position: 'absolute', top: '120px', left: 0, right: 0, 'text-align': 'center' } }, 'Miringkan HP agar lebih nyaman.'), el('div', { klas: 'kemudi', role: 'slider', 'aria-label': 'Kemudi', 'aria-valuenow': '0' }), el('button', { type: 'button', klas: 'd', 'data-t': 'd' }, 'Drift'), el('button', { type: 'button', klas: 'i', 'data-t': 'i' }, 'Item'), el('button', { type: 'button', klas: 'r', 'data-t': 'r' }, 'Rem')); layar.replaceChildren(a); pasangSentuh(a, st, () => (kotor = true));
  const jam = setInterval(() => { if (S.layar !== 'stikmain') return clearInterval(jam); if (kotor) { kotor = false; c.kirim({ t: 'st', x: +st.x.toFixed(2), d: st.d, i: st.i, r: st.r }); } }, 33);
}

// ---------- putaran utama ----------
let lalu = 0, kirimT = 0, ukurN = 0, ukurT = 0;
function denyut(ms, gambarkan = true) {
  const dt = Math.min((ms - lalu) / 1000, gambarkan ? 0.1 : 1.2); lalu = ms; if (!(dt > 0)) return; pantauStik(); const s = S.sesi;
  if (s && !(S.pamer || S.layar === 'cara' || S.layar === 'setel' || S.layar === 'atur' || S.layar === 'muat' && s.demo)) { s.langkah(dt); if (gambarkan && S.sesi === s) s.gambar(innerWidth, innerHeight, s.jeda ? 0 : dt); } else if (S.pamer && gambarkan) gambarPamer(ms / 1000, dt);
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
  if (Q.has('uji')) window.GN = { S, setelan, denyut, layarLobi, layarAtur, layarRuang, tambahPemain, mulaiSeri, layarHasil, layarJudul, R, gambar }; if (!Q.has('beku')) R.setAnimationLoop((t) => denyut(t));
  document.documentElement.dataset.siap = '1';
})();
