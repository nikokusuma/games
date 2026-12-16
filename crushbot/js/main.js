// Crush Bot — game arena robot tarung mini. Alur menu, garasi, toko, turnamen, kuis pit stop, latihan, duel online.
import * as THREE from 'three';
import * as St from './state.js';
import { PART, KATEGORI, SERI, WARNA, PIALA, ARENA, JUMLAH_LAGA, VERSI, hitungStat, nilaiBatang, laga, lagaAwal, levelSoal, hadiahMenang, hadiahKalah } from './data.js';
import { ambilSoal, MAPEL } from './soal.js';
import { buatRobot, siapkan } from './robot.js';
import { Pertarungan } from './battle.js';
import { Kendali } from './input.js';
import { siapkanAudio, aturSuara, suara, suaraMesin } from './audio.js';
import { Akun, AKUN_AKTIF } from './akun.js';
import { htmlAkun, aksiAkun, formBaru, esc } from './akunui.js';
import { buatRuang, gabungRuang, kirim, tutupJaringan, adaPeer } from './jaringan.js';

const $ = (id) => document.getElementById(id);
const koin = (n) => '🪙 ' + Math.max(0, Math.floor(n)).toLocaleString('id-ID');
const bintangStr = (n, maks = 3) => '★'.repeat(n) + '☆'.repeat(Math.max(0, maks - n));
const IKON_PART = { kumbang: '🐞', sriti: '🐦', petir: '⚡', banteng: '🐂', kura: '🐢', pendorong: '🧱', baji: '📐', capit: '🦀', gergaji: '🪚', palu: '🔨', bor: '🔩',
  jip: '🚙', pikap: '🛻', sedan: '🚗', formula: '🏎️', buldoser: '🚜', ekskavator: '🏗️', lokomotif: '🚂', truktambang: '🚛',
  api: '🔥', es: '❄️', angin: '🌪️', batu: '🪨', hovercraft: '💨', kapalselam: '⚓', jet: '✈️', roket: '🚀',
  tombak: '🔱', rantai: '⛓️', pisau: '🗡️', meriam: '💣' };
/** Susun HTML daftar part; untuk bodi dikelompokkan per seri (Klasik, Mobil, Mesin Berat, ...). */
function perSeri(kat, ids, fn) {
  if (kat !== 'bodi') return ids.map(fn).join('');
  return SERI.map((sr) => { const isi = ids.filter((id) => PART.bodi[id].seri === sr); return isi.length ? `<div class="judul-seri">${sr}</div>` + isi.map(fn).join('') : ''; }).join('');
}
const LAYAR = ['Judul', 'Profil', 'Garasi', 'Toko', 'Turnamen', 'PraLaga', 'Latihan', 'Duel', 'Akun', 'Atur', 'Bantuan', 'Tarung', 'Jeda', 'Hasil'];

/* ---------------------------------------------------------------- etalase 3D (robot berputar di menu) */
class Etalase {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1420);
    this.scene.fog = new THREE.Fog(0x0f1420, 6, 14);
    this.kamera = new THREE.PerspectiveCamera(36, 1, .05, 40);
    this.scene.add(new THREE.HemisphereLight(0xe6efff, 0x30283a, 1.4));
    const k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(2, 4, 3); k.castShadow = true; k.shadow.mapSize.set(1024, 1024);
    Object.assign(k.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: .5, far: 12 }); k.shadow.bias = -.002; this.scene.add(k);
    const t = new THREE.DirectionalLight(0xff9a4a, 1.2); t.position.set(-3, 1.5, -2); this.scene.add(t);
    const b = new THREE.DirectionalLight(0x4ab8ff, 1.0); b.position.set(3, 1, -3); this.scene.add(b);
    this.panggung = new THREE.Group(); this.scene.add(this.panggung);
    const alas = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, .14, 64), new THREE.MeshStandardMaterial({ color: 0x232b3d, metalness: .6, roughness: .35 }));
    alas.position.y = -.07; alas.receiveShadow = true; this.panggung.add(alas);
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(1.06, .025, 8, 80), new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: 0xff6a10, emissiveIntensity: 1.2 }));
    cincin.rotation.x = Math.PI / 2; cincin.position.y = .0; this.panggung.add(cincin);
    const lantai = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({ color: 0x141a28, roughness: .95 }));
    lantai.rotation.x = -Math.PI / 2; lantai.position.y = -.14; lantai.receiveShadow = true; this.scene.add(lantai);
    this.robot = null; this.kunci = ''; this.req = 0; this.sudut = .6; this.seret = null; this.putarOto = true;
  }
  async tampilkan(spek, skala = 1) {
    const kunci = JSON.stringify(spek) + skala;
    if (kunci === this.kunci) return;
    this.kunci = kunci; const req = ++this.req;
    try {
      const r = await buatRobot(spek, skala);
      if (req !== this.req) { r.buang(); return; }
      if (this.robot) this.robot.buang();
      this.robot = r; this.panggung.add(r.root);
    } catch (e) { console.warn(e); if (req === this.req) this.kunci = ''; }
  }
  render(renderer, dt, w, h, posisi) {
    if (!this.seret && this.putarOto) this.sudut += dt * .45;
    this.panggung.rotation.y = this.sudut;
    if (this.robot) this.robot.update(dt, 0, 0);
    const asp = w / h, tegak = asp < .9;
    this.kamera.aspect = asp;
    const jauh = tegak ? 3.9 : 3.1;
    this.kamera.position.set(0, jauh * .42, jauh);
    this.kamera.lookAt(0, .18, 0);
    let ox = 0, oy = 0;
    if (tegak) oy = posisi === 'tengah' ? 0 : h * .26;
    else if (posisi === 'kanan') ox = -w * .23; else if (posisi === 'kiri') ox = w * .24;
    this.kamera.setViewOffset(w, h, ox, oy, w, h);
    this.kamera.updateProjectionMatrix();
    renderer.render(this.scene, this.kamera);
  }
}

