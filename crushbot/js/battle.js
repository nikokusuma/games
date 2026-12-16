// Pertarungan Crush Bot: fisika 2D (bidang XZ), senjata, jurus, ring out, kristal kuis, AI, dan mode jaringan.
// mode: 'ai' (turnamen/latihan), 'host' (duel online, komputer ini menjalankan fisika), 'klien' (duel online, hanya menampilkan).
import * as THREE from 'three';
import { buatArena, buatCahaya, diCelah, diPaku, bungkus } from './arena.js';
import { Efek, TeksMelayang } from './fx.js';
import { buatRobot } from './robot.js';
import { ARENA } from './data.js';
import { suara, suaraMesin } from './audio.js';

const DT = 1 / 60;
const R_BOT = .46;
const S_ROBOT = 1.55;   // robot di arena dibuat lebih besar dari ukuran model aslinya
const WAKTU_RONDE = 60;
const MENANG_RONDE = 2;
const JENDELA = { pendorong: [.05, .25], baji: [.06, .3], capit: [.12, .35], gergaji: [0, .25], palu: [.25, .38], bor: [.1, .3],
  tombak: [.05, .2], rantai: [.12, .42], pisau: [0, .55], meriam: [.04, .05] };
const SUARA_SENJATA = { pendorong: 'piston', baji: 'baji', capit: 'capit', gergaji: 'gergaji', palu: 'palu', bor: 'bor', tombak: 'tombak', rantai: 'rantai', pisau: 'pisau', meriam: 'meriam' };
const SUDUT_KENA = { tombak: .45, rantai: 1.75, pisau: Math.PI };   // setengah sudut sasaran (radian); bawaan .7
const NAMA_JURUS = { pendorong: 'Dorongan Badai!', baji: 'Baji Langit!', capit: 'Capit Raksasa!', gergaji: 'Badai Gergaji!', palu: 'Palu Gempa!', bor: 'Bor Kilat!',
  tombak: 'Tombak Kilat!', rantai: 'Badai Gada!', pisau: 'Topan Pisau!', meriam: 'Hujan Peluru!' };
const kl = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = (id) => document.getElementById(id);

class Bot {
  constructor(i, info) {
    this.i = i; this.nama = info.nama; this.namaBot = info.bot; this.spek = info.spek; this.st = info.stat;
    this.skala = info.skala || 1; this.r = R_BOT * this.skala * S_ROBOT; this.m = this.st.berat * (this.skala > 1 ? 1.25 : 1);
    this.jangkau = this.st.jangkau * this.skala * S_ROBOT;
    this.hpMaks = this.st.hp * 2; this.meter = info.meterAwal || 0;   // ketahanan arena = 2x angka part (ronde lebih seru) this.kontrol = info.kontrol || 'arah';
    this.lastS = 0; this.lastJ = 0; this.r3d = null;
  }
  resetRonde(x, z, a) {
    Object.assign(this, {
      x, z, a, vx: 0, vz: 0, w: 0, y: 0, hp: this.hpMaks, turbo: this.st.turbo, turboJeda: 0, turboAktif: false,
      status: 'main', stun: 0, lempar: 0, lemparMaks: 1, cd: .5, aksi: null, pegang: null, dipegang: null, pegangT: 0, pegangJurus: false,
      jatuhT: 0, dash: 0, lindung: 0, gergajiCepat: 0, kenaTabrak: 0, dindingJeda: 0, pakuJeda: 0, macet: 0, maju: 0, asapT: 0, putarT: 0, putarArah: 1,
    });
  }
  get fx() { return Math.sin(this.a); }
  get fz() { return Math.cos(this.a); }
  get bisaKendali() { return this.status === 'main' && this.stun <= 0 && this.lempar <= 0 && !this.dipegang; }
}

/** Jarak kamera terkecil supaya seluruh arena (radius R) terlihat: sudut elevasi (derajat), fov vertikal, rasio layar. */
function jarakMuat(R, elevasi, vfov, asp) {
  const th = elevasi * Math.PI / 180, hv = vfov * Math.PI / 360 * .97, hh = Math.atan(Math.tan(vfov * Math.PI / 360) * asp) * .96;
  const tepi = R + (asp < .75 ? .25 : .45);
  for (let d = R; d < R * 8; d += .05) {
    const cy = d * Math.sin(th), cz = d * Math.cos(th), f = Math.atan2(-cy, -cz);
    const okV = [tepi, -tepi].every((z) => Math.abs(bungkus(Math.atan2(-cy, z - cz) - f)) <= hv);
    if (okV && tepi / d <= Math.tan(hh)) return { d, th };
  }
  return { d: R * 8, th };
}

/* ---------------------------------------------------------------- AI */
class OtakAI {
  constructor(bot, lawan, kemampuan, gaya, arena) {
    this.b = bot; this.o = lawan; this.k = kemampuan; this.gaya = gaya; this.p = arena;
    this.t = 0; this.out = { ix: 0, iz: 0, turbo: false, serangN: 0, jurusN: 0 };
    this.galat = 0; this.tunda = 0; this.mundurT = 0;
  }
  pikir(dt, A) {
    const b = this.b, o = this.o, k = this.k, out = this.out;
    this.t -= dt;
    if (this.mundurT > 0) this.mundurT -= dt;
    if (this.t > 0) return out;
    this.t = .3 - .2 * k + Math.random() * .08;
    if (Math.random() < .25) this.galat = (Math.random() - .5) * (1 - k) * 1.2;
    const R = A.r, rb = Math.hypot(b.x, b.z), phib = Math.atan2(b.z, b.x);
    const dx = o.x - b.x, dz = o.z - b.z, jarak = Math.hypot(dx, dz);
    const sudutKeLawan = bungkus(Math.atan2(dx, dz) - b.a);
    let tx = o.x, tz = o.z, turbo = false;
    // bahaya: dekat celah -> menjauh ke tengah
    const bahaya = rb > R - 1.4 && diCelah(A, phib, .25);
    if (bahaya && Math.random() < .55 + .45 * k) { tx = 0; tz = 0; turbo = rb > R - .8 && b.turbo > .3; }
    else if (this.mundurT > 0) { tx = b.x * .2; tz = b.z * .2; }
    else {
      const ofx = Math.sin(o.a), ofz = Math.cos(o.a);
      if (this.gaya === 'licin' && jarak > 1.4) { tx = o.x - ofx * 1.3 + ofz * .8; tz = o.z - ofz * 1.3 - ofx * .8; }   // memutar ke belakang/samping
      else if (this.gaya === 'dorong') {
        // dekati dari sisi yang berlawanan dengan celah terdekat, lalu dorong ke celah
        const ro = Math.hypot(o.x, o.z) || 1, phio = Math.atan2(o.z, o.x);
        let c = A.celah[0], best = 9;
        A.celah.forEach((cc) => { const d = Math.abs(bungkus(cc - phio)); if (d < best) { best = d; c = cc; } });
        const gx = Math.cos(c) * R * 1.2, gz = Math.sin(c) * R * 1.2;
        let ux = o.x - gx, uz = o.z - gz; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
        if (jarak > 1.25 && A.celah.length) { tx = o.x + ux * .9; tz = o.z + uz * .9; } else { tx = gx; tz = gz; }
        if (ro > R - 2 && jarak < 1.3) turbo = true;
      } else if (this.gaya === 'bertahan' && jarak > 2.6) { tx = o.x * .35; tz = o.z * .35; }
      if (jarak > 2.3 && Math.abs(sudutKeLawan) < .4 && Math.random() < k * .5 && b.st.senjata !== 'meriam') turbo = true;
      if (b.st.senjata === 'meriam') {                // penembak: jaga jarak lalu membidik
        if (jarak < 2.4) {                            // menjauh, tetapi condong ke tengah arena (jangan ke celah)
          let ux = b.x - o.x, uz = b.z - o.z; const ul = Math.hypot(ux, uz) || 1;
          tx = (b.x + ux / ul * 2) * .45; tz = (b.z + uz / ul * 2) * .45;
        }
        else { tx = o.x; tz = o.z; this.pelan = jarak < 6 ? .3 : 1; }
      } else this.pelan = 1;
    }
    let ax = tx - b.x, az = tz - b.z; const L = Math.hypot(ax, az) || 1;
    let ang = Math.atan2(ax, az) + this.galat * (b.st.senjata === 'meriam' ? .35 : 1);
    const besar = Math.min(1, L * 1.2 + .3) * (bahaya ? 1 : (this.pelan || 1));
    out.ix = Math.sin(ang) * besar; out.iz = Math.cos(ang) * besar;
    out.turbo = turbo && b.turbo > .2;
    // macet (menekan dinding) -> mundur sebentar
    if (b.maju < .2 && Math.hypot(out.ix, out.iz) > .7 && rb > R - .9) { b.macet += this.t; if (b.macet > 1.2) { this.mundurT = .8; b.macet = 0; } } else b.macet = 0;
    // serang & jurus
    if (o.status === 'main' && b.cd <= 0 && this.p.dalamJangkau(b, o, false, .15 + (1 - k) * .1)) {
      if (this.tunda <= 0) { if (Math.random() < .35 + .65 * k) this.tunda = (1 - k) * .7 + Math.random() * .3; }
      else { this.tunda -= this.t + .01; if (this.tunda <= 0) out.serangN++; }
    }
    if (b.meter >= 100 && o.status === 'main' && this.p.dalamJangkau(b, o, true, 1.0) && Math.random() < .35 + .5 * k) out.jurusN++;
    return out;
  }
}

