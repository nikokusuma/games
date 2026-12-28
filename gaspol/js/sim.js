// Mesin balap: fisika gokart, item, rintangan, urutan, dan garis akhir. Tanpa Three.js.
// Setiap perangkat menghitung gokart miliknya sendiri ("lokal", dan "bot" di tuan rumah);
// gokart "jauh" hanya digerakkan dari kabar jaringan. Yang terkena serangan memutuskan sendiri, jadi adil walau internet lambat.
import { jepit, campur, redam, beda, mod, pengacak } from './util.js';
import { PEMBALAP, GOKART, ITEM, KELAS } from './data.js';
import { pikir } from './bot.js';

const G = 30;
const PELUANG = [ // urutan item: [jamu, jamu3, durian, takraw, payung, sate, angklung, layang] dari terdepan ke terbelakang
  [8, 0, 38, 0, 34, 20, 0, 0],
  [20, 2, 20, 22, 18, 14, 4, 0],
  [26, 10, 6, 30, 8, 8, 12, 0],
  [18, 30, 0, 18, 4, 0, 12, 18],
];
const URUT_ITEM = Object.keys(ITEM);

export class Balapan {
  constructor({ lintasan, kelas = 1, putaran = 3, peserta, benih = 1, siar = null }) {
    Object.assign(this, { L: lintasan, kelas: KELAS[kelas], putaran, siar, benih });
    this.acak = pengacak(benih * 7919 + 13 + (siar ? Math.floor(Math.random() * 1e6) : 0));
    this.t = -4; this.obj = new Map(); this.noId = 0; this.kejadian = []; this.usai = false;
    this.kotakT = this.L.kotak.map(() => 0); this.rempahT = this.L.rempah.map(() => 0); this.koinT = this.L.koin.map(() => 0);
    this.kart = peserta.map((p, i) => this.buatKart(p, i));
    this.batasAkhir = null; this.urutkan();
  }
  buatKart(p, i) {
    const r = PEMBALAP.find((q) => q.id === p.racer) || PEMBALAP[0], g = GOKART.find((q) => q.id === p.kart) || GOKART[0];
    const baris = Math.floor(i / 2), s = -7 - i * 3.4, lat = (i % 2 ? 1 : -1) * 3.2 + (baris % 2 ? 0.6 : -0.6), t = this.L.titikDi(s, lat);
    return {
      ...p, no: i, st: { laju: 1 + r.laju + g.laju, tarik: 1 + r.tarik + g.tarik, belok: 1 + r.belok + g.belok, bobot: r.bobot },
      x: t.x, y: t.y, z: t.z, vy: 0, arah: t.a, v: 0, kx: 0, kz: 0, setir: 0, serong: 0, s: mod(s, this.L.panjang), sj: mod(s, this.L.panjang), jalur: -1, w: t.w, b: 1, koin: 0, jatuh: 0, aman: mod(s, this.L.panjang), pintas: 0, licin: 0, lat, i: t.i, prog: s, darat: true, tinggi0: t.y,
      drift: 0, isi: 0, tahan: false, dorongT: 0, dorongK: 1, item: null, itemN: 0, undiT: 0, payungT: 0, layangT: 0, putarT: 0, kebalT: 0, asapT: 0, dorongAsap: 0, udara: 0, gaya: 0,
      rempah: 0, selesai: 0, pos: i + 1, gasAwal: -1, macet: 0, balik: 0, bantal: 0, putaran: 0, terbaik: 0, awalPutaran: 0, otak: { offset: (i % 3 - 1) * 2, t: 0, mutu: 0.5 }, inp: { gas: 0, rem: 0, belok: 0, drift: false, pakai: false }, sasaran: null,
    };
  }
  milik(k) { return k.jenis !== 'jauh'; }
  catat(jenis, data = {}) { this.kejadian.push({ jenis, ...data }); }
  kabar(ev) { if (this.siar) this.siar(ev); }

  langkah(dt) {
    this.t += dt;
    for (const k of this.kart) if (this.milik(k)) {
      const otomatis = k.jenis === 'bot' || k.selesai > 0;
      const inp = otomatis ? pikir(this, k, dt) : k.inp;
      if (this.t < 0) this.persiapan(k, inp, dt); else this.gerak(k, inp, dt, otomatis);
    } else this.ikuti(k, dt);
    if (this.t >= 0) { this.tubrukan(); this.gerakObj(dt); this.sentuh(dt); }
    for (let i = 0; i < this.kotakT.length; i++) if (this.kotakT[i] > 0) this.kotakT[i] -= dt;
    for (let i = 0; i < this.rempahT.length; i++) if (this.rempahT[i] > 0) this.rempahT[i] -= dt;
    for (let i = 0; i < this.koinT.length; i++) if (this.koinT[i] > 0) this.koinT[i] -= dt;
    this.urutkan();
  }

