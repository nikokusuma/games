// Mesin kampanye: bulan demi bulan, fase Organisasi lalu fase Serang. Murni aturan, tanpa tampilan.
(() => {
const D = window.D, H = window.H, KP = window.KP = {};
const KUNCI = 'palagan-kampanye-1';
let R = Math.random;
const pilih = (a) => a[(R() * a.length) | 0], acakUrut = (a) => a.map((x) => [R(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const batas = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- Awal ---------- */
KP.baru = (saya, tk = 'normal', target = 5) => {
  const G = { v: 1, saya, tk, target, bulan: 1, fase: 'atur', nomor: 1, kj: {}, wil: {}, ks: {}, mon: {}, tawaran: [], berita: [], gudang: [], dapat: [], catat: { menang: 0, kalah: 0, rebut: 0 }, tamat: null };
  Object.keys(D.wilayah).forEach((w) => { G.wil[w] = { milik: 'liar' }; });
  D.lima.forEach((f) => {
    const k = D.kerajaan[f]; G.kj[f] = { mana: f === saya ? 160 : 120, hidup: true }; k.awal.forEach((w) => { G.wil[w].milik = f; });
    Object.values(D.ksatria).filter((x) => x.fk === f).forEach((x, i) => {
      G.ks[x.id] = { id: x.id, fk: f, wil: i === 0 ? k.ibukota : i === 1 ? k.awal[1] : k.ibukota, kelas: x.kelas, lv: x.lv, exp: 0, cedera: 0, aksi: null, pusaka: null, pas: [] };
      const J = i === 0 ? D.wilayah[k.ibukota].mon : D.wilayah[k.awal[1]].mon;
      const isi = i === 0 ? [J[0], J[1], 'tuyul'] : i === 1 ? [J[0], 'banaspati'] : [J[2]];
      isi.forEach((j) => { const m = tambahMonster(G, f, j, Math.max(1, x.lv - 1)); if (KP.beban(G, G.ks[x.id]) + D.nilaiMonster(m).beban <= KP.kapasitas(G.ks[x.id])) G.ks[x.id].pas.push(m.id); });
    });
  });
  tawarkan(G); return G;
};
const tambahMonster = (G, fk, jenis, lv, rupa = null) => { const id = 'm' + G.nomor++; return G.mon[id] = { id, jenis, rupa, lv, exp: 0, fk, cedera: 0 }; };
const tawarkan = (G) => {
  const L = D.ekspedisi.filter((e) => e.jenis !== 'ksatria' || D.pengembara.some((p) => !G.ks[p])), P = [];
  if (G.bulan % 3 === 1 && D.pengembara.some((p) => !G.ks[p])) P.push(D.ekspedisi.find((e) => e.jenis === 'ksatria'));
  acakUrut(L).forEach((e) => { if (P.length < 3 && !P.some((x) => x.jenis === e.jenis)) P.push(e); });
  const naik = Math.floor((G.bulan - 1) / 4); G.tawaran = P.map((e) => ({ id: e.id, lv: e.lv + naik, oleh: null }));
};

/* ---------- Simpan ---------- */
KP.simpan = (G) => { try { localStorage.setItem(KUNCI, JSON.stringify(G)); return true; } catch (e) { return false; } };
KP.muat = () => { try { const G = JSON.parse(localStorage.getItem(KUNCI)); return G && G.v === 1 && G.kj && !G.tamat ? G : null; } catch (e) { return null; } };
KP.hapus = () => { try { localStorage.removeItem(KUNCI); } catch (e) { /* tanpa penyimpanan */ } };

/* ---------- Pertanyaan ---------- */
KP.milik = (G, fk) => Object.keys(G.wil).filter((w) => G.wil[w].milik === fk);
KP.ksatria = (G, fk) => Object.values(G.ks).filter((k) => k.fk === fk);
KP.diWil = (G, w) => Object.values(G.ks).filter((k) => k.wil === w && k.fk === G.wil[w].milik);
KP.nama = (k) => (D.ksatria[k.id] || k).nama;
KP.pemimpin = (k) => !!(D.ksatria[k.id] || {}).pemimpin && D.kerajaan[(D.ksatria[k.id]).fk].pemimpin === k.id;
KP.kapasitas = (k) => D.kapasitas(k, KP.pemimpin(k), k.pusaka);
KP.beban = (G, k) => k.pas.reduce((s, m) => s + D.nilaiMonster(G.mon[m]).beban, 0);
KP.sehat = (k) => k.cedera <= 0 && k.aksi !== 'ekspedisi';
KP.pemasukan = (G, fk) => {
  const masuk = Math.round(KP.milik(G, fk).reduce((s, w) => s + D.wilayah[w].mana, 0) * (fk === 'majapahit' ? 1.2 : 1));
  const rawat = Math.round(Object.values(G.mon).filter((m) => m.fk === fk).reduce((s, m) => s + D.nilaiMonster(m).beban * 0.1, 0));
  return { masuk, rawat, bersih: masuk - rawat };
};
KP.biaya = (G, fk, j) => Math.round(D.monster[j].panggil * (fk === 'sriwijaya' ? 0.8 : 1));
KP.jenisTersedia = (G, fk) => [...new Set(KP.milik(G, fk).flatMap((w) => D.wilayah[w].mon))].sort((a, b) => D.monster[a].beban - D.monster[b].beban);
KP.pemegang = (G, mid) => Object.values(G.ks).find((k) => k.pas.includes(mid));
KP.cadangan = (G, fk) => Object.values(G.mon).filter((m) => m.fk === fk && !KP.pemegang(G, m.id));
KP.rataLv = (G, fk) => { const K = KP.ksatria(G, fk); return K.length ? K.reduce((s, k) => s + k.lv, 0) / K.length : 3; };
KP.siapNaik = (G, k) => { const c = D.kelas[k.kelas]; return c.naik && k.lv >= D.LV_KELAS[c.t + 1] ? c.naik : null; };
KP.siapRupa = (m) => m.rupa == null && m.lv >= D.LV_RUPA;
KP.kekuatan = (G, k) => { const f = (n) => Math.sqrt(n.hp * (40 + n.def) / 40 * n.atk); return Math.round(f(D.nilaiKsatria(k)) * 1.2 + k.pas.filter((m) => G.mon[m] && !G.mon[m].cedera).reduce((s, m) => s + f(D.nilaiMonster(G.mon[m])), 0)); };
KP.ibukotaDipegang = (G, fk) => D.lima.filter((f) => G.wil[D.kerajaan[f].ibukota].milik === fk);
KP.palungTerbuka = (G) => KP.ibukotaDipegang(G, G.saya).length >= (G.target || 5);

/* ---------- Fase Organisasi ---------- */
KP.panggil = (G, fk, j) => { const b = KP.biaya(G, fk, j); if (G.kj[fk].mana < b) return null; G.kj[fk].mana -= b; return tambahMonster(G, fk, j, batas(Math.floor(KP.rataLv(G, fk)) - 1, 1, 10)); };
KP.pasang = (G, k, mid) => { if (k.pas.length >= 3 || KP.beban(G, k) + D.nilaiMonster(G.mon[mid]).beban > KP.kapasitas(k)) return false; const p = KP.pemegang(G, mid); if (p) p.pas = p.pas.filter((x) => x !== mid); k.pas.push(mid); return true; };
KP.lepas = (G, k, mid) => { k.pas = k.pas.filter((x) => x !== mid); };
KP.bebaskan = (G, mid) => { const p = KP.pemegang(G, mid); if (p) KP.lepas(G, p, mid); const m = G.mon[mid]; G.kj[m.fk].mana += Math.round(D.monster[m.jenis].panggil * 0.4); delete G.mon[mid]; };
KP.pakaiPusaka = (G, k, id) => { if (k.pusaka) G.gudang.push(k.pusaka); k.pusaka = null; if (id) { G.gudang = G.gudang.filter((x) => x !== id); k.pusaka = id; } while (KP.beban(G, k) > KP.kapasitas(k)) k.pas.pop(); };
KP.tujuan = (G, k) => { const S = new Set([k.wil]), Q = [k.wil]; while (Q.length) for (const n of D.tetangga[Q.shift()]) if (!S.has(n) && G.wil[n].milik === k.fk) { S.add(n); Q.push(n); } S.delete(k.wil); return [...S]; };
KP.pindah = (G, k, w) => { k.asal = k.wil; k.wil = w; k.aksi = 'pindah'; };
KP.HARGA_LATIH = 20;
KP.latih = (G, k) => { if (G.kj[k.fk].mana < KP.HARGA_LATIH || k.aksi) return null; G.kj[k.fk].mana -= KP.HARGA_LATIH; k.aksi = 'latih'; const N = beriExp(k, 55); k.pas.forEach((m) => N.push(...beriExp(G.mon[m], 40))); return N; };
KP.peluang = (k, t) => batas(0.7 + 0.08 * (k.lv - t.lv), 0.35, 0.97);
KP.kirim = (G, k, i) => { const t = G.tawaran[i]; if (t.oleh || k.aksi || k.cedera) return false; t.oleh = k.id; k.aksi = 'ekspedisi'; return true; };
KP.batalKirim = (G, i) => { const t = G.tawaran[i]; if (t.oleh) { G.ks[t.oleh].aksi = null; t.oleh = null; } };
KP.naikKelas = (G, k, ke) => { if (!(KP.siapNaik(G, k) || []).includes(ke)) return false; k.kelas = ke; return true; };
KP.naikRupa = (G, m, r) => { if (!KP.siapRupa(m)) return false; m.rupa = r; const p = KP.pemegang(G, m.id); if (p && KP.beban(G, p) > KP.kapasitas(p)) KP.lepas(G, p, m.id); return true; };
const beriExp = (x, n) => { const N = []; if (x.lv >= D.LV_MAKS) return N; x.exp += Math.round(n); while (x.lv < D.LV_MAKS && x.exp >= D.expNaik(x.lv)) { x.exp -= D.expNaik(x.lv); x.lv++; N.push(x.id); } if (x.lv >= D.LV_MAKS) x.exp = 0; return N; };

/* ---------- Fase Serang ---------- */
KP.BENTENG = [1.06, 1.15];                                  // penjaga tanah sendiri lebih kuat: wilayah biasa 6%, ibu kota 15%
KP.penyerang = (G, w, fk) => KP.ksatria(G, fk).filter((k) => KP.sehat(k) && !k.aksi && D.tetangga[w].includes(k.wil));
KP.sasaran = (G, fk) => Object.keys(G.wil).filter((w) => G.wil[w].milik !== fk && KP.penyerang(G, w, fk).length);
KP.penjaga = (G, w) => {                                    // siapa yang bertahan di wilayah ini
  const K = KP.diWil(G, w).filter(KP.sehat).sort((a, b) => KP.kekuatan(G, b) - KP.kekuatan(G, a)); if (K.length) return K;
  const W = D.wilayah[w], fk = G.wil[w].milik, urut = Object.keys(D.wilayah).indexOf(w), liar = fk === 'liar';
  const lv = liar ? W.jaga - 1 + Math.floor((G.bulan - 1) / 6) : Math.max(2, Math.round(KP.rataLv(G, fk)));
  return [{ id: (liar ? 'bayang' : 'laskar') + urut, nama: liar ? D.bayang[urut % 6] : 'Laskar ' + W.nama, semu: true, el: liar ? 'kala' : D.kerajaan[fk].el, fk, wil: w, kelas: lv >= 6 ? ['senapati', 'pemburu', 'empu', 'gajah'][urut % 4] : ['prajurit', 'pemanah', 'resi', 'penunggang'][urut % 4], lv, exp: 0, cedera: 0, pusaka: null, pas: [], monster: W.mon.slice(0, lv <= 2 ? 2 : 3).map((j, i) => ({ id: 's' + i, jenis: j, rupa: lv >= 7 ? (urut + i) % 2 : null, lv: Math.max(1, lv - 1) })) }];
};
KP.SANG_KALA = (G) => { const lv = batas(Math.max(...KP.ksatria(G, G.saya).map((k) => k.lv)) - 1, 8, 13); return { id: 'sangkala', nama: 'Sang Kala', semu: true, bos: true, el: 'kala', fk: 'liar', kelas: 'mahaguru', lv, pusaka: null, pas: [], aji: 'gerhana', monster: [{ id: 's0', jenis: 'naga', rupa: 0, lv: lv - 1 }, { id: 's1', jenis: 'buto', rupa: 0, lv: lv - 1 }, { id: 's2', jenis: 'banaspati', rupa: 1, lv: lv - 1 }] }; };
const pasukan = (G, k, sisi) => { const u = H.unitKsatria(k, sisi, k.fk); if (k.aji) u.aji = k.aji; const M = k.monster || k.pas.map((m) => G.mon[m]).filter((m) => m && !m.cedera); return [u, ...M.map((m) => H.unitMonster(m, sisi, k.fk, u))]; };
KP.susun = (G, { a, d, w, palung }) => {                    // a menyerang d di wilayah w; pemain selalu biru
  const sayaSerang = a.fk === G.saya, sayaTahan = d.fk === G.saya, tk = D.tingkat[G.tk];
  const biru = sayaTahan ? pasukan(G, d, 'biru') : pasukan(G, a, 'biru'), merah = sayaTahan ? pasukan(G, a, 'merah') : pasukan(G, d, 'merah');
  if (sayaSerang || sayaTahan) merah.forEach((u) => H.kali(u, tk.musuh));
  if (!palung && d.fk !== 'liar') (sayaTahan ? biru : merah).forEach((u) => H.kali(u, KP.BENTENG[D.kerajaan[d.fk] && D.kerajaan[d.fk].ibukota === w ? 1 : 0]));
  if (d.bos) { merah[0].maks = merah[0].hp = Math.round(merah[0].maks * 1.2); }
  return H.mulai({ biru, merah, corak: palung ? 'palung' : D.wilayah[w].corak, benih: palung ? 77 : Object.keys(D.wilayah).indexOf(w) * 101 + 11, bertahan: sayaTahan ? 'biru' : 'merah', maks: d.bos ? 16 : 12, ai: sayaSerang || sayaTahan ? tk.ai : 1 });
};
const pulang = (G, k, cedera) => { k.cedera = Math.max(k.cedera, k.fk === G.saya && G.tk !== 'sulit' ? 1 : cedera); const M = KP.milik(G, k.fk).filter((w) => w !== k.wil); if (M.length) { const dk = D.tetangga[k.wil].filter((w) => M.includes(w)); k.wil = dk.length ? pilih(dk) : (M.includes(D.kerajaan[k.fk] && D.kerajaan[k.fk].ibukota) ? D.kerajaan[k.fk].ibukota : M[0]); } };
KP.terapkan = (G, { a, d, w, palung }, B) => {               // hasil pertempuran masuk ke kampanye
  const birunyaTahan = d.fk === G.saya, sisiA = birunyaTahan ? 'merah' : 'biru', menangA = B.selesai.menang === sisiA;
  const L = { menangA, naik: [], hilang: [], cedera: [], rebut: false, jatuh: null, gabung: [], exp: {} };
  for (const [k, sisi] of [[a, sisiA], [d, H.lawan(sisiA)]]) {
    if (k.semu) continue; const menang = B.selesai.menang === sisi, lv = B.unit.filter((u) => u.sisi !== sisi).reduce((s, u, i, A) => s + u.lv / A.length, 0);
    for (const u of B.unit.filter((x) => x.sisi === sisi)) {
      const o = u.pemimpin ? k : G.mon[u.ref]; if (!o) continue;
      const n = Math.round((menang ? 60 + u.tumbang * 15 + u.luka * 0.14 : 26 + u.luka * 0.1) * batas(1 + 0.12 * (lv - o.lv), 0.5, 2)); L.exp[o.id] = n;
      beriExp(o, n).forEach((x) => { if (!L.naik.includes(x)) L.naik.push(x); });
      if (!u.pemimpin && u.hp <= 0) { if (k.fk === G.saya && D.tingkat[G.tk].hilang) { KP.lepas(G, k, o.id); L.hilang.push({ ...o }); delete G.mon[o.id]; } else { o.cedera = 1; L.cedera.push(o.id); } }
    }
  }
  if (!a.semu) a.aksi = 'serang';
  if (a.fk === G.saya || birunyaTahan) G.catat[(menangA === (a.fk === G.saya)) ? 'menang' : 'kalah']++;
  if (palung) { if (menangA) G.tamat = 'menang'; else { const p = B.unit.find((u) => u.sisi === sisiA && u.pemimpin); if (p.hp <= 0) a.cedera = 2; } return L; }
  if (menangA) {
    const lama = G.wil[w].milik; if (!d.semu) { pulang(G, d, 2); }
    const sisa = d.semu ? [] : KP.diWil(G, w).filter(KP.sehat);
    if (!sisa.length) {
      KP.diWil(G, w).forEach((k) => pulang(G, k, 1)); G.wil[w].milik = a.fk; a.wil = w; L.rebut = true; if (a.fk === G.saya) G.catat.rebut++;
      if (lama !== 'liar' && D.kerajaan[lama].ibukota === w || lama !== 'liar' && !KP.milik(G, lama).length) { L.jatuh = lama; jatuhkan(G, lama, a.fk, L); }
    } else L.sisa = sisa.length;
  } else { const p = B.unit.find((u) => u.sisi === sisiA && u.pemimpin); if (p.hp <= 0) a.cedera = a.fk === G.saya && G.tk !== 'sulit' ? 1 : 2; }
  return L;
};
const jatuhkan = (G, lama, baru, L) => {
  G.kj[lama].hidup = false; KP.milik(G, lama).forEach((w) => { G.wil[w].milik = baru; });
  G.kj[baru].mana += Math.round(G.kj[lama].mana / 2); G.kj[lama].mana = 0;
  if (lama === G.saya) { G.tamat = 'kalah'; return; }
  KP.ksatria(G, lama).forEach((k) => { k.fk = baru; k.wil = D.kerajaan[lama].ibukota; k.cedera = Math.max(1, k.cedera); k.aksi = null; L.gabung.push(k.id); });
  Object.values(G.mon).forEach((m) => { if (m.fk === lama) m.fk = baru; });
};

/* ---------- Giliran kerajaan lain (generator: berhenti bila pemain harus bertahan) ---------- */
KP.giliranLawan = function* (G) {
  if (G.reda > 0) G.reda--;
  let jatah = G.reda > 0 ? 0 : 1;                            // paling banyak satu serangan ke pemain tiap bulan, lalu jeda
  for (const fk of acakUrut(D.lima.filter((f) => f !== G.saya))) {
    if (!G.kj[fk].hidup || G.tamat) continue;
    kelola(G, fk);
    const L = [];
    for (const k of KP.ksatria(G, fk).filter((x) => KP.sehat(x) && !x.aksi && x.pas.length >= 2)) {
      if (KP.pemimpin(k) && KP.diWil(G, k.wil).filter(KP.sehat).length < 2 && k.wil === D.kerajaan[fk].ibukota) continue;
      for (const w of D.tetangga[k.wil]) { const m = G.wil[w].milik; if (m === fk || (m === G.saya && (G.bulan <= D.tingkat[G.tk].damai || jatah < 1))) continue; const d = KP.penjaga(G, w)[0]; const dk = d.semu ? KP.kekuatan({ mon: Object.fromEntries(d.monster.map((x) => [x.id, x])) }, { ...d, pas: d.monster.map((x) => x.id) }) : KP.kekuatan(G, d); L.push({ a: k, w, d, s: KP.kekuatan(G, k) / dk + R() * 0.25 + (m === 'liar' ? 0.1 : m === G.saya && G.tk === 'mudah' ? -0.15 : 0) }); }
    }
    const p = L.sort((x, y) => y.s - x.s)[0], berani = G.tk === 'mudah' ? 0.4 : G.tk === 'normal' ? 0.55 : 0.68;
    if (!p || p.s < 1.02 || R() > berani) continue;
    const milik = G.wil[p.w].milik, X = { a: p.a, d: p.d, w: p.w };
    let B; if (milik === G.saya) { jatah--; G.reda = D.tingkat[G.tk].reda; B = yield { t: 'bertahan', ...X }; } else { X.d = KP.penjaga(G, p.w)[0]; B = KP.susun(G, X); H.otomatis(B); }
    const L2 = B.hasil || KP.terapkan(G, X, B), kk = D.kerajaan[fk].nama, ww = D.wilayah[p.w].nama;
    if (milik !== G.saya) {
      const teks = L2.jatuh ? `${kk} merebut ${ww}. Kerajaan ${D.kerajaan[L2.jatuh].nama} runtuh dan bergabung.` : L2.rebut ? `${kk} menguasai ${ww}.` : L2.menangA ? `${kk} memukul mundur penjaga ${ww}.` : `Serangan ${kk} ke ${ww} gagal.`;
      G.berita.push({ b: G.bulan, teks, fk, w: p.w }); yield { t: 'berita', teks, fk, w: p.w };
    }
  }
};
const kelola = (G, fk) => {
  const kj = G.kj[fk], K = KP.ksatria(G, fk), tumbuh = D.tingkat[G.tk].tumbuh;
  kj.mana += KP.pemasukan(G, fk).bersih;
  K.forEach((k) => { beriExp(k, tumbuh); k.pas.forEach((m) => G.mon[m] && beriExp(G.mon[m], tumbuh)); const n = KP.siapNaik(G, k); if (n) k.kelas = pilih(n); });
  Object.values(G.mon).filter((m) => m.fk === fk && KP.siapRupa(m)).forEach((m) => { KP.naikRupa(G, m, (R() * 2) | 0); });
  for (const k of acakUrut(K)) for (let i = 0; i < 3 && k.pas.length < 3; i++) {
    const c = KP.cadangan(G, fk).find((m) => KP.pasang(G, k, m.id)); if (c) continue;
    const ruang = KP.kapasitas(k) - KP.beban(G, k), J = KP.jenisTersedia(G, fk).filter((j) => D.monster[j].beban <= ruang && KP.biaya(G, fk, j) <= kj.mana); if (!J.length) break;
    const m = KP.panggil(G, fk, pilih(J.slice(-3))); if (!KP.pasang(G, k, m.id)) break;
  }
  const ibu = D.kerajaan[fk].ibukota, tepi = KP.milik(G, fk).filter((w) => D.tetangga[w].some((n) => G.wil[n].milik !== fk));
  if (!KP.diWil(G, ibu).some(KP.sehat)) { const k = K.find((x) => KP.sehat(x) && KP.tujuan(G, x).includes(ibu)); if (k) KP.pindah(G, k, ibu); }
  K.filter((k) => KP.sehat(k) && !k.aksi && !KP.pemimpin(k) && !tepi.includes(k.wil)).forEach((k) => { const T = KP.tujuan(G, k).filter((w) => tepi.includes(w)); if (T.length) KP.pindah(G, k, pilih(T)); });
};

/* ---------- Pergantian bulan ---------- */
KP.bulanBaru = (G) => {
  const N = [], S = G.saya, kj = G.kj[S];
  for (const t of G.tawaran) if (t.oleh) {
    const k = G.ks[t.oleh], e = D.ekspedisi.find((x) => x.id === t.id), nm = KP.nama(k); if (!k || k.fk !== S) continue;
    if (R() < KP.peluang(k, t)) {
      let hasil = ''; beriExp(k, 50);
      if (e.jenis === 'ksatria') { const P = D.pengembara.filter((p) => !G.ks[p]); if (P.length) { const p = pilih(P), d = D.ksatria[p]; const n = G.ks[p] = { id: p, fk: S, wil: k.wil, kelas: d.kelas, lv: Math.max(d.lv, Math.floor(KP.rataLv(G, S))), exp: 0, cedera: 0, aksi: null, pusaka: null, pas: [] }; const J = KP.jenisTersedia(G, S).slice(0, 2); J.forEach((j) => KP.pasang(G, n, tambahMonster(G, S, j, Math.max(1, n.lv - 1)).id)); hasil = `${d.nama}, ${d.gelar.toLowerCase()}, bergabung!`; N.push({ jenis: 'ksatria', id: p }); } }
      else if (e.jenis === 'pusaka') { const P = Object.keys(D.pusaka).filter((p) => !G.dapat.includes(p)); if (P.length) { const p = pilih(P); G.dapat.push(p); G.gudang.push(p); hasil = `Mendapat pusaka ${D.pusaka[p].nama} (${D.pusaka[p].ket}).`; } }
      else if (e.jenis === 'latih') { beriExp(k, 80); k.pas.forEach((m) => beriExp(G.mon[m], 90)); hasil = 'Ksatria dan monsternya pulang jauh lebih tangguh.'; }
      else if (e.jenis === 'monster') { const j = pilih(Object.keys(D.monster)); tambahMonster(G, S, j, Math.max(1, Math.floor(KP.rataLv(G, S)))); hasil = `${D.monster[j].nama} ikut pulang dan menunggu di cadangan.`; }
      if (!hasil) { const n = 50 + Math.min(70, G.bulan * 6); kj.mana += n; hasil = `Mendapat ${n} mana.`; }
      N.push({ teks: `${nm} kembali dari ${e.nama}. ${hasil}`, w: k.wil, bagus: 1 });
    } else { beriExp(k, 28); N.push({ teks: `${nm} kembali dari ${e.nama} dengan tangan kosong, tetapi lebih berpengalaman.`, w: k.wil }); }
  }
  G.bulan++; G.fase = 'atur';
  const p = KP.pemasukan(G, S); kj.mana = Math.max(0, kj.mana + p.bersih); N.push({ teks: `Upeti masuk ${p.masuk} mana, perawatan monster ${p.rawat} mana.` });
  Object.values(G.ks).forEach((k) => { k.aksi = null; k.asal = null; if (k.cedera > 0) k.cedera--; }); Object.values(G.mon).forEach((m) => { if (m.cedera > 0) m.cedera--; });
  if (G.bulan % 2 === 0) { const e = pilih(D.kejadian); kj.mana = Math.max(0, kj.mana + (e.mana || 0)); if (e.exp) Object.values(G.mon).filter((m) => m.fk === S).forEach((m) => beriExp(m, e.exp)); N.push({ teks: e.teks + (e.mana ? ` (${e.mana > 0 ? '+' : ''}${e.mana} mana)` : '') }); }
  KP.ksatria(G, S).forEach((k) => { beriExp(k, 16); k.pas.forEach((m) => beriExp(G.mon[m], 16)); });
  tawarkan(G); N.forEach((n) => n.teks && G.berita.push({ b: G.bulan, teks: n.teks, w: n.w })); G.berita = G.berita.slice(-40); return N;
};
KP._acak = (f) => { R = f; };
})();
