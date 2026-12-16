// Robot 3D: memuat model GLB (bodi + senjata), merakit, mewarnai ulang, dan menggerakkan tulangnya.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { clone as klonRangka } from '../lib/addons/utils/SkeletonUtils.js';
import { PART } from './data.js';

const loader = new GLTFLoader();
const cache = {};
const VER_MODEL = '1.1.0';
export function muatModel(nama, onProgres) {
  if (!cache[nama]) {
    cache[nama] = new Promise((ok, gagal) => loader.load(`model/${nama}.glb?v=${VER_MODEL}`, ok,
      (e) => { if (onProgres && e.total) onProgres(e.loaded / e.total); }, gagal));
    cache[nama].catch(() => { delete cache[nama]; });
  }
  return cache[nama];
}
export const siapkan = (spek) => Promise.all([muatModel('bodi_' + spek.bodi), muatModel('senjata_' + spek.senjata)]);

const RODA = ['roda_depan_kanan', 'roda_depan_kiri', 'roda_belakang_kanan', 'roda_belakang_kiri'];
const R_RODA = 0.13, SETENGAH_LEBAR = 0.355;
const sumbuX = new THREE.Vector3(1, 0, 0), sumbuY = new THREE.Vector3(0, 1, 0), sumbuZ = new THREE.Vector3(0, 0, 1);
const qTmp = new THREE.Quaternion();

/** Saring klip: hanya track untuk tulang yang diizinkan (dan bukan jalur yang dibuang). */
function saring(klip, izin, buang = []) {
  const t = klip.tracks.filter((tr) => {
    const [node, jalur] = tr.name.split('.');
    if (izin && !izin.includes(node)) return false;
    return !buang.some(([n, j]) => n === node && (!j || j === jalur));
  });
  return new THREE.AnimationClip(klip.name, klip.duration, t);
}

export class Robot3D {
  /** spek: {bodi, senjata, motor, ban, cat, cat2}; skala: 1 (bos 1.15) */
  constructor(gBodi, gSenjata, spek, skala = 1) {
    this.spek = spek;
    this.root = new THREE.Group();          // posisi & arah (diatur fisika)
    this.miring = new THREE.Group();        // terlempar / jatuh / goyang
    this.root.add(this.miring);
    this.bodi = klonRangka(gBodi.scene);
    this.bodi.scale.setScalar(skala); this.sk = skala;
    this.miring.add(this.bodi);
    this.bahan = {};
    const motor = PART.motor[spek.motor] || PART.motor.standar, ban = PART.ban[spek.ban] || PART.ban.standar;
    const warna = { cat: spek.cat || '#d8342c', cat2: spek.cat2 || '#f2c230', velg: ban.velg, lampu: motor.lampu };
    const siapkanMesh = (o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false;
      const nama = o.material.name;
      if (!this.bahan[nama]) {
        const m = o.material.clone();
        if (warna[nama]) { m.color.set(warna[nama]); if (nama === 'lampu') m.emissive.set(warna[nama]).multiplyScalar(.75); }
        m.userData.emis0 = m.emissive ? m.emissive.clone() : null;
        this.bahan[nama] = m;
      }
      o.material = this.bahan[nama];
    };
    this.bodi.traverse(siapkanMesh);
    this.tulang = {};
    this.bodi.traverse((o) => { if (o.isBone) this.tulang[o.name] = o; });
    this.q0 = {}; RODA.forEach((n) => { this.q0[n] = this.tulang[n].quaternion.clone(); });
    this.sudutRoda = { kanan: 0, kiri: 0 };

    // senjata menempel di tulang soket_senjata
    this.senjata = klonRangka(gSenjata.scene);
    this.senjata.traverse(siapkanMesh);
    this.senjata.traverse((o) => { if (o.isBone) this.tulang[o.name] = o; });
    this.tulang.soket_senjata.add(this.senjata);
    this.jenis = spek.senjata;
    this.putarSenjata = 0; this.lajuPutar = 0;
    this.tulangPutar = this.jenis === 'gergaji' ? this.tulang.cakram : this.jenis === 'bor' ? this.tulang.mata_bor : null;
    if (this.tulangPutar) this.qPutar0 = this.tulangPutar.quaternion.clone();

    // animasi
    const kb = {}; gBodi.animations.forEach((c) => { kb[c.name] = c; });
    const ks = {}; gSenjata.animations.forEach((c) => { ks[c.name] = c; });
    this.mixBodi = new THREE.AnimationMixer(this.bodi);
    this.mixSenjata = new THREE.AnimationMixer(this.senjata);
    const buangRoda = [['akar'], ...RODA.map((n) => [n])];          // roda & akar dikendalikan kode (fisika)
    this.aDiam = this.mixBodi.clipAction(saring(kb.Diam, null, buangRoda)); this.aDiam.play();
    this.aKena = this.mixBodi.clipAction(saring(kb.Kena, null, buangRoda));
    this.aKena.setLoop(THREE.LoopOnce, 1); this.aKena.clampWhenFinished = false;
    this.aMenang = this.mixBodi.clipAction(kb.Menang);
    this.aMenang.setLoop(THREE.LoopRepeat, Infinity);
    const buang = this.tulangPutar ? [[this.tulangPutar.name, 'quaternion']] : [];
    this.sDiam = this.mixSenjata.clipAction(saring(ks.Diam, null, buang)); this.sDiam.play();
    this.sSerang = this.mixSenjata.clipAction(saring(ks.Serang, null, buang));
    this.sSerang.setLoop(THREE.LoopOnce, 1); this.sSerang.clampWhenFinished = false;
    this.menangAktif = false;
    this.kilat = 0; this.auraT = 0;
  }

