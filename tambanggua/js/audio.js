// Efek suara sederhana yang dibuat lewat Web Audio (tanpa berkas suara).
let ctx = null, master = null, enabled = true, noiseBuf = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}
export function setSound(on) { enabled = on; }

function tone(freq, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
  if (!ctx || !enabled) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 1200, delay = 0, q = 1) {
  if (!ctx || !enabled) return;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
}

const last = {};
export function sfx(name) {
  if (!ctx || !enabled) return;
  const now = performance.now();
  if (last[name] && now - last[name] < 45) return;
  last[name] = now;
  switch (name) {
    case 'mine': noise(0.07, 0.22, 900 + Math.random() * 500, 0, 2); tone(160 + Math.random() * 40, 0.05, 'square', 0.05); break;
    case 'break': noise(0.2, 0.3, 500, 0, 0.8); tone(110, 0.15, 'sawtooth', 0.08, -40); break;
    case 'pickup': tone(660, 0.08, 'square', 0.12); tone(990, 0.1, 'square', 0.12, 0, 0.06); break;
    case 'coin': tone(988, 0.08, 'square', 0.14); tone(1319, 0.18, 'square', 0.14, 0, 0.07); break;
    case 'hurt': tone(220, 0.22, 'sawtooth', 0.22, -140); noise(0.15, 0.2, 400); break;
    case 'hit': noise(0.09, 0.28, 700, 0, 1.5); tone(260, 0.08, 'square', 0.1, -100); break;
    case 'swing': noise(0.1, 0.12, 1800, 0, 1); break;
    case 'bow': tone(420, 0.12, 'triangle', 0.15, -250); noise(0.06, 0.1, 2400); break;
    case 'smash': noise(0.35, 0.4, 200, 0, 0.6); tone(70, 0.3, 'sawtooth', 0.25, -30); break;
    case 'explode': noise(0.6, 0.55, 260, 0, 0.5); tone(60, 0.5, 'sawtooth', 0.3, -30); break;
    case 'ui': tone(520, 0.05, 'square', 0.08); break;
    case 'buy': tone(523, 0.07, 'square', 0.12); tone(784, 0.12, 'square', 0.12, 0, 0.06); break;
    case 'no': tone(180, 0.15, 'square', 0.14, -40); break;
    case 'drink': tone(330, 0.1, 'sine', 0.2, 200); tone(500, 0.1, 'sine', 0.2, 200, 0.1); break;
    case 'levelup': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.14, 0, i * 0.09)); break;
    case 'stairs': tone(300, 0.12, 'triangle', 0.15, -120); tone(200, 0.18, 'triangle', 0.15, -80, 0.1); break;
    case 'die': tone(300, 0.6, 'sawtooth', 0.25, -240); noise(0.5, 0.3, 300); break;
    case 'boss': tone(90, 0.8, 'sawtooth', 0.3, -20); tone(135, 0.8, 'sawtooth', 0.2, -20, 0.05); break;
    case 'win': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'square', 0.15, 0, i * 0.11)); break;
    case 'chest': tone(440, 0.1, 'square', 0.12); tone(554, 0.1, 'square', 0.12, 0, 0.09); tone(659, 0.2, 'square', 0.12, 0, 0.18); break;
    case 'crumble': noise(0.4, 0.3, 350, 0, 0.7); break;
  }
}
