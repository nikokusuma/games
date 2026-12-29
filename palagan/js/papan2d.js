// Papan pertempuran 2D (kanvas biasa): cadangan bila WebGL tidak ada, atau bila pemain memilih grafik ringan.
(() => {
const { D, H, S } = window, { p, l, o, ST } = S, G = S.garis, P2 = window.PAPAN2D = {};
const tenang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
let Z = null;

/* ---------- Hiasan medan ---------- */
const HIAS = {
  pohon: p('M55 100C56 86 54 76 50 68L58 74 60 64 65 74 72 68C67 78 66 88 68 100Z', '#5a3a22', ST(2)) + p('M20 66C10 56 18 42 30 42 30 26 50 20 60 28 72 16 92 26 90 42 104 44 108 60 96 68 88 78 72 74 62 76 48 80 28 78 20 66Z', '#4c7a35', ST(2.2)) + p('M30 58C28 48 38 42 46 46 50 34 66 34 70 44 82 40 90 50 84 58 70 54 60 60 50 58 42 64 34 62 30 58Z', '#6f9c46') + l('M38 68q8 4 14 0M70 66q8 3 14 -2', 2, '#355a27'),
  palem: p('M56 100C58 80 54 62 48 46L54 44C62 60 64 80 64 100Z', '#8a6238', ST(2)) + l('M55 60l6 -2M57 70l6 -2M58 82l6 -1', 1.6, '#5a3a22') + ['M50 44C36 26 18 28 8 40 22 36 36 40 50 46Z', 'M50 44C40 38 22 46 18 62 28 52 40 50 50 48Z', 'M50 44C50 24 66 14 82 18 68 24 58 34 52 46Z', 'M50 44C64 30 84 32 92 46 78 42 64 44 52 48Z', 'M50 44C62 44 74 54 76 68 68 58 58 52 50 48Z'].map((d, i) => p(d, i % 2 ? '#5f9440' : '#4a7a33', ST(1.8))).join('') + o(48, 48, 4, 4, '#a8682c', ST(1.4)) + o(55, 50, 4, 4, '#a8682c', ST(1.4)),
  semak: p('M26 100C18 92 24 82 34 84 38 74 52 74 56 82 64 72 80 76 80 86 92 84 96 94 90 100Z', '#5c8a3c', ST(2.2)) + l('M40 90q6 -5 10 0M66 90q6 -5 10 0', 2, '#7dac50'),
  gunung: p('M4 100L34 44 44 56 62 14 82 52 92 42 116 100Z', '#8d7a62', ST(2.4)) + p('M62 14L82 52 92 42 116 100 74 100 70 60Z', '#67563f', 'opacity=".75"') + p('M62 14L50 42 58 38 64 46 70 36 76 42Z', '#f3ead3', ST(1.6)) + p('M34 44L26 60 34 56 40 62 44 56Z', '#cdbfa0', ST(1.4)) + l('M30 100L40 78M54 100L50 70M88 100L82 74', 2, '#5a4936'),
  candi: p('M18 100V88H102V100Z', '#a89a7c', ST(2.2)) + p('M26 88V76H94V88Z', '#c2b492', ST(2.2)) + p('M34 76V48H86V76Z', '#b3a583', ST(2.2)) + p('M72 48H86V76H72Z', '#8f8263', 'opacity=".7"') + p('M30 48V40H90V48Z', '#c9bb98', ST(2)) + p('M38 40L42 28H78L82 40Z', '#b3a583', ST(2)) + p('M46 28L50 16H70L74 28Z', '#c2b492', ST(2)) + p('M54 16L60 0 66 16Z', '#e0ab3d', ST(2)) + p('M52 76V60C52 52 68 52 68 60V76Z', '#2b1611', ST(1.8)) + p('M55 76V62C55 57 65 57 65 62V76Z', '#e8a030', 'opacity=".85"') + l('M30 82h60M34 44h52M46 34h28', 1.4, '#8f8263'),
  teratai: o(40, 84, 17, 7, '#4f8f5a', ST(1.8)) + o(78, 94, 15, 6, '#5fa066', ST(1.8)) + p('M34 82C30 72 36 68 40 64 44 68 50 72 46 82Z', '#f2b8c6', ST(1.6)) + p('M37 82C36 76 38 72 40 70 42 72 44 76 43 82Z', '#fbe3e6') + l('M94 88C94 74 98 62 104 54M100 88C100 78 104 70 110 66M88 88C88 78 86 68 82 62', 2.6, '#5a7a3a'),
  kristal: p('M34 100L26 74 38 52 48 78 44 100Z', '#8a3a7a', ST(2)) + p('M50 100L46 56 60 22 74 58 70 100Z', '#b04a96', ST(2)) + p('M60 22L74 58 70 100 60 100Z', '#6d2650', 'opacity=".7"') + p('M74 100L72 78 86 60 94 84 88 100Z', '#8a3a7a', ST(2)),
  mati: p('M54 100C58 82 56 66 46 54L30 46 48 48C50 38 46 28 40 18 54 28 58 40 60 50 66 40 78 34 92 32 78 42 70 54 68 66 68 80 70 90 74 100Z', '#4a3a42', ST(2)),
  rumput: l('M40 96C40 88 36 82 32 80M46 96C46 86 46 80 48 76M52 96C52 88 56 84 60 82', 2.4, '#6b8a3c'),
  batu: p('M36 100C34 88 44 80 56 82 68 78 82 88 82 100Z', '#9a8c74', ST(2)) + l('M46 90q8 -5 14 -3', 2, '#c2b492'),
};
const WARNA = { // atas, tepi terang, sisi
  biasa: { dataran: ['#93ab5e', '#b3c779', '#7a5632'], hutan: ['#67894a', '#86a660', '#5e432a'], gunung: ['#a89a78', '#c6b993', '#6d5a42'], rawa: ['#3f8d93', '#6fb7b6', '#2b5a5c'], candi: ['#c7b892', '#e2d6b4', '#85765a'] },
  pantai: { dataran: ['#dcc88e', '#eedfae', '#a07c4c'] }, gunung: { dataran: ['#a7a565', '#c4c281', '#77593a'] }, kota: { dataran: ['#b9ab6a', '#d3c78a', '#80603c'] },
  palung: { dataran: ['#6e5668', '#8d7387', '#3a2433'], hutan: ['#584a62', '#75657f', '#30222e'], gunung: ['#6b5b66', '#8c7a86', '#35272f'], rawa: ['#8c2f66', '#c25a94', '#43122f'], candi: ['#8d7f86', '#b3a5ab', '#4d4047'] },
};
const TINGGI = { dataran: 0, hutan: 0.03, gunung: 0.2, rawa: -0.14, candi: 0.14 };
const warnaMedan = (corak, m) => ((WARNA[corak] || {})[m]) || WARNA.biasa[m];

/* ---------- Gambar SVG menjadi bitmap ---------- */
const SIMPAN = new Map();
const muatSvg = (kunci, isi, vb) => { if (!SIMPAN.has(kunci)) SIMPAN.set(kunci, new Promise((ok) => { const i = new Image(), [, , w, h] = vb.split(' ').map(Number); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(S.svg(vb, isi, `width="${w * 3}" height="${h * 3}"`)); })); return SIMPAN.get(kunci); };
const VBU = '-14 -46 148 164';                             // bingkai sprite unit; kaki di (60,110)
const raster = (img, w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); if (img) c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };
const siluet = (src, warna) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = warna; x.fillRect(0, 0, c.width, c.height); return c; };
const kunciUnit = (u) => u.pemimpin ? `k-${u.ref}-${u.kelas}` : `m-${u.jenis}-${u.rupa}`;
const isiUnit = (u) => u.pemimpin ? S.sosokIsi({ id: u.ref, fk: u.faksi, el: u.el, kelas: u.kelas }, u.kelas) : S.monsterIsi(u.jenis, u.rupa);