  /** maju = kecepatan ke depan (m/s), putar = kecepatan belok (rad/s, + = ke kiri) */
  update(dt, maju = 0, putar = 0) {
    this.mixBodi.update(dt); this.mixSenjata.update(dt);
    if (!this.menangAktif) {
      const L = SETENGAH_LEBAR * this.sk, R = R_RODA * this.sk;
      const vKiri = maju - putar * L, vKanan = maju + putar * L;
      this.sudutRoda.kiri += vKiri / R * dt; this.sudutRoda.kanan += vKanan / R * dt;
      RODA.forEach((n) => {
        const a = n.endsWith('kiri') ? this.sudutRoda.kiri : this.sudutRoda.kanan;
        this.tulang[n].quaternion.copy(this.q0[n]).multiply(qTmp.setFromAxisAngle(sumbuX, a));
      });
    }
    if (this.tulangPutar) {
      this.putarSenjata += this.lajuPutar * dt;
      this.tulangPutar.quaternion.copy(this.qPutar0).multiply(qTmp.setFromAxisAngle(this.jenis === 'gergaji' ? sumbuY : sumbuZ, this.putarSenjata));
    }
    // kilat merah saat kena, cahaya saat jurus
    if (this.kilat > 0 || this.auraT > 0) {
      this.kilat = Math.max(0, this.kilat - dt * 4); this.auraT = Math.max(0, this.auraT - dt);
      const c = this.bahan.cat;
      if (c) {
        if (this.auraT > 0) c.emissive.setRGB(.35 + .25 * Math.sin(this.auraT * 25), .25, .05);
        else c.emissive.setRGB(this.kilat * .8, 0, 0);
      }
    } else if (this.bahan.cat && this.bahan.cat.emissive.r > 0) this.bahan.cat.emissive.setRGB(0, 0, 0);
  }
  serang() { this.sSerang.reset().play(); }
  kena() { this.aKena.reset().setEffectiveWeight(1).play(); this.kilat = 1; }
  menang(on = true) {
    this.menangAktif = on;
    if (on) { this.aDiam.stop(); this.aMenang.reset().play(); } else { this.aMenang.stop(); this.aDiam.play(); }
  }
  aura(det = .6) { this.auraT = det; }
  buang() {
    this.root.removeFromParent();
    Object.values(this.bahan).forEach((m) => m.dispose());
    this.mixBodi.stopAllAction(); this.mixSenjata.stopAllAction();
  }
}

/** Buat robot (memuat model bila perlu). */
export async function buatRobot(spek, skala = 1) {
  const [gb, gs] = await siapkan(spek);
  return new Robot3D(gb, gs, spek, skala);
}
