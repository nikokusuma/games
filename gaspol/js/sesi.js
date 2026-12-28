// Satu balapan yang sedang berjalan: simulasi + dunia + kamera tiap pemain + HUD.
import * as THREE from 'three';
import { buatLintasan, LINTASAN } from './lintasan.js';
import { Balapan } from './sim.js';
import { buatDunia, temaWarna } from './dunia.js';
import { buatGokart } from './model.js';
import { Efek, papanNama } from './efek.js';
import { baca, getarkan, stikGim, PAPAN } from './input.js';
import { bunyi, mesinMulai, mesinAtur, mesinHenti, musikCepat } from './suara.js';
import { PEMBALAP, WARNA_PEMAIN, ITEM } from './data.js';
import { beda, jepit, redam } from './util.js';

const LANGKAH = 1 / 60;
export const el = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v === undefined || v === null || v === false) continue; if (k === 'klas') e.className = v; else if (k === 'gaya') for (const [n, x] of Object.entries(v)) e.style.setProperty(n, x); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...c.flat().filter((q) => q !== null && q !== undefined && q !== false)); return e; };
export const waktu = (t) => { const m = Math.floor(t / 60), d = t - m * 60; return `${m}:${d.toFixed(1).padStart(4, '0').replace('.', ',')}`; };

