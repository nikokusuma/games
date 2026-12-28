// Suara dan musik asli, seluruhnya dibuat dengan WebAudio (tanpa berkas rekaman).
let ac = null, induk, musikG, efekG, derauB; export const atur = { musik: 0.6, efek: 0.8 };
export function bangun() { // harus dipanggil dari sentuhan/klik pertama
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); const k = ac.createDynamicsCompressor(); k.connect(ac.destination); induk = ac.createGain(); induk.connect(k); musikG = ac.createGain(); efekG = ac.createGain(); musikG.connect(induk); efekG.connect(induk); derauB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = derauB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volume(); }
  if (ac.state === 'suspended') ac.resume();
}
export const volume = () => { if (ac) { musikG.gain.value = atur.musik * 0.42; efekG.gain.value = atur.efek * 0.75; } };
const nada = (f, t, lama, { jenis = 'triangle', v = 0.3, ke, tujuan = efekG, naik = 0.005 } = {}) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = jenis; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + naik); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); o.connect(g).connect(tujuan); o.start(t); o.stop(t + lama + 0.05); };
const desis = (t, lama, { f = 1200, ke, q = 1, v = 0.3, jenis = 'bandpass', tujuan = efekG } = {}) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = derauB; s.loop = true; b.type = jenis; b.frequency.setValueAtTime(f, t); if (ke) b.frequency.exponentialRampToValueAtTime(ke, t + lama); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); s.connect(b).connect(g).connect(tujuan); s.start(t, Math.random() * 0.5); s.stop(t + lama + 0.05); };
const BUNYI = {
  klik: (t) => nada(620, t, 0.07, { v: 0.16, ke: 860 }), ikut: (t) => { nada(520, t, 0.12); nada(780, t + 0.08, 0.2); },
  aba: (t) => { nada(440, t, 0.28, { jenis: 'square', v: 0.13 }); nada(880, t, 0.28, { v: 0.2 }); }, mulai: (t) => { for (const f of [660, 880, 1320]) nada(f, t, 0.75, { jenis: 'square', v: 0.09 }); desis(t, 0.5, { f: 3000, v: 0.12 }); },
  kotak: (t) => [880, 1108, 1320, 1760].forEach((f, i) => nada(f, t + i * 0.045, 0.16, { v: 0.16 })), undi: (t) => nada(980 + Math.random() * 500, t, 0.05, { jenis: 'square', v: 0.045 }), dapat: (t) => { nada(990, t, 0.12, { v: 0.2 }); nada(1485, t + 0.09, 0.26, { v: 0.2 }); },
  koin: (t) => { nada(1568, t, 0.07, { v: 0.1, jenis: 'square' }); nada(2349, t + 0.05, 0.2, { v: 0.11 }); }, lumpur: (t) => desis(t, 0.35, { f: 300, ke: 160, v: 0.5 }), licin: (t) => nada(1500, t, 0.3, { ke: 900, v: 0.08 }), pintas: (t) => [660, 880, 990].forEach((f, i) => nada(f, t + i * 0.06, 0.14, { v: 0.13 })), jatuh: (t) => nada(900, t, 0.7, { ke: 140, v: 0.16 }), buka: (t) => { [523, 659, 784, 1046, 1318].forEach((f, i) => nada(f, t + i * 0.09, 0.5, { v: 0.15 })); desis(t, 0.8, { f: 4000, v: 0.08 }); }, bintang: (t) => { nada(1046, t, 0.35, { v: 0.16 }); nada(1568, t + 0.08, 0.5, { v: 0.14 }); }, bicara: (t, x = 0) => { for (let i = 0; i < 4; i++) nada((260 + x * 34) * (1 + ((i * 7) % 5) * 0.06), t + i * 0.07, 0.07, { jenis: 'triangle', v: 0.1 }); },
  rempah: (t) => { nada(1320, t, 0.08, { v: 0.12 }); nada(1980, t + 0.05, 0.16, { v: 0.12 }); }, lesat: (t) => { desis(t, 0.7, { f: 500, ke: 3600, v: 0.42 }); nada(150, t, 0.5, { jenis: 'sawtooth', ke: 520, v: 0.12 }); }, papan: (t) => { desis(t, 0.5, { f: 800, ke: 4200, v: 0.3 }); nada(300, t, 0.35, { ke: 1200, v: 0.15 }); },
  isi: (t, n) => nada(500 + n * 260, t, 0.14, { v: 0.16, ke: 620 + n * 320 }), lompat: (t) => nada(260, t, 0.13, { ke: 420, v: 0.14 }), gaya: (t) => [660, 990, 1320].forEach((f, i) => nada(f, t + i * 0.05, 0.12, { v: 0.13 })),
  kena: (t) => { desis(t, 0.4, { f: 900, ke: 200, v: 0.5, q: 0.7 }); nada(700, t, 0.7, { ke: 110, jenis: 'sawtooth', v: 0.14 }); }, tangkis: (t) => { nada(1400, t, 0.3, { v: 0.2 }); nada(2100, t, 0.2, { v: 0.12 }); }, senggol: (t) => { desis(t, 0.12, { f: 420, v: 0.45 }); nada(130, t, 0.14, { ke: 70, v: 0.3 }); }, tembok: (t) => { desis(t, 0.18, { f: 260, v: 0.5 }); nada(95, t, 0.2, { ke: 50, v: 0.35 }); },
  durian: (t) => nada(330, t, 0.2, { ke: 150, v: 0.22 }), takraw: (t) => { desis(t, 0.3, { f: 700, ke: 1800, v: 0.3 }); nada(420, t, 0.22, { ke: 760, v: 0.15 }); }, sate: (t) => desis(t, 1.3, { f: 5200, v: 0.18, jenis: 'highpass' }), payung: (t) => { desis(t, 0.16, { f: 1500, v: 0.25 }); nada(520, t, 0.25, { ke: 900, v: 0.16 }); },
  angklung: (t) => { for (let i = 0; i < 9; i++) for (const f of [784, 1175]) nada(f, t + i * 0.055, 0.2, { v: 0.12, jenis: 'triangle' }); }, layang: (t) => { desis(t, 1.6, { f: 500, ke: 2600, v: 0.35, q: 2 }); [523, 659, 784, 1046].forEach((f, i) => nada(f, t + i * 0.09, 0.4, { v: 0.12 })); },
  putaran: (t) => [784, 988, 1175].forEach((f, i) => nada(f, t + i * 0.1, 0.25, { v: 0.17, jenis: 'square' })), tamat: (t) => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => nada(f, t + i * 0.12, 0.36, { v: 0.15, jenis: 'square' })), angkut: (t) => nada(300, t, 0.6, { ke: 900, v: 0.14 }), batuk: (t) => { for (let i = 0; i < 4; i++) desis(t + i * 0.13, 0.09, { f: 200, v: 0.5 }); },
};
export const bunyi = (n, x) => { if (ac && ac.state === 'running' && BUNYI[n]) BUNYI[n](ac.currentTime, x); };