/* ---------------------------------------------------------------- game */
class Game {
  constructor() {
    this.akun = new Akun(this);              // memulihkan sesi akun (dan kunci simpanan) lebih dulu
    this.S = St.loadState();
    St.saveState(this.S);
    this.renderer = new THREE.WebGLRenderer({ canvas: $('kanvas'), antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.etalase = new Etalase();
    this.kendali = new Kendali();
    this.kendali.pasangSentuh($('zonaJoy'), $('tSerang'), $('tTurbo'), $('tJurus'), $('joyKnop'), $('joyDasar'));
    this.layar = ''; this.tarung = null; this.garasiKat = 'bodi'; this.tokoKat = 'bodi'; this.tokoPilih = null;
    this.uiAkun = { tab: 0, f: formBaru(), pesan: null, busy: false, confirm: null, papanMuat: false };
    this.formProfil = null; this.konfirmHapus = false; this.duel = null; this.latihan = { lawan: 0, arena: 0 };
    this.ukuran(); window.addEventListener('resize', () => this.ukuran());
    this.pasangEvent();
    this.terapkanAtur();
  }
  ukuran() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.S.atur.bayangan ? 1.5 : 1));
    this.renderer.setSize(w, h, false); this.w = w; this.h = h;
  }
  terapkanAtur() {
    aturSuara(this.S.atur.suara);
    this.renderer.shadowMap.enabled = !!this.S.atur.bayangan;
    this.ukuran();
  }
  get namaBot() { return this.S.namaBot || ('Bot ' + (this.S.nama || 'Saya')); }
  spekSaya(ganti) { const p = this.S.pakai; return Object.assign({ bodi: p.bodi, senjata: p.senjata, motor: p.motor, ban: p.ban, baterai: p.baterai, cat: p.cat, cat2: p.cat2 }, ganti || {}); }
  simpan(mendesak) { if (this.akun.conflict) return; St.saveState(this.S); this.akun.touch(mendesak); }
  toast(t, k = '') { const d = document.createElement('div'); d.textContent = t; d.className = k; $('toast').appendChild(d); setTimeout(() => d.remove(), 3300); }
  getar(ms) { if (this.S.atur.getar && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  /* ---------- boot ---------- */
  async boot() {
    const bar = $('muatBar');
    try {
      await siapkan(this.spekSaya());
      bar.style.width = '100%';
    } catch (e) {
      $('muatTeks').textContent = 'Gagal memuat model 3D. Periksa internet lalu muat ulang halaman.'; console.error(e); return;
    }
    $('muat').style.display = 'none';
    this.terakhir = performance.now();
    requestAnimationFrame((t) => this.loop(t));
    if (!this.S.nama || !this.S.kelas) this.buka('Profil'); else this.buka('Judul');
    if (this.akun.masuk) this.akun.startSync().then((r) => this.terapkanAkun(r, true));
  }
  loop(t) {
    const dt = Math.min(.1, (t - this.terakhir) / 1000); this.terakhir = t;
    try {
      if (this.tarung && (this.layar === 'Tarung' || this.layar === 'Jeda' || this.layar === 'Hasil' || this.kuisAktif)) this.tarung.frame(dt, this.w, this.h);
      else {
        const pos = { Judul: 'kanan', Profil: 'tengah' }[this.layar] || 'kiri';
        this.etalase.render(this.renderer, dt, this.w, this.h, pos);
      }
      this.akun.tick(dt);
    } catch (e) { console.error(e); if (!this._galat) { this._galat = true; this.toast('Kesalahan: ' + e.message, 'buruk'); } }
    requestAnimationFrame((x) => this.loop(x));
  }

  /* ---------- akun ---------- */
  onAkunStatus() { if (this.layar === 'Judul' || this.layar === 'Akun') this.render(); }
  onKonflik() { if (this.layar !== 'Tarung') this.buka('Akun'); else this.toast('⚠ Data akun berbeda dengan perangkat ini. Buka menu Akun.', 'buruk'); }
  gantiState(S, bersih) {
    this.S = St.normalize(S); St.saveState(this.S);
    if (bersih) this.akun.markClean(); else this.akun.touch(true);
    this.terapkanAtur();
    if (!this.S.nama || !this.S.kelas) this.buka('Profil'); else if (this.layar === 'Akun' && !this.akun.conflict) this.render(); else this.render();
  }
  terapkanAkun(r, awal) {
    if (!r) return;
    if (r.act === 'konflik') { this.buka('Akun'); return; }
    if (r.act === 'server' || r.act === 'baru') this.gantiState(r.S, true);
    else if (r.act === 'lokal') { if (!awal) this.gantiState(r.S, !this.akun.dirty); else this.render(); }
    else this.render();
    if (!awal && r.ok) this.toast('Masuk sebagai ' + this.akun.u.nama, 'baik');
    if (this.akun.dirty) this.akun.touch(true);
  }
  akunBaru(unggah) {
    if (unggah) { St.saveState(this.S); this.akun.markClean(); }
    else { const n = St.newState(); n.nama = this.akun.u.nama.slice(0, 20); n.kelas = this.S.kelas; this.gantiState(n, false); }
    this.render();
  }
  terapkanKeluar() { this.gantiState(St.loadState(), true); }

  /* ---------- layar ---------- */
  buka(nama) {
    if (nama !== 'Tarung' && nama !== 'Jeda' && nama !== 'Hasil' && this.tarung && !this.kuisAktif) this.akhiriTarung();
    this.layar = nama;
    LAYAR.forEach((l) => { const el = $('layar' + l); if (el) el.classList.toggle('on', l === nama || (l === 'Tarung' && (nama === 'Jeda'))); });
    document.body.classList.toggle('bertarung', nama === 'Tarung');
    this.kendali.aktif = nama === 'Tarung';
    if (nama === 'Tarung' && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (nama !== 'Tarung') this.kendali.reset();
    // robot di etalase
    if (nama === 'PraLaga' && this.pra) this.etalase.tampilkan(this.pra.lawanInfo.spek, this.pra.lawanInfo.skala || 1);
    else if (nama === 'Latihan' && this.latihan) this.etalase.tampilkan(this.spekLawanLatihan(), laga(this.latihan.lawan).lawan.spek.kuat ? 1.15 : 1);
    else if (nama !== 'Tarung' && nama !== 'Hasil' && nama !== 'Jeda') this.etalase.tampilkan(this.spekSaya(nama === 'Toko' && this.tokoPilih ? { [this.tokoKat]: this.tokoPilih } : null));
    this.render();
    const el = $('layar' + nama);
    if (el) { el.scrollTop = 0; const f = el.querySelector('[data-fokus]'); if (f && !('ontouchstart' in window)) setTimeout(() => f.focus(), 30); }
  }
  render() {
    const fn = this['h' + this.layar]; if (!fn) return;
    const el = $('layar' + this.layar); if (!el) return;
    const fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null;
    el.innerHTML = fn.call(this);
    if (fokus) { const i = el.querySelector(`[data-f="${fokus}"]`); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }
  }
  kembali() {
    const s = this.layar;
    if (s === 'Tarung') { this.jeda(); return; }
    if (s === 'Jeda') { this.lanjutTarung(); return; }
    if (s === 'Garasi' && this.kembaliKePra && this.pra) { this.kembaliKePra = false; this.buka('PraLaga'); return; }
    if (['Garasi', 'Toko', 'Turnamen', 'Latihan', 'Akun', 'Atur', 'Bantuan'].includes(s)) { if (this.akun.conflict && s === 'Akun') return; this.buka(s === 'Toko' && this.dariGarasi ? 'Garasi' : 'Judul'); this.dariGarasi = false; return; }
    if (s === 'PraLaga') { this.buka(this.pra && this.pra.jenis === 'latihan' ? 'Latihan' : 'Turnamen'); return; }
    if (s === 'Duel') { this.keluarDuel(); return; }
    if (s === 'Hasil') { this.tutupHasil('menu'); }
  }

  /* ---------- HTML layar ---------- */
  hJudul() {
    const S = this.S, A = this.akun;
    const pialaN = St.pialaDimenangkan(S);
    return `<div class="judul-kiri">
      <div class="logo">CRUSH BOT<small>ARENA ROBOT TARUNG</small></div>
      <div class="info-pemain"><span class="chip">👦 ${esc(S.nama || 'Pemain')} · Kelas ${S.kelas || '-'}</span><span class="chip koin">${koin(S.koin)}</span><span class="chip">⭐ ${S.stars}</span><span class="chip">🏆 ${pialaN}/${PIALA.length}</span></div>
      <div class="menu-utama">
        <button class="tombol utama lebar" data-a="buka" data-l="Turnamen" data-fokus>🏆 Turnamen</button>
        <button class="tombol biru" data-a="buka" data-l="Garasi">🔧 Garasi</button>
        <button class="tombol biru" data-a="buka" data-l="Toko">🛒 Toko Part</button>
        <button class="tombol hijau" data-a="buka" data-l="Duel">🌐 Duel Online</button>
        <button class="tombol hijau" data-a="buka" data-l="Latihan">🎯 Latihan</button>
        <button class="tombol" data-a="buka" data-l="Akun">👤 ${A.masuk ? esc(A.u.nama) : 'Masuk / Daftar'}</button>
        <button class="tombol" data-a="buka" data-l="Atur">⚙️ Pengaturan</button>
        <button class="tombol" data-a="buka" data-l="Bantuan" style="grid-column:1/-1">❓ Cara Main</button>
      </div>
      <div class="redup kecil">${A.masuk ? esc(A.statusText()) : 'Tanpa akun: progres tersimpan di perangkat ini.'} · Versi ${VERSI}</div>
    </div>`;
  }
  hProfil() {
    const S = this.S;
    if (!this.formProfil) this.formProfil = { nama: S.nama, namaBot: S.namaBot, kelas: S.kelas };
    const f = this.formProfil;
    return `<div class="kartu" style="width:min(520px,100%)">
      <div class="logo" style="font-size:40px;margin-bottom:8px">CRUSH BOT</div>
      <h2 style="margin-bottom:10px">Kenalan dulu, Perakit!</h2>
      <div class="form">
        <label>Nama panggilanmu<input data-f="pf_nama" maxlength="20" value="${esc(f.nama)}" autocomplete="off" data-fokus></label>
        <label>Nama robotmu<input data-f="pf_namaBot" maxlength="18" value="${esc(f.namaBot)}" placeholder="mis. Kilat Merah" autocomplete="off"></label>
        <label>Kelas (untuk soal kuis)</label>
        <div class="kelas-pilih">${[1, 2, 3, 4, 5, 6].map((k) => `<button class="${f.kelas === k ? 'on' : ''}" data-a="pf_kelas" data-k="${k}">${k}</button>`).join('')}</div>
        <div class="baris" style="margin-top:14px"><button class="tombol utama" data-a="pf_simpan">Simpan &amp; Mulai ▶</button>${S.nama && S.kelas ? '<button class="tombol" data-a="buka" data-l="Atur">Batal</button>' : ''}</div>
        <div id="pfPesan" class="pesan buruk"></div>
      </div></div>`;
  }
  batangStat(st, banding) {
    const a = nilaiBatang(st), b = banding ? nilaiBatang(banding) : null;
    return `<div class="batang">${a.map(([n, v], i) => {
      const kelas = b ? (v > b[i][1] ? 'naik' : v < b[i][1] ? 'turun' : '') : '';
      return `<span>${n}</span><i><em class="${kelas}" style="width:${v}%"></em></i><b class="kecil">${b && v !== b[i][1] ? (v > b[i][1] ? '▲' : '▼') : ''}</b>`;
    }).join('')}</div>`;
  }
  hGarasi() {
    const S = this.S, k = this.garasiKat, st = hitungStat(this.spekSaya());
    const daftar = k === 'cat' ? '' : perSeri(k, S.punya[k], (id) => {
      const p = PART[k][id];
      return `<button class="item ${S.pakai[k] === id ? 'on' : ''}" data-a="pasang" data-k="${k}" data-id="${id}"><div class="ic">${IKON_PART[id] || KATEGORI.find((x) => x.id === k).ikon}</div><div class="inf"><b>${p.nama}${S.pakai[k] === id ? ' ✓' : ''}</b><span>${p.desk}</span></div></button>`;
    });
    const sisaToko = k === 'cat' ? 0 : Object.keys(PART[k]).length - S.punya[k].length;
    return `<div class="sisi kartu">
      <div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>🔧 Garasi</h2><span class="chip koin">${koin(S.koin)}</span></div>
      <div class="baris"><b style="font-size:18px">🤖 ${esc(this.namaBot)}</b><button class="tombol kecil" data-a="buka" data-l="Atur">✏️ Ganti nama</button></div>
      <div class="tab">${KATEGORI.map((x) => `<button class="${x.id === k ? 'on' : ''}" data-a="garasiKat" data-k="${x.id}">${x.ikon} ${x.nama}</button>`).join('')}<button class="${k === 'cat' ? 'on' : ''}" data-a="garasiKat" data-k="cat">🎨 Cat</button></div>
      <div class="isi-gulir">
        ${k === 'cat' ? `<b>Warna utama</b><div class="warna" style="margin:6px 0 12px">${WARNA.map((w) => `<button style="background:${w}" class="${S.pakai.cat === w ? 'on' : ''}" data-a="cat" data-c="cat" data-w="${w}" aria-label="warna ${w}"></button>`).join('')}</div>
          <b>Warna aksen</b><div class="warna" style="margin-top:6px">${WARNA.map((w) => `<button style="background:${w}" class="${S.pakai.cat2 === w ? 'on' : ''}" data-a="cat" data-c="cat2" data-w="${w}" aria-label="aksen ${w}"></button>`).join('')}</div>`
        : `<div class="daftar">${daftar}</div>${sisaToko > 0 ? `<button class="tombol kecil" style="margin-top:8px" data-a="keToko" data-k="${k}">🛒 ${sisaToko} ${KATEGORI.find((x) => x.id === k).nama.toLowerCase()} lain di toko</button>` : ''}`}
        <h3 style="margin:14px 0 8px">Statistik robot</h3>${this.batangStat(st)}
        <div class="redup kecil" style="margin-top:8px">Senjata: ${PART.senjata[S.pakai.senjata].nama} — tombol Serang: <b>${PART.senjata[S.pakai.senjata].aksi}</b>, Jurus: <b>${PART.senjata[S.pakai.senjata].jurus}</b>. Seret robot untuk memutarnya.</div>
      </div></div>`;
  }
  hToko() {
    const S = this.S, k = this.tokoKat;
    const st0 = hitungStat(this.spekSaya());
    const items = perSeri(k, Object.keys(PART[k]), (id) => {
      const p = PART[k][id];
      const punya = S.punya[k].includes(id), buka = St.terbuka(S, k, id), pilih = this.tokoPilih === id;
      const harga = punya ? (S.pakai[k] === id ? '✓ Dipakai' : '✓ Punya') : !buka ? '🔒 ' + PIALA[p.buka - 1].ikon : koin(p.harga);
      let isi = '';
      if (pilih) {
        const st = hitungStat(this.spekSaya({ [k]: id }));
        isi = `<div style="margin-top:8px">${this.batangStat(st, st0)}</div><div class="baris" style="margin-top:8px">${punya ? (S.pakai[k] === id ? '' : `<button class="tombol hijau kecil" data-a="pasang" data-k="${k}" data-id="${id}">Pakai</button>`)
          : buka ? `<button class="tombol utama kecil${S.koin < p.harga ? ' mati' : ''}" data-a="beli" data-k="${k}" data-id="${id}">Beli ${koin(p.harga)}</button>${S.koin < p.harga ? '<span class="redup kecil">Koin belum cukup — menangkan laga atau jawab kuis!</span>' : ''}`
          : `<span class="redup kecil">Terbuka setelah memenangkan ${PIALA[p.buka - 1].nama}.</span>`}</div>`;
      }
      return `<div class="item ${pilih ? 'on' : ''} ${!buka && !punya ? 'kunci' : ''}" style="flex-wrap:wrap"><button class="baris" style="flex:1;background:none;text-align:left;width:100%;flex-wrap:nowrap" data-a="tokoPilih" data-id="${id}">
        <div class="ic">${IKON_PART[id] || KATEGORI.find((x) => x.id === k).ikon}</div><div class="inf"><b>${p.nama}</b><span>${p.desk}</span></div><div class="harga">${harga}</div></button><div style="width:100%">${isi}</div></div>`;
    });
    return `<div class="sisi kartu">
      <div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>🛒 Toko Part</h2><span class="chip koin">${koin(S.koin)}</span></div>
      <div class="tab">${KATEGORI.map((x) => `<button class="${x.id === k ? 'on' : ''}" data-a="tokoKat" data-k="${x.id}">${x.ikon} ${x.nama}</button>`).join('')}</div>
      <div class="redup kecil">Ketuk part untuk melihat robotmu dengan part itu dan perubahan statistiknya.</div>
      <div class="isi-gulir"><div class="daftar">${items}</div></div></div>`;
  }
  hTurnamen() {
    const S = this.S;
    let h = '';
    PIALA.forEach((p, pi) => {
      const awal = lagaAwal(pi), terbuka = S.maxLevel >= awal, menang = S.maxLevel >= awal + p.lawan.length;
      h += `<div class="piala" style="${terbuka ? '' : 'opacity:.5'}"><h3>${p.ikon} ${p.nama} ${menang ? '<span class="chip" style="font-size:12px">✓ Juara</span>' : ''}</h3>
        <div class="redup kecil" style="margin:4px 0 6px">${terbuka ? p.cerita : '🔒 Menangkan ' + PIALA[pi - 1].nama + ' dulu.'} · Arena: ${ARENA[p.arena].nama} · Hadiah juara ${koin(p.hadiah)}</div>`;
      if (terbuka) p.lawan.forEach((L, li) => {
        const i = awal + li, sudah = i < S.maxLevel, berikut = i === S.maxLevel;
        h += `<div class="lawan-baris"><span>${li === p.lawan.length - 1 ? '👑' : '🤖'}</span><span class="nm"><b>${esc(L.nama)}</b> · ${esc(L.bot)} <span class="redup kecil">(${PART.bodi[L.spek.bodi].nama} + ${PART.senjata[L.spek.senjata].nama})</span></span>
          ${sudah ? `<span class="bintang">${bintangStr(S.bintangLaga[i] | 0)}</span><button class="tombol kecil" data-a="laga" data-i="${i}">Ulang</button>` : berikut ? `<button class="tombol utama kecil" data-a="laga" data-i="${i}" data-fokus>Tanding ▶</button>` : '<span class="redup">🔒</span>'}</div>`;
      });
      h += '</div>';
    });
    return `<div class="sisi kartu"><div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>🏆 Turnamen</h2><span class="chip">⭐ ${S.stars}</span></div>
      <div class="redup kecil">Setiap laga: 3 soal Pit Stop, lalu adu robot. Menang 2 ronde lebih dulu untuk menang laga. Bintang: menang, menang 2-0, dan 3 soal benar.</div>
      <div class="isi-gulir">${h}</div></div>`;
  }
  hPraLaga() {
    const p = this.pra; if (!p) return '';
    const L = p.lawanInfo, A = ARENA[p.arena];
    return `<div class="sisi kartu">
      <div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>${p.judul}</h2></div>
      <div style="font-size:22px;font-weight:900">${esc(L.nama)} <span class="redup" style="font-size:16px">· ${esc(L.bot)}</span></div>
      <div class="dialog">💬 “${esc(p.sapa)}”</div>
      <div class="redup kecil">Robot lawan: ${PART.bodi[L.spek.bodi].nama} + ${PART.senjata[L.spek.senjata].nama}, ${PART.motor[L.spek.motor].nama}, ${PART.ban[L.spek.ban].nama}${L.skala > 1 ? ' · ukuran raksasa!' : ''}</div>
      <div class="redup kecil">Arena: <b>${A.nama}</b> — ${A.celah.length} celah${A.minyak.length ? ', genangan oli' : ''}${A.putar ? ', lantai putar' : ''}${A.paku.length ? ', dinding berpaku' : ''}.</div>
      <div class="item"><div class="ic">🧠</div><div class="inf"><b>Pit Stop: 3 soal kelas ${this.S.kelas}</b><span>Benar: Serangan +20%, Pertahanan +20%, Jurus penuh sejak awal. Salah: bonus setengah.</span></div></div>
      <div class="baris"><button class="tombol utama" data-a="mulaiPitStop" data-fokus>🧠 Pit Stop &amp; Tanding ▶</button><button class="tombol biru" data-a="garasiDariPra">🔧 Garasi</button></div>
    </div>`;
  }
  spekLawanLatihan() {
    const L = laga(this.latihan.lawan).lawan;
    return Object.assign({}, L.spek, { cat: L.warna[0], cat2: L.warna[1] });
  }
  hLatihan() {
    const S = this.S;
    const maks = Math.min(JUMLAH_LAGA - 1, S.maxLevel);
    const pialaN = St.pialaDimenangkan(S);
    this.latihan.lawan = Math.min(this.latihan.lawan, maks); this.latihan.arena = Math.min(this.latihan.arena, pialaN, ARENA.length - 1);
    let daftar = '';
    for (let i = 0; i <= maks; i++) {
      const x = laga(i);
      daftar += `<button class="item ${this.latihan.lawan === i ? 'on' : ''}" data-a="latLawan" data-i="${i}"><div class="ic">${x.bos ? '👑' : '🤖'}</div><div class="inf"><b>${esc(x.lawan.nama)} · ${esc(x.lawan.bot)}</b><span>${PIALA[x.piala].ikon} ${PIALA[x.piala].nama} · ${PART.bodi[x.lawan.spek.bodi].nama} + ${PART.senjata[x.lawan.spek.senjata].nama}</span></div></button>`;
    }
    const arena = ARENA.map((a, i) => i <= Math.min(ARENA.length - 1, pialaN) ? `<button class="${this.latihan.arena === i ? 'on' : ''}" data-a="latArena" data-i="${i}">${a.nama}</button>` : '').join('');
    return `<div class="sisi kartu"><div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>🎯 Latihan</h2></div>
      <div class="redup kecil">Bertanding bebas melawan robot yang sudah kamu temui. Hadiah koin lebih kecil daripada turnamen.</div>
      <b>Arena</b><div class="tab">${arena}</div>
      <b>Lawan</b><div class="isi-gulir"><div class="daftar">${daftar}</div></div>
      <button class="tombol utama" data-a="mulaiLatihan" data-fokus>Tanding ▶</button></div>`;
  }
  hDuel() {
    const d = this.duel || {};
    let isi = '';
    if (!adaPeer()) isi = '<div class="pesan buruk">Modul jaringan tidak termuat. Periksa internet lalu muat ulang halaman.</div>';
    else if (!d.status) {
      isi = `<div class="redup" style="line-height:1.5">Duel 1 lawan 1 secara langsung dengan teman di perangkat lain (perlu internet). Satu pemain membuat ruang, teman memasukkan kodenya.</div>
        <button class="tombol utama" data-a="duelBuat" data-fokus>➕ Buat Ruang Baru</button>
        <div class="form" style="margin-top:6px"><label>Kode ruang dari teman<input data-f="duelKode" maxlength="5" value="${esc(d.kode || '')}" style="text-transform:uppercase;letter-spacing:4px;font-weight:900" autocomplete="off"></label>
        <button class="tombol hijau" data-a="duelGabung">🔗 Gabung</button></div>`;
    } else if (d.status === 'menunggu' || d.status === 'menyambung') {
      isi = d.peran === 'host' ? `<div class="redup">Bagikan kode ini ke temanmu:</div><div class="kode-ruang">${esc(d.kode)}</div><div class="redup tengah">Menunggu teman bergabung…</div>` : '<div class="redup tengah">Menyambung ke ruang…</div>';
      isi += '<button class="tombol" data-a="keluarDuel">Batal</button>';
    } else if (d.status === 'lobi') {
      const saya = `<div>🤖 <b>${esc(this.S.nama)}</b><br><span class="redup kecil">${esc(this.namaBot)} · ${PART.bodi[this.S.pakai.bodi].nama} + ${PART.senjata[this.S.pakai.senjata].nama}</span></div>`;
      const lawan = d.lawan ? `<div>🆚 <b>${esc(d.lawan.nama)}</b><br><span class="redup kecil">${esc(d.lawan.bot)} · ${PART.bodi[d.lawan.spek.bodi].nama} + ${PART.senjata[d.lawan.spek.senjata].nama}</span></div>` : '<div class="redup">Menunggu…</div>';
      isi = `<div class="redup kecil">Ruang <b>${esc(d.kode)}</b> · ${d.peran === 'host' ? 'Kamu tuan rumah' : 'Kamu tamu'}</div><div class="pemain-lobi">${saya}${lawan}</div>
        <b>Arena</b><div class="tab">${ARENA.map((a, i) => `<button class="${d.arena === i ? 'on' : ''}" ${d.peran === 'host' ? `data-a="duelArena" data-i="${i}"` : 'disabled'}>${a.nama}</button>`).join('')}</div>
        <div class="redup kecil">Sebelum duel, masing-masing menjawab 3 soal Pit Stop sesuai kelasnya (20 detik per soal). Menang 2 ronde lebih dulu.</div>
        <div class="baris">${d.peran === 'host' ? `<button class="tombol utama${d.lawan ? '' : ' mati'}" data-a="duelMulai" data-fokus>Mulai Duel ▶</button>` : '<span class="redup">Menunggu tuan rumah memulai…</span>'}<button class="tombol" data-a="keluarDuel">Keluar</button></div>`;
    } else if (d.status === 'kuis') isi = '<div class="redup tengah">Pit Stop sedang berlangsung…</div>';
    else if (d.status === 'tunggukuis') isi = '<div class="redup tengah">Menunggu lawan selesai menjawab soal…</div>';
    if (d.pesan) isi += `<div class="pesan ${d.pesanK || 'buruk'}">${esc(d.pesan)}</div>`;
    return `<div class="sisi kartu"><div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>🌐 Duel Online</h2><span class="chip">🏅 ${this.S.duel.menang} menang</span></div>${isi}</div>`;
  }
  hAkun() {
    return `<div class="sisi kartu"><div class="kepala">${this.akun.conflict ? '' : '<button class="tombol kecil" data-a="kembali">◀</button>'}<h2>👤 Akun</h2></div><div class="isi-gulir">${htmlAkun(this, this.uiAkun)}</div></div>`;
  }
  hAtur() {
    const a = this.S.atur;
    const sakelar = (k, label, nilai) => `<button class="item ${nilai ? 'on' : ''}" data-a="atur" data-k="${k}"><div class="inf"><b>${label}</b></div><div class="harga">${nilai ? 'NYALA' : 'MATI'}</div></button>`;
    return `<div class="sisi kartu"><div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>⚙️ Pengaturan</h2></div><div class="isi-gulir"><div class="daftar">
      <button class="item" data-a="profil"><div class="ic">👦</div><div class="inf"><b>${esc(this.S.nama)} · Kelas ${this.S.kelas}</b><span>Robot: ${esc(this.namaBot)} — ketuk untuk mengganti nama atau kelas</span></div></button>
      ${sakelar('suara', '🔊 Suara', a.suara)}
      <button class="item" data-a="atur" data-k="kontrol"><div class="inf"><b>🎮 Cara mengendalikan</b><span>${a.kontrol === 'tank' ? 'Tank: atas/bawah = maju/mundur, kiri/kanan = belok' : 'Arah (mudah): robot berputar lalu melaju ke arah yang kamu tekan'}</span></div><div class="harga">${a.kontrol === 'tank' ? 'TANK' : 'ARAH'}</div></button>
      ${sakelar('bayangan', '✨ Grafis bagus (bayangan)', a.bayangan)}
      ${sakelar('getar', '📳 Getar saat terkena (HP)', a.getar)}
      <button class="item" data-a="layarPenuh"><div class="inf"><b>⛶ Layar penuh</b></div></button>
      <button class="item" data-a="ekspor"><div class="inf"><b>📤 Salin kode simpan</b><span>Untuk memindahkan progres tanpa akun</span></div></button>
      <button class="item" data-a="impor"><div class="inf"><b>📥 Muat kode simpan</b></div></button>
      <button class="item" data-a="hapus" style="${this.konfirmHapus ? 'border-color:var(--merah)' : ''}"><div class="inf"><b>🗑️ ${this.konfirmHapus ? 'Yakin? Ketuk lagi untuk menghapus semua progres' : 'Hapus semua progres'}</b>${this.akun.masuk ? '<span>Progres di akun ikut terhapus</span>' : ''}</div></button>
    </div></div></div>`;
  }
  hBantuan() {
    return `<div class="sisi kartu"><div class="kepala"><button class="tombol kecil" data-a="kembali">◀</button><h2>❓ Cara Main</h2></div><div class="isi-gulir" style="line-height:1.55">
      <p><b>Tujuan:</b> kalahkan robot lawan di arena. Menang satu ronde dengan cara:</p>
      <ul><li><b>CRUSH!</b> — ketahanan lawan habis.</li><li><b>RING OUT!</b> — dorong lawan keluar lewat celah dinding (bertanda garis kuning-hitam).</li><li><b>Waktu habis</b> — yang ketahanannya lebih banyak menang.</li></ul>
      <p>Menang <b>2 ronde</b> lebih dulu untuk memenangkan laga.</p>
      <p><b>Kendali keyboard:</b> W A S D atau panah = gerak · J / Spasi = Serang · tahan K / Shift = Turbo · L = Jurus · P / Esc = jeda.<br>
      <b>Layar sentuh:</b> joystick di kiri, tombol SERANG, TURBO, dan JURUS di kanan.</p>
      <p><b>Tips:</b> serangan dari samping dan belakang lebih sakit. Gergaji melukai hanya dengan menyentuh. Capit bisa menyeret lawan ke celah. Baji membuat lawan terlempar. Palu membuat lawan pusing.</p>
      <p><b>Jurus:</b> batang JURUS terisi saat kamu menyerang atau terkena. Saat penuh, tekan JURUS untuk serangan super.</p>
      <p><b>Pit Stop:</b> sebelum laga ada 3 soal sesuai kelasmu. Jawaban benar memberi bonus penuh, salah memberi setengahnya. Di turnamen dan latihan juga muncul <b>Kristal Kuis</b> 💎 di arena: ambil, jawab soal, dan robotmu diperbaiki.</p>
      <p><b>Garasi &amp; Toko:</b> rakit robot dari 5 bagian: Bodi, Senjata, Motor, Ban, Baterai. Beli part baru dengan koin dari kemenangan dan kuis. Part yang lebih kuat terbuka setelah memenangkan piala.</p>
      <p><b>Duel Online:</b> lawan temanmu di perangkat lain dengan kode ruang 5 huruf.</p>
      <p class="redup kecil">Crush Bot v${VERSI} — robot, arena, dan nama dalam game ini adalah rancangan asli.</p>
    </div></div>`;
  }
  hJeda() {
    const online = this.tarung && this.tarung.mode !== 'ai';
    return `<div class="kartu tengah" style="width:min(380px,100%);display:flex;flex-direction:column;gap:10px">
      <h2>⏸ ${online ? 'Menu' : 'Jeda'}</h2>
      ${online ? '<div class="redup kecil">Duel online tidak bisa dijeda.</div>' : ''}
      <button class="tombol utama" data-a="lanjut" data-fokus>▶ Lanjut</button>
      <button class="tombol" data-a="atur" data-k="suara">${this.S.atur.suara ? '🔊 Suara: nyala' : '🔇 Suara: mati'}</button>
      ${online ? '' : '<button class="tombol biru" data-a="ulangLaga">↻ Ulangi laga</button>'}
      <button class="tombol merah" data-a="menyerah">🏳️ ${online ? 'Keluar dari duel' : 'Menyerah'}</button></div>`;
  }
  hHasil() {
    const h = this.hasil; if (!h) return '';
    const judul = h.menang ? '🏆 MENANG!' : h.seri ? 'SERI' : 'KALAH';
    let isi = `<div class="logo" style="font-size:54px">${judul}</div><div style="font-size:20px;font-weight:800">${h.skor[0]} : ${h.skor[1]} <span class="redup" style="font-size:15px">ronde</span></div>`;
    if (h.dialog) isi += `<div class="dialog"><b>${esc(h.lawanNama)}:</b> “${esc(h.dialog)}”</div>`;
    if (h.bintang) isi += `<div class="bintang" style="font-size:34px">${bintangStr(h.bintang)}</div>`;
    const baris = [];
    if (h.koin) baris.push(`<span class="chip koin">+${koin(h.koin)}</span>`);
    if (h.benar !== undefined) baris.push(`<span class="chip">🧠 ${h.benar}/3 soal benar</span>`);
    if (h.stat && h.stat.ko) baris.push(`<span class="chip">💥 CRUSH ×${h.stat.ko}</span>`);
    if (h.stat && h.stat.ringout) baris.push(`<span class="chip">🌀 RING OUT ×${h.stat.ringout}</span>`);
    isi += `<div class="baris" style="justify-content:center">${baris.join('')}</div>`;
    if (h.pialaBaru !== null && h.pialaBaru !== undefined) {
      const p = PIALA[h.pialaBaru];
      const baru = [];
      Object.keys(PART).forEach((k) => Object.entries(PART[k]).forEach(([id, x]) => { if (x.buka === h.pialaBaru + 1) baru.push(x.nama); }));
      isi += `<div class="item on"><div class="ic">${p.ikon}</div><div class="inf"><b>${p.nama} dimenangkan! +${koin(p.hadiah)}</b><span>${baru.length ? 'Part baru di toko: ' + baru.join(', ') : (h.pialaBaru === PIALA.length - 1 ? 'Kamu Juara Nusantara Crush Bot!' : '')}</span></div></div>`;
    }
    let tombol = '';
    if (h.jenis === 'turnamen') {
      const lanjut = this.S.maxLevel < JUMLAH_LAGA && h.menang && h.i + 1 === this.S.maxLevel;
      tombol = `${lanjut ? '<button class="tombol utama" data-a="hasil" data-k="lanjut" data-fokus>Laga berikutnya ▶</button>' : `<button class="tombol utama" data-a="hasil" data-k="ulang" data-fokus>↻ ${h.menang ? 'Main lagi' : 'Coba lagi'}</button>`}
        <button class="tombol biru" data-a="hasil" data-k="garasi">🔧 Garasi</button><button class="tombol" data-a="hasil" data-k="turnamen">🏆 Turnamen</button>`;
    } else if (h.jenis === 'latihan') tombol = '<button class="tombol utama" data-a="hasil" data-k="ulang" data-fokus>↻ Lagi</button><button class="tombol" data-a="hasil" data-k="latihan">🎯 Latihan</button>';
    else tombol = '<button class="tombol utama" data-a="hasil" data-k="duelLagi" data-fokus>↻ Duel lagi</button><button class="tombol" data-a="hasil" data-k="keluarDuel">Keluar</button>';
    tombol += '<button class="tombol" data-a="hasil" data-k="menu">🏠 Menu</button>';
    return `<div class="sisi kartu tengah" style="gap:12px">${isi}<div class="baris" style="justify-content:center">${tombol}</div></div>`;
  }

  /* ---------- event ---------- */
  pasangEvent() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-a]'); if (!el || el.disabled || el.classList.contains('mati')) return;
      siapkanAudio();
      const a = el.dataset.a;
      if (!['jeda'].includes(a)) suara('klik');
      this.aksi(a, el.dataset, el);
    });
    document.addEventListener('input', (e) => {
      const f = e.target.dataset && e.target.dataset.f; if (!f) return;
      const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (f.startsWith('pf_')) this.formProfil[f.slice(3)] = v;
      else if (f === 'duelKode') { if (!this.duel) this.duel = {}; this.duel.kode = String(v).toUpperCase(); }
      else this.uiAkun.f[f] = v;
    });
    document.addEventListener('keydown', (e) => {
      siapkanAudio();
      if (this.kuisAktif) {
        const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, KeyA: 0, KeyB: 1, KeyC: 2, KeyD: 3 }[e.code];
        if (n !== undefined) { e.preventDefault(); this.kuisAktif.jawab(n); }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); this.kembali(); return; }
      if ((e.code === 'KeyP') && this.layar === 'Tarung') { this.jeda(); return; }
      if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.f) {
        const tbl = e.target.closest('.form') && e.target.closest('.form').querySelector('.tombol.hijau, .tombol.utama, .tombol.biru');
        if (tbl) { e.preventDefault(); tbl.click(); }
      }
      if (!e.ctrlKey && !e.metaKey && e.key.length === 1 && this.layar === 'Tarung') document.body.classList.remove('mode-sentuh');
    });
    window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') document.body.classList.add('mode-sentuh'); }, true);
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('mode-sentuh');
    // putar robot di etalase dengan menyeret kanvas
    const kv = $('kanvas');
    kv.addEventListener('pointerdown', (e) => { if (this.layar === 'Tarung') return; this.etalase.seret = { x: e.clientX, a: this.etalase.sudut }; });
    window.addEventListener('pointermove', (e) => { const s = this.etalase.seret; if (s) this.etalase.sudut = s.a + (e.clientX - s.x) * .012; });
    window.addEventListener('pointerup', () => { this.etalase.seret = null; });
    window.addEventListener('beforeunload', () => { this.simpan(); this.akun.flush(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.simpan(); this.akun.flush(); if (this.layar === 'Tarung' && this.tarung && this.tarung.mode === 'ai') this.jeda(); }
    });
  }

  async aksi(a, d, el) {
    const S = this.S;
    if (a.startsWith('a_')) return aksiAkun(this, this.uiAkun, a, d);
    switch (a) {
      case 'buka': this.buka(d.l); break;
      case 'kembali': this.kembali(); break;
      case 'pf_kelas': this.formProfil.kelas = +d.k; this.render(); break;
      case 'pf_simpan': {
        const f = this.formProfil, nama = String(f.nama || '').trim(), nb = String(f.namaBot || '').trim();
        const p = $('pfPesan');
        if (nama.length < 1) { p.textContent = 'Tulis nama panggilanmu dulu.'; return; }
        if (!f.kelas) { p.textContent = 'Pilih kelasmu (1 sampai 6).'; return; }
        S.nama = nama.slice(0, 20); S.namaBot = nb.slice(0, 18); S.kelas = f.kelas; this.formProfil = null;
        this.simpan(true); this.buka('Judul'); break;
      }
      case 'profil': this.formProfil = null; this.buka('Profil'); break;
      case 'garasiKat': this.garasiKat = d.k; this.render(); break;
      case 'pasang': S.pakai[d.k] = d.id; this.simpan(); suara('klik'); this.etalase.tampilkan(this.spekSaya(this.layar === 'Toko' && this.tokoPilih ? { [this.tokoKat]: this.tokoPilih } : null)); this.render(); break;
      case 'cat': S.pakai[d.c] = d.w; this.simpan(); this.etalase.tampilkan(this.spekSaya()); this.render(); break;
      case 'keToko': this.tokoKat = d.k; this.tokoPilih = null; this.dariGarasi = true; this.buka('Toko'); break;
      case 'tokoKat': this.tokoKat = d.k; this.tokoPilih = null; this.etalase.tampilkan(this.spekSaya()); this.render(); break;
      case 'tokoPilih': this.tokoPilih = this.tokoPilih === d.id ? null : d.id; this.etalase.tampilkan(this.spekSaya(this.tokoPilih ? { [this.tokoKat]: this.tokoPilih } : null)); this.render(); break;
      case 'beli': {
        const r = St.beli(S, d.k, d.id);
        if (!r.ok) { this.toast(r.pesan, 'buruk'); return; }
        suara('beli'); this.toast(PART[d.k][d.id].nama + ' dibeli dan dipasang!', 'baik'); this.simpan(true); this.render(); break;
      }
      case 'laga': this.siapkanLaga(+d.i); break;
      case 'garasiDariPra': this.kembaliKePra = true; this.buka('Garasi'); break;
      case 'mulaiPitStop': this.jalankanLaga(); break;
      case 'latLawan': this.latihan.lawan = +d.i; this.buka('Latihan'); break;
      case 'latArena': this.latihan.arena = +d.i; this.render(); break;
      case 'mulaiLatihan': this.siapkanLatihan(); break;
      case 'jeda': this.jeda(); break;
      case 'lanjut': this.lanjutTarung(); break;
      case 'ulangLaga': if (this.konteks) { const k = this.konteks; this.akhiriTarung(); this.mulaiDariKonteks(k, true); } break;
      case 'menyerah': this.menyerah(); break;
      case 'hasil': this.tutupHasil(d.k); break;
      case 'atur': {
        const t = S.atur;
        if (d.k === 'kontrol') t.kontrol = t.kontrol === 'tank' ? 'arah' : 'tank'; else t[d.k] = !t[d.k];
        this.simpan(); this.terapkanAtur(); this.render(); break;
      }
      case 'layarPenuh': try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch (e) { this.toast('Layar penuh tidak didukung di perangkat ini.', 'buruk'); } break;
      case 'ekspor': {
        const kode = St.exportSave(S);
        try { await navigator.clipboard.writeText(kode); this.toast('Kode simpan disalin. Tempel di perangkat lain lewat "Muat kode simpan".', 'baik'); }
        catch (e) { window.prompt('Salin kode simpan ini:', kode); }
        break;
      }
      case 'impor': {
        const t = window.prompt('Tempel kode simpan:'); if (!t) return;
        const o = St.importSave(t); if (!o) { this.toast('Kode simpan tidak valid.', 'buruk'); return; }
        this.gantiState(o, false); this.toast('Kode simpan dimuat!', 'baik'); break;
      }
      case 'hapus': {
        if (!this.konfirmHapus) { this.konfirmHapus = true; this.render(); setTimeout(() => { this.konfirmHapus = false; if (this.layar === 'Atur') this.render(); }, 4000); return; }
        this.konfirmHapus = false;
        const n = St.newState(); n.nama = S.nama; n.namaBot = S.namaBot; n.kelas = S.kelas; n.atur = S.atur;
        this.gantiState(n, !this.akun.masuk);
        if (this.akun.masuk && this.akun.siap) this.akun.forcePush();
        this.toast('Progres dihapus. Mulai lagi dari awal!', ''); this.buka('Judul'); break;
      }
      case 'duelBuat': this.duelBuat(); break;
      case 'duelGabung': this.duelGabung(); break;
      case 'duelArena': if (this.duel) { this.duel.arena = +d.i; this.kirimDuel({ t: 'arena', arena: this.duel.arena }); this.render(); } break;
      case 'duelMulai': this.duelMulai(); break;
      case 'keluarDuel': this.keluarDuel(); break;
    }
  }

  /* ---------- kuis ---------- */
  tanya(q, opsi = {}) {
    return new Promise((selesai) => {
      const el = $('layarKuis');
      const label = q.label ? ` <span class="chip" style="font-size:12px">${q.label}</span>` : '';
      el.innerHTML = `<div class="kartu kuis">
        <div class="baris" style="justify-content:space-between"><b style="font-size:18px">${opsi.judul || '🧠 Kuis'}</b><span class="redup">${opsi.sub || ''}</span></div>
        <div style="margin-top:10px"><span class="mapel">${esc(q.mapel)}</span>${label}</div>
        <div class="tanya">${esc(q.tanya)}</div>
        <div class="pilihan">${q.pilihan.map((p, i) => `<button data-k="${i}"><kbd>${i + 1}</kbd><span>${esc(p)}</span></button>`).join('')}</div>
        ${opsi.detik ? '<div class="waktu-kuis"><i id="kuisWaktu"></i></div>' : ''}
        ${opsi.bonusHtml || ''}
        <div id="kuisUmpan" class="pesan" style="min-height:22px"></div></div>`;
      el.classList.add('on');
      let sudah = false, timer = null;
      const jawab = (k) => {
        if (sudah) return; sudah = true; clearInterval(timer);
        const benar = k === q.benar;
        const tb = el.querySelectorAll('.pilihan button');
        tb.forEach((b, i) => { if (i === q.benar) b.classList.add('benar'); else if (i === k) b.classList.add('salah'); b.disabled = true; });
        suara(benar ? 'benar' : 'salah');
        $('kuisUmpan').className = 'pesan ' + (benar ? 'baik' : 'buruk');
        $('kuisUmpan').textContent = benar ? '✅ Benar! Hebat!' : (k < 0 ? '⏰ Waktu habis. ' : '❌ Kurang tepat. ') + 'Jawaban: ' + q.jawaban;
        setTimeout(() => { this.kuisAktif = null; el.classList.remove('on'); selesai({ benar }); }, benar ? 1100 : 2300);
      };
      el.querySelectorAll('.pilihan button').forEach((b) => b.addEventListener('click', () => { siapkanAudio(); jawab(+b.dataset.k); }));
      this.kuisAktif = { jawab };
      if (opsi.detik) {
        const t0 = performance.now();
        timer = setInterval(() => {
          const u = 1 - (performance.now() - t0) / 1000 / opsi.detik; const bar = $('kuisWaktu'); if (bar) bar.style.width = Math.max(0, u * 100) + '%';
          if (u <= 0) jawab(-1);
        }, 100);
      }
      if (!('ontouchstart' in window)) setTimeout(() => { const b = el.querySelector('.pilihan button'); if (b) b.focus(); }, 50);
    });
  }
  ambilSoal(level) {
    const S = this.S, kelas = S.kelas || 1;
    const q = ambilSoal(kelas, level, St.soalSudah(S, kelas));
    St.catatSoal(S, kelas, q.kunci);
    return q;
  }
  async pitStop(level, detik = 0) {
    const bonus = { serangan: 0, pertahanan: 0, meter: 0, benar: 0, hasil: [] };
    const nama = [['💥 Serangan', '+20%', '+10%'], ['🛡️ Pertahanan', '+20%', '+10%'], ['🌟 Jurus', 'penuh', 'setengah']];
    for (let k = 0; k < 3; k++) {
      const kartu = `<div class="bonus-kuis">${nama.map((n, i) => `<div class="${bonus.hasil[i] === true ? 'penuh' : bonus.hasil[i] === false ? 'setengah' : ''}">${n[0]}<br><b>${bonus.hasil[i] === undefined ? (i === k ? '← soal ini' : '…') : bonus.hasil[i] ? n[1] : n[2]}</b></div>`).join('')}</div>`;
      const q = this.ambilSoal(level);
      const r = await this.tanya(q, { judul: '🔧 Pit Stop', sub: `Soal ${k + 1} dari 3 · Kelas ${this.S.kelas}`, bonusHtml: kartu, detik });
      bonus.hasil[k] = r.benar;
      if (r.benar) { bonus.benar++; this.S.stat.benar++; this.S.koin += 5; } else this.S.stat.salah++;
    }
    bonus.serangan = bonus.hasil[0] ? .2 : .1; bonus.pertahanan = bonus.hasil[1] ? .2 : .1; bonus.meter = bonus.hasil[2] ? 100 : 50;
    this.simpan();
    return bonus;
  }

  /* ---------- turnamen & latihan ---------- */
  infoLawan(i) {
    const x = laga(i), L = x.lawan;
    return { nama: L.nama, bot: L.bot, spek: Object.assign({}, L.spek, { cat: L.warna[0], cat2: L.warna[1] }), skala: L.spek.kuat ? 1.15 : 1, kemampuan: L.kemampuan, gaya: L.gaya };
  }
  siapkanLaga(i) {
    const x = laga(i);
    this.pra = { jenis: 'turnamen', i, arena: PIALA[x.piala].arena, lawanInfo: this.infoLawan(i), sapa: x.lawan.sapa, judul: `${PIALA[x.piala].ikon} Laga ${x.idx + 1}${x.bos ? ' · FINAL' : ''}`, level: levelSoal(i) };
    this.buka('PraLaga');
  }
  siapkanLatihan() {
    const i = this.latihan.lawan, x = laga(i);
    this.pra = { jenis: 'latihan', i, arena: this.latihan.arena, lawanInfo: this.infoLawan(i), sapa: x.lawan.sapa, judul: '🎯 Latihan', level: levelSoal(Math.min(i, this.S.maxLevel)) };
    this.buka('PraLaga');
  }
  async jalankanLaga() {
    const p = this.pra; if (!p) return;
    const bonus = await this.pitStop(p.level);
    this.konteks = { jenis: p.jenis, i: p.i, arena: p.arena, bonus, level: p.level };
    this.mulaiDariKonteks(this.konteks);
  }
  async mulaiDariKonteks(k, ulang) {
    const L = this.infoLawan(k.i);
    const saya = { nama: this.S.nama, bot: this.namaBot, spek: this.spekSaya(), stat: hitungStat(this.spekSaya(), k.bonus), meterAwal: k.bonus.meter, kontrol: this.S.atur.kontrol };
    const lawan = { nama: L.nama, bot: L.bot, spek: L.spek, stat: hitungStat(L.spek), skala: L.skala, meterAwal: 0 };
    await this.mulaiTarung({ mode: 'ai', arena: k.arena, pemain: [saya, lawan], ai: { kemampuan: L.kemampuan, gaya: L.gaya }, kristal: true });
  }

  /* ---------- pertarungan ---------- */
  async mulaiTarung(opsi) {
    this.akhiriTarung();
    $('muat').style.display = 'flex'; $('muatTeks').textContent = 'Menyiapkan arena…'; $('muatBar').style.width = '10%';
    const t = new Pertarungan(Object.assign({
      renderer: this.renderer, kendali: this.kendali, kontrol: this.S.atur.kontrol, kualitas: this.S.atur.bayangan ? 1 : 0,
      cb: {
        selesai: (h) => setTimeout(() => this.selesaiTarung(t, h), 2600),
        kristal: () => this.soalKristal(t),
        kirim: (m) => this.kirimDuel(m),
        getar: (ms) => this.getar(ms),
      },
    }, opsi));
    this.tarung = t;
    try { await t.siapkan((u) => { $('muatBar').style.width = (10 + u * 90) + '%'; }); }
    catch (e) { console.error(e); $('muat').style.display = 'none'; this.toast('Gagal memuat arena. Periksa internet lalu coba lagi.', 'buruk'); this.tarung = null; this.buka('Judul'); return false; }
    $('muat').style.display = 'none';
    if (this.tarung !== t) { t.buang(); return false; }
    if (!opsi.tundaMulai) t.mulaiRonde();
    this.buka('Tarung');
    return true;
  }
  akhiriTarung() {
    if (!this.tarung) return;
    this.tarung.buang(); this.tarung = null; suaraMesin(null);
  }
  jeda() {
    if (!this.tarung || this.layar !== 'Tarung' || this.tarung.selesai) return;
    if (this.tarung.mode === 'ai') this.tarung.jeda = true;
    this.kendali.reset();
    this.buka('Jeda');
  }
  lanjutTarung() {
    if (!this.tarung) return;
    if (this.tarung.mode === 'ai' && !this.kuisAktif) { this.tarung.jeda = false; this.tarung.akum = 0; }
    this.buka('Tarung');
  }
  menyerah() {
    const t = this.tarung; if (!t) return;
    if (t.mode !== 'ai') { this.kirimDuel({ t: 'keluar' }); this.keluarDuel(true); return; }
    t.jeda = false; t.selesai = true;
    this.selesaiTarung(t, { pemenang: 1, skor: [t.skor[0], Math.max(2, t.skor[1])], stat: t.statLaga, dmg: t.dmgTotal, menyerah: true });
  }
  async soalKristal(t) {
    const q = this.ambilSoal(this.konteks ? this.konteks.level : 1);
    const r = await this.tanya(q, { judul: '💎 Kristal Kuis', sub: 'Benar: perbaikan penuh · Salah: setengah' });
    if (r.benar) { this.S.stat.benar++; this.S.koin += 5; } else this.S.stat.salah++;
    this.S.stat.kristal++; this.simpan();
    if (this.tarung === t) { t.hasilKristal(r.benar); if (this.layar === 'Jeda') { t.jeda = true; return; } this.kendali.reset(); }
  }
  selesaiTarung(t, h) {
    if (this.tarung !== t) return;
    const S = this.S, menang = h.pemenang === t.lokal;
    const skor = t.lokal === 1 ? [h.skor[1], h.skor[0]] : h.skor;
    const hasil = { menang, skor, stat: h.stat, jenis: this.konteks && t.mode === 'ai' ? this.konteks.jenis : 'duel' };
    if (t.mode === 'ai') {
      const k = this.konteks, x = laga(k.i);
      hasil.i = k.i; hasil.benar = k.bonus.benar; hasil.lawanNama = x.lawan.nama;
      hasil.dialog = menang ? x.lawan.kalah : x.lawan.menang;
      S.stat.ko += h.stat.ko; S.stat.ringout += h.stat.ringout;
      if (k.jenis === 'turnamen') {
        const ulang = k.i < S.maxLevel;
        let bintang = 0;
        if (menang) bintang = 1 + (skor[1] === 0 ? 1 : 0) + (k.bonus.benar === 3 ? 1 : 0);
        let kn = menang ? hadiahMenang(x.piala) : hadiahKalah(x.piala);
        if (ulang) kn = Math.round(kn * .5);
        if (h.menyerah) kn = 0;
        const info = St.catatLaga(S, k.i, menang, bintang, kn);
        hasil.koin = info.koin; hasil.bintang = bintang; hasil.pialaBaru = info.pialaBaru;
      } else {
        const kn = h.menyerah ? 0 : Math.round((menang ? hadiahMenang(x.piala) : hadiahKalah(x.piala)) * .4);
        S.koin += kn; S.stat.laga++; if (menang) S.stat.menang++; hasil.koin = kn;
      }
    } else {
      if (menang) S.duel.menang++; else S.duel.kalah++;
      const kn = menang ? 40 : 15; S.koin += kn; hasil.koin = kn; hasil.lawanNama = this.duel && this.duel.lawan ? this.duel.lawan.nama : '';
      if (this.duel) this.duel.status = 'lobi';
    }
    if (menang) suara('koin');
    this.simpan(true);
    this.hasil = hasil;
    this.buka('Hasil');
  }
  tutupHasil(k) {
    const h = this.hasil; this.hasil = null;
    this.akhiriTarung();
    if (k === 'lanjut') { this.siapkanLaga(this.S.maxLevel); return; }
    if (k === 'ulang') { if (h.jenis === 'turnamen') this.siapkanLaga(h.i); else { this.siapkanLatihan(); } return; }
    if (k === 'garasi') { this.buka('Garasi'); return; }
    if (k === 'turnamen') { this.buka('Turnamen'); return; }
    if (k === 'latihan') { this.buka('Latihan'); return; }
    if (k === 'duelLagi') { if (this.duel && this.duel.conn && this.duel.conn.open) { this.duel.status = 'lobi'; this.buka('Duel'); } else { this.duel = null; this.buka('Duel'); } return; }
    if (k === 'keluarDuel') { this.keluarDuel(); return; }
    if (h && h.jenis === 'duel') this.keluarDuel(true);
    this.buka('Judul');
  }

  /* ---------- duel online ---------- */
  infoSaya() { return { nama: this.S.nama, bot: this.namaBot, spek: this.spekSaya(), kelas: this.S.kelas, v: VERSI }; }
  kirimDuel(m) { if (this.duel && this.duel.conn) kirim(this.duel.conn, m); }
  async duelBuat() {
    this.duel = { status: 'menunggu', peran: 'host', arena: 0, kode: '' }; this.render();
    try {
      const kode = await buatRuang((conn) => {
        if (this.duel && this.duel.conn && this.duel.conn.open) { kirim(conn, { t: 'penuh' }); setTimeout(() => conn.close(), 300); return; }
        this.pasangKoneksi(conn);
      });
      if (!this.duel) { tutupJaringan(); return; }
      this.duel.kode = kode; this.render();
    } catch (e) { this.duel = { pesan: e.message }; this.render(); }
  }
  async duelGabung() {
    const kode = (this.duel && this.duel.kode || '').trim().toUpperCase();
    if (kode.length !== 5) { this.duel = { kode, pesan: 'Kode ruang harus 5 huruf.' }; this.render(); return; }
    this.duel = { status: 'menyambung', peran: 'tamu', kode, arena: 0 }; this.render();
    try { const conn = await gabungRuang(kode); if (!this.duel) { conn.close(); return; } this.pasangKoneksi(conn); }
    catch (e) { this.duel = { kode, pesan: e.message }; this.render(); }
  }
  pasangKoneksi(conn) {
    const d = this.duel; d.conn = conn; d.status = 'lobi';
    conn.on('data', (m) => this.pesanDuel(m));
    conn.on('close', () => this.putusDuel());
    conn.on('error', () => this.putusDuel());
    kirim(conn, { t: 'halo', info: this.infoSaya() });
    if (this.layar === 'Duel') this.render();
  }
  putusDuel() {
    if (!this.duel || this.duel.keluar) return;
    const diTarung = this.tarung && this.tarung.mode !== 'ai' && !this.tarung.selesai;
    this.duel = { pesan: 'Koneksi dengan lawan terputus.' };
    tutupJaringan();
    if (this.kuisAktif) this.kuisAktif.jawab(-1);
    if (diTarung || this.layar === 'Tarung' || this.layar === 'Jeda') { this.akhiriTarung(); this.toast('Koneksi dengan lawan terputus.', 'buruk'); this.buka('Duel'); }
    else if (this.layar === 'Duel') this.render();
    else if (this.layar !== 'Hasil') this.toast('Koneksi dengan lawan terputus.', 'buruk');
  }
  keluarDuel(diam) {
    if (this.duel) { this.duel.keluar = true; if (this.duel.conn) { try { kirim(this.duel.conn, { t: 'keluar' }); this.duel.conn.close(); } catch (e) {} } }
    tutupJaringan(); this.duel = null;
    if (this.tarung && this.tarung.mode !== 'ai') this.akhiriTarung();
    if (!diam) this.buka('Judul'); else if (this.layar === 'Tarung' || this.layar === 'Jeda') this.buka('Judul');
  }
  async pesanDuel(m) {
    const d = this.duel; if (!d || !m || typeof m !== 'object') return;
    switch (m.t) {
      case 'halo': {
        const i = m.info || {};
        const spek = i.spek || {};
        const aman = (k, def) => (PART[k][spek[k]] ? spek[k] : def);
        d.lawan = { nama: String(i.nama || 'Lawan').slice(0, 20), bot: String(i.bot || 'Robot').slice(0, 18), kelas: i.kelas | 0,
          spek: { bodi: aman('bodi', 'kumbang'), senjata: aman('senjata', 'pendorong'), motor: aman('motor', 'standar'), ban: aman('ban', 'standar'), baterai: aman('baterai', 'standar'),
            cat: /^#[0-9a-f]{6}$/i.test(spek.cat || '') ? spek.cat : '#2e9be6', cat2: /^#[0-9a-f]{6}$/i.test(spek.cat2 || '') ? spek.cat2 : '#f2f2ee' } };
        if (i.v && i.v !== VERSI) d.pesan = 'Versi game lawan berbeda (' + i.v + '). Muat ulang halaman jika terjadi masalah.';
        if (d.peran === 'host') kirim(d.conn, { t: 'arena', arena: d.arena });
        if (this.layar === 'Duel') this.render(); else if (this.layar === 'Hasil') this.toast(d.lawan.nama + ' masih di ruang duel.', '');
        break;
      }
      case 'penuh': this.duel = { pesan: 'Ruang sudah penuh.' }; tutupJaringan(); this.render(); break;
      case 'arena': d.arena = m.arena | 0; if (this.layar === 'Duel') this.render(); break;
      case 'kuis': if (d.peran === 'tamu') this.duelKuis(m.level); break;
      case 'kuisHasil': d.bonusLawan = m.bonus; this.cekMulaiDuel(); break;
      case 'mulai': if (d.peran === 'tamu') this.duelTarung(m); break;
      case 'st': if (this.tarung && this.tarung.mode === 'klien') this.tarung.terimaState(m); break;
      case 'siapTarung': d.tamuSiap = true; if (d.mulaiTarung) { const f = d.mulaiTarung; d.mulaiTarung = null; f(); } break;
      case 'in': if (this.tarung && this.tarung.mode === 'host') this.tarung.masukanJarak(m); break;
      case 'keluar': d.keluar = true; this.duel = { pesan: (d.lawan ? d.lawan.nama : 'Lawan') + ' keluar dari ruang.' }; tutupJaringan();
        if (this.layar === 'Tarung' || this.layar === 'Jeda' || this.kuisAktif) { if (this.kuisAktif) this.kuisAktif.jawab(-1); this.akhiriTarung(); this.buka('Duel'); }
        else if (this.layar === 'Duel') this.render(); else this.toast(this.duel.pesan, 'buruk');
        break;
    }
  }
  duelMulai() {
    const d = this.duel; if (!d || d.peran !== 'host' || !d.lawan) return;
    const level = 18;
    d.bonusLawan = null; d.bonusSaya = null;
    kirim(d.conn, { t: 'kuis', level, arena: d.arena });
    this.duelKuis(level);
  }
  async duelKuis(level) {
    const d = this.duel; if (!d) return;
    d.status = 'kuis'; this.render();
    const b = await this.pitStop(level, 20);
    if (this.duel !== d) return;
    d.bonusSaya = { serangan: b.serangan, pertahanan: b.pertahanan, meter: b.meter, benar: b.benar };
    d.status = 'tunggukuis'; this.buka('Duel');
    if (d.peran === 'tamu') kirim(d.conn, { t: 'kuisHasil', bonus: d.bonusSaya });
    else this.cekMulaiDuel();
  }
  cekMulaiDuel() {
    const d = this.duel; if (!d || d.peran !== 'host' || !d.bonusSaya || !d.bonusLawan) return;
    const bl = d.bonusLawan, k = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
    d.tamuSiap = false; d.mulaiTarung = null;
    const bonusLawan = { serangan: k(bl.serangan, 0, .2), pertahanan: k(bl.pertahanan, 0, .2), meter: k(bl.meter, 0, 100), benar: k(bl.benar, 0, 3) };
    const m = { t: 'mulai', arena: d.arena, host: this.infoSaya(), bonus: [d.bonusSaya, bonusLawan], tamu: d.lawan };
    kirim(d.conn, m);
    this.duelTarung(m);
  }
  async duelTarung(m) {
    const d = this.duel; if (!d) return;
    const host = d.peran === 'host';
    const infoHost = host ? this.infoSaya() : d.lawan, infoTamu = host ? d.lawan : this.infoSaya();
    const [b0, b1] = m.bonus;
    const p0 = { nama: infoHost.nama, bot: infoHost.bot, spek: host ? this.spekSaya() : d.lawan.spek, stat: hitungStat(host ? this.spekSaya() : d.lawan.spek, b0), meterAwal: b0.meter, kontrol: this.S.atur.kontrol };
    const p1 = { nama: infoTamu.nama, bot: infoTamu.bot, spek: host ? d.lawan.spek : this.spekSaya(), stat: hitungStat(host ? d.lawan.spek : this.spekSaya(), b1), meterAwal: b1.meter };
    this.konteks = null;
    d.status = 'tarung'; d.tamuSiap = d.tamuSiap && host ? d.tamuSiap : false;
    const ok = await this.mulaiTarung({ mode: host ? 'host' : 'klien', arena: m.arena | 0, pemain: [p0, p1], kristal: false, tundaMulai: host });
    if (!ok || this.duel !== d) return;
    if (!host) { this.tarung.mulaiRonde(); kirim(d.conn, { t: 'siapTarung' }); return; }
    // tuan rumah menunggu tamu selesai memuat arena (paling lama 20 detik)
    const t = this.tarung;
    t.pesan('Menunggu lawan…', 'Lawan sedang memuat arena', 20000);
    const mulai = () => { if (this.tarung === t && t.fase === 'muat') t.mulaiRonde(); };
    if (d.tamuSiap) mulai(); else { d.mulaiTarung = mulai; setTimeout(mulai, 20000); }
  }
}

const game = new Game();
window.crushbot = game;   // untuk pengujian
game.boot();