/* ---------------------------------------------------------------- pertarungan */
export class Pertarungan {
  /**
   * opsi: { renderer, arena (indeks), pemain: [info0, info1] (info: {nama, bot, spek, stat, skala, meterAwal, kontrol}),
   *         mode: 'ai'|'host'|'klien', ai: {kemampuan, gaya}, kristal: bool, kendali, cb: {selesai, kristal, kirim, getar}, kualitas }
   */
  constructor(opsi) {
    this.o = opsi; this.mode = opsi.mode; this.cb = opsi.cb || {};
    this.lokal = this.mode === 'klien' ? 1 : 0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x10131c);
    this.scene.fog = new THREE.Fog(0x10131c, 16, 34);
    this.kamera = new THREE.PerspectiveCamera(42, 1, .1, 80);
    this.cfg = ARENA[opsi.arena] || ARENA[0];
    this.bots = opsi.pemain.map((p, i) => new Bot(i, p));
    this.skor = [0, 0]; this.ronde = 1; this.fase = 'muat'; this.faseT = 0; this.waktu = WAKTU_RONDE;
    this.acara = []; this.akum = 0; this.goyang = 0; this.lambat = 0; this.sorak = 0;
    this.dmgTotal = [0, 0]; this.statLaga = { ko: 0, ringout: 0, kristal: 0 };
    this.kristal = null; this.kristalT = 14 + Math.random() * 6; this.kirimT = 0; this.selesai = false;
    this.terima = null; this.jeda = false;
  }

  async siapkan(onProgres) {
    const q = this.o.kualitas ?? 1;
    buatCahaya(this.scene, q);
    const ar = buatArena(this.cfg, q); this.arena = ar; this.A = ar.A; this.scene.add(ar.grup);
    this.efek = new Efek(this.scene);
    this.teks = new TeksMelayang($('teksWadah'));
    let n = 0;
    const robot = await Promise.all(this.bots.map((b) => buatRobot(b.spek, b.skala * S_ROBOT).then((r) => { n++; if (onProgres) onProgres(n / 2); return r; })));
    robot.forEach((r, i) => { this.bots[i].r3d = r; this.scene.add(r.root); });
    // cincin penanda pemain lokal
    this.penanda = new THREE.Mesh(new THREE.RingGeometry(.58, .68, 40), new THREE.MeshBasicMaterial({ color: 0x46e0ff, transparent: true, opacity: .75, depthWrite: false }));
    this.penanda.rotation.x = -Math.PI / 2; this.scene.add(this.penanda);
    // kristal kuis
    this.kristalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(.28), new THREE.MeshStandardMaterial({ color: 0x7ff6ff, emissive: 0x2fb8ff, emissiveIntensity: .9, roughness: .15, metalness: .2 }));
    this.kristalMesh.visible = false; this.scene.add(this.kristalMesh);
    if (this.mode === 'ai') this.otak = new OtakAI(this.bots[1], this.bots[0], this.o.ai.kemampuan, this.o.ai.gaya, this);
    // peluru meriam
    this.peluru = []; this.peluruTampil = [];
    const geoP = new THREE.SphereGeometry(.13, 14, 10), matP = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: .8, roughness: .3, emissive: 0xff6a10, emissiveIntensity: .35 });
    this.mPeluru = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(geoP, matP); m.visible = false; m.castShadow = true; this.scene.add(m); return m; });
    this.masukan = [{ ix: 0, iz: 0, serangN: 0, jurusN: 0 }, { ix: 0, iz: 0, serangN: 0, jurusN: 0 }];
    this.hudAwal();
  }

  /* ---------------- alur ronde ---------------- */
  mulaiRonde() {
    const [a, b] = this.bots;
    a.resetRonde(0, 2.7, Math.PI); b.resetRonde(0, -2.7, 0);
    a.lastS = this.masukan[0].serangN; a.lastJ = this.masukan[0].jurusN;
    b.lastS = this.masukan[1].serangN; b.lastJ = this.masukan[1].jurusN;
    this.bots.forEach((x) => { x.r3d.menang(false); x.r3d.miring.rotation.set(0, 0, 0); x.r3d.miring.position.set(0, 0, 0); x.r3d.root.visible = true; });
    this.fase = 'hitung'; this.faseT = 0; this.waktu = WAKTU_RONDE; this.kristal = null; this.kristalT = 12 + Math.random() * 6; this.peluru = []; this.peluruTampil = [];
    this.hitungTerakhir = 4; this.hasilRonde = null;
    this.pesan('Ronde ' + this.ronde, '');
    this.hudRonde();
  }
  akhirRonde(pemenang, cara) {
    if (this.fase !== 'main') return;
    this.fase = 'akhir'; this.faseT = 0; this.hasilRonde = { pemenang, cara };
    if (pemenang >= 0) this.skor[pemenang]++;
    if (cara === 'ko' && pemenang >= 0) { this.statLaga.ko += pemenang === this.lokal ? 1 : 0; this.lambat = .9; }
    if (cara === 'ringout' && pemenang >= 0) this.statLaga.ringout += pemenang === this.lokal ? 1 : 0;
    const judul = { ko: 'CRUSH!', ringout: 'RING OUT!', waktu: 'WAKTU HABIS', seri: 'SERI' }[cara] || '';
    this.dorongAcara({ t: 'akhir', pemenang, cara, judul });
    this.bots.forEach((x) => { x.aksi = null; x.pegang = null; x.dipegang = null; });
    if (pemenang >= 0) this.bots[pemenang].r3d.menang(true);
  }
  lanjutSetelahRonde() {
    const s = this.skor;
    if (s[0] >= MENANG_RONDE || s[1] >= MENANG_RONDE || this.ronde >= 5) {
      let pemenang = s[0] > s[1] ? 0 : s[1] > s[0] ? 1 : (this.dmgTotal[0] >= this.dmgTotal[1] ? 0 : 1);
      this.fase = 'selesai'; this.selesai = true;
      this.dorongAcara({ t: 'selesai', pemenang });
      this.bots.forEach((x, i) => x.r3d.menang(i === pemenang));
      if (this.cb.selesai) this.cb.selesai({ pemenang, skor: [...s], stat: this.statLaga, dmg: this.dmgTotal });
      return;
    }
    this.ronde++; this.mulaiRonde();
  }

  /* ---------------- aksi ---------------- */
  cobaSerang(b, jurus = false) {
    if (b.status !== 'main' || this.fase !== 'main') return;
    if (jurus) { if (b.meter < 100 || !b.bisaKendali) return; b.meter = 0; b.dash = .5; b.r3d.aura(1.2); b.lindung = .35; }
    else if (b.cd > 0 || !b.bisaKendali) return;
    const jenis = b.st.senjata; const [w0, w1] = JENDELA[jenis];
    b.cd = b.st.jeda * (jurus ? .4 : 1);
    b.aksi = { jenis, t: 0, w0, w1: jurus ? Math.max(w1, .6) : w1, kena: false, jurus };
    if (jenis === 'gergaji') b.gergajiCepat = jurus ? 2.6 : 1.3;
    if (jenis === 'pisau') { b.putarT = jurus ? 1.1 : .55; b.putarArah = Math.random() < .5 ? 1 : -1; }
    this.dorongAcara({ t: 'serang', i: b.i, jurus, jenis });
  }
  kerusakan(A, B, dmg, tembus = false, x, z) {
    if (B.lindung > 0 || B.status !== 'main' || this.fase !== 'main') return 0;
    const def = B.st.pertahanan * (tembus ? .4 : 1);
    const nyata = dmg * 30 / (30 + def);
    B.hp = Math.max(0, B.hp - nyata);
    if (A) { A.meter = Math.min(100, A.meter + nyata * 1.6 * A.st.jurusLaju); this.dmgTotal[A.i] += nyata; }
    B.meter = Math.min(100, B.meter + nyata * 1.0 * B.st.jurusLaju);
    this.dorongAcara({ t: 'kena', i: B.i, x: x ?? B.x, z: z ?? B.z, n: nyata });
    if (B.hp <= 0) { this.dorongAcara({ t: 'ledak', i: B.i }); B.status = 'hancur'; this.akhirRonde(A ? A.i : 1 - B.i, 'ko'); }
    return nyata;
  }
  dorong(A, B, kuat) {
    let dx = B.x - A.x, dz = B.z - A.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const ux = A.fx * .6 + dx * .4, uz = A.fz * .6 + dz * .4, ul = Math.hypot(ux, uz) || 1;
    const k = kuat * B.st.stabil * kl(Math.sqrt(A.m / B.m), .6, 1.5);
    B.vx += ux / ul * k; B.vz += uz / ul * k;
    const v = Math.hypot(B.vx, B.vz); if (v > 10) { B.vx *= 10 / v; B.vz *= 10 / v; }
  }
  sudutKe(A, B) { return Math.abs(bungkus(Math.atan2(B.x - A.x, B.z - A.z) - A.a)); }
  /** Apakah senjata A bisa mengenai B sekarang (tambah = kelonggaran jarak, untuk AI). */
  dalamJangkau(A, B, jurus = false, tambah = 0) {
    if (B.status !== 'main' || A.x === undefined) return false;
    const jenis = A.st.senjata, jarak = Math.hypot(B.x - A.x, B.z - A.z) - A.r - B.r;
    if (jenis === 'meriam') return jarak < 7 && this.sudutKe(A, B) < .1 + tambah * .15;
    return jarak <= A.jangkau + (jurus ? .35 : 0) + tambah && this.sudutKe(A, B) <= (SUDUT_KENA[jenis] || .7);
  }
  dorongRadial(A, B, kuat) {
    let dx = B.x - A.x, dz = B.z - A.z; const d = Math.hypot(dx, dz) || 1;
    const k = kuat * B.st.stabil * kl(Math.sqrt(A.m / B.m), .6, 1.5);
    B.vx += dx / d * k; B.vz += dz / d * k;
    const v = Math.hypot(B.vx, B.vz); if (v > 10) { B.vx *= 10 / v; B.vz *= 10 / v; }
  }
  tembak(A, jurus) {
    const arah = jurus ? [-.22, 0, .22] : [0];
    const ox = A.x + A.fx * (A.r + .45), oz = A.z + A.fz * (A.r + .45);
    for (const d of arah) {
      const a = A.a + d;
      this.peluru.push({ x: ox, z: oz, vx: Math.sin(a) * 10, vz: Math.cos(a) * 10, t: 0, dari: A.i, jurus });
    }
    A.vx -= A.fx * 1.2; A.vz -= A.fz * 1.2;
    this.dorongAcara({ t: 'tembak', i: A.i, x: ox, z: oz });
  }
  gerakPeluru(dt) {
    for (const p of this.peluru) {
      p.x += p.vx * dt; p.z += p.vz * dt; p.t += dt;
      const A = this.bots[p.dari], B = this.bots[1 - p.dari];
      if (B.status === 'main' && Math.hypot(B.x - p.x, B.z - p.z) < B.r + .16) {
        p.habis = true;
        this.kerusakan(A, B, A.st.serangan * (p.jurus ? 1.3 : 1.1), false, p.x, p.z);
        const v = Math.hypot(p.vx, p.vz) || 1, k = 3.6 * B.st.stabil;
        B.vx += p.vx / v * k; B.vz += p.vz / v * k;
        this.dorongAcara({ t: 'ledakKecil', x: p.x, z: p.z });
      } else if (Math.hypot(p.x, p.z) > this.A.r + .6 || p.t > 1.2) { p.habis = true; this.dorongAcara({ t: 'ledakKecil', x: p.x, z: p.z, kecil: 1 }); }
    }
    this.peluru = this.peluru.filter((p) => !p.habis);
  }
  terapkanAksi(A, B) {
    const ak = A.aksi; if (!ak || ak.kena) return;
    if (ak.t < ak.w0 || ak.t > ak.w1) return;
    if (ak.jenis === 'meriam') { ak.kena = true; this.tembak(A, ak.jurus); return; }
    if (!this.dalamJangkau(A, B, ak.jurus)) return;
    ak.kena = true;
    const m = ak.jurus ? 2.2 : 1, s = A.st.serangan;
    const hx = A.x + A.fx * (A.r + .3), hz = A.z + A.fz * (A.r + .3);
    switch (ak.jenis) {
      case 'pendorong': this.kerusakan(A, B, s * 1.1 * m, false, hx, hz); this.dorong(A, B, 3.4 * A.st.dorong * (ak.jurus ? 1.7 : 1)); break;
      case 'baji': this.kerusakan(A, B, s * m, false, hx, hz); this.dorong(A, B, 2.6 * A.st.dorong * (ak.jurus ? 1.5 : 1));
        B.lempar = B.lemparMaks = ak.jurus ? 1.4 : 1.0; B.stun = B.lempar + .1; this.dorongAcara({ t: 'terlempar', i: B.i }); break;
      case 'capit': this.kerusakan(A, B, s * .6 * m, false, hx, hz); A.pegang = B; B.dipegang = A; A.pegangT = ak.jurus ? 2.2 : 1.3; A.pegangJurus = ak.jurus; break;
      case 'gergaji': this.kerusakan(A, B, s * .8 * m, false, hx, hz); this.dorong(A, B, 1.6); break;
      case 'palu': this.kerusakan(A, B, s * 1.3 * m, false, hx, hz); B.stun = Math.max(B.stun, ak.jurus ? 1.0 : .6); this.dorong(A, B, 2.2);
        this.dorongAcara({ t: 'gempa', x: hx, z: hz, besar: ak.jurus }); break;
      case 'bor': this.kerusakan(A, B, s * 1.25 * m, true, hx, hz); this.dorong(A, B, 3 * (ak.jurus ? 1.6 : 1)); break;
      case 'tombak': this.kerusakan(A, B, s * 1.2 * m, false, A.x + A.fx * (A.r + .7), A.z + A.fz * (A.r + .7)); this.dorong(A, B, 3.2 * (ak.jurus ? 1.6 : 1)); break;
      case 'rantai': this.kerusakan(A, B, s * 1.15 * m, false, B.x, B.z); this.dorongRadial(A, B, 4.2 * (ak.jurus ? 1.6 : 1)); B.stun = Math.max(B.stun, .25); break;
      case 'pisau': this.kerusakan(A, B, s * 1.25 * m, false, (A.x + B.x) / 2, (A.z + B.z) / 2); this.dorongRadial(A, B, 4.5 * (ak.jurus ? 1.5 : 1)); break;
    }
  }

  /* ---------------- langkah fisika ---------------- */
  langkah(dt) {
    const A = this.A, [b0, b1] = this.bots;
    // masukan
    if (this.fase === 'main') {
      if (this.mode !== 'klien') this.masukan[0] = Object.assign({}, this.o.kendali.baca(), { tank: this.o.kontrol === 'tank' });
      if (this.mode === 'ai') this.masukan[1] = this.otak.pikir(dt, A);
    }
    for (const b of this.bots) this.gerakBot(b, dt, this.masukan[b.i]);
    if (this.fase === 'akhir' || this.fase === 'selesai') return;
    // pegangan capit
    for (const b of this.bots) {
      if (!b.pegang) continue;
      const t = b.pegang; b.pegangT -= dt;
      const d = b.r + t.r + .08;
      t.x += (b.x + b.fx * d - t.x) * Math.min(1, dt * 14); t.z += (b.z + b.fz * d - t.z) * Math.min(1, dt * 14);
      t.vx = b.vx; t.vz = b.vz;
      if (Math.random() < dt * 3) this.kerusakan(b, t, b.st.serangan * .35 * (b.pegangJurus ? 2 : 1));
      if (b.pegangT <= 0 || t.status !== 'main' || b.status !== 'main') {
        if (t.status === 'main') this.dorong(b, t, b.pegangJurus ? 7.5 : 3);
        b.pegang = null; t.dipegang = null;
      }
    }
    // tabrakan robot vs robot
    this.tabrakan(b0, b1);
    this.gerakPeluru(dt);
    // aksi senjata, gergaji, pisau samping
    for (const b of this.bots) {
      const lawan = this.bots[1 - b.i];
      if (b.aksi) { b.aksi.t += dt; this.terapkanAksi(b, lawan); if (b.aksi && b.aksi.t > Math.max(b.aksi.w1, .7)) b.aksi = null; }
      if (b.st.senjata === 'gergaji' && b.status === 'main' && lawan.status === 'main') {
        const jarak = Math.hypot(lawan.x - b.x, lawan.z - b.z) - b.r - lawan.r;
        if (jarak < b.jangkau * .5 && this.sudutKe(b, lawan) < .6) {
          const cepat = b.gergajiCepat > 0 ? 2.5 : 1;
          this.kerusakan(b, lawan, b.st.serangan * .32 * cepat * dt, false);
          if (Math.random() < dt * 20) this.dorongAcara({ t: 'gesek', x: b.x + b.fx * (b.r + .2), z: b.z + b.fz * (b.r + .2) });
        }
      }
      if (b.st.senjata === 'pisau' && b.status === 'main' && lawan.status === 'main') {
        const jarak = Math.hypot(lawan.x - b.x, lawan.z - b.z) - b.r - lawan.r, sd = this.sudutKe(b, lawan);
        if (jarak < .25 && sd > .8 && sd < 2.4) {           // bilah menggores lawan di samping
          this.kerusakan(b, lawan, b.st.serangan * .4 * dt, false);
          if (Math.random() < dt * 15) this.dorongAcara({ t: 'gesek', x: (b.x + lawan.x) / 2, z: (b.z + lawan.z) / 2 });
        }
      }
    }
    // dinding, celah, paku, jatuh
    for (const b of this.bots) this.dinding(b, dt);
    // kristal kuis
    if (this.o.kristal && this.fase === 'main') {
      if (!this.kristal) {
        this.kristalT -= dt;
        if (this.kristalT <= 0) {
          const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * (A.r - 2.6);
          this.kristal = { x: Math.cos(a) * r, z: Math.sin(a) * r, t: 11 };
        }
      } else {
        this.kristal.t -= dt;
        const p = this.bots[this.lokal];
        if (p.status === 'main' && Math.hypot(p.x - this.kristal.x, p.z - this.kristal.z) < p.r + .3) {
          this.kristal = null; this.kristalT = 16 + Math.random() * 8; this.statLaga.kristal++;
          suara('kristal'); this.efek.percik(p.x, .5, p.z, 24, 1, [.5, .9, 1]);
          if (this.cb.kristal) { this.jeda = true; this.o.kendali.reset(); this.cb.kristal(p); }
        } else if (this.kristal.t <= 0) { this.kristal = null; this.kristalT = 10 + Math.random() * 8; }
      }
    }
    // waktu
    if (this.fase === 'main') {
      this.waktu -= dt;
      if (this.waktu <= 0) {
        this.waktu = 0;
        const p0 = b0.hp / b0.hpMaks, p1 = b1.hp / b1.hpMaks;
        if (Math.abs(p0 - p1) < .01) this.akhirRonde(-1, 'seri'); else this.akhirRonde(p0 > p1 ? 0 : 1, 'waktu');
      }
    }
  }

  gerakBot(b, dt, inp) {
    const A = this.A;
    b.cd = Math.max(0, b.cd - dt); b.stun = Math.max(0, b.stun - dt); b.lindung = Math.max(0, b.lindung - dt);
    b.dash = Math.max(0, b.dash - dt); b.gergajiCepat = Math.max(0, b.gergajiCepat - dt);
    b.dindingJeda -= dt; b.pakuJeda -= dt; b.kenaTabrak -= dt;
    if (b.lempar > 0) b.lempar = Math.max(0, b.lempar - dt);
    if (b.status === 'jatuh') {
      b.jatuhT += dt; b.x += b.vx * dt * .6; b.z += b.vz * dt * .6; b.y = -4.9 * b.jatuhT * b.jatuhT;
      if (b.jatuhT > .9 && this.fase === 'main') this.akhirRonde(1 - b.i, 'ringout');
      return;
    }
    let th = 0, st = 0, turbo = false;
    if (this.fase === 'main' && b.bisaKendali && inp) {
      if (inp.serangN !== b.lastS) { b.lastS = inp.serangN; this.cobaSerang(b, false); }
      if (inp.jurusN !== b.lastJ) { b.lastJ = inp.jurusN; this.cobaSerang(b, true); }
      if (inp.tank) { th = kl(inp.th || 0, -1, 1); st = kl(inp.st || 0, -1, 1); }
      else {
        const mag = Math.min(1, Math.hypot(inp.ix, inp.iz));
        if (mag > .18) {
          const d = bungkus(Math.atan2(inp.ix, inp.iz) - b.a);
          st = kl(d * 2.6, -1, 1); th = mag * kl(Math.cos(d) * 1.4, -.15, 1);
        }
      }
      turbo = !!inp.turbo && b.turbo > .05 && th > .1;
    } else if (this.fase === 'main' && inp) { b.lastS = inp.serangN; b.lastJ = inp.jurusN; }
    if (b.dash > 0 && b.status === 'main' && b.stun <= 0 && b.lempar <= 0) { th = 1; turbo = true; }
    if (turbo && b.dash <= 0) { b.turbo = Math.max(0, b.turbo - dt); b.turboJeda = .6; }
    else { b.turboJeda -= dt; if (b.turboJeda <= 0) b.turbo = Math.min(b.st.turbo, b.turbo + b.st.isi * dt); }
    if (turbo && !b.turboAktif && b.i === this.lokal) suara('turbo');
    b.turboAktif = turbo;
    // lantai
    let gl = 1;
    for (const o of A.minyak) if (Math.hypot(b.x - o.x, b.z - o.z) < o.r) gl = .3;
    const fx = b.fx, fz = b.fz, lx = Math.cos(b.a), lz = -Math.sin(b.a);
    let vf = b.vx * fx + b.vz * fz, vl = b.vx * lx + b.vz * lz;
    const vmax = b.st.kec * (turbo ? 1.5 : 1) * (b.dash > 0 ? 1.25 : 1);
    let acc = th * b.st.tenaga * 55 * (turbo ? 1.6 : 1) / b.m;
    if (th > 0) acc *= kl((vmax - vf) / (vmax * .25), 0, 1);
    else if (th < 0) acc *= kl((vmax * .6 + vf) / (vmax * .15), 0, 1);
    const tr = b.st.grip * gl * 10;
    vf += kl(acc, -tr, tr) * dt;
    vf -= vf * dt * (th === 0 ? 1.8 : .45);
    if (Math.abs(vf) > b.st.kec * 1.6) vf -= vf * dt * 2.2;              // terdorong sangat cepat: cepat melambat
    const dl = Math.min(Math.abs(vl), b.st.grip * gl * 14 * dt / b.st.stabil);
    vl -= Math.sign(vl) * dl;
    b.vx = fx * vf + lx * vl; b.vz = fz * vf + lz * vl;
    const wT = st * 3.3 * b.st.belok * (gl < 1 ? .55 : 1);
    b.w += (wT - b.w) * Math.min(1, dt * (gl < 1 ? 3 : 10));
    if (!b.bisaKendali && b.dash <= 0) b.w *= 1 - dt * 3;
    if (b.putarT > 0) { b.putarT -= dt; b.w = 13 * b.putarArah; }
    b.a = bungkus(b.a + b.w * dt);
    b.x += b.vx * dt; b.z += b.vz * dt; b.maju = vf;
    // lantai putar
    if (A.putar > 0 && Math.hypot(b.x, b.z) < A.putar) {
      const w = A.wPutar * dt, c = Math.cos(w), s = Math.sin(w), x = b.x, z = b.z;
      b.x = x * c - z * s; b.z = x * s + z * c; b.a = bungkus(b.a - w);
    }
  }

  tabrakan(A, B) {
    if (A.status === 'jatuh' || B.status === 'jatuh') return;
    let dx = B.x - A.x, dz = B.z - A.z; const d = Math.hypot(dx, dz) || 1e-4, min = A.r + B.r;
    if (d >= min) return;
    const nx = dx / d, nz = dz / d, lewat = min - d, mt = A.m + B.m;
    A.x -= nx * lewat * B.m / mt; A.z -= nz * lewat * B.m / mt; B.x += nx * lewat * A.m / mt; B.z += nz * lewat * A.m / mt;
    const vrel = (B.vx - A.vx) * nx + (B.vz - A.vz) * nz;
    if (vrel >= 0) return;
    const j = -(1 + .25) * vrel / (1 / A.m + 1 / B.m);
    A.vx -= j / A.m * nx; A.vz -= j / A.m * nz; B.vx += j / B.m * nx; B.vz += j / B.m * nz;
    const benturan = -vrel;
    if (benturan < .7 || A.kenaTabrak > 0 || this.fase !== 'main') return;
    A.kenaTabrak = B.kenaTabrak = .25;
    const depanA = this.sudutKe(A, B) < .75, depanB = this.sudutKe(B, A) < .75;
    const belakang = (X, Y) => this.sudutKe(Y, X) > 2.2;   // Y dihantam dari belakang oleh X
    const hit = (X, Y, f) => {
      const m = (depanB && depanA ? .55 : belakang(X, Y) ? 1.5 : 1.25) * f;
      this.kerusakan(X, Y, X.st.serangan * kl(benturan / 2.5, .3, 1.6) * m * kl(Math.pow(X.m / Y.m, .3), .8, 1.25), false, (A.x + B.x) / 2, (A.z + B.z) / 2);
      if (benturan > 1.2) this.dorong(X, Y, benturan * .35 * X.st.dorong);
    };
    if (depanA) hit(A, B, 1); if (depanB) hit(B, A, 1);
    if (!depanA && !depanB) { this.kerusakan(null, A, 1.5 * benturan); this.kerusakan(null, B, 1.5 * benturan); }
    this.dorongAcara({ t: 'tabrak', x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, k: benturan });
  }

  dinding(b, dt) {
    const A = this.A;
    if (b.status === 'jatuh') return;
    const r = Math.hypot(b.x, b.z), phi = Math.atan2(b.z, b.x);
    // tiang di ujung celah
    for (const t of A.tiang) {
      const dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz), min = b.r + t.r;
      if (d < min && d > 1e-4) {
        const nx = dx / d, nz = dz / d; b.x = t.x + nx * min; b.z = t.z + nz * min;
        const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.4 * vn * nx; b.vz -= 1.4 * vn * nz; }
      }
    }
    const celah = diCelah(A, phi, b.r / A.r * .6);
    if (celah) {
      if (r > A.r + .05) { b.status = 'jatuh'; b.jatuhT = 0; b.pegang = null; if (b.dipegang) { b.dipegang.pegang = null; b.dipegang = null; } this.dorongAcara({ t: 'jatuh', i: b.i }); }
      return;
    }
    if (r > A.r - b.r) {
      const nx = b.x / r, nz = b.z / r;
      b.x = nx * (A.r - b.r); b.z = nz * (A.r - b.r);
      const vn = b.vx * nx + b.vz * nz;
      if (vn > 0) {
        const paku = diPaku(A, phi);
        const e = paku ? .9 : .35;
        b.vx -= (1 + e) * vn * nx; b.vz -= (1 + e) * vn * nz;
        if (this.fase === 'main') {
          if (paku && b.pakuJeda <= 0) { b.pakuJeda = .5; this.kerusakan(null, b, 6 + vn * 3, false, b.x + nx * b.r, b.z + nz * b.r); this.dorongAcara({ t: 'paku', x: b.x + nx * b.r, z: b.z + nz * b.r }); }
          else if (vn > 1.4 && b.dindingJeda <= 0) { b.dindingJeda = .3; this.kerusakan(null, b, vn * 1.2); this.dorongAcara({ t: 'dinding', x: b.x + nx * b.r, z: b.z + nz * b.r, k: vn }); }
        }
      }
    }
  }

  /* ---------------- acara (efek, suara, jaringan) ---------------- */
  dorongAcara(e) { this.acara.push(e); this.mainkanAcara(e); }
  mainkanAcara(e) {
    const b = e.i !== undefined ? this.bots[e.i] : null;
    switch (e.t) {
      case 'kena':
        if (b && b.r3d) b.r3d.kena();
        if (e.n >= .8) { this.teks.tampil('-' + Math.round(e.n), e.x, 1.1, e.z, e.n >= 12 ? 'besar' : ''); this.efek.percik(e.x, .3, e.z, Math.min(30, 6 + e.n * 1.5)); suara('kena', e.n / 8); }
        if (e.i === this.lokal && e.n >= 4 && this.cb.getar) this.cb.getar(Math.min(80, e.n * 4));
        break;
      case 'tabrak': this.efek.percik(e.x, .3, e.z, 10 + e.k * 4, .8); suara('tabrak', e.k / 2.5); this.goyang = Math.max(this.goyang, Math.min(.25, e.k * .05)); this.sorak = Math.max(this.sorak, .5); break;
      case 'dinding': this.efek.percik(e.x, .25, e.z, 6, .6, [.8, .8, 1]); suara('dinding', e.k / 3); break;
      case 'paku': this.efek.percik(e.x, .3, e.z, 20, 1, [1, .4, .3]); suara('paku'); break;
      case 'gesek': this.efek.percik(e.x, .25, e.z, 3, .7, [1, .9, .5]); suara('gesek'); break;
      case 'serang':
        if (b && b.r3d) b.r3d.serang();
        suara(SUARA_SENJATA[e.jenis] || 'piston');
        if (e.jurus) { suara('jurus'); if (b) { b.r3d.aura(1.2); this.teks.tampil(NAMA_JURUS[e.jenis] || 'Jurus!', b.x, 1.2, b.z, 'jurus'); } this.sorak = 1; }
        break;
      case 'terlempar': suara('terlempar'); break;
      case 'tembak': this.efek.percik(e.x, .4, e.z, 10, .7, [1, .7, .3]); this.efek.kepul(e.x, .45, e.z, 0x777777, .5, .7, .5); this.goyang = Math.max(this.goyang, .08); break;
      case 'ledakKecil': this.efek.percik(e.x, .3, e.z, e.kecil ? 6 : 18, e.kecil ? .5 : 1, [1, .6, .25]); if (!e.kecil) { this.efek.kepul(e.x, .4, e.z, 0x555555, .6, .8, .6); suara('ledakKecil'); } break;
      case 'gempa': this.efek.kejut(e.x, e.z, e.besar ? 3.2 : 1.8); this.goyang = Math.max(this.goyang, e.besar ? .45 : .25); break;
      case 'jatuh': suara('jatuh'); this.sorak = 1; break;
      case 'ledak': if (b) { this.efek.ledak(b.x, b.z, new THREE.Color(b.spek.cat || '#888').getHex()); } suara('ledak'); this.goyang = .5; this.sorak = 1; break;
      case 'akhir':
        this.pesan(e.judul, e.pemenang >= 0 ? (this.bots[e.pemenang].namaBot + ' menang ronde ini') : 'Tidak ada yang mendapat poin');
        suara('peluit');
        break;
      case 'selesai': suara(e.pemenang === this.lokal ? 'menang' : 'kalah'); this.pemenangAkhir = e.pemenang; break;
    }
  }

  /* ---------------- jaringan ---------------- */
  paketState() {
    const r2 = (v) => Math.round(v * 100) / 100;
    const p = {
      t: 'st', f: this.fase, ft: r2(this.faseT), w: r2(this.waktu), r: this.ronde, s: this.skor,
      b: this.bots.map((b) => [r2(b.x), r2(b.z), r2(b.a), r2(b.maju), r2(b.w), r2(b.hp), r2(b.turbo), Math.round(b.meter), b.status, r2(b.y), r2(b.lempar), r2(b.lemparMaks), b.turboAktif ? 1 : 0, r2(b.stun), b.gergajiCepat > 0 ? 1 : 0]),
      e: this.acara.splice(0),
      p: this.peluru.map((q) => [r2(q.x), r2(q.z)]),
    };
    return p;
  }
  terimaState(p) {
    if (p.f === 'akhir' && this.fase !== 'akhir') this.hasilRonde = true;
    if (p.r !== this.ronde && p.f === 'hitung') { this.ronde = p.r; this.bots.forEach((x) => { x.r3d.menang(false); x.r3d.root.visible = true; }); this.hudRonde(); this.pesan('Ronde ' + p.r, ''); this.hitungTerakhir = 4; }
    this.fase = p.f; this.faseT = p.ft; this.waktu = p.w; this.skor = p.s; this.peluruTampil = p.p || [];
    p.b.forEach((d, i) => {
      const b = this.bots[i];
      const [x, z, a, maju, w, hp, turbo, meter, status, y, lempar, lm, ta, stun, gc] = d;
      b.tx = x; b.tz = z; b.ta = a; b.maju = maju; b.w = w; b.hp = hp; b.turbo = turbo; b.meter = meter; b.status = status; b.y = y;
      b.lempar = lempar; b.lemparMaks = lm; b.turboAktif = !!ta; b.stun = stun; b.gergajiCepat = gc ? 1 : 0;
      if (b.x === undefined || Math.hypot(b.x - x, b.z - z) > 2) { b.x = x; b.z = z; b.a = a; }
    });
    (p.e || []).forEach((e) => {
      if (e.t === 'akhir') { this.hasilRonde = e; if (e.pemenang >= 0) this.bots[e.pemenang].r3d.menang(true); }
      if (e.t === 'selesai') { this.bots.forEach((x, i) => x.r3d.menang(i === e.pemenang)); if (!this.selesai) { this.selesai = true; if (this.cb.selesai) this.cb.selesai({ pemenang: e.pemenang, skor: [...p.s], stat: this.statLaga, dmg: [0, 0] }); } }
      if (e.t === 'akhir' && e.cara === 'ko' && e.pemenang === this.lokal) this.statLaga.ko++;
      if (e.t === 'akhir' && e.cara === 'ringout' && e.pemenang === this.lokal) this.statLaga.ringout++;
      this.mainkanAcara(e);
    });
    this.hudRonde();
  }

  /* ---------------- frame ---------------- */
  frame(dtNyata, w, h) {
    let dt = Math.min(.05, dtNyata);
    if (this.fase === 'muat') { this.render(dt, dtNyata, w, h); return; }
    if (this.lambat > 0) { this.lambat -= dt; dt *= .35; }
    if (this.mode !== 'klien' && !this.jeda) {
      // fase hitung mundur / akhir
      this.faseT += dt;
      if (this.fase === 'hitung') {
        const sisa = Math.ceil(2.4 - this.faseT);
        if (sisa !== this.hitungTerakhir && sisa > 0 && this.faseT > .6) { this.hitungTerakhir = sisa; this.pesan(String(sisa), ''); suara('hitung'); }
        if (this.faseT >= 2.4) { this.fase = 'main'; this.faseT = 0; this.pesan('MULAI!', '', 700); suara('mulai'); }
      } else if (this.fase === 'akhir' && this.faseT > 2.8) this.lanjutSetelahRonde();
      this.akum += dt;
      let n = 0;
      while (this.akum >= DT && n < 5) { this.langkah(DT); this.akum -= DT; n++; }
      if (this.mode === 'host') {
        this.kirimT -= dtNyata;
        if (this.kirimT <= 0) { this.kirimT = .05; if (this.cb.kirim) this.cb.kirim(this.paketState()); }
      } else this.acara.length = 0;
    } else if (this.mode === 'klien') {
      // klien: haluskan posisi menuju data host, kirim masukan
      this.bots.forEach((b) => {
        if (b.tx === undefined) return;
        const k = Math.min(1, dtNyata * 14);
        b.x += (b.tx + b.maju * Math.sin(b.ta) * .05 - b.x) * k; b.z += (b.tz + b.maju * Math.cos(b.ta) * .05 - b.z) * k;
        b.a = bungkus(b.a + bungkus(b.ta - b.a) * k);
      });
      if (this.fase === 'hitung') {
        const sisa = Math.ceil(2.4 - this.faseT);
        if (sisa !== this.hitungTerakhir && sisa > 0 && this.faseT > .6) { this.hitungTerakhir = sisa; this.pesan(String(sisa), ''); suara('hitung'); }
        if (this.faseT > 2.2 && this.hitungTerakhir !== 0) { this.hitungTerakhir = 0; this.pesan('MULAI!', '', 700); suara('mulai'); }
      }
      this.kirimT -= dtNyata;
      if (this.kirimT <= 0) {
        this.kirimT = 1 / 30;
        const m = this.o.kendali.baca();
        if (this.cb.kirim) this.cb.kirim({ t: 'in', ix: -(+m.ix.toFixed(2)), iz: -(+m.iz.toFixed(2)), th: +m.th.toFixed(2), st: +m.st.toFixed(2), turbo: m.turbo ? 1 : 0, serangN: m.serangN, jurusN: m.jurusN, tank: this.o.kontrol === 'tank' ? 1 : 0 });
      }
    }
    this.render(dt, dtNyata, w, h);
  }
  /** host: masukan dari pemain klien */
  masukanJarak(m) { this.masukan[1] = { ix: m.ix || 0, iz: m.iz || 0, th: m.th || 0, st: m.st || 0, turbo: !!m.turbo, serangN: m.serangN | 0, jurusN: m.jurusN | 0, tank: !!m.tank }; }

  render(dt, dtNyata, w, h) {
    // robot 3D
    for (const b of this.bots) {
      const r = b.r3d; if (!r || b.x === undefined) continue;
      r.root.position.set(b.x, Math.max(-7, b.y || 0), b.z); r.root.rotation.y = b.a;
      // terlempar: melambung dan berguling
      if (b.lempar > 0) { const u = 1 - b.lempar / b.lemparMaks; r.miring.position.y = Math.sin(u * Math.PI) * 1.3; r.miring.rotation.z = u * Math.PI * 2; }
      else if (b.status === 'jatuh') { r.miring.rotation.x = Math.min(1.4, (b.jatuhT || .5) * 2.2); r.miring.position.y = 0; }
      else if (b.status === 'hancur') { r.miring.rotation.z += (0.35 - r.miring.rotation.z) * Math.min(1, dt * 4); r.miring.position.y = 0; }
      else { r.miring.position.y = 0; r.miring.rotation.z *= .8; r.miring.rotation.x *= .8; }
      if (b.stun > 0 && b.lempar <= 0 && b.status === 'main') r.miring.rotation.y = Math.sin(performance.now() * .02) * .12; else r.miring.rotation.y = 0;
      r.lajuPutar = b.st.senjata === 'gergaji' ? (b.gergajiCepat > 0 ? 40 : 14) : b.st.senjata === 'bor' ? ((b.aksi || b.gergajiCepat) ? 30 : 8) : 0;
      if (b.st.senjata === 'bor' && b.aksi) r.lajuPutar = 35;
      r.update(dt, b.status === 'main' ? b.maju : 0, b.status === 'main' ? b.w : 0);
      // asap saat rusak berat
      if (b.status !== 'jatuh' && b.hp / b.hpMaks < .3) { b.asapT -= dt; if (b.asapT <= 0) { b.asapT = .12; this.efek.kepul(b.x + (Math.random() - .5) * .3, .45, b.z + (Math.random() - .5) * .3, 0x333333, .5, 1, .8); } }
      if (b.turboAktif && b.status === 'main') { if (Math.random() < .6) this.efek.percik(b.x - b.fx * b.r, .15, b.z - b.fz * b.r, 1, .4, [.4, .8, 1]); }
      if (b.status === 'hancur' && Math.random() < .3) this.efek.kepul(b.x, .4, b.z, 0x222222, .8, 1.4, 1);
      if (r.tulang.cerobong && b.status === 'main' && Math.random() < dt * (4 + Math.abs(b.maju) * 3)) {   // asap cerobong
        r.tulang.cerobong.getWorldPosition(this._v || (this._v = new THREE.Vector3()));
        this.efek.kepul(this._v.x, this._v.y, this._v.z, 0x8a8f99, .35, 1.3, .9);
      }
    }
    const daftarP = this.mode === 'klien' ? this.peluruTampil : this.peluru.map((q) => [q.x, q.z]);
    this.mPeluru.forEach((m, i) => { const q = daftarP[i]; m.visible = !!q; if (q) m.position.set(q[0], .42, q[1]); });
    const p = this.bots[this.lokal];
    if (p.x !== undefined) { this.penanda.position.set(p.x, .02, p.z); this.penanda.scale.setScalar(p.r / .46); this.penanda.visible = p.status === 'main'; this.penanda.material.opacity = .45 + .3 * Math.sin(performance.now() * .006); }
    // kristal
    if (this.mode !== 'klien' && this.kristal) {
      this.kristalMesh.visible = true; this.kristalMesh.position.set(this.kristal.x, .55 + Math.sin(performance.now() * .004) * .12, this.kristal.z);
      this.kristalMesh.rotation.y += dt * 2.5; this.kristalMesh.visible = this.kristal.t > 2 || Math.sin(performance.now() * .03) > 0;
    } else this.kristalMesh.visible = false;
    this.efek.update(dt);
    this.sorak = Math.max(0, this.sorak - dt * .6);
    this.arena.animasi(dt, this.sorak);
    // kamera: pandangan atas miring, sedikit mengikuti robot
    const asp = w / h, R = this.A.r;
    const vfov = asp < .75 ? 72 : asp < 1 ? 55 : 42;
    const kunciK = asp.toFixed(3) + R;
    if (this._kunciK !== kunciK) { this._kunciK = kunciK; this._jarak = jarakMuat(R, asp < 1 ? 58 : 50, vfov, asp); }
    const { d, th } = this._jarak;
    this.scene.fog.near = d * 1.1; this.scene.fog.far = d * 2.4;
    let cx = 0, cz = 0, n = 0;
    this.bots.forEach((b) => { if (b.status !== 'jatuh' && b.x !== undefined) { cx += b.x; cz += b.z; n++; } });
    if (n) { cx /= n; cz /= n; }
    this.kx = (this.kx || 0) + (cx * .18 - (this.kx || 0)) * Math.min(1, dt * 2);
    this.kz = (this.kz || 0) + (cz * .18 - (this.kz || 0)) * Math.min(1, dt * 2);
    this.goyang = Math.max(0, this.goyang - dt * 1.5);
    const g = this.goyang * this.goyang * 1.2;
    this.kamera.aspect = asp;
    this.kamera.fov = vfov;
    const jw = this.pemenangAkhir !== undefined ? this.bots[this.pemenangAkhir] : null;
    if (jw && jw.x !== undefined && jw.status !== 'jatuh') {
      // laga selesai: kamera mendekat ke robot pemenang (di sisi kiri/atas layar, kartu hasil di sisi lain)
      this.fokusT = Math.min(1, (this.fokusT || 0) + dtNyata * .9);
      const u = this.fokusT * this.fokusT * (3 - 2 * this.fokusT);
      const sisi = this.lokal === 1 ? -1 : 1;
      const tx = jw.x, tz = jw.z, px = tx, py = 2.4, pz = tz + 3.3 * sisi;
      this.kamera.position.set(this.kamera.position.x + (px - this.kamera.position.x) * u * .15, this.kamera.position.y + (py - this.kamera.position.y) * u * .15, this.kamera.position.z + (pz - this.kamera.position.z) * u * .15);
      this.lihat = this.lihat || new THREE.Vector3(this.kx, 0, this.kz);
      this.lihat.lerp(new THREE.Vector3(tx, .45, tz), u * .15);
      this.kamera.lookAt(this.lihat);
      if (asp >= .9) this.kamera.setViewOffset(w, h, w * .24 * u, 0, w, h); else this.kamera.setViewOffset(w, h, 0, h * .24 * u, w, h);
    } else {
      if (asp < .75) this.kamera.setViewOffset(w, h, 0, h * .07, w, h); else this.kamera.clearViewOffset();
      const sisi = this.lokal === 1 ? -1 : 1;   // tamu duel melihat dari sisi seberang: robotnya selalu di bawah layar
      this.kamera.position.set(this.kx + (Math.random() - .5) * g, d * Math.sin(th) + (Math.random() - .5) * g, this.kz + d * Math.cos(th) * sisi);
      this.kamera.lookAt(this.kx, 0, this.kz + .35 * sisi);
    }
    this.kamera.updateProjectionMatrix();
    this.o.renderer.render(this.scene, this.kamera);
    this.teks.update(dtNyata, this.kamera, w, h);
    this.hud();
    const pl = this.bots[this.lokal];
    suaraMesin(this.fase === 'main' && pl.status === 'main' ? Math.min(1, Math.abs(pl.maju || 0) / pl.st.kec) : null, pl.turboAktif);
  }

  /* ---------------- HUD ---------------- */
  slot(i) { return i === this.lokal ? 0 : 1; }   // pemain di komputer ini selalu di kiri
  hudAwal() {
    this.bots.forEach((b, i) => { const s = this.slot(i); $('hudNama' + s).textContent = b.nama; $('hudBot' + s).textContent = b.namaBot; });
    this.hudRonde();
  }
  hudRonde() {
    for (let i = 0; i < 2; i++) $('hudRonde' + this.slot(i)).innerHTML = Array.from({ length: MENANG_RONDE }, (_, k) => `<i class="${k < this.skor[i] ? 'isi' : ''}"></i>`).join('');
    $('hudRondeKe').textContent = 'Ronde ' + this.ronde;
  }
  hud() {
    if (this.bots[0].hp === undefined) return;
    this.bots.forEach((b, i) => {
      const f = $('hudHp' + this.slot(i)); const v = Math.max(0, b.hp / b.hpMaks);
      f.style.width = (v * 100).toFixed(1) + '%'; f.className = 'isi' + (v < .3 ? ' kritis' : '');
    });
    const t = Math.ceil(this.waktu); const ew = $('hudWaktu');
    if (ew.textContent !== String(t)) { ew.textContent = t; ew.classList.toggle('kritis', t <= 10); }
    const p = this.bots[this.lokal];
    $('hudTurbo').style.width = (p.turbo / p.st.turbo * 100).toFixed(1) + '%';
    $('hudJurus').style.width = p.meter.toFixed(1) + '%';
    const penuh = p.meter >= 100; const tj = $('tJurus');
    if (tj.classList.contains('penuh') !== penuh) { tj.classList.toggle('penuh', penuh); $('hudJurusBox').classList.toggle('penuh', penuh); }
    $('tSerang').classList.toggle('jeda', p.cd > 0);
  }
  pesan(judul, sub, lama = 0) {
    const el = $('hudPesan'); el.querySelector('b').textContent = judul; el.querySelector('span').textContent = sub;
    el.classList.remove('muncul'); void el.offsetWidth; el.classList.add('muncul');
    clearTimeout(this._tp);
    if (lama) this._tp = setTimeout(() => el.classList.remove('muncul'), lama);
    else if (!sub) this._tp = setTimeout(() => el.classList.remove('muncul'), 900);
    else this._tp = setTimeout(() => el.classList.remove('muncul'), 2600);
  }
  /** Lanjut setelah soal kristal. benar: true/false */
  hasilKristal(benar) {
    const p = this.bots[this.lokal];
    const f = benar ? 1 : .5;
    p.hp = Math.min(p.hpMaks, p.hp + p.hpMaks * .3 * f); p.turbo = Math.min(p.st.turbo, p.turbo + p.st.turbo * f); p.lindung = 1;
    this.teks.tampil(benar ? '+Perbaikan penuh!' : '+Perbaikan setengah', p.x, 1.1, p.z, 'baik');
    this.jeda = false; this.akum = 0;
  }
  buang() {
    suaraMesin(null);
    this.bots.forEach((b) => b.r3d && b.r3d.buang());
    this.teks.bersih();
    this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
  }
}
