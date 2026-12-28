// Lawan komputer: memakai kendali yang sama dengan pemain (gas, belok, drift, item).
import { jepit, beda, mod } from './util.js';
export function pikir(B, k, dt) {
  const L = B.L, o = k.otak, inp = k.inp, v = Math.max(k.v, 6);
  o.t -= dt;
  if (o.t <= 0) { o.t = 0.8 + B.acak() * 1.4; o.offset = jepit(o.offset + (B.acak() - 0.5) * 3.4, -3.6, 3.6); }
  // tikungan di depan: ambil sisi dalam
  let kv = 0, kb = 0; for (let d = 4; d <= 34; d += 5) { const c = L.kurva[(k.i + Math.round(d / L.ds)) % L.n]; kv += c / 7; if (Math.abs(c) > Math.abs(kb)) kb = c; }
  let lat = jepit(o.offset - kv * 130, -(k.w || 7) + 1.6, (k.w || 7) - 1.6);
  // tanjakan dan celah: bidik tengah tanjakan
  for (const r of L.tanjakan) { const d = r.s0 - k.s; if (d > 0 && d < 40 && r.luncur) lat = jepit(lat, -4, 4); }
  // hindari jebakan, rintangan, dan gokart lambat
  const hindar = (s, l, r) => { let d = s - k.s; if (d < -L.panjang / 2) d += L.panjang; if (d > 1 && d < 7 + v * 0.75 && Math.abs(l - lat) < r) lat = l + (lat >= l ? r : -r) * (Math.abs(l + (lat >= l ? r : -r)) > (k.w || 7) - 1 ? -1 : 1); };
  for (const b of B.obj.values()) if (b.jenis === 'durian') { if (b.sb === undefined) { const p = L.proyeksi(b.x, b.z, -1); b.sb = p.s; b.lb = p.lat; } hindar(b.sb, b.lb, 2.4); }
  if (B._r) L.rintangan.forEach((r, i) => hindar(r.s, B._r[i].lat, r.r + 1.9));
  for (const q of B.kart) if (q !== k && q.v < k.v - 3) hindar(q.s, q.lat, 2.2);
  const jauh = 6 + v * 0.42, t = L.titikDi(k.s + jauh, lat), sudut = Math.atan2(t.x - k.x, t.z - k.z), e = beda(k.arah, sudut);
  let belok = jepit(-e * 3.1, -1, 1);
  inp.gas = 1; inp.rem = 0; inp.pakai = false;
  if (Math.abs(e) > 0.75 && k.v > 14) { inp.gas = 0.2; inp.rem = 0.35; }
  // drift pada tikungan panjang
  if (!k.selesai && !k.drift && k.darat && Math.abs(kb) > 0.021 && Math.abs(kv) > 0.013 && k.v > 14 && Math.sign(-kv) === Math.sign(belok || 1) && Math.abs(belok) > 0.3 && o.mutu > 0.2) inp.drift = true;
  else if (k.drift) { if (Math.abs(kv) < 0.009 || Math.sign(-kv) !== k.drift || e * k.drift > 0.42 || k.isi > 2.7) inp.drift = false; }
  else if (k.darat || !inp.drift) inp.drift = false;
  if (k.drift) belok = jepit(k.drift * -1 * 0.35 - e * 3.6, -1, 1);
  inp.belok = belok;
  // laju karet: menjaga balapan tetap seru, tanpa curang berlebihan
  let manusia = null; for (const q of B.kart) if (q.jenis !== 'bot' && (!manusia || q.prog > manusia.prog)) manusia = q;
  let laju = B.kelas.bot + (o.bakat || 0);
  if (manusia) { const d = k.prog - manusia.prog; laju += d > 0 ? -jepit(d / 1100, 0, 0.1) : jepit(-d / 1500, 0, 0.075); }
  o.laju = laju;
  // item
  if (k.item && k.undiT <= 0 && k.itemN > 0) {
    o.pakaiT = (o.pakaiT ?? 0.8 + B.acak() * 3) - dt;
    if (o.pakaiT <= 0) {
      let ya = true; const it = k.item, dekat = (a, b) => B.kart.some((q) => { const d = q.prog - k.prog; return q !== k && d > a && d < b; });
      if (it === 'jamu' || it === 'jamu3') ya = Math.abs(kv) < 0.012;
      if (it === 'durian' || it === 'sate') ya = dekat(-30, -3) || o.pakaiT < -6;
      if (it === 'takraw') ya = dekat(5, 60) || o.pakaiT < -8;
      if (it === 'angklung') ya = dekat(-14, 14) || o.pakaiT < -8;
      if (ya) { inp.pakai = true; k.pakaiLama = false; o.pakaiT = undefined; }
    }
  }
  return inp;
}