P2.buat = (z, wadah) => {
  Z = z; Object.assign(Z, { partikel: [], angka: [], gerak: new Map(), kilat: new Map(), pudar: new Map(), hilang: new Set(), ank: [], guncang: 0, waktu: 0, hpT: new Map() });
  Z.B.unit.forEach((u) => Z.hpT.set(u.id, u.hp)); Z.cv = document.createElement('canvas'); wadah.prepend(Z.cv); Z.cx = Z.cv.getContext('2d');
  const V = { cv: Z.cv, tata, petakDi: unitDi, arah, jeda, putar() {}, pulihkan() {}, tutup() { Z.tutup = true; z.cv.remove(); if (Z === z) Z = null; } };
  V.siap = async () => { const [U, X] = await Promise.all([Promise.all(z.B.unit.map(async (u) => [kunciUnit(u), await muatSvg(kunciUnit(u), isiUnit(u), VBU)])), Promise.all(Object.entries(HIAS).map(async ([k, v]) => [k, await muatSvg('h-' + k, v, '0 -4 120 108')]))]); if (Z !== z) return; Z.gU = Object.fromEntries(U); Z.gH = Object.fromEntries(X); tata(); requestAnimationFrame(gambar); };
  V.angka = (u, t, c, k = 1, naik = 0) => { const [a, b] = posisi(u); Z.angka.push({ x: a, y: b - Z.s * (1.05 + naik), t, c, u: 0, l: 1000, k }); };
  V.jalan = async (u, j) => { const J = j.map((i) => [Z.P[i][0], Z.P[i][1] + atas(i)]); for (let k = 1; k < J.length; k++) { Z.gerak.set(u.id, J[k - 1]); hadapkan(u, J[k][0]); V.saatLangkah && V.saatLangkah(); await animasi(150, (q) => { const h = halus(q); Z.gerak.set(u.id, [J[k - 1][0] + (J[k][0] - J[k - 1][0]) * h, J[k - 1][1] + (J[k][1] - J[k - 1][1]) * h - Math.sin(q * Math.PI) * Z.s * 0.22]); }); if (Z !== z) return; } Z.gerak.delete(u.id); };
  V.serang = async (a, d, { jauh, balas }) => { hadapkan(a, posisi(d)[0]); if (!balas) hadapkan(d, posisi(a)[0]); if (jauh) await tembak(a, posisi(d), a.el); else await terjang(a, posisi(d)); };
  V.aji = async (a, j, q, K) => { const [ax, ay] = posisi(a), w = D.elemen[a.el].warna; Z.sasar = { kena: K.map((x) => x.q), warna: w }; await animasi(330, (k) => { if (Math.random() < 0.8) semburKe(ax, ay + Z.s * 0.2, a.el, 2, 0.8); Z.kilat.set(a.id, Math.sin(k * Math.PI) * 0.65); }); if (Z !== z) return; Z.kilat.delete(a.id); if (['serang', 'area'].includes(j.jenis)) { const P = [Z.P[q][0], Z.P[q][1] + atas(q)]; hadapkan(a, P[0]); if (H.jarak(a.q, q) > 1 || j.jenis === 'area') await tembak(a, P, a.el, 1.8); else await terjang(a, P); if (Z !== z) return; semburKe(P[0], P[1], a.el, j.jenis === 'area' ? 46 : 26, j.jenis === 'area' ? 2 : 1.4); Z.guncang = Z.s * 0.12; } else if (j.jenis === 'keliling') { semburKe(ax, ay, a.el, 46, 2.2); Z.guncang = Z.s * 0.16; } Z.sasar = null; };
  V.luka = (d, e, a) => { const [x, y] = posisi(d); if (e.telak) Z.guncang = Z.s * 0.2; semburKe(x, y, a ? a.el : 'api', e.telak ? 24 : 12); return turunHP(d, e.sisa, 240, true); };
  V.nilai = (u, e, w) => { semburKe(...posisi(u), w, 12); return turunHP(u, e.sisa, 200); }; V.pudar = pudarkan; V.kembali = () => {};
  return V;
};