  persiapan(k, inp, dt) {
    // Gas ditekan saat hitungan "1" memberi lontaran; terlalu cepat membuat mesin batuk.
    if (k.jenis === 'bot') { k.gasAwal = -1; return; }
    if (inp.gas > 0.3) { if (k.gasAwal < 0) k.gasAwal = -this.t; } else k.gasAwal = -1;
    k.setir = redam(k.setir, inp.belok, 9, dt);
  }

  // Jalur tempat gokart berada, dan titik di depannya mengikuti jalur itu.
  J(k) { return this.L.jalurKe(k.jalur); }
  depan(k, jarak, lat = 0, pilih = -1) {
    const L = this.L; if (k.jalur >= 0) { const c = L.cabang[k.jalur], s = k.sj + jarak; return s < c.panjang ? c.titikDi(s, jepit(lat, -c.w[0] * 0.55, c.w[0] * 0.55)) : L.titikDi(c.s1 + s - c.panjang, lat); }
    if (pilih >= 0) { const c = L.cabang[pilih], d = k.s + jarak - c.s0; if (d > 0 && d < c.panjang) return c.titikDi(d, jepit(lat, -1.5, 1.5)); }
    return L.titikDi(k.s + jarak, lat);
  }
  tempatkan(k) { // mencari jalur dan posisi; berpindah jalur di persimpangan
    const L = this.L, A = this.J(k); let p = A.proyeksi(k.x, k.z, k.i, this._p || (this._p = {})), baru = null;
    if (L.cabang.length) {
      const q = this._c || (this._c = {}), luar = Math.abs(p.lat) > p.w + p.b - 0.9;
      if (k.jalur < 0) { for (const c of L.cabang) { const d = mod(p.s - c.s0 + 6, L.panjang); if (d > c.s1 - c.s0 + 12) continue; c.proyeksi(k.x, k.z, -1, q); if (q.s < 0.6 || q.s > c.panjang - 0.6 || q.jarak > q.w + q.b + 2 || Math.abs(q.y - k.y) > 5) continue; if ((Math.abs(p.lat) > p.w * 0.55 && Math.abs(q.lat) / q.w + 0.12 < Math.abs(p.lat) / p.w) || (luar && Math.abs(q.lat) < q.w + q.b - 0.9)) { baru = c.no; break; } } }
      else { L.proyeksi(k.x, k.z, Math.floor(mod(k.s, L.panjang) / L.ds) % L.n, q); if (p.s < 0.5 || p.s > A.panjang - 0.5 || (q.jarak < q.w + q.b + 2 && Math.abs(q.y - k.y) < 5 && (Math.abs(q.lat) / q.w + 0.12 < Math.abs(p.lat) / p.w || (luar && Math.abs(q.lat) < q.w + q.b - 0.9)))) baru = -1; }
      if (baru !== null) { k.jalur = baru; const B = this.J(k); p = B.proyeksi(k.x, k.z, baru < 0 ? Math.floor(mod(k.s, L.panjang) / L.ds) % L.n : -1, this._p); }
    }
    k.i = p.i; k.sj = p.s; k.w = p.w; k.b = p.b; k.lat = p.lat; const B = this.J(k); if (k.jalur >= 0 && p.s > 16 && k.umumkan !== k.putaran * 9 + k.jalur) { k.umumkan = k.putaran * 9 + k.jalur; this.catat('pintas', { k, c: k.jalur }); } return [p, B, k.jalur < 0 ? p.s : B.s0 + p.s * B.rasio];
  }

