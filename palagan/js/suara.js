// Musik gamelan gelap dan efek suara, semuanya disintesis di peramban (tanpa berkas audio).
(() => {
const A = window.SUARA = { musik: true, efek: true };
let C = null, induk, bMusik, bEfek, gema, jadwal = null, lagu = null, langkah = 0, waktu = 0;
try { const s = JSON.parse(localStorage.getItem('palagan-suara') || '{}'); if (s.musik === false) A.musik = false; if (s.efek === false) A.efek = false; } catch (e) { /* bawaan */ }
const simpan = () => { try { localStorage.setItem('palagan-suara', JSON.stringify({ musik: A.musik, efek: A.efek })); } catch (e) { /* abaikan */ } };
const siap = () => {
  if (C) return true; const K = window.AudioContext || window.webkitAudioContext; if (!K) return false;
  C = new K(); induk = C.createDynamicsCompressor(); induk.threshold.value = -16; induk.connect(C.destination);
  bMusik = C.createGain(); bMusik.gain.value = 0.34; bMusik.connect(induk); bEfek = C.createGain(); bEfek.gain.value = 0.6; bEfek.connect(induk);
  gema = C.createConvolver(); const n = C.sampleRate * 2.4, b = C.createBuffer(2, n, C.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } gema.buffer = b; const g = C.createGain(); g.gain.value = 0.3; gema.connect(g); g.connect(bMusik); return true;
};
// laras pelog (perkiraan sen dari nada 1)
const PELOG = [0, 120, 270, 540, 670, 785, 950], nada = (i, dasar = 146.8) => { const o = Math.floor(i / 7); return dasar * Math.pow(2, o + PELOG[((i % 7) + 7) % 7] / 1200); };
const amplop = (t, a, puncak, d, ke) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(puncak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); ke.forEach((k) => g.connect(k)); return g; };
const osi = (tipe, f, t, d, tujuan) => { const x = C.createOscillator(); x.type = tipe; x.frequency.setValueAtTime(f, t); x.connect(tujuan); x.start(t); x.stop(t + d + 0.1); return x; };
const saron = (f, t, v = 0.2, d = 1.1) => { [[1, 1, 1], [2.74, 0.36, 0.45], [5.38, 0.16, 0.2]].forEach(([k, a, l]) => osi('sine', f * k, t, d * l, amplop(t, 0.003, v * a, d * l, [bMusik, gema]))); };
const gong = (f, t, v = 0.5) => { [[1, 1, 5], [1.012, 0.7, 4.6], [1.52, 0.3, 2.6], [2.04, 0.24, 2], [2.71, 0.12, 1.2]].forEach(([k, a, d]) => osi('sine', f * k, t, d, amplop(t, 0.02, v * a, d, [bMusik, gema]))); };
const derau = (t, d, f, q, v, tujuan, jenis = 'bandpass') => { const n = Math.max(1, C.sampleRate * d), b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = C.createBufferSource(); s.buffer = b; const l = C.createBiquadFilter(); l.type = jenis; l.frequency.setValueAtTime(f, t); l.Q.value = q; s.connect(l); l.connect(amplop(t, 0.004, v, d, tujuan)); s.start(t); return l; };
const kendang = (t, dalam, v = 0.4) => { const g = amplop(t, 0.002, v, dalam ? 0.34 : 0.14, [bMusik]); const x = osi('sine', dalam ? 128 : 260, t, 0.4, g); x.frequency.exponentialRampToValueAtTime(dalam ? 62 : 180, t + 0.12); derau(t, 0.03, dalam ? 500 : 1800, 0.8, v * 0.4, [bMusik]); };
const gesek = (F, t, d, v = 0.05) => { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(900, t + d * 0.5); l.frequency.linearRampToValueAtTime(380, t + d); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d); l.connect(g); g.connect(bMusik); g.connect(gema); F.forEach((f) => [-4, 5].forEach((c) => { const x = osi('sawtooth', f, t, d, l); x.detune.value = c; })); };
// tiap lagu: ketuk per menit, balungan (nada pokok), pola kendang, kepadatan saron
const LAGU = {
  judul:  { t: 66, b: [0, 4, 3, 4, 2, 3, 1, 0, 0, 4, 6, 4, 3, 1, 2, 0], k: 'D...t...D..t....', rapat: 1, pad: [[0, 4], [2, 6], [1, 4], [0, 3]] },
  peta:   { t: 84, b: [0, 2, 3, 4, 3, 2, 1, 2, 4, 6, 4, 3, 2, 1, 2, 0], k: 'D..tD.t.D..tt.t.', rapat: 2, pad: [[0, 4], [3, 6], [4, 1], [2, 0]] },
  tempur: { t: 126, b: [0, 0, 3, 4, 0, 6, 4, 3, 1, 1, 4, 3, 2, 3, 1, 0], k: 'D.tDt.D.D.tDtttt', rapat: 4, pad: [[0, 3], [1, 4], [0, 4], [6, 3]], tegang: 1 },
  bos:    { t: 138, b: [0, 1, 0, 6, 4, 3, 1, 0, 0, 1, 3, 4, 6, 4, 3, 1], k: 'DDtDt.DtDDtDtttt', rapat: 4, pad: [[0, 1], [6, 3], [0, 4], [1, 4]], tegang: 1, turun: 0.84 },
};
const mainkan = () => {
  const L = LAGU[lagu], k = 60 / L.t / 2, dasar = 146.8 * (L.turun || 1);
  while (waktu < C.currentTime + 0.35) {
    const i = langkah % 32, bar = Math.floor(langkah / 32), n = L.b[(i >> 1) % 16], v = L.tegang ? 0.12 : 0.15;
    if (i === 0) { gong(dasar / 2.02 * (bar % 2 ? 0.9 : 1) / (L.tegang ? 1 : 1.2), waktu, 0.42); } else if (i === 16) gong(dasar * 0.75, waktu, 0.18);
    if (i % 8 === 0) gesek(L.pad[(i / 8) % 4].map((x) => nada(x, dasar / 2)), waktu, k * 8.6, L.tegang ? 0.075 : 0.06);
    if (i % 2 === 0) saron(nada(n, dasar), waktu, v, 1.5);
    if (L.rapat >= 2 && i % 2 === 1 && (bar % 4 !== 3 || L.tegang)) saron(nada(n + ((i >> 1) % 2 ? 2 : 1), dasar * 2), waktu, v * 0.42, 0.5);
    if (L.rapat >= 4) { saron(nada(n + [0, 2, 1, 3][i % 4], dasar * 2), waktu + (i % 2 ? 0 : k / 2), v * 0.34, 0.3); if (bar % 2) saron(nada(L.b[((i >> 1) + 4) % 16], dasar * 2), waktu, v * 0.3, 0.6); }
    const d = L.k[i % 16]; if (d === 'D') kendang(waktu, 1, L.tegang ? 0.5 : 0.26); else if (d === 't') kendang(waktu, 0, L.tegang ? 0.26 : 0.13);
    langkah++; waktu += k;
  }
};
A.lagu = (n) => { if (n === lagu && jadwal) return; lagu = n; if (!A.musik || !n) { clearInterval(jadwal); jadwal = null; return; } if (!C) return; langkah = 0; waktu = C.currentTime + 0.12; clearInterval(jadwal); jadwal = setInterval(mainkan, 90); };
A.bangun = () => { if (!siap()) return; if (C.state === 'suspended') C.resume(); if (lagu && !jadwal && A.musik) { const l = lagu; lagu = null; A.lagu(l); } };
A.atur = (apa, v) => { A[apa] = v; simpan(); if (apa === 'musik') { const l = lagu; lagu = null; if (v) { A.bangun(); A.lagu(l); } else { clearInterval(jadwal); jadwal = null; lagu = l; } } };
document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) { C.suspend(); } else { C.resume().then(() => { waktu = Math.max(waktu, C.currentTime + 0.1); }).catch(() => {}); } });
const E = {
  klik: (t) => osi('sine', 620, t, 0.05, amplop(t, 0.002, 0.16, 0.05, [bEfek])),
  pilih: (t) => { [0, 3].forEach((n, i) => osi('sine', nada(n + 7), t + i * 0.05, 0.2, amplop(t + i * 0.05, 0.003, 0.18, 0.2, [bEfek]))); },
  langkah: (t) => derau(t, 0.07, 420, 1, 0.25, [bEfek]),
  tebas: (t) => { const l = derau(t, 0.2, 4200, 1.4, 0.5, [bEfek]); l.frequency.exponentialRampToValueAtTime(900, t + 0.18); osi('triangle', 1700, t + 0.05, 0.16, amplop(t + 0.05, 0.002, 0.1, 0.16, [bEfek])); },
  panah: (t) => { const l = derau(t, 0.24, 1200, 3, 0.4, [bEfek]); l.frequency.exponentialRampToValueAtTime(5200, t + 0.2); },
  kena: (t) => { const x = osi('sine', 190, t, 0.2, amplop(t, 0.002, 0.6, 0.18, [bEfek])); x.frequency.exponentialRampToValueAtTime(60, t + 0.15); derau(t, 0.1, 900, 0.7, 0.4, [bEfek]); },
  telak: (t) => { E.kena(t); osi('square', 90, t, 0.3, amplop(t, 0.002, 0.22, 0.3, [bEfek])); derau(t, 0.3, 2600, 0.6, 0.35, [bEfek]); },
  api: (t) => { const l = derau(t, 0.6, 300, 0.7, 0.7, [bEfek], 'lowpass'); l.frequency.linearRampToValueAtTime(2200, t + 0.25); l.frequency.linearRampToValueAtTime(200, t + 0.6); },
  air: (t) => { [0, 0.07, 0.15, 0.22].forEach((d, i) => { const x = osi('sine', 380 + i * 130, t + d, 0.2, amplop(t + d, 0.004, 0.2, 0.2, [bEfek])); x.frequency.exponentialRampToValueAtTime(900 + i * 160, t + d + 0.16); }); derau(t, 0.5, 700, 0.6, 0.3, [bEfek], 'lowpass'); },
  angin: (t) => { const l = derau(t, 0.6, 600, 5, 0.6, [bEfek]); l.frequency.exponentialRampToValueAtTime(3200, t + 0.3); l.frequency.exponentialRampToValueAtTime(500, t + 0.6); },
  bumi: (t) => { [0, 0.09, 0.2].forEach((d) => { const x = osi('sine', 110, t + d, 0.3, amplop(t + d, 0.003, 0.55, 0.26, [bEfek])); x.frequency.exponentialRampToValueAtTime(38, t + d + 0.22); derau(t + d, 0.16, 260, 0.7, 0.5, [bEfek], 'lowpass'); }); },
  surya: (t) => [7, 9, 11, 14].forEach((n, i) => osi('sine', nada(n), t + i * 0.06, 0.6, amplop(t + i * 0.06, 0.004, 0.16, 0.6, [bEfek]))),
  kala: (t) => { const x = osi('sawtooth', 160, t, 0.7, amplop(t, 0.05, 0.22, 0.6, [bEfek])); x.frequency.exponentialRampToValueAtTime(42, t + 0.6); derau(t, 0.6, 240, 2, 0.5, [bEfek]); },
  sembuh: (t) => [4, 7, 9, 11].forEach((n, i) => osi('sine', nada(n, 220), t + i * 0.08, 0.5, amplop(t + i * 0.08, 0.01, 0.14, 0.5, [bEfek]))),
  efek: (t) => { const x = osi('triangle', 300, t, 0.3, amplop(t, 0.01, 0.2, 0.3, [bEfek])); x.frequency.linearRampToValueAtTime(520, t + 0.25); },
  tumbang: (t) => { const x = osi('sawtooth', 220, t, 0.6, amplop(t, 0.01, 0.16, 0.55, [bEfek])); x.frequency.exponentialRampToValueAtTime(50, t + 0.55); derau(t + 0.1, 0.4, 320, 0.8, 0.4, [bEfek], 'lowpass'); },
  giliran: (t) => { [[1, 1], [1.5, 0.4], [2.7, 0.16]].forEach(([k, a]) => osi('sine', 196 * k, t, 1.2, amplop(t, 0.006, 0.28 * a, 1.1, [bEfek]))); },
  lawan: (t) => { [[1, 1], [1.5, 0.4], [2.7, 0.16]].forEach(([k, a]) => osi('sine', 98 * k, t, 1.4, amplop(t, 0.006, 0.4 * a, 1.3, [bEfek]))); },
  naik: (t) => [0, 2, 4, 7, 9].forEach((n, i) => osi('triangle', nada(n, 293), t + i * 0.09, 0.4, amplop(t + i * 0.09, 0.005, 0.18, 0.4, [bEfek]))),
  menang: (t) => { [0, 4, 7, 4, 7, 11].forEach((n, i) => osi('triangle', nada(n, 220), t + i * 0.14, 0.7, amplop(t + i * 0.14, 0.006, 0.2, 0.7, [bEfek]))); osi('sine', 73, t + 0.84, 3, amplop(t + 0.84, 0.02, 0.5, 3, [bEfek])); },
  kalah: (t) => { [7, 4, 3, 1, 0].forEach((n, i) => osi('triangle', nada(n, 146), t + i * 0.24, 0.8, amplop(t + i * 0.24, 0.01, 0.18, 0.8, [bEfek]))); },
};
A.bunyi = (n) => { if (!A.efek || !C || C.state !== 'running' || !E[n]) return; E[n](C.currentTime + 0.005); };
})();