export class Sesi {
  constructor({ renderer, konfig, mutu, gambar, siar, demo = false, saatUsai, wasit = true }) {
    Object.assign(this, { R: renderer, konfig, gambarIkon: gambar, demo, saatUsai, wasit });
    this.L = buatLintasan(LINTASAN[konfig.lintasan]); if (demo) this.L.rintangan = []; this.D = buatDunia(this.L, mutu); this.S = this.D.scene;
    this.B = new Balapan({ lintasan: this.L, kelas: konfig.kelas, putaran: konfig.putaran, peserta: konfig.peserta, benih: konfig.benih, siar });
    this.B.t = demo ? 0 : -5.2; this.B.kart.forEach((k, i) => { k.otak.bakat = ((i * 37) % 7) / 7 * 0.05 - 0.03 + (konfig.bakat || 0) + (k.rival ? 0.035 : 0); k.otoGas = k.kendali === 'sentuh' || (k.kendali || '').length > 5; });
    this.model = this.B.kart.map((k) => { const m = buatGokart(k.racer, k.kart); this.S.add(m.akar); return m; });
    this.E = new Efek(this.S, this.B, LINTASAN[konfig.lintasan].malam); this.E.pasang(this.model);
    this.lokal = this.B.kart.filter((k) => k.jenis === 'lokal').sort((a, b) => (a.kursi || 0) - (b.kursi || 0)); this.banyakManusia = this.B.kart.filter((k) => k.jenis !== 'bot').length;
    this.label = this.B.kart.map((k, i) => { if (demo || (!k.rival && (k.bot || k.jenis === 'bot' || this.banyakManusia < 2))) return null; const n = this.lokal.indexOf(k), s = papanNama(k.nama, n >= 0 ? WARNA_PEMAIN[n] : k.rival ? '#ff5a4f' : '#fff1d0'); this.model[i].akar.add(s); return s; });
    const jauh = temaWarna[LINTASAN[konfig.lintasan].id].kabut[2]; this.kam = (this.lokal.length ? this.lokal : [this.B.kart[0]]).map(() => ({ c: new THREE.PerspectiveCamera(64, 1, 0.25, jauh + 160), a: null, y: 0, fov: 64, roll: 0 }));
    this.sisa = 0; this.waktu = 0; this.jeda = false; this.detik = null; this.kamT = 0; this.sorotan = 0; this.batas = null; this.habis = false;
    if (!demo) { this.hud(); mesinMulai(this.lokal.length); }
    if (demo) this.E.hindari = this.kam[0].c.position; if (konfig.pemandangan) { this.model.forEach((m) => (m.akar.visible = false)); this.E.perangkat.forEach((q) => { this.S.remove(q.bayang); }); this.E.debu.push = () => 0; this.E.percik = () => {}; }
    this.D.perbarui(0, 0); this.E.perbarui(0.001);
  }
  // ---------- layar terbagi ----------
  bagi(W, H) {
    const n = this.hasil || this.demo ? 1 : this.kam.length; if (n === 1) return [[0, 0, W, H]];
    if (n === 2) return W / H > 2.05 ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]] : [[0, 0, W, H / 2], [0, H / 2, W, H / 2]];
    return [[0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]].slice(0, n);
  }
  hud() {
    const h = (this.hudEl = document.querySelector('#hud')); h.replaceChildren(); h.hidden = false; h.classList.toggle('adasentuh', this.lokal.some((k) => k.kendali === 'sentuh'));
    this.v = this.lokal.map((k, i) => {
      const tombol = k.kendali?.startsWith('kb') ? PAPAN[k.kendali].item : k.kendali?.startsWith('pad') ? 'X' : '';
      const q = { pos: el('div', { klas: 'pos' }), lap: el('div', { klas: 'lap' }), ik: el('img', { alt: '' }), jml: el('i'), bum: el('span'), koi: el('span'), pesan: el('div', { klas: 'pesan' }), kabut: el('div', { klas: 'kabut' }), kencang: el('div', { klas: 'kencang' }), lama: {} };
      q.slot = el('div', { klas: 'slot kosong', gaya: { '--w': this.lokal.length > 1 ? WARNA_PEMAIN[i] : '#ffc629' } }, q.ik, q.jml, tombol && el('kbd', {}, tombol)); q.ik.hidden = true;
      q.akar = el('div', { klas: 'pandang' + (this.lokal.length > 1 ? ' garis' : '') }, q.kencang, q.kabut, q.pos, q.lap, q.slot, el('div', { klas: 'bumbu' }, el('img', { src: this.gambarIkon.koin, alt: 'Koin' }), q.koi, el('img', { src: this.gambarIkon.rempah, alt: 'Rempah' }), q.bum), q.pesan); h.append(q.akar); return q;
    });
    this.petaEl = el('canvas', { id: 'peta' }); h.append(this.petaEl); this.urutanEl = el('div', { klas: 'urutan' }); h.append(this.urutanEl); this.ukur = '';
  }
  tata(W, H) { // letak HUD mengikuti ukuran layar
    const kunci = W + 'x' + H; if (kunci === this.ukur || !this.v) return; this.ukur = kunci; const b = this.bagi(W, H), n = this.lokal.length;
    this.v.forEach((v, i) => { const [x, y, w, h] = b[i]; Object.assign(v.akar.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const u = jepit(Math.min(w * 0.0125, h * 0.026), 8.5, 17); v.akar.style.setProperty('--u', u + 'px'); });
    const st = this.petaEl.style, sentuh = this.hudEl.classList.contains('adasentuh'); let u; this.petaEl.removeAttribute('style'); this.urutanEl.removeAttribute('style');
    if (n === 1) { u = Math.min(W * 0.2, H * 0.3); if (sentuh) { st.right = '10px'; st.top = '82px'; u = Math.min(W * 0.16, H * 0.245); } else { st.right = '18px'; st.bottom = '74px'; } } else if (n === 2) { u = Math.min(W, H) * 0.25; if (b[1][0] > 0) { st.left = W / 2 - u / 2 + 'px'; st.bottom = '8px'; } else { st.right = '14px'; st.top = H / 2 - u / 2 + 'px'; } } else if (n === 3) { u = Math.min(W / 2, H / 2) * 0.86; st.left = W / 2 + 14 + 'px'; st.top = H * 0.75 - u / 2 + 'px'; } else { u = Math.min(W, H) * 0.24; st.left = W / 2 - u / 2 + 'px'; st.top = H / 2 - u / 2 + 'px'; }
    st.width = st.height = u + 'px'; const r = Math.min(devicePixelRatio, 2); this.petaEl.width = this.petaEl.height = Math.round(u * r); this.petaPx = u * r;
    const us = this.urutanEl.style; if (n === 3) { us.left = W / 2 + u + 30 + 'px'; us.top = H / 2 + 24 + 'px'; } else if (n === 1 && W > 860 && H > 560 && !sentuh) { us.left = '20px'; us.top = H * 0.3 + 'px'; } else us.display = 'none';
    const jd = this.hudEl.querySelector('.jeda'); if (jd) { jd.removeAttribute('style'); if (n === 3) Object.assign(jd.style, { left: 'auto', right: '14px', top: 'auto', bottom: '14px', transform: 'none' }); else if (n === 4) jd.style.top = H / 2 + u / 2 + 4 + 'px'; }
    this.v[0].lap.style.right = n === 2 && b[1][0] > 0 ? '60px' : '';
    this.lapis = null;
  }
  gambarPeta() {
    const c = this.petaEl, g = c.getContext('2d'), P = this.petaPx, L = this.L; if (!P) return;
    if (!this.lapis) { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (let i = 0; i < L.n; i++) { a = Math.min(a, L.x[i]); b = Math.max(b, L.x[i]); d = Math.min(d, L.z[i]); e = Math.max(e, L.z[i]); } const s = P * 0.84 / Math.max(b - a, e - d), cx = (a + b) / 2, cz = (d + e) / 2; this.ke = (x, z) => [P / 2 + (x - cx) * s, P / 2 + (z - cz) * s]; const l = (this.lapis = document.createElement('canvas')); l.width = l.height = P; const q = l.getContext('2d'); q.lineJoin = 'round'; for (const [w, lw] of [['rgba(10,30,34,.85)', P * 0.068], ['#fff1d0', P * 0.036]]) { q.strokeStyle = w; q.lineWidth = lw; q.beginPath(); for (let i = 0; i <= L.n; i++) q.lineTo(...this.ke(L.x[i % L.n], L.z[i % L.n])); q.closePath(); q.stroke(); }
      for (const c of L.cabang) { q.strokeStyle = '#ffc629'; q.lineWidth = P * 0.02; q.beginPath(); for (let i = 0; i < c.n; i++) q.lineTo(...this.ke(c.x[i], c.z[i])); q.stroke(); } const [mx, mz] = this.ke(L.x[0], L.z[0]); q.save(); q.translate(mx, mz); q.rotate(-L.sudut[0]); q.fillStyle = '#d8232a'; q.fillRect(-P * 0.035, -P * 0.008, P * 0.07, P * 0.016); q.restore(); }
    g.clearRect(0, 0, P, P); g.drawImage(this.lapis, 0, 0); for (const k of this.B.urut.slice().reverse()) { const [x, y] = this.ke(k.x, k.z), n = this.lokal.indexOf(k), r = P * (n >= 0 ? 0.034 : 0.022); g.fillStyle = n >= 0 ? WARNA_PEMAIN[n] : PEMBALAP.find((p) => p.id === k.racer).aksen; g.strokeStyle = n >= 0 ? '#fff' : '#17212b'; g.lineWidth = P * (n >= 0 ? 0.012 : 0.007); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  }
  pesan(k, teks, lama = 1.6, besar) { const i = this.lokal.indexOf(k); if (i < 0 || !this.v) return; const v = this.v[i]; v.pesan.textContent = teks; v.pesan.className = 'pesan' + (besar ? ' besar' : ''); void v.pesan.offsetWidth; v.pesan.classList.add('muncul'); v.pesanT = lama; }

  langkah(dt) {
    if (this.jeda) return; this.waktu += dt; const B = this.B;
    for (const k of this.lokal) if (k.kendali) { baca(k.kendali, k.inp, k.kendali === 'kb1' && !this.lokal.some((q) => q.kendali === 'kb2')); if (k.bantuan && !k.inp.rem) k.inp.gas = Math.max(k.inp.gas, 1); }
    this.sisa += Math.min(dt, 1.2); let n = 0; const mulai = performance.now(); while (this.sisa >= LANGKAH && n++ < 75) { B.langkah(LANGKAH); this.sisa -= LANGKAH; if (performance.now() - mulai > 60) { this.sisa = 0; break; } }
    for (const e of B.kejadian) this.kejadian(e); B.kejadian.length = 0;
    this.D.perbarui(this.waktu, dt); this.E.perbarui(dt);
    if (this.demo) return;
    if (this.konfig.tujuan && !this.umum && B.t > -5) { this.umum = true; for (const k of this.lokal) this.pesan(k, this.konfig.tujuan, 1.7); }
    const d = B.t < 0 ? Math.ceil(-B.t) : 0; if (d !== this.detik) { if (d > 0 && d <= 3) { bunyi('aba'); for (const k of this.lokal) this.pesan(k, String(d), 0.9, true); } else if (d === 0 && this.detik) { bunyi('mulai'); for (const k of this.lokal) this.pesan(k, 'Gaspol!', 1.1, true); } this.detik = d; }
    this.lokal.forEach((k, i) => mesinAtur(i, k, B.kelas.v));
    if (this.wasit && !this.habis) {
      const m = B.kart.filter((k) => k.jenis !== 'bot' || k.eksManusia), sel = m.filter((k) => k.selesai); if (sel.length && this.batas === null) this.batas = B.t + 60;
      const terakhir = Math.max(0, ...sel.map((k) => k.selesai)); if (m.length && (sel.length === m.length ? B.t > terakhir + 3.2 : this.batas !== null && B.t > this.batas)) { this.habis = true; this.saatUsai?.(B.tutup()); }
    }
  }
  kejadian(e) {
    this.E.kejadian(e); if (this.demo) return; const k = e.k, aku = k && k.jenis === 'lokal', b = (n, x) => aku && bunyi(n, x);
    switch (e.jenis) {
      case 'kotak': b('kotak'); break; case 'dapat': b('dapat'); break; case 'rempah': b('rempah'); break; case 'koin': b('koin'); break; case 'pintas': if (aku) { bunyi('pintas'); this.pesan(k, this.L.cabang[e.c]?.def.nama || 'Jalan pintas', 1.4); } break; case 'petak': b(e.jenis2 || (k.lumpur ? 'lumpur' : 'licin')); break; case 'lesat': b('lesat'); break; case 'papan': b('papan'); break; case 'isi': b('isi', e.n); break; case 'gaya': b('gaya'); break;
      case 'kena': b('kena'); if (aku) { getarkan(k.kendali || '', 260); this.saatGetar?.(k.kendali); } break; case 'tangkis': b('tangkis'); break; case 'senggol': if (k.jenis === 'lokal' || e.q.jenis === 'lokal') bunyi('senggol'); break; case 'tembok': b('tembok'); break;
      case 'pakai': if (aku) bunyi({ jamu: 'lesat', jamu3: 'lesat' }[e.item] || e.item); break; case 'getar': if (this.lokal.some((q) => Math.hypot(q.x - e.x, q.z - e.z) < 40)) bunyi('angklung'); break;
      case 'lontar': b('lesat'); break; case 'batuk': b('batuk'); this.pesan(k, 'Terlalu cepat!'); break; case 'angkut': b('angkut'); this.pesan(k, 'Lampion penolong!'); break;
      case 'putaran': if (aku) { bunyi('putaran'); const akhir = e.lap === this.B.putaran - 1; this.pesan(k, akhir ? 'Putaran terakhir!' : `Putaran ${e.lap + 1}`, 1.8); if (akhir) musikCepat(1.13); } break;
      case 'tamat': if (aku) { bunyi('tamat'); this.pesan(k, k.pos === 1 ? 'Juara 1!' : `Posisi ${k.pos}`, 60); } break;
    }
  }

  kamera(i, dt, asp) {
    const q = this.kam[i], B = this.B, c = q.c; let k = this.lokal[i] || B.kart[0]; c.aspect = asp; const vf = asp > 2.5 ? 45 : asp > 2 ? 54 : asp < 0.8 ? 84 : 63;
    if (this.konfig.pemandangan) { const L = this.L, s = L.panjang * 0.955 + this.waktu * 6, a = L.titikDi(s, 2.5), d = L.titikDi(s + 30, -1); c.position.set(a.x, a.y + 4.6 + Math.sin(this.waktu * 0.4) * 0.4, a.z); c.fov = asp < 1 ? 74 : 56; c.lookAt(d.x, d.y + 2.6, d.z); c.updateProjectionMatrix(); return; }
    if (this.demo || this.hasil) { this.kamT -= dt; if (this.kamT <= 0) { this.kamT = 8; this.sorotan = (this.sorotan + 3) % B.kart.length; q.a = null; } k = this.hasil ? B.urut[0] : B.kart[this.sorotan]; const t = this.waktu * 0.22, g = this.hasil ? t : k.arah + 2.55 + Math.sin(t) * 0.75, j = this.hasil ? 7.5 : 8.2; const x = k.x + Math.sin(g) * j, z = k.z + Math.cos(g) * j, y = k.y + (this.hasil ? 2.6 : 2.5); if (q.a === null) { c.position.set(x, y, z); q.a = 0; } else c.position.lerp(_v.set(x, y, z), 1 - Math.exp(-7 * dt)); c.fov = 52; const geser = asp > 1.2 ? 2.2 : 0; c.lookAt(k.x + Math.cos(g) * geser, k.y + 1.1, k.z - Math.sin(g) * geser); c.updateProjectionMatrix(); return; }
    const awal = B.t < -3.05 ? jepit((-3.05 - B.t) / 2.1, 0, 1) : 0, puas = k.selesai ? jepit((B.t - k.selesai) * 0.7, 0, 1) : 0;
    if (q.a === null) { q.a = k.arah; q.y = k.y; } q.a += beda(q.a, k.arah - (k.putarT > 0 ? 0 : k.serong * 0.16)) * (1 - Math.exp(-(k.drift ? 5 : 7.5) * dt)); q.y = redam(q.y, k.y, k.darat ? 12 : 7, dt);
    const s = awal * awal * (3 - 2 * awal), a = q.a + s * 2.4 + puas * (2.6 + (B.t - k.selesai) * 0.12), j = 5.5 + s * 5 + (k.dorongT > 0 ? 0.55 : 0) + puas * 0.8, t = 2.55 + s * 2.6 - puas * 0.5;
    c.position.set(k.x - Math.sin(a) * j, q.y + t, k.z - Math.cos(a) * j); q.fov = redam(q.fov, vf * (k.dorongT > 0 || k.layangT > 0 ? 1.17 : 1), 6, dt); c.fov = q.fov; const d = 4.5 * (1 - s) * (1 - puas); c.lookAt(k.x + Math.sin(q.a) * d, q.y + 1.15, k.z + Math.cos(q.a) * d); c.updateProjectionMatrix();
  }
  hudPerbarui(dt) {
    const B = this.B;
    this.lokal.forEach((k, i) => {
      const v = this.v[i], l = v.lama, set = (n, x, f) => { if (l[n] !== x) { l[n] = x; f(x); } };
      set('pos', k.pos, (x) => { v.pos.replaceChildren(String(x), el('small', {}, '/' + B.kart.length)); v.pos.classList.remove('naik'); void v.pos.offsetWidth; v.pos.classList.add('naik'); });
      set('lap', Math.min(k.putaran + 1, B.putaran) + '|' + (k.selesai ? k.selesai : Math.max(0, Math.floor(B.t * 10) / 10)), () => v.lap.replaceChildren(el('b', {}, `${Math.min(k.putaran + 1, B.putaran)}/${B.putaran}`), el('div', {}, waktu(k.selesai || Math.max(0, B.t))), this.batas !== null && !k.selesai ? el('div', {}, `Sisa ${Math.max(0, Math.ceil(this.batas - B.t))} dtk`) : ''));
      let it = k.item; if (k.undiT > 0) { const n = Object.keys(ITEM); it = n[Math.floor(k.undiT * 11) % n.length]; if (l.it !== it) bunyi('undi'); } set('it', it, (x) => { v.ik.hidden = !x; if (x) v.ik.src = this.gambarIkon[x]; }); set('ad', !!k.item + '|' + (k.undiT > 0), () => (v.slot.className = 'slot' + (k.item ? '' : ' kosong') + (k.undiT > 0 ? ' undi' : ''))); set('jm', k.itemN > 1 ? k.itemN : '', (x) => (v.jml.textContent = x));
      set('bu', k.rempah, (x) => (v.bum.textContent = x)); set('ko', k.koin, (x) => (v.koi.textContent = x)); set('kb', k.asapT > 0, (x) => (v.kabut.style.opacity = x ? 0.9 : 0)); set('kc', k.dorongT > 0.15 || k.layangT > 0, (x) => (v.kencang.style.opacity = x ? 0.75 : 0));
      if (k.balik > 0.7 && !k.selesai) { if (!l.balik) this.pesan(k, 'Putar balik!', 9); l.balik = true; } else if (l.balik) { l.balik = false; v.pesan.textContent = ''; }
      if (v.pesanT > 0) { v.pesanT -= dt; if (v.pesanT <= 0) v.pesan.textContent = ''; }
    });
    this.hudT = (this.hudT || 0) - dt; if (this.hudT <= 0) { this.hudT = 0.12; this.gambarPeta(); if (this.urutanEl.style.display !== 'none') { const s = B.urut.map((k) => k.id).join(); if (s !== this.urutS) { this.urutS = s; this.urutanEl.replaceChildren(...B.urut.map((k) => { const n = this.lokal.indexOf(k); return el('div', { gaya: { '--w': n >= 0 ? WARNA_PEMAIN[n] : 'transparent' } }, String(k.pos), el('img', { src: this.gambarIkon[k.racer], alt: '' }), el('span', {}, k.nama)); })); } } }
  }
  gambar(W, H, dt) {
    const R = this.R; if (!this.demo && !this.hasil) { this.tata(W, H); this.hudPerbarui(dt); }
    const b = this.bagi(W, H); R.setScissorTest(true); this.E.titik.material.uniforms.h.value = b[0][3] * R.getPixelRatio() * 0.9;
    b.forEach(([x, y, w, h], i) => { this.kamera(i, dt, w / h); R.setViewport(x, H - y - h, w, h); R.setScissor(x, H - y - h, w, h); const j = this.B.kart.indexOf(this.lokal[i]); const kp = this.kam[i].c.position; this.label.forEach((l, q) => { if (l) { const k = this.B.kart[q], d = Math.hypot(k.x - kp.x, k.z - kp.z); l.visible = !this.hasil && q !== j && d > 7.5 && d < 90; const u = jepit(d / 17, 0.75, 2.2); l.scale.set(3 * u, 0.75 * u, 1); } }); R.render(this.S, this.kam[i].c); });
    if (b.length === 3) { R.setViewport(W / 2, 0, W / 2, H / 2); R.setScissor(W / 2, 0, W / 2, H / 2); R.setClearColor('#0f4f4b', 1); R.clear(); }
  }
  tampilHasil() { this.hasil = true; this.E.hindari = this.kam[0].c.position; this.kamT = 1e9; this.kam[0].a = null; mesinHenti(); if (this.hudEl) { this.hudEl.hidden = true; this.hudEl.replaceChildren(); } }
  buang() { mesinHenti(); if (this.hudEl) { this.hudEl.hidden = true; this.hudEl.replaceChildren(); } this.D.buang(); this.E.cah.dispose(); this.S.clear(); }
}
const _v = new THREE.Vector3();