// ---------- mesin gokart ----------
let mesin = [];
export function mesinMulai(n) { mesinHenti(); if (!ac) return; for (let i = 0; i < n; i++) { const a = ac.createOscillator(), b = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.createBufferSource(), sg = ac.createGain(), sf = ac.createBiquadFilter(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g).connect(efekG); s.buffer = derauB; s.loop = true; sf.type = 'bandpass'; sf.frequency.value = 1700; sf.Q.value = 3; sg.gain.value = 0; s.connect(sf).connect(sg).connect(efekG); a.start(); b.start(); s.start(); mesin.push({ a, b, f, g, s, sg }); } }
export function mesinAtur(i, k, kelasV) { const m = mesin[i]; if (!m || !ac) return; const t = ac.currentTime, r = Math.abs(k.v) / kelasV, gigi = r < 0.35 ? r / 0.35 : r < 0.7 ? 0.45 + (r - 0.35) / 0.35 * 0.55 : 0.6 + (r - 0.7) * 0.9, f = 46 + gigi * 72 + (k.dorongT > 0 ? 26 : 0); m.a.frequency.setTargetAtTime(f, t, 0.05); m.b.frequency.setTargetAtTime(f * 0.502, t, 0.05); m.f.frequency.setTargetAtTime(260 + r * 900, t, 0.08); m.g.gain.setTargetAtTime((0.045 + r * 0.05) / Math.sqrt(mesin.length), t, 0.1); m.sg.gain.setTargetAtTime(k.drift && k.darat ? 0.07 : 0, t, 0.05); }
export function mesinHenti() { for (const m of mesin) { m.g.gain.value = 0; for (const o of [m.a, m.b, m.s]) o.stop(); } mesin = []; }

