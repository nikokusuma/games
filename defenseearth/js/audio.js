// Efek suara sintetis (Web Audio), tidak perlu file suara
let ctx = null, master = null, aktif = true, bufBising = null;
const terakhir = {};

export function siapkanAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    bufBising = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bufBising.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}
export function aturSuara(on) { aktif = on; }
export const suaraAktif = () => aktif;

function osc(tipe, f0, f1, dur, vol, mulai = 0) {
  const t = ctx.currentTime + mulai;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipe; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function bising(dur, vol, filter = 'lowpass', f0 = 2000, f1 = 200, mulai = 0) {
  const t = ctx.currentTime + mulai;
  const s = ctx.createBufferSource(); s.buffer = bufBising;
  const fl = ctx.createBiquadFilter(); fl.type = filter; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

export function suara(nama) {
  if (!ctx || !aktif) return;
  const sekarang = performance.now();
  const jeda = { laser: 60, kena: 70, tebas: 50, api: 90, pukul: 60, ledak: 60, plasma: 90, menara: 200 }[nama] || 0;
  if (jeda && terakhir[nama] && sekarang - terakhir[nama] < jeda) return;
  terakhir[nama] = sekarang;
  switch (nama) {
    case 'laser': osc('square', 1400, 260, 0.13, 0.05); osc('sawtooth', 700, 180, 0.12, 0.03); break;
    case 'sinar': osc('sawtooth', 220, 180, 0.22, 0.05); bising(0.2, 0.05, 'bandpass', 1800, 1200); break;
    case 'tebas': bising(0.09, 0.12, 'highpass', 3000, 6000); osc('triangle', 900, 1500, 0.07, 0.04); break;
    case 'gigit': osc('sine', 160, 50, 0.22, 0.25); bising(0.1, 0.12, 'lowpass', 1200, 300); break;
    case 'pukul': osc('sine', 130, 45, 0.16, 0.25); bising(0.07, 0.12, 'lowpass', 900, 200); break;
    case 'tendang': osc('sine', 110, 35, 0.25, 0.3); bising(0.12, 0.15, 'lowpass', 900, 150); break;
    case 'api': bising(0.3, 0.12, 'lowpass', 1400, 400); break;
    case 'lesat': bising(0.2, 0.1, 'bandpass', 800, 4000); osc('sine', 300, 1200, 0.18, 0.06); break;
    case 'ubah': osc('sawtooth', 120, 900, 1.6, 0.05); osc('square', 60, 240, 1.6, 0.03); break;
    case 'kena': osc('square', 220, 90, 0.15, 0.07); break;
    case 'plasma': osc('sine', 600, 300, 0.12, 0.04); break;
    case 'ledak': bising(0.55, 0.3, 'lowpass', 1800, 60); osc('sine', 90, 30, 0.4, 0.25); break;
    case 'ledakBesar': bising(1.1, 0.4, 'lowpass', 2200, 40); osc('sine', 70, 25, 0.9, 0.35); break;
    case 'menara': osc('triangle', 300, 180, 0.2, 0.06); break;
    case 'ambil': [523, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, 0.12, 0.08, i * 0.06)); break;
    case 'benar': [659, 784, 1046].forEach((f, i) => osc('triangle', f, f, 0.2, 0.1, i * 0.1)); break;
    case 'salah': [392, 330, 262].forEach((f, i) => osc('square', f, f * 0.98, 0.18, 0.05, i * 0.12)); break;
    case 'bos': osc('sawtooth', 90, 55, 1.2, 0.12); osc('square', 45, 40, 1.2, 0.08); bising(1.0, 0.08, 'lowpass', 500, 100); break;
    case 'menang': [523, 659, 784, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, 0.22, 0.09, i * 0.13)); break;
    case 'kalah': [392, 349, 311, 262].forEach((f, i) => osc('sawtooth', f, f * 0.97, 0.35, 0.05, i * 0.22)); break;
    case 'klik': osc('triangle', 800, 900, 0.05, 0.05); break;
    case 'peringatan': osc('square', 880, 880, 0.08, 0.04); osc('square', 660, 660, 0.08, 0.04, 0.1); break;
    case 'beku': osc('sine', 1800, 600, 0.5, 0.06); bising(0.4, 0.06, 'highpass', 5000, 3000); break;
    case 'perisai': osc('sine', 400, 900, 0.35, 0.08); break;
  }
}
