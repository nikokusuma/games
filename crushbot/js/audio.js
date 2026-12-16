// Efek suara sintetis (Web Audio), tidak perlu file suara.
let ctx = null, master = null, aktif = true, bufBising = null, mesin = null;
const terakhir = {};

export function siapkanAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = aktif ? 0.5 : 0; master.connect(ctx.destination);
    bufBising = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bufBising.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}
export function aturSuara(on) { aktif = on; if (master) master.gain.value = on ? 0.5 : 0; }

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

export function suara(nama, kuat = 1) {
  if (!ctx || !aktif) return;
  const sekarang = performance.now();
  const jeda = { tabrak: 70, gesek: 120, kena: 60, paku: 150, dinding: 90 }[nama] || 0;
  if (jeda && terakhir[nama] && sekarang - terakhir[nama] < jeda) return;
  terakhir[nama] = sekarang;
  const v = Math.max(.3, Math.min(1.5, kuat));
  switch (nama) {
    case 'tabrak': osc('square', 180, 60, .14, .09 * v); bising(.12, .16 * v, 'lowpass', 2500, 300); break;
    case 'dinding': osc('triangle', 140, 70, .12, .08 * v); bising(.08, .08 * v, 'lowpass', 1200, 200); break;
    case 'kena': osc('square', 320, 120, .12, .07 * v); bising(.06, .1 * v, 'highpass', 2000, 5000); break;
    case 'gesek': bising(.15, .07 * v, 'bandpass', 4200, 3000); osc('sawtooth', 1300, 1100, .12, .02 * v); break;
    case 'piston': osc('sine', 120, 50, .18, .25); bising(.1, .15, 'lowpass', 1800, 200); break;
    case 'baji': osc('sawtooth', 200, 600, .16, .06); bising(.14, .12, 'bandpass', 900, 2600); break;
    case 'capit': osc('square', 500, 260, .1, .06); osc('square', 700, 300, .08, .05, .08); break;
    case 'gergaji': osc('sawtooth', 600, 1800, .5, .05); bising(.5, .06, 'bandpass', 3000, 5000); break;
    case 'palu': osc('sine', 90, 30, .35, .35); bising(.25, .25, 'lowpass', 1400, 80); break;
    case 'bor': osc('sawtooth', 300, 900, .4, .05); osc('square', 150, 450, .4, .03); break;
    case 'jurus': osc('sawtooth', 200, 1200, .5, .07); osc('square', 100, 600, .5, .04); bising(.4, .08, 'bandpass', 800, 4000); break;
    case 'turbo': bising(.3, .1, 'bandpass', 600, 2400); osc('sawtooth', 160, 420, .3, .04); break;
    case 'terlempar': osc('sine', 300, 900, .35, .08); break;
    case 'tombak': bising(.12, .12, 'bandpass', 1500, 4000); osc('triangle', 900, 1400, .1, .05); break;
    case 'rantai': bising(.3, .1, 'bandpass', 500, 1800); [1200, 1500, 1350].forEach((f, i) => osc('square', f, f, .04, .025, .05 + i * .05)); break;
    case 'pisau': bising(.5, .09, 'bandpass', 2500, 5000); osc('sawtooth', 700, 1100, .45, .03); break;
    case 'meriam': osc('sine', 110, 35, .45, .4); bising(.35, .3, 'lowpass', 2500, 120); break;
    case 'ledakKecil': bising(.3, .2, 'lowpass', 1800, 100); osc('sine', 140, 50, .25, .15); break;
    case 'paku': osc('square', 900, 300, .12, .07); bising(.1, .12, 'highpass', 3000, 6000); break;
    case 'jatuh': osc('sine', 700, 80, 1.1, .12); break;
    case 'ledak': bising(.9, .4, 'lowpass', 2200, 50); osc('sine', 80, 25, .8, .35); break;
    case 'kristal': [784, 988, 1318].forEach((f, i) => osc('triangle', f, f, .12, .08, i * .06)); break;
    case 'benar': [659, 784, 1046].forEach((f, i) => osc('triangle', f, f, .2, .1, i * .1)); break;
    case 'salah': [392, 330, 262].forEach((f, i) => osc('square', f, f * .98, .18, .05, i * .12)); break;
    case 'hitung': osc('square', 660, 660, .12, .06); break;
    case 'mulai': osc('square', 990, 990, .35, .07); osc('triangle', 1320, 1320, .35, .05); break;
    case 'peluit': osc('sine', 1800, 1700, .5, .08); break;
    case 'menang': [523, 659, 784, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, .22, .09, i * .13)); break;
    case 'kalah': [392, 349, 311, 262].forEach((f, i) => osc('sawtooth', f, f * .97, .35, .05, i * .22)); break;
    case 'koin': osc('square', 988, 988, .07, .05); osc('square', 1318, 1318, .2, .05, .07); break;
    case 'klik': osc('triangle', 800, 900, .05, .05); break;
    case 'beli': [523, 784, 1046, 1318].forEach((f, i) => osc('triangle', f, f, .14, .08, i * .07)); break;
  }
}

/** Dengung mesin: dipanggil tiap frame dengan kecepatan 0..1 (atau null untuk mematikan). */
export function suaraMesin(laju, turbo) {
  if (!ctx) return;
  if (laju == null || !aktif) {
    if (mesin) { const m = mesin; mesin = null; m.g.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { try { m.o.stop(); m.o2.stop(); } catch (e) {} }, 300); }
    return;
  }
  if (!mesin) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start();
    mesin = { o, o2, g, f };
  }
  const t = ctx.currentTime;
  mesin.o.frequency.setTargetAtTime(55 + laju * 110 + (turbo ? 50 : 0), t, .08);
  mesin.o2.frequency.setTargetAtTime(27 + laju * 55, t, .08);
  mesin.f.frequency.setTargetAtTime(500 + laju * 900 + (turbo ? 600 : 0), t, .08);
  mesin.g.gain.setTargetAtTime(.025 + laju * .035 + (turbo ? .02 : 0), t, .1);
}
