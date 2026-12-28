// Kendali: papan ketik (3 pemain), stik gim, layar sentuh, dan HP lewat jaringan.
export const PAPAN = {
  kb1: { nama: 'W A S D', drift: 'Spasi', item: 'Q', peta: { KeyW: 'atas', KeyS: 'bawah', KeyA: 'kiri', KeyD: 'kanan', Space: 'drift', KeyQ: 'item', KeyE: 'item' } },
  kb2: { nama: 'Tombol panah', drift: 'Enter', item: '/', peta: { ArrowUp: 'atas', ArrowDown: 'bawah', ArrowLeft: 'kiri', ArrowRight: 'kanan', Enter: 'drift', NumpadEnter: 'drift', Numpad0: 'drift', Slash: 'item', NumpadDecimal: 'item', Period: 'item' } },
  kb3: { nama: 'I J K L', drift: 'B', item: 'N', peta: { KeyI: 'atas', KeyK: 'bawah', KeyJ: 'kiri', KeyL: 'kanan', KeyB: 'drift', KeyN: 'item' } },
};
const tekan = new Set(), petaKode = {}; for (const [id, p] of Object.entries(PAPAN)) for (const k in p.peta) petaKode[k] = [id, p.peta[k]];
export const jauh = new Map();                       // kendali HP: id -> {x, d, i, r, g}
export const sentuh = { x: 0, d: false, i: false, r: false, ada: matchMedia('(pointer: coarse)').matches };
let dengar = null; export const saatAksi = (f) => (dengar = f);   // aksi menu: (kendali, aksi)
const main = { aktif: false }; export const modeMain = (v) => { main.aktif = v; tekan.clear(); };
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, select')) return;
  const p = petaKode[e.code]; if (p && (main.aktif || dengar)) { if (main.aktif || (e.code !== 'Enter' && e.code !== 'Space') || !document.activeElement?.closest?.('button,a')) e.preventDefault(); if (!e.repeat) { tekan.add(e.code); dengar?.(p[0], p[1]); } }
});
addEventListener('keyup', (e) => tekan.delete(e.code)); addEventListener('blur', () => tekan.clear());
export const stikGim = () => [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected);
const nolmati = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
const lama = new Map();
export function pantauStik() { // meneruskan tombol stik gim ke menu
  for (const g of stikGim()) { const id = 'pad' + g.index, b = (i) => !!g.buttons[i]?.pressed, kini = { drift: b(0) || b(5) || b(7), item: b(2) || b(3), batal: b(1), kiri: b(14) || g.axes[0] < -0.6, kanan: b(15) || g.axes[0] > 0.6, atas: b(12) || g.axes[1] < -0.6, bawah: b(13) || g.axes[1] > 0.6, mulai: b(9) }, l = lama.get(id) || {}; for (const k in kini) if (kini[k] && !l[k]) dengar?.(id, k); lama.set(id, kini); }
}
// sendirian: W A S D dan panah sama-sama bisa dipakai
export function baca(kendali, out, gabung) {
  let x = 0, gas = 0, rem = 0, d = false, it = false;
  if (kendali.startsWith('kb')) { const ids = gabung ? ['kb1', 'kb2'] : [kendali]; for (const c of tekan) { const p = petaKode[c]; if (!p || !ids.includes(p[0])) continue; if (p[1] === 'atas') gas = 1; else if (p[1] === 'bawah') rem = 1; else if (p[1] === 'kiri') x -= 1; else if (p[1] === 'kanan') x += 1; else if (p[1] === 'drift') d = true; else it = true; } }
  else if (kendali.startsWith('pad')) { const g = navigator.getGamepads?.()[+kendali.slice(3)]; if (g) { const b = (i) => g.buttons[i]?.value || 0; x = nolmati(g.axes[0] || 0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0); gas = Math.max(b(0), b(7)); rem = Math.max(b(1), b(6)); d = b(5) > 0.4 || b(4) > 0.4; it = b(2) > 0.4 || b(3) > 0.4; } }
  else if (kendali === 'sentuh') { x = sentuh.x; gas = sentuh.r ? 0 : 1; rem = sentuh.r ? 1 : 0; d = sentuh.d; it = sentuh.i; }
  else { const h = jauh.get(kendali); if (h) { x = h.x; gas = h.r ? 0 : 1; rem = h.r ? 1 : 0; d = !!h.d; it = !!h.i; } }
  out.belok = Math.max(-1, Math.min(1, x)); out.gas = gas; out.rem = rem; out.drift = d; out.pakai = it; return out;
}
export const getarkan = (kendali, ms) => { if (kendali.startsWith('pad')) navigator.getGamepads?.()[+kendali.slice(3)]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: 0.7, weakMagnitude: 0.5 }).catch(() => {}); else if (kendali === 'sentuh') navigator.vibrate?.(ms); };

// Bantalan kendali sentuh: dipakai di layar balapan dan di halaman "HP jadi stik".
export function pasangSentuh(akar, simpan, ubah) {
  const kemudi = akar.querySelector('.kemudi'), tombol = akar.querySelectorAll('[data-t]'); let id = null, x0 = 0;
  const atur = (x) => { simpan.x = x; kemudi.style.setProperty('--x', x); ubah?.(); };
  kemudi.addEventListener('pointerdown', (e) => { id = e.pointerId; kemudi.setPointerCapture(id); const r = kemudi.getBoundingClientRect(); x0 = r.left + r.width / 2; geser(e); });
  const geser = (e) => { if (e.pointerId !== id) return; const r = kemudi.getBoundingClientRect(), v = (e.clientX - x0) / (r.width * 0.36); atur(Math.max(-1, Math.min(1, Math.abs(v) < 0.08 ? 0 : v))); }; kemudi.addEventListener('pointermove', geser);
  for (const n of ['pointerup', 'pointercancel']) kemudi.addEventListener(n, (e) => { if (e.pointerId === id) { id = null; atur(0); } });
  tombol.forEach((b) => { const k = b.dataset.t, s = (v) => { simpan[k] = v; b.classList.toggle('on', v); ubah?.(); }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); s(true); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => s(false)); });
}