  gerak(k, inp, dt, otomatis) {
    const L = this.L;
    if (k.gasAwal !== null) {
      const g = k.gasAwal; k.gasAwal = null;
      if (k.jenis === 'bot') { if (this.acak() < 0.45) this.dorong(k, 0.5, 1.2); }
      else if (g > 0.05 && g <= 1.15) { this.dorong(k, 1.0, 1.32); this.catat('lontar', { k }); }
      else if (k.otoGas || k.bantuan) this.dorong(k, 0.5, 1.2);
      else if (g > 2.1) { k.batuk = 0.55; this.catat('batuk', { k }); }
    }
    for (const n of ['angkat', 'dorongT', 'payungT', 'layangT', 'kebalT', 'asapT', 'bantal', 'batuk']) if (k[n] > 0) k[n] = Math.max(0, k[n] - dt);
    if (k.undiT > 0) { k.undiT -= dt; if (k.undiT <= 0) { k.itemN = ITEM[k.item].isi || 1; this.catat('dapat', { k, item: k.item }); } }

    const jalan = Math.abs(k.lat) <= k.w || k.w === undefined, layang = k.layangT > 0;
    let belok = jepit(inp.belok, -1, 1);
    if (k.bantuan && !otomatis) belok = this.bantuSetir(k, belok);
    if (k.putarT > 0) { k.putarT -= dt; belok = 0; k.drift = 0; k.isi = 0; if (k.putarT <= 0) k.serong = 0; }
    k.setir = redam(k.setir, belok, k.drift ? 11 : 9, dt);

    // kecepatan
    let maks = this.kelas.v * k.st.laju * (1 + k.rempah * 0.005) * (otomatis && k.jenis === 'bot' && !k.selesai ? k.otak.laju || 1 : 1);
    if (k.selesai) maks *= 0.8;
    if (k.jalur >= 0 && this.J(k).def.kasar && !layang && k.dorongT <= 0) maks *= 0.84;
    if (k.lumpur && !layang && k.dorongT <= 0) maks *= 0.5;
    if (!jalan && k.darat && k.dorongT <= 0 && !layang) maks *= 0.6;
    if (k.asapT > 0 && !layang) maks *= 0.8;
    let kuat = 11.5 * k.st.tarik;
    if (k.dorongT > 0) { maks *= k.dorongK; kuat = 46; }
    if (layang) { maks *= 1.3; kuat = 40; }
    if (k.putarT > 0) maks = 3;
    if (k.batuk > 0) maks = 2;
    const gas = k.putarT > 0 ? 0 : layang || k.dorongT > 0 ? Math.max(inp.gas, 0.9) : inp.gas;
    if (gas > 0.05 && k.v < maks) k.v += kuat * (1.12 - k.v / maks) * gas * dt * (k.darat ? 1 : 0.4);
    else if (k.v > maks) k.v = Math.max(maks, k.v - (k.putarT > 0 ? 34 : 16) * dt * (k.darat ? 1 : 0.2));
    if (gas <= 0.05 && k.darat) k.v = k.v > 0 ? Math.max(0, k.v - 9 * dt) : Math.min(0, k.v + 12 * dt);
    if (inp.rem > 0.05 && k.darat && k.putarT <= 0) k.v = k.v > 0 ? Math.max(0, k.v - 34 * inp.rem * dt) : Math.max(-6, k.v - 12 * inp.rem * dt);

    // drift dan loncat kecil
    const tekan = inp.drift && !k.tahan; k.tahan = !!inp.drift;
    if (tekan && k.putarT <= 0) {
      if (k.darat) { k.vy = 4.2; k.darat = false; k.lompat = true; }
      else if (k.udara > 0.12 && !k.gaya && !k.lompat) { k.gaya = belok < -0.3 ? -1 : belok > 0.3 ? 1 : 2; this.catat('gaya', { k }); }
    }
    if (!inp.drift) k.ulangDrift = false;
    if (k.drift) {
      if (!inp.drift || k.v < 9 || k.putarT > 0) this.lepasDrift(k);
      else if (k.darat) { const sb = k.isi; k.isi += dt * (0.75 + 0.55 * jepit(belok * k.drift, -0.4, 1)) * (0.9 + 0.1 * k.st.belok); if (tingkat(sb) !== tingkat(k.isi)) this.catat('isi', { k, n: tingkat(k.isi) }); }
    } else if (inp.drift && !k.ulangDrift && k.darat && k.v > 10 && Math.abs(belok) > 0.28 && k.putarT <= 0) { k.drift = Math.sign(belok); k.isi = 0; this.catat('drift', { k }); }

    // arah
    const f = jepit(Math.abs(k.v) / 9, 0, 1), cepat = jepit(k.v / 32, 0, 1.2);
    let laju = (2.05 - 0.55 * cepat) * k.st.belok * k.setir;
    if (k.drift) laju = k.drift * (1.12 + 0.98 * k.setir * k.drift) * k.st.belok;
    if (!k.darat) laju *= 0.45;
    if (k.licin > 0) { k.licin -= dt; laju *= 0.5; k.kx += Math.cos(k.arah) * k.setir * 11 * dt; k.kz -= Math.sin(k.arah) * k.setir * 11 * dt; }
    k.arah -= laju * f * Math.sign(k.v || 1) * dt;
    k.serong = redam(k.serong, k.putarT > 0 ? 0 : -(k.drift * 0.48 + k.setir * 0.1 * f), 8, dt);

    // gerak + dorongan luar
    k.kx *= Math.exp(-4.5 * dt); k.kz *= Math.exp(-4.5 * dt);
    k.x += (Math.sin(k.arah) * k.v + k.kx) * dt; k.z += (Math.cos(k.arah) * k.v + k.kz) * dt;

    // posisi pada lintasan
    const [p, J, sUtama] = this.tempatkan(k);
    let ds = sUtama - k.s; if (ds > L.panjang / 2) ds -= L.panjang; if (ds < -L.panjang / 2) ds += L.panjang;
    k.prog += ds; k.s = mod(sUtama, L.panjang);
    const jr = J.jurang[p.i], batas = (jr & (p.lat > 0 ? 1 : 2)) ? 1e9 : p.w + p.b - 0.9;
    if (Math.abs(p.lat) > batas) {
      const ke = Math.sign(p.lat), lebih = Math.abs(p.lat) - batas, rx = J.rx[p.i], rz = J.rz[p.i];
      k.x -= rx * ke * lebih; k.z -= rz * ke * lebih; k.lat = ke * batas;
      const selisih = beda(p.a, k.arah), keluar = Math.sin(selisih) * -ke;            // sin>0 = mengarah ke kiri jalan
      const samping = k.kx * rx + k.kz * rz; if (samping * ke > 0) { k.kx -= rx * samping * 1.4; k.kz -= rz * samping * 1.4; }
      if (keluar > 0.02 && k.v > 0 && Math.abs(selisih) < 1.75) {
        if (keluar > 0.35 && k.v > 8 && !k.bantal) { this.catat('tembok', { k, kuat: keluar }); k.bantal = 0.35; }
        k.arah = p.a + selisih * Math.exp(-14 * dt * (0.4 + keluar)); k.v *= 1 - Math.min(0.9, keluar * 2.4 * dt * 3); if (k.drift && keluar > 0.45) this.lepasDrift(k, true);
      } else if (k.v < 0) k.v *= 0.9;
    }

    // tinggi
    const dasar = J.tinggi(k.sj, k.lat, p.y); if (k.darat && dasar > -50 && Math.abs(k.lat) < k.w - 0.5) k.aman = k.sj;
    if (k.darat) {
      const naik = (dasar - k.y) / dt;
      if (dasar < k.y - 0.32 || (naik < k.vy - 7 && k.vy > 4)) { k.darat = false; k.vy = Math.min(k.vy, 11); k.udara = 0; k.lompat = false; }
      else { k.vy = jepit(naik, -20, 14); k.y = dasar; }
    }
    if (!k.darat) {
      k.udara += dt; k.vy -= G * dt; k.y += k.vy * dt;
      if (k.y <= dasar) {
        const lama = k.udara; k.y = dasar; k.darat = true; k.vy = 0; k.udara = 0; k.lompat = false;
        if (k.gaya) { this.dorong(k, 0.55, 1.26); k.gaya = 0; this.catat('mendarat', { k, gaya: true }); } else if (lama > 0.3) this.catat('mendarat', { k });
      } else if (dasar < -50 && k.y < p.y - 6) { this.angkut(k); return; }
    }
    // papan dorong
    k.lumpur = false; for (const q of J.petak) if (k.sj >= q.s0 && k.sj <= q.s1 && Math.abs(k.lat - (q.lat || 0)) < q.lebar && !layang) { if (q.jenis === 'angin') { const a = Math.sin(this.t * (q.w || 0.9) + (q.f || 0)) * (q.kuat || 9); k.kx += J.rx[p.i] * a * dt * (k.darat ? 1 : 1.6); k.kz += J.rz[p.i] * a * dt * (k.darat ? 1 : 1.6); } else if (k.darat && k.dorongT <= 0) { if (q.jenis === 'lumpur') { k.lumpur = true; if (!k.petakT) this.catat('petak', { k, jenis2: 'lumpur' }); k.petakT = 0.5; } else { if (k.licin <= 0) this.catat('petak', { k, jenis2: 'licin' }); k.licin = 0.35; } } }
    if (k.petakT > 0) k.petakT = Math.max(0, k.petakT - dt);
    for (const d of J.dorong) { const a = k.sj - d.s; if (a >= 0 && a <= d.panjang && Math.abs(k.lat - d.lat) < d.lebar + 0.5 && k.y - p.y < 1.5) { if (k.dorongT < 0.7) this.catat('papan', { k }); this.dorong(k, 0.95, 1.36); } }

    // salah arah / macet
    const maju = Math.cos(beda(p.a, k.arah)); k.balik = maju < -0.35 && k.v > 3 ? k.balik + dt : 0;
    k.macet = Math.abs(k.v) < 2.2 && k.putarT <= 0 && (inp.gas > 0.3) && !(k.batuk > 0) ? k.macet + dt : 0;
    if (k.macet > 1.6 || (k.bantuan && k.balik > 1.2) || (otomatis && k.balik > 0.8)) { k.arah = p.a; k.macet = 0; k.balik = 0; k.v = Math.max(k.v, 5); }

    // item
    if (k.dorongAsap > 0) { k.dorongAsap -= dt; k.asapHitung = (k.asapHitung || 0) - dt; if (k.asapHitung <= 0) { k.asapHitung = 0.32; this.tambahObj({ jenis: 'asap', x: k.x - Math.sin(k.arah) * 2.5, y: k.y, z: k.z - Math.cos(k.arah) * 2.5, pemilik: k.id }, true); } }
    if (inp.pakai && !k.pakaiLama) this.pakai(k); k.pakaiLama = inp.pakai;

    // putaran
    const lap = Math.floor(k.prog / L.panjang);
    if (lap > k.putaran && !k.selesai) {
      const lama = this.t - k.awalPutaran; if (!k.terbaik || lama < k.terbaik) k.terbaik = lama;
      k.awalPutaran = this.t; k.putaran = lap;
      if (lap >= this.putaran) { this.tamat(k, this.t); this.kabar({ e: 'tamat', id: k.id, t: +this.t.toFixed(3), b: +k.terbaik.toFixed(2) }); }
      else this.catat('putaran', { k, lap });
    } else if (k.putaran === 0 && k.prog >= 0 && !k.awalPutaran) k.awalPutaran = 0.0001;
  }
  tamat(k, t) { if (k.selesai) return; k.selesai = t; k.drift = 0; k.item = null; k.undiT = 0; this.urutkan(); this.catat('tamat', { k }); }