/* ---------- Tata letak: mendatar (layar lebar) atau tegak (HP) ---------- */
const tata = () => {
  if (!Z || !Z.gU) return; const w = Z.cv.parentElement.clientWidth, h = Z.cv.parentElement.clientHeight; if (w < 40 || h < 40) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), tegak = Z.tegak = h > w * 0.92, sq = Z.sq = tegak ? 0.74 : 0.76;
  const lebar = tegak ? 11.3 : 16.9, tinggi = tegak ? 16.5 * sq + 2 : 11 * sq + 2.1;
  const s = Z.s = Math.min(w / lebar, h / tinggi, 74); Z.w = w; Z.h = h; Z.dpr = dpr;
  Z.cv.width = w * dpr; Z.cv.height = h * dpr; Z.cv.style.width = w + 'px'; Z.cv.style.height = h + 'px';
  const P = Array.from({ length: 63 }, (_, i) => { const [c, r] = H.kb(i), a = (c + 0.5 * (r & 1)) * Math.sqrt(3), b = r * 1.5; return tegak ? [b * s, -a * s * sq] : [a * s, b * s * sq]; });
  const X = P.map((q) => q[0]), Y = P.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const ox = w / 2 - (x0 + x1) / 2, oy = (h - (y1 - y0)) / 2 - y0 + s * 0.42;
  Z.P = P.map(([x, y]) => [x + ox, y + oy]);
  Z.sudut = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 180 * (60 * k + 30), c = Math.cos(a), d = Math.sin(a); return tegak ? [d * s, -c * s * sq] : [c * s, d * s * sq]; });
  const lu = s * 2.36, tu = lu * 164 / 148; Z.lu = lu; Z.tu = tu;
  Z.sU = {}; for (const [k, i] of Object.entries(Z.gU)) { const c = raster(i, lu * dpr, tu * dpr); Z.sU[k] = { n: c, p: siluet(c, '#fff8e8'), a: siluet(c, '#2a1c22') }; }
  const lh = s * 1.5; Z.lh = lh; Z.th = lh * 108 / 120; Z.sH = {}; for (const [k, i] of Object.entries(Z.gH)) Z.sH[k] = raster(i, lh * dpr, Z.th * dpr);
  papan();
};
const jejak = (x, c, i, dy = 0, kecil = 1) => { const [a, b] = Z.P[i]; x.beginPath(); Z.sudut.forEach(([u, v], k) => x[k ? 'lineTo' : 'moveTo'](a + u * kecil, b + v * kecil + dy)); x.closePath(); };
const atas = (i) => -TINGGI[Z.B.peta[i]] * Z.s;
const papan = () => { // papan diam digambar sekali
  const { w, h, dpr, s, B } = Z, c = Z.papan = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
  const urut = Z.urut = [...Array(63).keys()].sort((a, b) => Z.P[a][1] - Z.P[b][1] || a - b), r = H.acak(B.peta.length + B.corak.length * 77), dalam = s * 0.5;
  for (const i of urut) {
    const m = B.peta[i], [a, t, sisi] = warnaMedan(B.corak, m), y = atas(i);
    for (let d = dalam; d > y; d -= 1) { jejak(x, c, i, d); x.fillStyle = S.gelap(sisi, 0.12 + 0.5 * Math.max(0, d / dalam)); x.fill(); }
    jejak(x, c, i, y); x.fillStyle = a; x.fill(); x.save(); x.clip();
    const [px, py] = Z.P[i]; const g = x.createLinearGradient(px, py - s * 0.8 + y, px, py + s * 0.8 + y); g.addColorStop(0, t); g.addColorStop(0.55, a); g.addColorStop(1, S.gelap(a, 0.14)); x.fillStyle = g; x.fill();
    for (let k = 0; k < 16; k++) { x.fillStyle = r() < 0.5 ? S.terang(a, 0.22) : S.gelap(a, 0.14); x.globalAlpha = 0.5; x.beginPath(); x.ellipse(px + (r() - 0.5) * s * 1.7, py + y + (r() - 0.5) * s * 1.3, s * (0.03 + r() * 0.07), s * 0.025, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (m === 'rawa') { x.strokeStyle = t; x.lineWidth = Math.max(1, s * 0.045); x.globalAlpha = 0.8; for (let k = 0; k < 3; k++) { const yy = py + y - s * 0.35 + k * s * 0.36; x.beginPath(); for (let q = -4; q <= 4; q++) x.lineTo(px + q * s * 0.22, yy + (q % 2 ? 1 : -1) * s * 0.035); x.stroke(); } x.globalAlpha = 1; }
    if (m === 'candi') { x.strokeStyle = S.gelap(a, 0.22); x.lineWidth = 1; for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(px - s, py + y + k * s * 0.24); x.lineTo(px + s, py + y + k * s * 0.24); x.stroke(); } }
    x.restore(); jejak(x, c, i, y); x.strokeStyle = S.gelap(a, 0.42); x.lineWidth = 1.1; x.globalAlpha = 0.75; x.stroke(); x.globalAlpha = 1;
  }
};
const HIASAN = { biasa: { hutan: [['pohon', -0.42, -0.2, 0.92], ['palem', 0.42, -0.3, 0.9]], gunung: [['gunung', 0, -0.1, 1.28]], rawa: [['teratai', 0.1, 0.1, 0.92]], candi: [['candi', 0, -0.16, 1.16]] }, palung: { hutan: [['mati', -0.4, -0.2, 0.95], ['kristal', 0.42, -0.24, 0.75]], gunung: [['gunung', 0, -0.1, 1.28]], rawa: [], candi: [['candi', 0, -0.16, 1.16]] } };
const hiasPetak = (x, i, depan) => {
  const m = Z.B.peta[i], L = (HIASAN[Z.B.corak] || HIASAN.biasa)[m] || [], [a, b] = Z.P[i], y = atas(i), ada = H.di(Z.B, i);
  const taruh = (n, dx, dy, k) => { const w = Z.lh * k, t = Z.th * k; x.drawImage(Z.sH[n], a + dx * Z.s - w / 2, b + y + dy * Z.s * Z.sq + Z.s * 0.28 - t * 0.963, w, t); };
  if (!depan) { x.globalAlpha = ada && m !== 'hutan' ? 0.92 : 1; L.forEach((q) => taruh(q[0], q[1] * (i % 2 ? -1 : 1), q[2] - (ada && m !== 'rawa' ? 0.24 : 0), q[3] * (0.92 + (i * 7 % 5) * 0.04))); if (m === 'dataran' && i % 3 === 0) taruh(i % 2 ? 'rumput' : 'batu', (i % 5 - 2) * 0.2, 0.1, 0.42); x.globalAlpha = 1; }
  else if (m === 'hutan' && Z.B.corak !== 'palung') taruh('semak', i % 2 ? 0.45 : -0.45, 0.42, 0.42);
};

/* ---------- Gambar tiap bingkai ---------- */
const isiHex = (x, i, warna, alfa, garis, kecil = 0.94) => { jejak(x, null, i, atas(i), kecil); x.globalAlpha = alfa; x.fillStyle = warna; x.fill(); if (garis) { x.globalAlpha = Math.min(1, alfa + 0.45); x.strokeStyle = garis; x.lineWidth = Math.max(1.4, Z.s * 0.055); x.stroke(); } x.globalAlpha = 1; };
const posisi = (u) => { const g = Z.gerak.get(u.id); if (g) return g; const [a, b] = Z.P[u.q]; return [a, b + atas(u.q)]; };
const gambar = (t) => {
  if (!Z || Z.tutup) return; const z = Z, x = Z.cx, { s, B, dpr } = Z, dt = Math.min(50, t - (Z.t0 || t)); Z.t0 = t; Z.waktu = t;
  for (const a of [...Z.ank]) { a.m += dt * Z.cepat; const k = Math.min(1, a.m / a.lama); a.f(k); if (k >= 1) { Z.ank.splice(Z.ank.indexOf(a), 1); a.ok(); if (Z !== z) return; } }
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, Z.w, Z.h);
  if (Z.guncang > 0.2 && !tenang()) { x.translate((Math.random() - 0.5) * Z.guncang, (Math.random() - 0.5) * Z.guncang); Z.guncang *= 0.88; }
  x.drawImage(Z.papan, 0, 0, Z.w, Z.h); sorot(x, t);
  const U = B.unit.filter((u) => !Z.hilang.has(u.id)).map((u) => ({ u, q: posisi(u) }));
  for (const i of Z.urut) { hiasPetak(x, i, false); for (const { u, q } of U) if (!Z.gerak.has(u.id) && u.q === i) unit(x, u, q, t); hiasPetak(x, i, true); }
  for (const { u, q } of U) if (Z.gerak.has(u.id)) unit(x, u, q, t);
  for (const { u, q } of U) if (!Z.pudar.has(u.id)) palangHP(x, u, q);
  partikel(x, dt); angkaTerbang(x, dt);
  requestAnimationFrame(gambar);
};
const sorot = (x, t) => {
  const { B, pilih: u } = Z, denyut = 0.5 + 0.5 * Math.sin(t / 260);
  if (Z.so) {
    for (const i of Z.so.gerak) isiHex(x, i, '#3f8fe0', 0.42, '#d5ecff'); for (const i of Z.so.zona) { const [a, b] = Z.P[i]; x.beginPath(); x.ellipse(a, b + atas(i), Z.s * 0.2, Z.s * 0.2 * Z.sq, 0, 0, 7); x.strokeStyle = '#fff3d6'; x.lineWidth = 2; x.setLineDash([3, 3]); x.stroke(); x.setLineDash([]); }
    for (const i of Z.so.serang) isiHex(x, i, '#d8402e', 0.3, null); for (const i of Z.so.aji) isiHex(x, i, Z.so.wAji, 0.42 + denyut * 0.14, '#fff3d6'); for (const i of Z.so.target) isiHex(x, i, '#e0321f', 0.46 + denyut * 0.2, '#ffe0d2');
  }
  if (Z.sasar && Z.sasar.kena) for (const i of Z.sasar.kena) isiHex(x, i, Z.sasar.warna || '#ffd35a', 0.25 + denyut * 0.25, '#fff');
  if (u && u.hp > 0) isiHex(x, u.q, '#fff3c0', 0.2 + denyut * 0.25, '#fff3c0');
  if (Z.kursor != null) { jejak(x, null, Z.kursor, atas(Z.kursor), 0.98); x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.stroke(); }
};
const unit = (x, u, [a, b], t) => {
  const { s } = Z, spr = Z.sU[kunciUnit(u)], pd = Z.pudar.get(u.id), kl = Z.kilat.get(u.id) || 0, biru = u.sisi === 'biru', habis = u.sisi === Z.B.sisi && u.aksiSudah && !Z.gerak.has(u.id) && !pd;
  x.save(); x.translate(a, b); if (pd != null) x.globalAlpha = 1 - pd;
  // alas tim: lingkaran biru untuk pemain, belah ketupat merah untuk lawan
  x.beginPath(); if (biru) x.ellipse(0, s * 0.06, s * 0.6, s * 0.6 * Z.sq * 0.78, 0, 0, 7); else { const e = s * 0.7; x.moveTo(-e, s * 0.06); x.lineTo(0, s * 0.06 - e * 0.55); x.lineTo(e, s * 0.06); x.lineTo(0, s * 0.06 + e * 0.55); x.closePath(); }
  x.fillStyle = biru ? 'rgba(47,116,192,.62)' : 'rgba(196,58,44,.62)'; x.fill(); x.strokeStyle = biru ? '#cfe6ff' : '#ffd9cf'; x.lineWidth = u.pemimpin ? 3 : 1.7; x.stroke();
  const layang = u.terbang ? Math.sin(t / 420 + u.q) * s * 0.07 - s * 0.16 : 0, napas = 1 + Math.sin(t / 520 + u.q * 1.7) * 0.018 * (tenang() ? 0 : 1);
  if (u.terbang) { x.beginPath(); x.ellipse(0, s * 0.08, s * 0.34, s * 0.16, 0, 0, 7); x.fillStyle = 'rgba(27,13,18,.35)'; x.fill(); }
  const besar = u.ref === 'sangkala' ? 1.4 : u.pemimpin ? 1.04 : u.rupa != null ? 0.98 : 0.88, w = Z.lu * besar, h = Z.tu * besar;
  x.save(); x.scale(u.hadap ? u.hadap : biru ? 1 : -1, 1); const X0 = -w / 2, Y0 = s * 0.2 - h * (156 / 164) * napas + layang;
  if (habis) x.filter = 'none'; x.drawImage(spr.n, X0, Y0, w, h * napas); if (habis) { x.globalAlpha *= 0.42; x.drawImage(spr.a, X0, Y0, w, h * napas); }
  if (kl > 0) { x.globalAlpha = kl; x.drawImage(spr.p, X0, Y0, w, h * napas); } x.restore();
  x.restore();
};
const palangHP = (x, u, [a, b]) => {
  const { s } = Z, w = s * 1.12, h = Math.max(4, s * 0.13), y = b + s * 0.4, k = Math.max(0, (Z.hpT && Z.hpT.get(u.id) != null ? Z.hpT.get(u.id) : u.hp) / u.maks);
  x.fillStyle = '#1b0d12'; x.beginPath(); x.roundRect(a - w / 2 - 1.5, y - 1.5, w + 3, h + 3, 3); x.fill(); x.fillStyle = k > 0.5 ? '#7fbf4a' : k > 0.25 ? '#e8b030' : '#e0482f'; x.fillRect(a - w / 2, y, w * k, h);
  const f = Z.sasar && Z.sasar.ramal && Z.sasar.ramal.get(u.id); if (f) { const q = Math.min(k, f / u.maks); x.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(Z.waktu / 130)})`; x.fillRect(a - w / 2 + w * (k - q), y, w * q, h); }
  if (u.pemimpin) { x.save(); x.translate(a - w / 2 - s * 0.14, y + h / 2); const e = s * 0.17; x.beginPath(); x.moveTo(-e, e * 0.6); x.lineTo(-e, -e * 0.7); x.lineTo(-e * 0.4, -e * 0.1); x.lineTo(0, -e); x.lineTo(e * 0.4, -e * 0.1); x.lineTo(e, -e * 0.7); x.lineTo(e, e * 0.6); x.closePath(); x.fillStyle = '#f0c04a'; x.fill(); x.strokeStyle = '#1b0d12'; x.lineWidth = 1.4; x.stroke(); x.restore(); }
  const W = { racun: '#6fae3a', kunci: '#8a6238', lemah: '#7d3565', semangat: '#e8902a', perisai: '#4f8fc0' }; let n = 0; for (const e of Object.keys(u.ef)) { x.beginPath(); x.arc(a + w / 2 - n * s * 0.2, y - s * 0.08, s * 0.085, 0, 7); x.fillStyle = W[e]; x.fill(); x.strokeStyle = '#fff3d6'; x.lineWidth = 1.2; x.stroke(); n++; }
};

/* ---------- Partikel dan angka ---------- */
const semburKe = (a, b, el, n = 16, kuat = 1) => { if (tenang()) n = Math.min(n, 5); const c = D.elemen[el] ? D.elemen[el].warna : el, s = Z.s; for (let i = 0; i < n; i++) { const r = Math.random() * 6.28, v = (0.3 + Math.random()) * s * 0.0042 * kuat; Z.partikel.push({ x: a + (Math.random() - 0.5) * s * 0.4, y: b - s * 0.5 + (Math.random() - 0.5) * s * 0.4, vx: Math.cos(r) * v, vy: Math.sin(r) * v - s * 0.0016, u: 0, l: 380 + Math.random() * 420, c: i % 3 ? c : S.terang(c, 0.55), r: s * (0.05 + Math.random() * 0.09), g: el === 'api' || el === 'surya' || el === 'kala' ? -s * 0.0000045 : s * 0.000009, b: el }); } };
const partikel = (x, dt) => { for (const q of Z.partikel) { q.u += dt * Z.cepat; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; const k = 1 - q.u / q.l; if (k <= 0) continue; x.globalAlpha = Math.min(1, k * 1.6); x.fillStyle = q.c; x.beginPath(); if (q.b === 'bumi') x.rect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); else if (q.b === 'surya') { x.moveTo(q.x, q.y - q.r * 2); x.lineTo(q.x + q.r * 0.6, q.y); x.lineTo(q.x, q.y + q.r * 2); x.lineTo(q.x - q.r * 0.6, q.y); } else x.arc(q.x, q.y, q.r * (0.4 + k * 0.8), 0, 7); x.fill(); } x.globalAlpha = 1; Z.partikel = Z.partikel.filter((q) => q.u < q.l); };
const angka = (u, teks, warna, besar = 1) => { const [a, b] = posisi(u); Z.angka.push({ x: a, y: b - Z.s * 1.05, t: teks, c: warna, u: 0, l: 1000, k: besar }); };
const angkaTerbang = (x, dt) => { x.textAlign = 'center'; x.lineJoin = 'round'; for (const q of Z.angka) { q.u += dt * Math.min(Z.cepat, 1.6); const k = q.u / q.l, lompat = k < 0.18 ? 0.6 + k * 3 : 1.14 - Math.min(0.14, (k - 0.18)); x.globalAlpha = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1; x.font = `800 ${Math.round(Z.s * 0.52 * q.k * lompat + 4)}px "Alegreya Sans",sans-serif`; x.strokeStyle = '#1b0d12'; x.lineWidth = 4; const y = q.y - k * Z.s * 0.7; x.strokeText(q.t, q.x, y); x.fillStyle = q.c; x.fillText(q.t, q.x, y); } x.globalAlpha = 1; Z.angka = Z.angka.filter((q) => q.u < q.l); };
const animasi = (lama, f) => new Promise((ok) => { if (!Z) return ok(); if (tenang()) lama *= 0.5; Z.ank.push({ lama, f, m: 0, ok }); });
const jeda = (ms) => animasi(ms, () => {});

const turunHP = (u, ke, ms, goyang) => { const d = Z.hpT.get(u.id); return animasi(ms, (k) => { if (!Z || !Z.hpT) return; Z.hpT.set(u.id, d + (ke - d) * k); if (goyang) { Z.kilat.set(u.id, (1 - k) * 0.85); if (k >= 1) Z.kilat.delete(u.id); } }); };
const terjang = (a, [x, y]) => { const [x0, y0] = posisi(a); return animasi(210, (k) => { const h = Math.sin(k * Math.PI) * 0.5; if (k >= 1) Z.gerak.delete(a.id); else Z.gerak.set(a.id, [x0 + (x - x0) * h, y0 + (y - y0) * h]); }); };
const tembak = (a, [x, y], el, besar = 1) => { const [x0, y0] = posisi(a), c = D.elemen[el].warna, z = Z; return animasi(280, (k) => { if (Z !== z) return; const X = x0 + (x - x0) * k, Y = y0 - Z.s * 0.7 + (y - y0) * k - Math.sin(k * Math.PI) * Z.s * 0.8; for (let i = 0; i < 3; i++) Z.partikel.push({ x: X + (Math.random() - 0.5) * 4, y: Y + (Math.random() - 0.5) * 4, vx: 0, vy: 0, u: 0, l: 200, c: i ? c : S.terang(c, 0.6), r: Z.s * 0.13 * besar, g: 0, b: el }); }); };
const pudarkan = async (U, c) => { U.forEach((u) => { Z.pudar.set(u.id, 0); semburKe(...posisi(u), c, 20, 0.9); }); await animasi(480, (k) => U.forEach((u) => Z && Z.pudar.set(u.id, k))); if (Z) U.forEach((u) => { Z.hilang.add(u.id); Z.pudar.delete(u.id); }); };
const halus = (k) => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const hadapkan = (a, x) => { const d = x - posisi(a)[0]; if (Math.abs(d) > 2) a.hadap = d > 0 ? 1 : -1; };
const petakDi = (e) => { const b = Z.cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = 1e9, j = null; for (let i = 0; i < 63; i++) { const dx = x - Z.P[i][0], dy = (y - Z.P[i][1] - atas(i)) / Z.sq, d = dx * dx + dy * dy; if (d < m) { m = d; j = i; } } return m < (Z.s * 1.05) ** 2 ? j : null; };
const unitDi = (e) => { const i = petakDi(e); if (i != null && H.di(Z.B, i)) return i; const b = Z.cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (Z.so && i != null && (Z.so.gerak.includes(i) || Z.so.aji.includes(i))) return i; const u = H.hidup(Z.B).find((v) => { const [a, c] = posisi(v); return Math.abs(x - a) < Z.s * 0.5 && y < c && y > c - Z.s * 1.35; }); return u ? u.q : i; };
const arah = (q, k) => { const [x, y] = Z.P[q], v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; let m = -9, j = q; for (const n of H.TETANGGA[q]) { const dx = Z.P[n][0] - x, dy = (Z.P[n][1] - y) / Z.sq, c = (dx * v[0] + dy * v[1]) / Math.hypot(dx, dy); if (c > m + 0.01) { m = c; j = n; } } return j; };
})();
