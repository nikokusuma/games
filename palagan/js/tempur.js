// Kendali pertempuran: giliran pemain, panel unit, catatan, dan urutan animasi. Gambarnya oleh papan3d.js atau papan2d.js.
(() => {
const { D, H, AI, S, SUARA } = window, T = window.TEMPUR = {};
const $ = (q, e = document) => e.querySelector(q);

T.ikonUnit = (u, x = '') => u.pemimpin ? S.potret({ id: u.ref, fk: u.faksi, el: u.el }, x) : S.monster(u.jenis, u.rupa, x);

let Z = null;                                             // keadaan tampilan yang sedang berjalan
const BIRU = '#2f74c0', MERAH = '#c43a2c';

T.grafik = () => { try { return localStorage.getItem('palagan-grafik') === '2d' ? '2d' : '3d'; } catch (e) { return '3d'; } };
T.aturGrafik = (v) => { try { localStorage.setItem('palagan-grafik', v); } catch (e) { /* hanya sesi ini */ } };
T.mulai = async (cfg) => {
  T.tutup(); const B = cfg.B, d3 = T.grafik() === '3d' && window.PAPAN3D && window.PAPAN3D.bisa();
  Z = { cfg, B, pilih: null, mode: 'pilih', so: null, sasar: null, kursor: null, sibuk: false, cepat: T.cepat || 1, auto: false, log: [], lihat: null, tutup: false };
  const el = Z.el = document.createElement('section'); el.className = 'tempur' + (B.corak === 'palung' ? ' palung' : ''); el.setAttribute('aria-label', 'Medan pertempuran');
  el.innerHTML = `<header class="tp-atas"><div class="tp-giliran" id="tp-giliran" role="status"></div><div class="tp-ronde" id="tp-ronde"></div><div class="tp-alat"><button data-t="cepat" id="tp-cepat" title="Kecepatan animasi" aria-label="Kecepatan animasi">${{ 1: '1x', 1.8: '2x', 3: '3x' }[Z.cepat]}</button><button data-t="auto" id="tp-auto" aria-pressed="false">Otomatis</button><button data-t="menu">Menu</button></div></header>
  <div class="tp-medan" id="tp-medan" tabindex="0" aria-label="Papan hex. Tombol panah memindah kursor, Enter memilih, A untuk Aji, T untuk tunggu, E mengakhiri giliran.">${d3 ? `<div class="tp-putar"><button data-t="kiri" aria-label="Putar kamera ke kiri">${PUTAR(-1)}</button><button data-t="ulang" aria-label="Kembalikan kamera">${PUTAR(0)}</button><button data-t="kanan" aria-label="Putar kamera ke kanan">${PUTAR(1)}</button></div>` : ''}<div class="tp-kabar" id="tp-kabar" aria-live="polite"><div class="tp-muat">Pasukan bersiap…</div></div></div>
  <aside class="tp-panel"><div class="tp-kartu" id="tp-kartu"></div><div class="tp-aksi" id="tp-aksi"></div><ol class="tp-log" id="tp-log" aria-label="Catatan pertempuran"></ol></aside>`;
  cfg.wadah.replaceChildren(el); const z = Z, md = $('#tp-medan', el); kunci(true); segar();
  el.addEventListener('click', klikTombol); md.addEventListener('keydown', tekan); SUARA.lagu(cfg.bos ? 'bos' : 'tempur');
  try { Z.V = (d3 ? window.PAPAN3D : window.PAPAN2D).buat(Z, md); await Z.V.siap(); } catch (e) { if (Z !== z) return; console.warn('Papan 3D gagal, memakai papan 2D:', e.message); try { Z.V && Z.V.tutup(); } catch (x) { /* lanjut */ } Z.tutup = false; const pt = $('.tp-putar', el); if (pt) pt.remove(); Z.V = window.PAPAN2D.buat(Z, md); await Z.V.siap(); }
  if (Z !== z) { return; } Z.V.saatLangkah = () => SUARA.bunyi('langkah');
  let bawah = null; const kv = Z.V.cv; kv.addEventListener('pointerdown', (e) => { bawah = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }); kv.addEventListener('pointerup', (e) => { if (!bawah || !Z) return; const g = Math.hypot(e.clientX - bawah.x, e.clientY - bawah.y), lama = performance.now() - bawah.t; bawah = null; if (g < 9 && lama < 700) ketuk(e); }); kv.addEventListener('pointermove', arahkan); kv.addEventListener('pointerleave', () => { if (Z && !Z.pilih) { Z.lihat = null; kartu(); } });
  Z.ro = new ResizeObserver(() => { if (Z === z) Z.V.tata(); }); Z.ro.observe(md); $('#tp-kabar', el).innerHTML = '';
  kunci(false); segar(); catat(`Pertempuran dimulai di ${cfg.tempat || 'medan laga'}.`);
  kunci(true); await spanduk('Ronde 1', 'Giliranmu', BIRU); if (Z !== z) return; kunci(false); segar(); cekAuto();
};
const PUTAR = (s) => s === 0 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14M12 5l-3 3M12 5l3 3M12 19l-3-3M12 19l3-3M5 12l3-3M5 12l3 3M19 12l-3-3M19 12l-3 3"/></svg>' : `<svg viewBox="0 0 24 24" aria-hidden="true"${s > 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M6 9a7.5 7.5 0 1 1-1.2 6M6 3.5V9h5.5"/></svg>`;
T.tutup = () => { if (Z) { const z = Z; Z = null; z.tutup = true; z.ro && z.ro.disconnect(); clearTimeout(z.tu2); try { z.V && z.V.tutup(); } catch (e) { /* sudah tertutup */ } z.el.remove(); } };
T.keadaan = () => Z;

/* ---------- Memainkan kejadian dari mesin ---------- */
const cari = (id) => Z.B.unit.find((u) => u.id === id), nm = (u) => `<b class="${u.sisi}">${u.nama}</b>`, jeda = (ms) => Z ? Z.V.jeda(ms) : Promise.resolve();
const mainkan = async (E) => {
  const z = Z, V = Z.V;
  for (const e of E) {
    if (Z !== z) return;
    if (e.t === 'gerak') { if (e.jalur.length > 1) await V.jalan(cari(e.u), e.jalur); }
    else if (e.t === 'serang' || e.t === 'balas') { const a = cari(e.a), d = cari(e.d); SUARA.bunyi(e.jauh ? (a.pemimpin && D.dasarIdKelas(a.kelas) === 'pemanah' ? 'panah' : a.el) : 'tebas'); await V.serang(a, d, { jauh: e.jauh, balas: e.t === 'balas' }); }
    else if (e.t === 'aji') { const a = cari(e.a), j = D.aji[e.aji]; catat(`${nm(a)} memakai <i>${j.nama}</i>.`); umum(j.nama, D.elemen[a.el].warna); SUARA.bunyi(['sembuh', 'sembuhKel'].includes(j.jenis) ? 'sembuh' : ['semangat', 'perisai', 'gentar'].includes(j.jenis) ? 'efek' : a.el); await V.aji(a, j, e.q, e.kena.map(cari)); }
    else if (e.t === 'luka') { const d = cari(e.d), a = e.a && cari(e.a); SUARA.bunyi(e.telak ? 'telak' : 'kena'); V.angka(d, (e.telak ? 'Telak ' : '') + e.n, e.telak ? '#ffd35a' : '#fff6e2', e.telak ? 1.15 : 1); if (e.el !== 1) V.angka(d, e.el > 1 ? 'Unggul' : 'Lemah', e.el > 1 ? '#ffb08a' : '#c4d2d7', 0.6, 0.55); catat(`${nm(a)} ${e.balas ? 'membalas' : 'melukai'} ${nm(d)} <b>${e.n}</b>${e.telak ? ' (telak)' : ''}.`); await V.luka(d, e, a); }
    else if (e.t === 'racun') { const u = cari(e.u); V.angka(u, '-' + e.n, '#a6e06a', 0.85); catat(`${nm(u)} terkena racun ${e.n}.`); await V.nilai(u, e, '#6fae3a'); }
    else if (e.t === 'sembuh') { const u = cari(e.u); V.angka(u, '+' + e.n, '#b8f08a', 0.95); catat(`${nm(u)} pulih ${e.n} HP.`); await V.nilai(u, e, '#9ad86a'); }
    else if (e.t === 'efek') { const N = { racun: 'Racun', kunci: 'Terkunci', lemah: 'Serangan turun', semangat: 'Serangan naik', perisai: 'Terlindung' }; V.angka(cari(e.u), N[e.ef], e.ef === 'semangat' || e.ef === 'perisai' ? '#ffe08a' : '#ecc4ea', 0.62); await jeda(120); }
    else if (e.t === 'tumbang') { const u = cari(e.u); SUARA.bunyi('tumbang'); catat(`${nm(u)} ${u.pemimpin ? 'tumbang! Pasukannya kehilangan pemimpin.' : 'tumbang.'}`); await V.pudar([u], '#7a4a62'); }
    else if (e.t === 'bubar') { if (e.unit.length) { umum('Pemimpin tumbang, pasukan mundur!', '#a8721c'); catat('Semua monsternya kembali ke kabut.'); await jeda(500); if (Z === z) await V.pudar(e.unit.map(cari), '#cbb9a0'); } }
    else if (e.t === 'giliran') { const biru = e.sisi === 'biru'; segar(); SUARA.bunyi(biru ? 'giliran' : 'lawan'); await spanduk(`Ronde ${e.ronde}`, biru ? 'Giliranmu' : 'Giliran lawan', biru ? BIRU : MERAH); }
  }
};
const spanduk = async (kecil, besar, warna) => { const k = $('#tp-kabar', Z.el); k.innerHTML = `<div class="tp-spanduk" style="--w:${warna}"><small>${kecil}</small><strong>${besar}</strong></div>`; await jeda(760); if (Z && k.isConnected) k.innerHTML = ''; };
const umum = (teks, warna) => { const k = $('#tp-kabar', Z.el); k.innerHTML = `<div class="tp-umum" style="--w:${warna}">${teks}</div>`; clearTimeout(Z.tu2); const z = Z; Z.tu2 = setTimeout(() => { if (Z === z) k.innerHTML = ''; }, 1100); };
const catat = (h) => { Z.log.unshift(h); Z.log.length = Math.min(Z.log.length, 40); $('#tp-log', Z.el).innerHTML = Z.log.map((x) => `<li>${x}</li>`).join(''); };

/* ---------- Kendali ---------- */
const milikku = (u) => u && u.sisi === 'biru' && Z.B.sisi === 'biru' && !u.aksiSudah;
const hitungSorot = (u) => { // petak gerak (biru), jangkauan serang (merah), sasaran nyata
  const B = Z.B, R = H.jangkauan(B, u), bisa = H.bisaDiam(R), gerak = u.gerakSudah ? [] : bisa.filter((q) => q !== u.q), dari = u.gerakSudah ? [u.q] : bisa, Zn = H.zona(B, u.sisi), S1 = new Set();
  for (const q of dari) for (let i = 0; i < 63; i++) { const d = H.jarak(q, i); if (d > 0 && d <= u.jarak) S1.add(i); }
  gerak.concat(u.q).forEach((q) => S1.delete(q)); const T1 = u.aksiSudah ? [] : H.hidup(B, H.lawan(u.sisi)).filter((d) => dari.some((q) => H.jarak(q, d.q) <= u.jarak)).map((d) => d.q); T1.forEach((q) => S1.delete(q));
  return { R, gerak, serang: [...S1], target: T1, zona: gerak.filter((q) => Zn.has(q)), aji: [], wAji: '#e0ab3d' };
};
const pilihUnit = (u) => { Z.pilih = u; Z.mode = 'pilih'; Z.sasar = null; Z.so = u ? hitungSorot(u) : null; if (u) SUARA.bunyi('pilih'); segar(); };
const ketuk = (e) => { $('#tp-medan', Z.el).focus({ preventScroll: true }); Z.kursor = null; const i = Z.V.petakDi(e); if (i != null) petak(i); };
const arahkan = (e) => { if (!Z || !Z.V || e.pointerType === 'touch' || e.buttons) return; const i = Z.V.petakDi(e); if (i === Z.lihat) return; Z.lihat = i; Z.V.cv.style.cursor = i != null && (H.di(Z.B, i) || (Z.so && Z.so.gerak.includes(i))) ? 'pointer' : 'default'; if (!Z.pilih && !Z.sibuk) kartu(); };
const petak = async (i) => {
  if (Z.sibuk || Z.B.selesai) return; const B = Z.B, u = Z.pilih, x = H.di(B, i);
  if (Z.mode === 'aji' && milikku(u)) { if (Z.sasar && Z.sasar.q === i || (Z.sasar && Z.sasar.diri && i === u.q)) return lakukanAji(); if (Z.so.aji.includes(i)) return bidikAji(i); return batal(); }
  if (milikku(u) && x && x.sisi === 'merah') { // serang
    if (Z.sasar && Z.sasar.d === x) return lakukanSerang();
    const dari = cariPosisi(u, x); if (dari != null) return bidik(u, x, dari);
  }
  if (milikku(u) && !u.gerakSudah && Z.so && Z.so.gerak.includes(i)) return jalan(u, i);
  if (x) { if (x === u) return pilihUnit(null); return pilihUnit(x); }
  if (u && u.gerakSudah && !u.aksiSudah && u.sisi === 'biru') { umum('Ketuk Batal untuk mundur, atau Tunggu.', '#6b3d24'); return; }
  pilihUnit(null);
};
const cariPosisi = (u, x) => { if (H.jarak(u.q, x.q) <= u.jarak) return u.q; if (u.gerakSudah) return null; const Q = H.bisaDiam(Z.so.R).filter((q) => H.jarak(q, x.q) <= u.jarak); if (!Q.length) return null; return Q.sort((a, b) => (H.jarak(b, x.q) - H.jarak(a, x.q)) * (u.jarak > x.jarak ? 1 : 0) || H.kaliMedan(Z.B, u, a) - H.kaliMedan(Z.B, u, b) || Z.so.R.get(a).b - Z.so.R.get(b).b)[0]; };
const jalan = async (u, i) => { kunci(true); const R = Z.so.R; Z.so = null; Z.sasar = null; await mainkan(H.gerak(Z.B, u, i, R)); if (!Z) return; kunci(false); Z.so = hitungSorot(u); segar(); };
const bidik = (u, d, dari) => { const f = H.ramal(Z.B, u, d, { dari }); Z.sasar = { d, dari, f, kena: [d.q], warna: '#ffcf5a', ramal: new Map([[d.id, f.min], [u.id, f.pasti ? 0 : f.balas]]) }; if (dari !== u.q) Z.sasar.kena.push(dari); SUARA.bunyi('klik'); segar(); };
const lakukanSerang = async () => { const u = Z.pilih, { d, dari } = Z.sasar; kunci(true); const R = Z.so && Z.so.R; Z.so = null; Z.sasar = null; if (dari !== u.q) await mainkan(H.gerak(Z.B, u, dari, R)); if (!Z) return; await mainkan(H.serang(Z.B, u, d)); usai(); };
const modeAji = () => { const u = Z.pilih; if (!milikku(u) || u.jeda > 0) return; const A = H.arah(Z.B, u, u.aji), j = D.aji[u.aji]; Z.mode = 'aji'; Z.sasar = null; Z.so = { R: null, gerak: [], serang: [], target: [], zona: [], aji: A, wAji: D.elemen[u.el].warna }; if (!A.length) { umum(['sembuh', 'sembuhKel'].includes(j.jenis) ? 'Belum ada kawan yang terluka dalam jangkauan.' : 'Tidak ada sasaran dalam jangkauan. Bergeraklah lebih dekat.', '#6b3d24'); return batal(); } if (A.length === 1 && A[0] === u.q) bidikAji(u.q); else segar(); };
const bidikAji = (q) => { const u = Z.pilih, j = D.aji[u.aji], K = H.kena(Z.B, u, u.aji, q), m = new Map(); if (['serang', 'area', 'keliling'].includes(j.jenis)) K.forEach((x) => m.set(x.id, H.hitung(Z.B, u, x, { k: j.k * (j.jenis === 'area' && x.q !== q ? 0.65 : 1) }) * 0.92)); const area = j.jenis === 'area' ? [q, ...H.TETANGGA[q]] : K.map((x) => x.q); Z.sasar = { q, diri: q === u.q, K, kena: area, warna: D.elemen[u.el].warna, ramal: m, aji: 1 }; SUARA.bunyi('klik'); segar(); };
const lakukanAji = async () => { const u = Z.pilih, q = Z.sasar.q; kunci(true); Z.so = null; Z.sasar = null; await mainkan(H.pakaiAji(Z.B, u, q)); usai(); };
const batal = () => { const u = Z.pilih; if (Z.mode === 'aji' || Z.sasar) { Z.mode = 'pilih'; Z.sasar = null; if (u) Z.so = hitungSorot(u); return segar(); } if (u && H.batalGerak(u)) { Z.V.kembali(u); Z.so = hitungSorot(u); SUARA.bunyi('klik'); return segar(); } pilihUnit(null); };
const kunci = (v) => { Z.sibuk = v; Z.el.classList.toggle('sibuk', v); };
const usai = async () => { if (!Z) return; kunci(false); Z.mode = 'pilih'; Z.sasar = null; if (Z.B.selesai) return tamat(); const L = H.hidup(Z.B, 'biru').filter((u) => !u.aksiSudah); if (!L.length) return akhiri(); pilihUnit(null); };
const akhiri = async () => { if (!Z || Z.sibuk || Z.B.sisi !== 'biru') return; const z = Z; kunci(true); Z.pilih = null; Z.so = null; Z.sasar = null; H.hidup(Z.B, 'biru').forEach(H.tunggu); await mainkan(H.gantiGiliran(Z.B)); if (Z !== z) return; if (Z.B.selesai) return tamat(); await giliranAI('merah'); if (Z !== z) return; if (Z.B.selesai) return tamat(); await mainkan(H.gantiGiliran(Z.B)); if (Z !== z) return; if (Z.B.selesai) return tamat(); kunci(false); segar(); cekAuto(); };
const giliranAI = async (sisi) => { const z = Z; for (;;) { const E = AI.langkah(Z.B, sisi); if (!E) break; segar(); await mainkan(E); if (Z !== z) return; if (E.length) await jeda(170); if (Z !== z || Z.B.selesai) return; } };
const cekAuto = async () => { if (!Z || !Z.auto || Z.sibuk || Z.B.selesai || Z.B.sisi !== 'biru') return; const z = Z; kunci(true); Z.pilih = null; Z.so = null; Z.sasar = null; const ai = Z.B.ai; Z.B.ai = 1; for (;;) { if (!Z.auto) break; const E = AI.langkah(Z.B, 'biru'); if (!E) break; segar(); await mainkan(E); if (Z !== z) return; if (Z.B.selesai) { Z.B.ai = ai; return tamat(); } await jeda(130); if (Z !== z) return; } Z.B.ai = ai; kunci(false); segar(); if (Z.auto || !H.hidup(Z.B, 'biru').some((u) => !u.aksiSudah)) akhiri(); };
const tamat = async () => { const z = Z; kunci(true); segar(); const m = Z.B.selesai.menang === 'biru'; SUARA.lagu(null); SUARA.bunyi(m ? 'menang' : 'kalah'); await spanduk({ pemimpin: m ? 'Pemimpin lawan tumbang' : 'Pemimpinmu tumbang', habis: 'Pasukan habis', waktu: 'Ronde habis', mundur: 'Pasukan ditarik' }[Z.B.selesai.sebab], m ? 'Menang' : 'Kalah', m ? '#c98a1f' : '#54484f'); await jeda(500); if (Z === z) Z.cfg.akhir(Z.B); };
T.mundur = () => { if (!Z || Z.B.selesai) return; Z.B.selesai = { menang: 'merah', sebab: 'mundur' }; Z.auto = false; const f = Z.cfg.akhir, B = Z.B; f(B); };
const klikTombol = (e) => { const b = e.target.closest('[data-t]'); if (!b || !Z) return; const a = b.dataset.t; if (a === 'cepat') { Z.cepat = T.cepat = { 1: 1.8, 1.8: 3, 3: 1 }[Z.cepat]; b.textContent = { 1: '1x', 1.8: '2x', 3: '3x' }[Z.cepat]; return; } if (a === 'auto') { Z.auto = !Z.auto; b.setAttribute('aria-pressed', Z.auto); SUARA.bunyi('klik'); return cekAuto(); } if (a === 'menu') return Z.cfg.menu && Z.cfg.menu(); if (a === 'kiri' || a === 'kanan') return Z.V.putar(a === 'kiri' ? -1 : 1); if (a === 'ulang') return Z.V.pulihkan(); if (Z.sibuk) return; ({ serang: lakukanSerang, aji: modeAji, pakai: lakukanAji, batal, akhiri, tunggu: () => { H.tunggu(Z.pilih); SUARA.bunyi('klik'); usai(); }, lanjut: () => { const L = H.hidup(Z.B, 'biru').filter((u) => !u.aksiSudah), i = L.indexOf(Z.pilih); pilihUnit(L[(i + 1) % L.length] || null); } }[a] || (() => {}))(); };
const tekan = (e) => { if (!Z) return; const k = e.key; if (k === 'Escape') { batal(); } else if (k === 'e' || k === 'E') akhiri(); else if (k === 'Tab' && !e.shiftKey && Z.B.sisi === 'biru' && !Z.sibuk && H.hidup(Z.B, 'biru').some((u) => !u.aksiSudah && u !== Z.pilih)) { const L = H.hidup(Z.B, 'biru').filter((u) => !u.aksiSudah), i = L.indexOf(Z.pilih); if (i === L.length - 1) return; pilihUnit(L[i + 1]); Z.kursor = Z.pilih.q; } else if (k === 'a' || k === 'A') modeAji(); else if (k === 't' || k === 'T') { if (milikku(Z.pilih)) { H.tunggu(Z.pilih); usai(); } } else if (k === 'Enter' || k === ' ') { if (Z.kursor != null) petak(Z.kursor); } else if (k.startsWith('Arrow')) { const q = Z.kursor != null ? Z.kursor : Z.pilih ? Z.pilih.q : H.hidup(Z.B, 'biru')[0].q, j = Z.V.arah(q, k); Z.kursor = j; if (!Z.pilih) { Z.lihat = j; kartu(); } } else return; e.preventDefault(); };

/* ---------- Panel ---------- */
const EFEK = { racun: 'Racun', kunci: 'Terkunci', lemah: 'Serangan turun', semangat: 'Serangan naik', perisai: 'Terlindung' };
const segar = () => { if (!Z) return; const B = Z.B, biru = B.sisi === 'biru', g = $('#tp-giliran', Z.el); g.innerHTML = B.selesai ? 'Selesai' : biru ? 'Giliranmu' : '<span>Giliran </span>lawan'; g.dataset.sisi = B.sisi; $('#tp-ronde', Z.el).innerHTML = `Ronde <b>${Math.min(B.ronde, B.maks)}</b>/${B.maks}`; kartu(); aksi(); };
const lencana = (el) => `<span class="el" style="--e:${D.elemen[el].warna}">${D.elemen[el].nama}</span>`;
T.lencana = lencana;
const kartu = () => {
  const B = Z.B, u = Z.pilih || (Z.lihat != null && H.di(B, Z.lihat)), k = $('#tp-kartu', Z.el); let isi;
  if (!u) { const i = Z.lihat, m = i != null ? D.medan[B.peta[i]] : null, n = (s) => H.hidup(B, s).map((x) => `<span class="tp-mini ${s} ${x.aksiSudah && s === B.sisi ? 'sudah' : ''}" title="${x.nama}">${T.ikonUnit(x, 'aria-hidden="true"')}<i style="width:${x.hp / x.maks * 100}%"></i></span>`).join(''); isi = `<div class="tp-barisan"><div>${n('biru')}</div><div>${n('merah')}</div></div><p class="tp-ket">${m ? `<b>${m.nama}.</b> ${m.ket}` : B.bertahan ? (B.bertahan === 'merah' ? `Tumbangkan ksatria lawan sebelum ronde ${B.maks} habis.` : `Lindungi ksatriamu sampai ronde ${B.maks} habis, atau tumbangkan ksatria lawan.`) : 'Tumbangkan ksatria lawan untuk langsung menang.'}</p>${!m && B.ronde <= 2 ? '<p class="tp-ket">Ketuk unit birumu, lalu petak biru untuk bergerak atau musuh untuk menyerang.</p>' : ''}`; }
  else {
    const j = D.aji[u.aji], m = B.peta[u.q], kl = D.elemen[u.el], mm = H.kaliMedan(B, u), sp = Math.round(H.serangan(B, u)), F = Z.sasar && Z.sasar.f;
    isi = `<div class="tp-unit ${u.sisi}"><div class="tp-foto">${T.ikonUnit(u, 'aria-hidden="true"')}</div><div class="tp-info"><h3>${u.nama}</h3><p>${u.pemimpin ? D.kelas[u.kelas].nama : u.rupa != null ? 'Rupa tinggi' : 'Monster'} · Lv ${u.lv} ${lencana(u.el)}</p><div class="hp"><i style="width:${u.hp / u.maks * 100}%"></i><span>HP ${u.hp}/${u.maks}</span></div><dl><div><dt>Serang</dt><dd class="${sp > u.atk ? 'naik' : sp < u.atk ? 'turun' : ''}">${sp}</dd></div><div><dt>Tahan</dt><dd>${u.def}</dd></div><div><dt>Gerak</dt><dd class="${u.ef.kunci ? 'turun' : ''}">${H.geraknya(u)}</dd></div><div><dt>Jarak</dt><dd>${u.jarak}</dd></div></dl></div></div>`;
    if (F) { const d = Z.sasar.d; isi += `<p class="tp-ramal"><b>${d.nama}</b> kena <b>${F.min}-${F.maks}</b> dari ${d.hp} HP${F.el > 1 ? ' · <em class="naik">unggul elemen</em>' : F.el < 1 ? ' · <em class="turun">lemah elemen</em>' : ''}${F.pasti ? ' · <em class="naik">pasti tumbang</em>' : F.balas ? ` · balasan ${F.balas}` : ' · tanpa balasan'}</p>`; }
    else if (Z.sasar && Z.sasar.aji) isi += `<p class="tp-ramal"><b>${j.nama}</b>: ${Z.sasar.K.map((x) => x.nama + (Z.sasar.ramal.has(x.id) ? ` ±${Math.round(Z.sasar.ramal.get(x.id) / 0.92)}` : '')).join(', ')}</p>`;
    else isi += `<p class="tp-ket"><b>${j.nama}</b> ${u.jeda > 0 ? `(siap ${u.jeda} giliran lagi)` : '(siap)'}. ${j.ket}<br><b>${D.medan[m].nama}</b>${mm !== 1 ? `, luka ${mm < 1 ? '-' : '+'}${Math.round(Math.abs(1 - mm) * 100)}%` : ''} · unggul atas ${D.elemen[kl.kuat].nama}${Object.keys(u.ef).length ? ' · ' + Object.keys(u.ef).map((e) => EFEK[e]).join(', ') : ''}</p>`;
  }
  k.innerHTML = isi;
};
const aksi = () => {
  const u = Z.pilih, a = $('#tp-aksi', Z.el), t = (n, x, c = '', d = '') => `<button data-t="${n}" class="${c}" ${d}>${x}</button>`; let h = '';
  if (Z.B.sisi !== 'biru' || Z.B.selesai) h = '<p class="tp-tunggu">Lawan sedang bergerak…</p>';
  else if (Z.sasar && Z.sasar.d) h = t('serang', 'Serang', 'utama') + t('batal', 'Batal');
  else if (Z.sasar && Z.sasar.aji) h = t('pakai', 'Pakai Aji', 'utama') + t('batal', 'Batal');
  else if (Z.mode === 'aji') h = '<p class="tp-tunggu">Pilih petak sasaran.</p>' + t('batal', 'Batal');
  else if (milikku(u)) h = t('aji', u.jeda > 0 ? `Aji (${u.jeda})` : 'Aji', '', u.jeda > 0 ? 'disabled' : '') + t('tunggu', 'Tunggu') + t('batal', u.gerakSudah ? 'Batal' : 'Tutup') + t('akhiri', 'Akhiri giliran', 'akhir');
  else { const n = H.hidup(Z.B, 'biru').filter((x) => !x.aksiSudah).length; h = t('lanjut', `Unit berikutnya (${n})`, 'utama') + t('akhiri', 'Akhiri giliran', 'akhir'); }
  a.innerHTML = h;
};
T._uji = { petak: (i) => petak(i), segar };
})();