  bantuSetir(k, belok) { // bantuan untuk pemain kecil: menahan gokart agar tetap di jalan
    if (!k.w) return belok;
    const depan = this.depan(k, 5 + k.v * 0.5, 0), sudut = Math.atan2(depan.x - k.x, depan.z - k.z), koreksi = jepit(-beda(k.arah, sudut) * 2.2, -1, 1);
    const jr = this.J(k).jurang[k.i] || this.J(k).jurang[this.J(k).ik(k.i + 5)], tepi = jepit((Math.abs(k.lat) / (jr ? k.w - 2.4 : k.w) - (jr ? 0.2 : 0.35)) / 0.5, 0, 1), keluar = Math.sign(k.lat) === Math.sign(belok) || !belok ? 1 : 0.3;
    return jepit(belok * (1 - 0.65 * tepi * keluar) + koreksi * (0.35 + 0.6 * tepi), -1, 1);
  }
  lepasDrift(k, batal) {
    const n = batal ? 0 : tingkat(k.isi); if (batal) k.ulangDrift = true; k.drift = 0; k.isi = 0;
    if (n) { this.dorong(k, [0, 0.55, 1.05, 1.7][n], [1, 1.22, 1.28, 1.34][n]); this.catat('lesat', { k, n }); }
  }
  dorong(k, lama, kali) { if (k.dorongT < lama) k.dorongT = lama; k.dorongK = Math.max(kali, k.dorongT > 0 ? Math.min(k.dorongK, kali) : 1); }
  angkut(k) { // jatuh ke lava: diangkat kembali ke jalan
    const J = this.J(k), c = J.celah2.find((q) => k.sj >= q.s0 - 4 && k.sj <= q.s1 + 4), s = c ? c.s1 + 7 : k.aman, t = J.titikDi(s, 0), sU = k.jalur < 0 ? s : J.s0 + s * J.rasio;
    let ds = mod(sU, this.L.panjang) - k.s; if (ds > this.L.panjang / 2) ds -= this.L.panjang; if (ds < -this.L.panjang / 2) ds += this.L.panjang; k.prog += ds; k.s = mod(sU, this.L.panjang); k.sj = J.tutup ? mod(s, J.panjang) : s; k.jatuh++; k.angkat = 1.3; Object.assign(k, { x: t.x, y: t.y + 3.5, z: t.z, i: t.i, lat: 0, arah: t.a, v: 0, vy: 0, kx: 0, kz: 0, drift: 0, isi: 0, putarT: 0, batuk: 0.9, kebalT: 2.5, gaya: 0, rempah: Math.max(0, k.rempah - 3) });
    this.catat('angkut', { k });
  }