// ---------- musik ----------
// Angka = derajat tangga nada; '.' = diam. Melodi ditulis khusus untuk game ini.
const SLENDRO = [0, 2, 5, 7, 9], PELOG = [0, 1, 5, 7, 8], MAYOR5 = [0, 2, 4, 7, 9];
const LAGU = {
  judul: { bpm: 112, dasar: 57, skala: MAYOR5, a: '4.2.1.2.4...5.4.|2.1.0.1.2.4.2...|4.2.4.5.7...5.4.|5.4.2.1.0...0...', b: '7.5.4.5.7.9.7...|5.4.2.4.5...4.2.', bas: '0...0...3...3...|2...2...0.0.1.1.', dr: 'x..ox.x.x..ox.oo' },
  pantai: { bpm: 126, dasar: 60, skala: MAYOR5, a: '2..2.4..5.4.2.1.|0..0.1..2.......|2..2.4..5.7.5.4.|5..4.2..1.......', b: '7..7.5..4.5.7.9.|7..5.4..5.......|4..4.2..1.2.4.5.|4..2.1..0.......', bas: '0..0..0.3..3..3.|2..2..2.0..0.1.1', dr: 'x.s.o.s.x.sxo.s.' },
  sawah: { bpm: 122, dasar: 62, skala: SLENDRO, a: '0.1.2.4.2.1.2...|4.5.4.2.1...0.1.|2.4.5.7.5.4.5...|4.2.1.2.0.......', b: '5.5.4.5.7...5.4.|2.2.1.2.4...2.1.|5.5.7.9.7.5.4.2.|1.2.4.2.0.......', bas: '0...2...3...2...|0...4...3.2.1...', dr: 'x..sx.o.x.s.x.oo' },
  kaldera: { bpm: 138, dasar: 52, skala: PELOG, a: '5.5.6.5.3.2.3...|2.3.5.3.2.1.0...|5.5.6.8.6.5.3...|2.1.2.3.1...0...', b: '8.8.6.8.a...8.6.|5.6.5.3.2.3.5...|8.8.6.5.6.5.3.2.|3.2.1.0.1.......', bas: '0.0.0.0.0.0.1.1.|0.0.0.0.3.3.1.1.', dr: 'x.xxo.x.x.xxo.oo' },
  kota: { bpm: 130, dasar: 57, skala: MAYOR5, a: '.4.4.5.7..5.4.2.|.1.1.2.4..2.....|.4.4.5.7..9.7.5.|.4.5.4.2..0.....', b: '9..9..7.9.a.9.7.|5..5..4.5.7.....|9..9..7.5.4.5.7.|5..4..2.1.......', bas: '0.00..0.4.44..4.|3.33..3.2.2.1.1.', dr: 'x.s.o.sxx.s.o.ss' },
  cerita: { bpm: 84, dasar: 57, skala: MAYOR5, a: '4...2...1...2...|4...5...4.......|2...1...0...1...|2...........0...', b: '7...5...4...5...|4...2...1.......', bas: '0.......3.......|2.......0.......', dr: '................' },
  bakau: { bpm: 116, dasar: 59, skala: SLENDRO, a: '0..2..4.2..1..0.|2..4..5.4.......|0..2..4.5..4..2.|1..2..0.........', b: '5..5..7.5..4..2.|4..4..5.4.......', bas: '0..0..2.2..1..0.|3..3..2.0.......', dr: 'x..s..o.x..s.oo.' },
  airterjun: { bpm: 128, dasar: 62, skala: MAYOR5, a: '0.2.4.5.7...5.4.|2.4.5.4.2.......|0.2.4.5.7...9.7.|5.4.2.4.5.......', b: '9.7.5.7.9...a.9.|7.5.4.2.4.......', bas: '0...0...3...3...|2...2...4...0...', dr: 'x.s.o.s.x.s.o.oo' },
  candi: { bpm: 124, dasar: 55, skala: PELOG, a: '2...3.5.3.2.0...|2...3.5.6.5.3...|5.5.3.2.3...2.0.|1.2.3.1.0.......', b: '7...6.5.6...5.3.|5...3.2.3...1.0.', bas: '0.0...0.2...2...|3.3...3.1...0...', dr: 'x..ox..ox.x.o.oo' },
  karst: { bpm: 132, dasar: 60, skala: MAYOR5, a: '4.4.5.4.2...4.5.|7...5.4.5.......|4.4.5.4.2...1.2.|4...2.1.0.......', b: '9.9.a.9.7...5.7.|9...7.5.7.......', bas: '0..00..03..33..3|2..22..24..40..0', dr: 'x.s.o.s.xxs.o.s.' },
  apibiru: { bpm: 126, dasar: 50, skala: PELOG, a: '0.....1.3...5...|6.5.3.......1...|0.....1.3...6...|5.3.1.0.........', b: '8...6.5.6.......|5...3.1.3.......', bas: '0.0.0.0.1.1.1.1.|3.3.3.3.0.0.0.0.', dr: 'x...o.x.x..xo...' },
  savana: { bpm: 136, dasar: 58, skala: SLENDRO, a: '2.2.4.2.5.4.2.1.|2...0...........|2.2.4.2.5.7.5.4.|5...4...........', b: '7.7.9.7.5.4.5.7.|5.4.2.4.2.......', bas: '0.00.0.02.22.2.2|1.11.1.10.00.0.0', dr: 'x.xxo.x.x.xxo.xo' },
  pelabuhan: { bpm: 118, dasar: 56, skala: MAYOR5, a: '.2.2..4..5.4.2..|.1.1..2..4......|.2.2..4..5.7.5..|.4.2..1..0......', b: '.7.7..9..7.5.4..|.5.4..2..4......', bas: '0..0.0..3..3.3..|2..2.2..1..1.1..', dr: 'x.s.os.xx.s.os.s' },
  gua: { bpm: 120, dasar: 52, skala: SLENDRO, a: '0...4...2...5...|4...7...5.......|0...4...2...5...|7...5...4.......', b: '9...7...a...9...|7...5...7.......', bas: '0.....0.2.....2.|1.....1.0.....0.', dr: 'x...s...o...s.s.' },
  salju: { bpm: 134, dasar: 64, skala: MAYOR5, a: '7.5.4.5.7.5.4...|5.4.2.4.5.......|7.5.4.5.7.9.7...|5.4.2.1.0.......', b: 'a.9.7.9.a.9.7...|9.7.5.7.5.......', bas: '0...4...3...4...|2...4...0...0...', dr: 'x.s.o.s.x.s.o.ss' },
  awan: { bpm: 140, dasar: 61, skala: MAYOR5, a: '0..2..4..5..7...|9..7..5..7......|0..2..4..5..7...|5..4..2..4......', b: 'c..b..9..b..9...|7..9..7..5......', bas: '0..0..0.3..3..3.|4..4..4.2..2..2.', dr: 'x.ss.sx.ss.sx.oo' },
  menara: { bpm: 144, dasar: 49, skala: PELOG, a: '0.0.3.0.1.0.5.3.|0.0.3.0.6.5.3.1.|0.0.3.0.1.0.5.6.|8.6.5.3.1...0...', b: 'a.8.6.8.a.b.a.8.|6.5.6.8.6...5.3.', bas: '0.000.000.000.00|1.111.113.330.00', dr: 'x.xxoxx.x.xxoxoo' },
};
let lagu = null, jam = null, langkah = 0, nanti = 0, cepat = 1;
const f = (m) => 440 * Math.pow(2, (m - 69) / 12), der = (l, d) => l.dasar + l.skala[d % 5] + 12 * Math.floor(d / 5);
function gong(m, t, v, lama = 0.9) { for (const [k, a] of [[1, 1], [2.01, 0.5], [2.76, 0.28], [5.4, 0.1]]) nada(f(m) * k, t, lama / Math.sqrt(k), { jenis: 'sine', v: v * a, tujuan: musikG, naik: 0.003 }); }
function ketuk() {
  if (!lagu || !ac) return; if (nanti < ac.currentTime - 0.3) nanti = ac.currentTime + 0.05;
  while (nanti < ac.currentTime + 0.22) {
    const l = lagu, i = langkah % 16, bar = Math.floor(langkah / 16), bag = Math.floor(bar / 4) % 4, mel = (bag === 2 ? l.b : l.a).split('|'), t = nanti, n = 60 / (l.bpm * cepat) / 4, c = mel[bar % mel.length][i], bs = l.bas.split('|'), b = bs[bar % bs.length][i];
    if (c !== '.') { const d = parseInt(c, 16), m = der(l, d); gong(m + 12, t, 0.2, 0.7); nada(f(m), t, n * 2.4, { jenis: 'triangle', v: 0.17, tujuan: musikG }); if (bag === 1 || bag === 3) nada(f(der(l, d + 2)), t, n * 2, { jenis: 'triangle', v: 0.07, tujuan: musikG }); }
    if (b !== '.') { const m = der(l, +b) - 24; nada(f(m), t, n * 2.2, { jenis: 'triangle', v: 0.42, tujuan: musikG }); nada(f(m), t, n * 1.2, { jenis: 'square', v: 0.05, tujuan: musikG }); }
    if (i % 2 === 1 && bag !== 0) { const d = [0, 2, 4, 2][(i >> 1) % 4] + +(bs[bar % bs.length].slice(0, i + 1).replace(/\./g, '').slice(-1) || 0); nada(f(der(l, d) + 12), t, n * 0.9, { jenis: 'square', v: 0.028, tujuan: musikG }); }
    const q = l.dr[i]; if (q === 'x') { nada(150, t, 0.16, { ke: 48, jenis: 'sine', v: 0.6, tujuan: musikG }); } else if (q === 'o') { nada(260, t, 0.13, { ke: 150, jenis: 'sine', v: 0.35, tujuan: musikG }); desis(t, 0.11, { f: 1900, v: 0.2, tujuan: musikG }); } else if (q === 's') desis(t, 0.04, { f: 7500, v: 0.11, jenis: 'highpass', tujuan: musikG });
    if (i === 0 && bar % 4 === 0) gong(l.dasar - 24, t, 0.5, 2.6);
    langkah++; nanti += n;
  }
}
export function musik(n) { if (!ac) { musik.tunda = n; return; } if (lagu === LAGU[n]) return; lagu = LAGU[n] || null; langkah = 0; cepat = 1; nanti = ac.currentTime + 0.12; clearInterval(jam); if (lagu) jam = setInterval(ketuk, 60); }
export const musikCepat = (v) => { cepat = v; };
