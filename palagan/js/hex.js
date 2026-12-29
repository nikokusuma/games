// Mesin pertempuran hex 9x7: murni aturan, tanpa gambar. Bisa dijalankan di Node untuk uji keseimbangan.
(() => {
const D = window.D, H = window.H = {};
const KOL = H.KOL = 9, BAR = H.BAR = 7, N = KOL * BAR;
H.idx = (c, r) => r * KOL + c;
H.kb = (i) => [i % KOL, (i / KOL) | 0];
const kubus = (i) => { const c = i % KOL, r = (i / KOL) | 0, q = c - ((r - (r & 1)) >> 1); return [q, r, -q - r]; };
const JARAK = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => { const A = kubus(a), B = kubus(b); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); }));
H.jarak = (a, b) => JARAK[a][b];
const TETANGGA = H.TETANGGA = JARAK.map((b) => b.map((d, i) => d === 1 ? i : -1).filter((i) => i >= 0));
H.acak = (benih) => { let s = benih >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---------- Peta medan ---------- */
const CORAK = { // bobot: dataran, hutan, gunung, rawa
  hutan: [0.46, 0.36, 0.08, 0.1], gunung: [0.5, 0.16, 0.24, 0.1], pantai: [0.55, 0.17, 0.06, 0.22], rawa: [0.46, 0.2, 0.05, 0.29], kota: [0.64, 0.18, 0.08, 0.1], dataran: [0.66, 0.18, 0.08, 0.08], palung: [0.5, 0.1, 0.2, 0.2],
};
H.buatPeta = (corak, benih, bertahan) => {
  const r = H.acak(benih), w = CORAK[corak] || CORAK.dataran, nm = ['dataran', 'hutan', 'gunung', 'rawa'];
  const bibit = Array.from({ length: 13 }, () => { let x = r(), j = 0; while (j < 3 && (x -= w[j]) > 0) j++; return [r() * KOL, r() * BAR, nm[j]]; });
  const P = Array.from({ length: N }, (_, i) => { const [c, b] = H.kb(i); let m = 1e9, t = 'dataran'; for (const [x, y, n] of bibit) { const d = (c - x) ** 2 + (b - y) ** 2 + r() * 1.4; if (d < m) { m = d; t = n; } } return r() < 0.16 ? 'dataran' : t; });
  for (const [n, mk] of [['gunung', 8], ['hutan', 15], ['rawa', 13]]) { let ada = P.filter((x) => x === n).length; while (ada > mk) { const i = (r() * N) | 0; if (P[i] === n) { P[i] = 'dataran'; ada--; } } }
  // jamin paling sedikit tiga jenis medan khusus dan sisi awal yang lapang
  for (const n of ['hutan', 'rawa', 'gunung']) { let ada = P.filter((x) => x === n).length; while (ada < (n === 'gunung' ? 2 : 4)) { const i = H.idx(2 + ((r() * 5) | 0), (r() * BAR) | 0); if (P[i] === 'dataran' || r() < 0.2) { P[i] = n; ada++; } } }
  for (let b = 0; b < BAR; b++) for (const c of [0, 8]) if (P[H.idx(c, b)] !== 'dataran' && r() < 0.75) P[H.idx(c, b)] = 'dataran';
  if (bertahan) P[bertahan === 'merah' ? H.idx(7, 3) : H.idx(1, 3)] = 'candi'; else { P[H.idx(4, 3)] = 'candi'; }
  if (corak === 'kota') P[H.idx(4, r() < 0.5 ? 1 : 5)] = 'candi';
  return P;
};

/* ---------- Pasukan ---------- */
let nomor = 0;
H.unitKsatria = (k, sisi, faksi) => { const n = D.nilaiKsatria(k); return { id: 'u' + ++nomor, sisi, faksi, pemimpin: true, ref: k.id, kelas: k.kelas, lv: k.lv, ...n, maks: n.hp, hp: n.hp, jeda: 0, ef: {}, q: 0, gerakSudah: false, aksiSudah: false, luka: 0, tumbang: 0 }; };
H.unitMonster = (m, sisi, faksi, k) => { const n = D.nilaiMonster(m); return { id: 'u' + ++nomor, sisi, faksi, pemimpin: false, ref: m.id, jenis: m.jenis, rupa: m.rupa, lv: m.lv, ...n, atk: Math.round(n.atk * (k ? k.pasukan || 1 : 1)), maks: n.hp, hp: n.hp, jeda: 0, ef: {}, q: 0, gerakSudah: false, aksiSudah: false, luka: 0, tumbang: 0 }; };
H.kali = (u, f) => { u.maks = u.hp = Math.round(u.maks * f); u.atk = Math.round(u.atk * f); u.def = Math.round(u.def * f); return u; };
const TARUH = { biru: [[1, 3], [2, 2], [2, 4], [1, 5]], merah: [[7, 3], [6, 2], [6, 4], [7, 1]] };
H.mulai = ({ biru, merah, corak = 'dataran', benih = 1, bertahan = null, maks = 12, ai = 1 }) => {
  const B = { peta: H.buatPeta(corak, benih, bertahan), corak, unit: [], sisi: 'biru', ronde: 1, maks, bertahan, ai, selesai: null, r: H.acak(benih * 7 + 13) };
  for (const [s, U] of [['biru', biru], ['merah', merah]]) U.forEach((u, i) => { const [c, r] = TARUH[s][i]; u.q = H.idx(c, r); B.unit.push(u); if (['gunung', 'rawa'].includes(B.peta[u.q])) B.peta[u.q] = 'dataran'; });
  return B;
};
H.hidup = (B, sisi) => B.unit.filter((u) => u.hp > 0 && !u.mundur && (!sisi || u.sisi === sisi));
H.di = (B, q) => B.unit.find((u) => u.q === q && u.hp > 0 && !u.mundur);
const lawan = H.lawan = (s) => s === 'biru' ? 'merah' : 'biru';

/* ---------- Gerak dan Zona Kendali ---------- */
H.biaya = (u, m) => u.terbang ? 1 : (m === 'rawa' && u.renang) ? 1 : D.medan[m].biaya;
H.geraknya = (u) => u.ef.kunci ? 0 : u.gerak;
H.zona = (B, sisi) => { const Z = new Set(); H.hidup(B, lawan(sisi)).forEach((u) => TETANGGA[u.q].forEach((i) => Z.add(i))); return Z; };
H.jangkauan = (B, u) => {
  const R = new Map([[u.q, { b: 0, dari: -1 }]]), G = H.geraknya(u);
  if (u.gerakSudah || !G) return R;
  const Z = H.zona(B, u.sisi), Q = [[0, u.q]];
  while (Q.length) {
    Q.sort((a, b) => a[0] - b[0]); const [b, q] = Q.shift();
    if (b > R.get(q).b) continue;
    if (q !== u.q && Z.has(q)) continue;                  // Zona Kendali: masuk petak di samping musuh = berhenti
    for (const n of TETANGGA[q]) {
      const x = H.di(B, n); if (x && x.sisi !== u.sisi) continue;
      let c = b + H.biaya(u, B.peta[n]); if (q === u.q && c > G) c = G;       // selalu bisa maju satu petak
      if (c <= G && (!R.has(n) || R.get(n).b > c)) { R.set(n, { b: c, dari: q }); Q.push([c, n]); }
    }
  }
  for (const q of [...R.keys()]) { const x = H.di(B, q); if (x && x !== u) R.get(q).isi = 1; }
  return R;
};
H.bisaDiam = (R) => [...R.entries()].filter(([, v]) => !v.isi).map(([q]) => q);
H.jalur = (R, q) => { const J = [q]; while (R.get(q).dari >= 0) { q = R.get(q).dari; J.unshift(q); } return J; };
H.sasaran = (B, u, dari = u.q, jr = u.jarak) => H.hidup(B, lawan(u.sisi)).filter((d) => JARAK[dari][d.q] <= jr);

/* ---------- Hitungan luka ---------- */
H.kaliMedan = (B, u, q = u.q) => {
  const m = B.peta[q]; if (u.terbang) return m === 'candi' ? 0.85 : 1;
  if (m === 'rawa' && u.renang) return 0.8;
  if (m === 'hutan' && u.faksi === 'kutai') return 0.65;
  return D.medan[m].luka;
};
H.kepung = (B, a, d, dari = a.q) => H.hidup(B, a.sisi).filter((x) => x !== a && JARAK[x.q][d.q] === 1).length;
H.wibawa = (B, u, q = u.q) => { if (u.pemimpin) return false; const p = B.unit.find((x) => x.sisi === u.sisi && x.pemimpin && x.hp > 0); return !!p && JARAK[p.q][q] <= 3; };
H.serangan = (B, u, q = u.q) => {
  let a = u.atk; if (u.ef.semangat) a *= 1 + u.ef.semangat.k; if (u.ef.lemah) a *= 1 - u.ef.lemah.k;
  if (H.wibawa(B, u, q)) a *= 1.1; if (u.faksi === 'gowa' && u.hp < u.maks / 2) a *= 1.2; return a;
};
H.hitung = (B, a, d, { k = 1, dariA = a.q, dariD = d.q, kepung = true } = {}) => {
  let x = H.serangan(B, a, dariA) * k * 40 / (40 + d.def) * D.kaliElemen(a.el, d.el) * H.kaliMedan(B, d, dariD);
  if (kepung) x *= 1 + 0.12 * Math.min(3, H.kepung(B, a, d, dariA));
  if (d.ef.perisai) x *= 1 - d.ef.perisai.k;
  return x;
};
H.ramal = (B, a, d, { aji = null, dari = a.q } = {}) => {
  const j = aji ? D.aji[aji] : null, x = H.hitung(B, a, d, { k: j ? j.k : 1, dariA: dari });
  const balas = !aji && JARAK[dari][d.q] <= d.jarak ? H.hitung(B, d, a, { k: 0.5, dariA: d.q, dariD: dari, kepung: false }) : 0;
  return { min: Math.max(1, Math.round(x * 0.92)), maks: Math.max(1, Math.round(x * 1.08)), rata: x, balas: Math.round(balas), el: D.kaliElemen(a.el, d.el), pasti: x * 0.92 >= d.hp };
};

/* ---------- Aksi (menghasilkan daftar kejadian untuk ditampilkan) ---------- */
const lukai = (B, E, a, d, x, info = {}) => {
  const telak = !info.balas && B.r() < 0.08, n = Math.max(1, Math.round(x * (0.92 + B.r() * 0.16) * (telak ? 1.5 : 1)));
  const s = Math.min(n, d.hp), awal = d.hp; d.hp -= s; if (a) { a.luka += s; }
  E.push({ t: 'luka', a: a && a.id, d: d.id, n, awal, telak, sisa: d.hp, el: a ? D.kaliElemen(a.el, d.el) : 1, ...info });
  if (d.hp <= 0) tumbang(B, E, a, d);
};
const tumbang = (B, E, a, d) => {
  d.hp = 0; if (a) a.tumbang++; E.push({ t: 'tumbang', u: d.id, oleh: a && a.id });
  if (d.pemimpin) {                                        // Aturan Pemimpin: monster ikut mundur
    const S = H.hidup(B, d.sisi); S.forEach((x) => { x.mundur = true; });
    E.push({ t: 'bubar', sisi: d.sisi, unit: S.map((x) => x.id) }); B.selesai = { menang: lawan(d.sisi), sebab: 'pemimpin' };
  } else if (!H.hidup(B, d.sisi).length) B.selesai = { menang: lawan(d.sisi), sebab: 'habis' };
};
H.gerak = (B, u, q, R = H.jangkauan(B, u)) => { const J = H.jalur(R, q); u.asal = u.q; u.q = q; u.gerakSudah = true; return [{ t: 'gerak', u: u.id, jalur: J }]; };
H.batalGerak = (u) => { if (u.asal != null && u.gerakSudah && !u.aksiSudah) { u.q = u.asal; u.asal = null; u.gerakSudah = false; return true; } return false; };
const tutup = (u) => { u.gerakSudah = u.aksiSudah = true; u.asal = null; };
H.serang = (B, a, d) => {
  const E = [{ t: 'serang', a: a.id, d: d.id, jauh: JARAK[a.q][d.q] > 1 }];
  lukai(B, E, a, d, H.hitung(B, a, d));
  if (d.hp > 0 && a.hp > 0 && !B.selesai && JARAK[a.q][d.q] <= d.jarak) { E.push({ t: 'balas', a: d.id, d: a.id, jauh: JARAK[a.q][d.q] > 1 }); lukai(B, E, d, a, H.hitung(B, d, a, { k: 0.5, kepung: false }), { balas: 1 }); }
  tutup(a); return E;
};
H.kena = (B, a, idAji, q) => { // unit yang terkena bila Aji diarahkan ke petak q
  const j = D.aji[idAji], M = H.hidup(B, lawan(a.sisi)), K = H.hidup(B, a.sisi);
  switch (j.jenis) {
    case 'serang': return M.filter((x) => x.q === q);
    case 'area': return M.filter((x) => JARAK[x.q][q] <= 1);
    case 'keliling': case 'gentar': return M.filter((x) => JARAK[x.q][a.q] === 1);
    case 'sembuh': return K.filter((x) => x.q === q);
    case 'sembuhKel': case 'semangat': return K.filter((x) => JARAK[x.q][a.q] <= Math.max(1, j.r));
    case 'perisai': return K.filter((x) => JARAK[x.q][a.q] <= 1);
  } return [];
};
H.arah = (B, a, idAji, dari = a.q) => { // petak yang boleh dipilih sebagai sasaran Aji
  const j = D.aji[idAji], M = H.hidup(B, lawan(a.sisi)), K = H.hidup(B, a.sisi);
  if (j.jenis === 'serang' || j.jenis === 'area') return M.filter((x) => JARAK[x.q][dari] <= j.r).map((x) => x.q);
  if (j.jenis === 'sembuh') return K.filter((x) => (x === a ? 0 : JARAK[x.q][dari]) <= j.r && x.hp < x.maks).map((x) => x === a ? dari : x.q);
  if (j.jenis === 'keliling' || j.jenis === 'gentar') return M.some((x) => JARAK[x.q][dari] === 1) ? [dari] : [];
  if (j.jenis === 'sembuhKel') return K.some((x) => x.hp < x.maks && (x === a || JARAK[x.q][dari] <= j.r)) ? [dari] : [];
  return [dari];
};
H.pakaiAji = (B, a, q) => {
  const j = D.aji[a.aji], T = H.kena(B, a, a.aji, q), E = [{ t: 'aji', a: a.id, q, aji: a.aji, kena: T.map((x) => x.id) }];
  for (const x of T) {
    if (B.selesai) break;
    if (['serang', 'area', 'keliling'].includes(j.jenis)) {
      lukai(B, E, a, x, H.hitung(B, a, x, { k: j.k * (j.jenis === 'area' && x.q !== q ? 0.65 : 1) }), { aji: 1 });
      if (x.hp > 0) { if (j.kunci) { x.ef.kunci = { s: 1 }; E.push({ t: 'efek', u: x.id, ef: 'kunci' }); } if (j.racun) { x.ef.racun = { s: j.racun }; E.push({ t: 'efek', u: x.id, ef: 'racun' }); } if (j.curi) { x.ef.lemah = { s: 2, k: j.curi }; a.ef.semangat = { s: 2, k: j.curi }; E.push({ t: 'efek', u: x.id, ef: 'lemah' }, { t: 'efek', u: a.id, ef: 'semangat' }); } }
    } else if (j.jenis === 'gentar') { x.ef.lemah = { s: 2, k: j.k }; E.push({ t: 'efek', u: x.id, ef: 'lemah' }); }
    else if (j.jenis === 'semangat') { x.ef.semangat = { s: 2, k: j.k }; E.push({ t: 'efek', u: x.id, ef: 'semangat' }); }
    else if (j.jenis === 'perisai') { x.ef.perisai = { s: 2, k: j.k }; E.push({ t: 'efek', u: x.id, ef: 'perisai' }); }
    else { const n = Math.min(x.maks - x.hp, Math.round(x.maks * j.k)); if (j.bersih) { delete x.ef.racun; delete x.ef.lemah; delete x.ef.kunci; } if (n > 0) { x.hp += n; a.luka += n * 0.5; E.push({ t: 'sembuh', u: x.id, n, awal: x.hp - n, sisa: x.hp }); } }
  }
  a.jeda = Math.max(1, j.jeda - (a.faksi === 'tidore' ? 1 : 0) - (a.jedaKurang || 0)) + 1;
  tutup(a); return E;
};
H.tunggu = (u) => { tutup(u); return []; };

/* ---------- Pergantian giliran ---------- */
H.gantiGiliran = (B) => {
  const E = [], lama = B.sisi;
  for (const u of H.hidup(B, lama)) for (const k of ['semangat', 'perisai', 'lemah', 'kunci']) if (u.ef[k] && --u.ef[k].s <= 0) delete u.ef[k];
  B.sisi = lawan(lama); if (B.sisi === 'biru') B.ronde++;
  if (B.ronde > B.maks) {
    const jml = (s) => H.hidup(B, s).reduce((a, u) => a + u.hp / u.maks * (u.pemimpin ? 2 : 1), 0);
    B.selesai = B.bertahan ? { menang: B.bertahan, sebab: 'waktu' } : { menang: jml('biru') >= jml('merah') ? 'biru' : 'merah', sebab: 'waktu' }; E.push({ t: 'selesai' }); return E;
  }
  E.push({ t: 'giliran', sisi: B.sisi, ronde: B.ronde });
  for (const u of H.hidup(B, B.sisi)) {
    u.gerakSudah = u.aksiSudah = false; u.asal = null; if (u.jeda > 0) u.jeda--;
    if (u.ef.racun) { const n = Math.min(u.hp - 1, Math.max(1, Math.round(u.maks * 0.08))); if (n > 0) { u.hp -= n; E.push({ t: 'racun', u: u.id, n, awal: u.hp + n, sisa: u.hp }); } if (--u.ef.racun.s <= 0) delete u.ef.racun; }
    let p = (B.peta[u.q] === 'candi' ? 0.1 : 0) + (u.faksi === 'kutai' && B.peta[u.q] === 'hutan' ? 0.06 : 0) + (u.pulih || 0);
    if (p && u.hp < u.maks) { const n = Math.min(u.maks - u.hp, Math.round(u.maks * p)); u.hp += n; E.push({ t: 'sembuh', u: u.id, n, awal: u.hp - n, sisa: u.hp }); }
  }
  return E;
};

/* ---------- AI ---------- */
const AI = window.AI = {};
const ancaman = (B, u, q) => H.hidup(B, lawan(u.sisi)).reduce((s, m) => s + (JARAK[m.q][q] <= m.gerak + m.jarak ? H.hitung(B, m, u, { dariD: q, kepung: false }) : 0), 0);
const nilaiSerang = (B, u, d, x, q) => { const h = Math.min(x, d.hp); let s = h / d.maks * 60 + (x * 0.95 >= d.hp ? 45 : 0); if (d.pemimpin) s += h / d.maks * 55 + (x * 0.95 >= d.hp ? 1000 : 0); return s + (1 - d.hp / d.maks) * 12; };
AI.pilih = (B, u) => {
  const L = B.ai, R = H.jangkauan(B, u), Q = H.bisaDiam(R), O = [], M = H.hidup(B, lawan(u.sisi));
  if (!M.length) return null;
  const dekat = (q) => Math.min(...M.map((m) => JARAK[m.q][q]));
  if (L === 0 && B.r() < 0.75) {                           // sederhana: dekati dan serang musuh terdekat
    const T = M.slice().sort((a, b) => JARAK[a.q][u.q] - JARAK[b.q][u.q])[0], P = Q.filter((q) => JARAK[q][T.q] <= u.jarak);
    if (P.length) return { q: P[(B.r() * P.length) | 0], jenis: 'serang', d: T };
    return { q: Q.sort((a, b) => JARAK[a][T.q] - JARAK[b][T.q])[0], jenis: 'diam' };
  }
  const bertahan = B.bertahan === u.sisi, P = B.unit.find((x) => x.sisi === u.sisi && x.pemimpin), LP = M.find((x) => x.pemimpin);
  const bising = L === 0 ? 26 : L === 1 ? 9 : 2;
  for (const q of Q) {
    const asli = u.q; u.q = q;
    let dasar = (1 - H.kaliMedan(B, u, q)) * 22 + B.r() * bising;
    if (u.pemimpin) { const a = ancaman(B, u, q) / Math.max(1, u.hp); dasar -= Math.min(2.2, a) * (L === 2 ? 62 : 48); if (bertahan && B.peta[q] === 'candi') dasar += 34; }
    else dasar -= Math.min(1.6, ancaman(B, u, q) / Math.max(1, u.hp)) * 6;
    const T = H.sasaran(B, u, q);
    for (const d of T) { const f = H.ramal(B, u, d); O.push({ q, jenis: 'serang', d, s: dasar + nilaiSerang(B, u, d, f.rata, q) - (f.pasti ? 0 : f.balas / u.maks * (u.pemimpin ? 70 : 34)) }); }
    if (u.jeda <= 0) {
      const j = D.aji[u.aji];
      for (const t of H.arah(B, u, u.aji, q)) {
        const K = H.kena(B, u, u.aji, t); if (!K.length) continue; let s = dasar;
        if (['serang', 'area', 'keliling'].includes(j.jenis)) for (const x of K) s += nilaiSerang(B, u, x, H.hitung(B, u, x, { k: j.k * (j.jenis === 'area' && x.q !== t ? 0.65 : 1) }), q) + (j.racun ? 8 : 0) + (j.kunci ? 5 : 0) + (j.curi ? 8 : 0) + 4;
        else if (j.jenis === 'sembuh' || j.jenis === 'sembuhKel') { for (const x of K) { const h = Math.min(x.maks - x.hp, x.maks * j.k) / x.maks; s += h > 0.12 ? h * (x.pemimpin ? 150 : 85) : -6; } }
        else if (j.jenis === 'gentar') s += K.length * 17 - 4;
        else if (j.jenis === 'perisai') s += dekat(q) <= 2 ? K.length * 11 : -20;
        else if (j.jenis === 'semangat') s += (dekat(q) <= 4 ? K.filter((x) => !x.aksiSudah).length * 13 : -20) - 6;
        O.push({ q, jenis: 'aji', t, s });
      }
    }
    // hanya bergerak
    const dk = dekat(q); let s = dasar - 6;
    if (u.pemimpin) { const ikut = bertahan ? 0 : B.ronde > 5 ? 4 : 1.8; s -= Math.max(0, dk - (bertahan ? 9 : B.ronde > 5 ? 1 : 3)) * ikut; if (bertahan) s -= JARAK[q][P.q === q ? q : (B.peta.indexOf('candi') >= 0 ? B.peta.lastIndexOf('candi') : q)] * 2; }
    else { const tuju = LP && L > 0 ? 0.65 * JARAK[q][LP.q] + 0.55 * dk : dk; const maju = bertahan && B.ronde <= 2 && dk > 4 && L > 0 ? 0.2 : 3.4; s -= tuju * maju; }
    O.push({ q, jenis: 'diam', s });
    u.q = asli;
  }
  return O.sort((a, b) => b.s - a.s)[0];
};
AI.langkah = (B, sisi) => { // satu unit bertindak; null bila semua sudah
  if (B.selesai) return null;
  const U = H.hidup(B, sisi).filter((u) => !u.aksiSudah); if (!U.length) return null;
  const M = H.hidup(B, lawan(sisi)), dk = (u) => Math.min(...M.map((m) => JARAK[m.q][u.q]));
  const dulu = (u) => (['semangat'].includes(D.aji[u.aji].jenis) && u.jeda <= 0 ? -20 : 0) + (u.pemimpin && D.aji[u.aji].jenis !== 'semangat' ? 30 : 0) + dk(u);
  const u = U.sort((a, b) => dulu(a) - dulu(b))[0], p = AI.pilih(B, u), E = [];
  if (!p) { H.tunggu(u); return []; }
  if (p.q !== u.q) E.push(...H.gerak(B, u, p.q));
  if (p.jenis === 'serang') E.push(...H.serang(B, u, p.d)); else if (p.jenis === 'aji') E.push(...H.pakaiAji(B, u, p.t)); else H.tunggu(u);
  return E;
};
H.otomatis = (B) => { let n = 0; while (!B.selesai && n++ < 400) { if (!AI.langkah(B, B.sisi)) H.gantiGiliran(B); } return B.selesai; };
})();