  kena(k, jenis, dariJauh) {
    if (k.kebalT > 0 || k.layangT > 0 || k.selesai) return false;
    if (k.payungT > 0) { k.payungT = 0; k.kebalT = 0.8; this.catat('tangkis', { k }); return true; }
    k.putarT = jenis === 'angklung' ? 0.7 : 1.15; k.v *= jenis === 'angklung' ? 0.55 : 0.3; k.kebalT = k.putarT + 1.7; k.drift = 0; k.isi = 0; k.dorongT = 0; k.rempah = Math.max(0, k.rempah - 3);
    if (k.darat) { k.darat = false; k.vy = 5; k.udara = 0; k.lompat = true; }
    this.catat('kena', { k, oleh: jenis }); return true;
  }

  pakai(k) {
    if (!k.item || k.undiT > 0 || k.putarT > 0 || k.selesai) return;
    const it = k.item; k.itemN--; if (k.itemN <= 0) k.item = null;
    this.catat('pakai', { k, item: it }); if (k.jenis !== 'jauh') this.kabar({ e: 'pakai', id: k.id, it });
    const bx = Math.sin(k.arah), bz = Math.cos(k.arah);
    if (it === 'jamu' || it === 'jamu3') this.dorong(k, 1.25, 1.42);
    else if (it === 'payung') k.payungT = 10;
    else if (it === 'layang') { k.layangT = 5; k.putarT = 0; }
    else if (it === 'durian') this.tambahObj({ jenis: 'durian', x: k.x - bx * 2.8, y: k.y, z: k.z - bz * 2.8, pemilik: k.id }, true);
    else if (it === 'sate') { k.dorongAsap = 1.7; k.asapHitung = 0; }
    else if (it === 'takraw') { const s = this.kart.filter((q) => q !== k && !q.selesai && q.prog > k.prog).sort((a, b) => a.prog - b.prog)[0]; this.tambahObj({ jenis: 'takraw', x: k.x + bx * 2.4, y: k.y, z: k.z + bz * 2.4, pemilik: k.id, target: s ? s.id : null, s: mod(k.s + 2.4, this.L.panjang), lat: k.lat, i: k.i }, true); }
    else if (it === 'angklung') { this.getar(k.x, k.z, k.id); this.kabar({ e: 'getar', x: +k.x.toFixed(1), z: +k.z.toFixed(1), id: k.id }); }
  }
  getar(x, z, id) {
    this.catat('getar', { x, z, id });
    for (const q of this.kart) if (q.id !== id && this.milik(q)) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d < 17) { const m = 15 * (1 - d / 24) / q.st.bobot; if (this.kena(q, 'angklung')) { q.kx += dx / (d || 1) * m; q.kz += dz / (d || 1) * m; } } }
    for (const [i, o] of this.obj) if (o.jenis !== 'asap' && Math.hypot(o.x - x, o.z - z) < 17) this.hapusObj(i);
  }
  tambahObj(o, siarkan) {
    if (!o.id) o.id = `${o.pemilik}#${this.noId++}`;
    if (o.jenis !== 'takraw') { const p = this.L.proyeksi(o.x, o.z, -1); if (o.jenis === 'durian') { const h = this.L.tinggi(p.s, p.lat, p.y); if (h > -50 && Math.abs(o.y - h) < 4) o.y = h; } }
    if (siarkan) this.kabar({ e: 'obj', o: { ...o, x: +o.x.toFixed(2), y: +o.y.toFixed(2), z: +o.z.toFixed(2) } });
    o.umur = 0; this.obj.set(o.id, o); this.catat('muncul', { o }); return o;
  }
  hapusObj(id, siarkan) { const o = this.obj.get(id); if (!o) return; this.obj.delete(id); this.catat('hilang', { o }); if (siarkan) this.kabar({ e: 'hapus', id }); }

  gerakObj(dt) {
    const L = this.L;
    for (const [id, o] of this.obj) {
      o.umur += dt;
      if (o.jenis === 'takraw') {
        const q = o.target && this.kart.find((k) => k.id === o.target); o.s = mod(o.s + this.kelas.v * 1.65 * dt, L.panjang);
        let tuju = 0; if (q) { let d = q.s - o.s; if (d < -L.panjang / 2) d += L.panjang; if (d > -4 && d < 45) tuju = q.lat; }
        const t0 = L.titikDi(o.s, 0); tuju = jepit(tuju, -t0.w, t0.w); o.lat = campur(o.lat, tuju, 1 - Math.exp(-4.5 * dt));
        const t = L.titikDi(o.s, o.lat), h = L.tinggi(o.s, o.lat, t.y); o.x = t.x; o.z = t.z; o.y = h < -50 ? t.y + 0.6 : redam(o.y, h, 18, dt); o.a = t.a;
        if (o.umur > 6.5) this.hapusObj(id);
      } else if (o.umur > (o.jenis === 'asap' ? 8 : 45)) this.hapusObj(id);
    }
  }
  posRintangan(r) {
    const J = this.L.jalurKe(r.c), t0 = this.t + 60;
    if (r.jatuh) { // jatuh berkala: tanda bayangan dulu, baru menimpa
      const T = r.jatuh, u = mod(t0 + r.f, T), n = Math.floor((t0 + r.f) / T), a = Math.sin(n * 12.9898 + r.no * 78.233) * 43758.5453, lat = ((a - Math.floor(a)) * 2 - 1) * r.ayun, t = J.titikDi(r.s, lat), jatuh = jepit((u - 1.25) / 0.3, 0, 1);
      return { ...t, lat, hadap: 1, tanda: jepit(u / 1.25, 0, 1) * (u < 2.5 ? 1 : 0), naik: (1 - jatuh * jatuh) * 22, tampak: u > 1.2 && u < 2.7, aktif: u > 1.47 && u < 2.6 };
    }
    const lat = Math.sin(t0 * r.w + r.f) * r.ayun, t = J.titikDi(r.s, lat); return { ...t, lat, hadap: Math.cos(t0 * r.w + r.f) >= 0 ? 1 : -1, aktif: !r.semprot || Math.sin(t0 * 1.5 + r.f) > -0.35, laju: Math.cos(t0 * r.w + r.f) * r.ayun * r.w, geser: lat };
  }

  sentuh() {
    const L = this.L;
    if (!this._r || this._rt !== this.t) { this._r = L.rintangan.map((r) => this.posRintangan(r)); this._rt = this.t; }
    for (const k of this.kart) {
      if (!this.milik(k)) continue;
      for (const [id, o] of this.obj) {
        const dx = o.x - k.x, dz = o.z - k.z, d2 = dx * dx + dz * dz;
        if (o.jenis === 'asap') { if (d2 < 17 && o.umur < 7 && !(o.pemilik === k.id && o.umur < 2.5)) k.asapT = Math.max(k.asapT, 0.4); continue; }
        if (o.pemilik === k.id && o.umur < 0.9) continue;
        if (d2 < 2.9 && Math.abs(o.y - k.y) < 1.8) { this.kena(k, o.jenis); this.hapusObj(id, true); }
      }
      if (k.selesai) continue;
      L.kotak.forEach((b, i) => { if (this.kotakT[i] <= 0) { const dx = b.x - k.x, dz = b.z - k.z; if (dx * dx + dz * dz < 3.6 && Math.abs(b.y - k.y) < 3) this.ambilKotak(k, i); } });
      L.rempah.forEach((b, i) => { if (this.rempahT[i] <= 0) { const dx = b.x - k.x, dz = b.z - k.z; if (dx * dx + dz * dz < 2.6 && Math.abs(b.y - k.y) < 2.5) { this.rempahT[i] = 9; if (k.rempah < 10) k.rempah++; this.catat('rempah', { k, i }); this.kabar({ e: 'rempah', i }); } } });
      if (k.jenis === 'lokal') L.koin.forEach((b, i) => { if (this.koinT[i] <= 0) { const dx = b.x - k.x, dz = b.z - k.z; if (dx * dx + dz * dz < 3.2 && Math.abs(b.y - k.y) < 2.6) { this.koinT[i] = 14; k.koin++; this.catat('koin', { k, i }); } } });
      L.rintangan.forEach((r, i) => { const p = this._r[i]; if (p.aktif) { const dx = p.x - k.x, dz = p.z - k.z, rr = r.r + 0.8; if (dx * dx + dz * dz < rr * rr && k.y - p.y < 2) { if (this.kena(k, r.jenis)) { const d = Math.hypot(dx, dz) || 1; k.kx -= dx / d * 6; k.kz -= dz / d * 6; } } } });
    }
  }
  ambilKotak(k, i) {
    this.kotakT[i] = 3.5; this.catat('kotak', { k, i }); this.kabar({ e: 'kotak', i });
    if (k.item || k.undiT > 0) return;
    const n = this.kart.length, r = n < 2 ? 0.6 : (k.pos - 1) / (n - 1), b = PELUANG[r < 0.05 ? 0 : r < 0.4 ? 1 : r < 0.75 ? 2 : 3];
    let u = this.acak() * b.reduce((a, c) => a + c, 0), j = 0; while ((u -= b[j]) > 0) j++;
    k.item = URUT_ITEM[j]; k.itemN = 0; k.undiT = k.jenis === 'bot' ? 0.9 : 1.5;
  }
  tubrukan() {
    const K = this.kart;
    for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) {
      const p = K[a], q = K[b], dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dz * dz;
      if (d2 > 3.2 || Math.abs(p.y - q.y) > 1.6 || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, tindih = 1.79 - d, mp = p.st.bobot * (p.layangT > 0 ? 4 : 1), mq = q.st.bobot * (q.layangT > 0 ? 4 : 1);
      if (p.layangT > 0 && this.milik(q) && !(q.layangT > 0)) this.kena(q, 'layang'); if (q.layangT > 0 && this.milik(p) && !(p.layangT > 0)) this.kena(p, 'layang');
      const rel = (Math.sin(p.arah) * p.v - Math.sin(q.arah) * q.v) * nx + (Math.cos(p.arah) * p.v - Math.cos(q.arah) * q.v) * nz, tolak = 2.2 + Math.max(0, rel) * 0.45;
      if (this.milik(p)) { const m = mq / (mp + mq); p.x -= nx * tindih * m; p.z -= nz * tindih * m; p.kx -= nx * tolak * m * 1.3; p.kz -= nz * tolak * m * 1.3; }
      if (this.milik(q)) { const m = mp / (mp + mq); q.x += nx * tindih * m; q.z += nz * tindih * m; q.kx += nx * tolak * m * 1.3; q.kz += nz * tolak * m * 1.3; }
      if (rel > 1.5 && (!p.bantal || !q.bantal)) { p.bantal = q.bantal = 0.3; this.catat('senggol', { k: p, q }); }
    }
  }
  urutkan() {
    const u = this.kart.slice().sort((a, b) => (a.selesai && b.selesai ? a.selesai - b.selesai : a.selesai ? -1 : b.selesai ? 1 : b.prog - a.prog || a.no - b.no));
    u.forEach((k, i) => (k.pos = i + 1)); this.urut = u;
  }

  // ---------- jaringan ----------
  keadaan() { // ringkas, dikirim 15 kali per detik untuk gokart milik perangkat ini
    return this.kart.filter((k) => this.milik(k)).map((k) => [k.id, +k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2), +k.arah.toFixed(3), +k.serong.toFixed(2), +k.v.toFixed(1), +k.prog.toFixed(1), (k.drift + 1) | (tingkat(k.isi) << 2) | (k.dorongT > 0 ? 16 : 0) | (k.payungT > 0 ? 32 : 0) | (k.layangT > 0 ? 64 : 0) | (k.putarT > 0 ? 128 : 0) | (k.darat ? 256 : 0) | (k.kebalT > 0 ? 512 : 0) | (k.gaya ? 1024 : 0), +k.setir.toFixed(1), k.rempah, k.jalur]);
  }
  terimaKeadaan(arr) {
    for (const a of arr) {
      const k = this.kart.find((q) => q.id === a[0]); if (!k || this.milik(k)) continue; const f = a[8];
      k.sasaran = { x: a[1], y: a[2], z: a[3], arah: a[4], v: a[6], prog: a[7], umur: 0 };
      if (!k.pernah) { k.pernah = true; k.x = a[1]; k.y = a[2]; k.z = a[3]; k.arah = a[4]; }
      Object.assign(k, { serong: a[5], drift: (f & 3) - 1, isi: [0, 0.8, 1.8, 3][(f >> 2) & 3], dorongT: f & 16 ? 0.3 : 0, payungT: f & 32 ? 1 : 0, layangT: f & 64 ? 1 : 0, darat: !!(f & 256), kebalT: f & 512 ? 0.3 : 0, gaya: f & 1024 ? 2 : 0, setir: a[9], rempah: a[10] }); const jl = Number.isInteger(a[11]) && a[11] < this.L.cabang.length ? a[11] : -1; if (jl !== k.jalur) { k.jalur = jl; k.pernah2 = false; }
      k.putarT = f & 128 ? k.putarT || 1.1 : 0;
    }
  }
  ikuti(k, dt) {
    const s = k.sasaran; if (!s) return; s.umur += dt; if (k.putarT > 0) k.putarT = Math.max(0.05, k.putarT - dt); if (k.bantal > 0) k.bantal = Math.max(0, k.bantal - dt);
    const maju = Math.min(s.umur + 0.05, 0.35), tx = s.x + Math.sin(s.arah) * s.v * maju, tz = s.z + Math.cos(s.arah) * s.v * maju, jauh = Math.hypot(tx - k.x, tz - k.z);
    k.v = s.v; if (jauh > 14) { k.x = tx; k.z = tz; k.y = s.y; } else { k.x += Math.sin(k.arah) * k.v * dt; k.z += Math.cos(k.arah) * k.v * dt; k.x = redam(k.x, tx, 9, dt); k.z = redam(k.z, tz, 9, dt); k.y = redam(k.y, s.y, 14, dt); }
    k.arah += beda(k.arah, s.arah) * (1 - Math.exp(-12 * dt)); k.prog = s.prog + s.v * Math.min(s.umur, 0.5);
    const J = this.J(k), p = J.proyeksi(k.x, k.z, k.pernah2 ? k.i : -1, this._q || (this._q = {})); if (p.jarak > 25) k.pernah2 = false; else { k.pernah2 = true; k.i = p.i; k.sj = p.s; k.s = k.jalur < 0 ? p.s : J.s0 + p.s * J.rasio; k.lat = p.lat; k.w = p.w; }
    k.putaran = Math.max(0, Math.floor(k.prog / this.L.panjang));
  }
  terima(ev) {
    const k = ev.id && this.kart.find((q) => q.id === ev.id);
    if (ev.e === 'obj' && ev.o && ['durian', 'takraw', 'asap'].includes(ev.o.jenis)) this.tambahObj({ ...ev.o }, false);
    else if (ev.e === 'hapus') this.hapusObj(ev.id);
    else if (ev.e === 'kotak' && ev.i in this.kotakT) this.kotakT[ev.i] = 3.5;
    else if (ev.e === 'rempah' && ev.i in this.rempahT) this.rempahT[ev.i] = 9;
    else if (ev.e === 'getar') this.getar(ev.x, ev.z, ev.id);
    else if (ev.e === 'pakai' && k) this.catat('pakai', { k, item: ev.it });
    else if (ev.e === 'tamat' && k) { k.terbaik = ev.b; this.tamat(k, ev.t); }
  }
  // Waktu perkiraan bagi yang belum selesai, agar hasil bisa ditutup.
  tutup() {
    for (const k of this.urut.slice()) if (!k.selesai) { const sisa = this.putaran * this.L.panjang - k.prog; k.perkiraan = true; k.selesaiKira = this.t + sisa / (this.kelas.v * 0.92); }
    this.usai = true;
    return this.kart.slice().sort((a, b) => (a.selesai || a.selesaiKira + 1e4) - (b.selesai || b.selesaiKira + 1e4)).map((k, i) => ({ id: k.id, pos: i + 1, t: k.selesai || k.selesaiKira, kira: !k.selesai, terbaik: k.terbaik, koin: k.koin, jatuh: k.jatuh }));
  }
}
export const tingkat = (isi) => (isi >= 2.5 ? 3 : isi >= 1.5 ? 2 : isi >= 0.7 ? 1 : 0);
