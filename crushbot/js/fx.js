// Efek visual: percikan api, asap, serpihan, gelombang kejut, angka kerusakan.
import * as THREE from 'three';

function teksturBulat() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); return t;
}

export class Efek {
  constructor(scene) {
    this.scene = scene;
    const tex = teksturBulat();
    // percikan (additive)
    this.N = 260;
    this.pos = new Float32Array(this.N * 3); this.col = new Float32Array(this.N * 3);
    this.vel = new Float32Array(this.N * 3); this.hidup = new Float32Array(this.N); this.warna = new Float32Array(this.N * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.titik = new THREE.Points(g, new THREE.PointsMaterial({ size: .13, map: tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.titik.frustumCulled = false; scene.add(this.titik); this.i = 0;
    for (let k = 0; k < this.N; k++) this.pos[k * 3 + 1] = -99;
    // asap (sprite)
    this.asap = [];
    for (let k = 0; k < 36; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x555555, transparent: true, opacity: 0, depthWrite: false }));
      s.visible = false; scene.add(s); this.asap.push({ s, t: 0, umur: 1, v: new THREE.Vector3() });
    }
    this.ia = 0;
    // serpihan
    this.serpih = [];
    const geo = new THREE.BoxGeometry(.08, .05, .1);
    for (let k = 0; k < 18; k++) {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x777777, metalness: .5, roughness: .5 }));
      m.visible = false; m.castShadow = true; scene.add(m); this.serpih.push({ m, v: new THREE.Vector3(), w: new THREE.Vector3(), t: 0 });
    }
    this.is = 0;
    // gelombang kejut
    this.gelombang = [];
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); this.gelombang.push({ m, t: 1 });
    }
    this.ig = 0;
  }
  percik(x, y, z, n = 14, kuat = 1, warna = [1, .75, .3]) {
    for (let k = 0; k < n; k++) {
      const i = this.i; this.i = (this.i + 1) % this.N;
      this.pos.set([x, y, z], i * 3);
      const a = Math.random() * Math.PI * 2, u = Math.random() * .9 + .2;
      this.vel.set([Math.cos(a) * (1 + Math.random() * 3) * kuat, u * 3.2 * kuat, Math.sin(a) * (1 + Math.random() * 3) * kuat], i * 3);
      this.hidup[i] = .35 + Math.random() * .4;
      const v = .75 + Math.random() * .25; this.warna.set([warna[0] * v, warna[1] * v, warna[2] * v], i * 3);
    }
  }
  kepul(x, y, z, warna = 0x555555, besar = .6, umur = 1.2, naik = .7) {
    const a = this.asap[this.ia]; this.ia = (this.ia + 1) % this.asap.length;
    a.s.visible = true; a.s.position.set(x, y, z); a.s.material.color.setHex(warna); a.t = 0; a.umur = umur; a.besar = besar;
    a.v.set((Math.random() - .5) * .4, naik, (Math.random() - .5) * .4);
  }
  ledak(x, z, warna = 0x777777) {
    this.percik(x, .3, z, 60, 1.6, [1, .6, .2]);
    for (let k = 0; k < 8; k++) this.kepul(x + (Math.random() - .5) * .6, .3 + Math.random() * .3, z + (Math.random() - .5) * .6, k < 3 ? 0xff8a30 : 0x333333, 1 + Math.random(), 1.6, 1.2);
    for (let k = 0; k < 10; k++) {
      const s = this.serpih[this.is]; this.is = (this.is + 1) % this.serpih.length;
      s.m.visible = true; s.m.position.set(x, .3, z); s.m.material.color.setHex(k % 2 ? warna : 0x30343c);
      const a = Math.random() * Math.PI * 2; s.v.set(Math.cos(a) * (2 + Math.random() * 3), 3 + Math.random() * 4, Math.sin(a) * (2 + Math.random() * 3));
      s.w.set(Math.random() * 10, Math.random() * 10, Math.random() * 10); s.t = 3;
    }
  }
  kejut(x, z, r = 2.2, warna = 0xffe08a) {
    const g = this.gelombang[this.ig]; this.ig = (this.ig + 1) % this.gelombang.length;
    g.m.visible = true; g.m.position.set(x, .05, z); g.t = 0; g.r = r; g.m.material.color.setHex(warna);
  }
  update(dt) {
    for (let i = 0; i < this.N; i++) {
      if (this.hidup[i] <= 0) continue;
      this.hidup[i] -= dt;
      const j = i * 3;
      this.vel[j + 1] -= 9.8 * dt;
      this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt;
      if (this.pos[j + 1] < .02) { this.pos[j + 1] = .02; this.vel[j + 1] *= -.35; this.vel[j] *= .6; this.vel[j + 2] *= .6; }
      const f = Math.max(0, Math.min(1, this.hidup[i] * 2.5));
      this.col[j] = this.warna[j] * f; this.col[j + 1] = this.warna[j + 1] * f; this.col[j + 2] = this.warna[j + 2] * f;
      if (this.hidup[i] <= 0) this.pos[j + 1] = -99;
    }
    this.titik.geometry.attributes.position.needsUpdate = true; this.titik.geometry.attributes.color.needsUpdate = true;
    for (const a of this.asap) {
      if (!a.s.visible) continue;
      a.t += dt; const u = a.t / a.umur;
      if (u >= 1) { a.s.visible = false; continue; }
      a.s.position.addScaledVector(a.v, dt);
      a.s.scale.setScalar(a.besar * (.5 + u * 1.3)); a.s.material.opacity = .55 * (1 - u);
    }
    for (const s of this.serpih) {
      if (!s.m.visible) continue;
      s.t -= dt; if (s.t <= 0) { s.m.visible = false; continue; }
      s.v.y -= 9.8 * dt; s.m.position.addScaledVector(s.v, dt);
      if (s.m.position.y < .03 && Math.hypot(s.m.position.x, s.m.position.z) < 6.4) { s.m.position.y = .03; s.v.y *= -.3; s.v.x *= .6; s.v.z *= .6; s.w.multiplyScalar(.6); }
      s.m.rotation.x += s.w.x * dt; s.m.rotation.y += s.w.y * dt; s.m.rotation.z += s.w.z * dt;
    }
    for (const g of this.gelombang) {
      if (!g.m.visible) continue;
      g.t += dt * 2.2; if (g.t >= 1) { g.m.visible = false; continue; }
      g.m.scale.setScalar(.2 + g.t * g.r); g.m.material.opacity = .8 * (1 - g.t);
    }
  }
}

/** Angka kerusakan / teks kecil yang melayang di atas robot (DOM). */
export class TeksMelayang {
  constructor(wadah) {
    this.wadah = wadah; this.pool = [];
    for (let k = 0; k < 16; k++) { const d = document.createElement('div'); d.className = 'teks-melayang'; d.style.display = 'none'; wadah.appendChild(d); this.pool.push({ d, t: 0, p: new THREE.Vector3() }); }
    this.i = 0;
  }
  tampil(teks, x, y, z, kelas = '') {
    const o = this.pool[this.i]; this.i = (this.i + 1) % this.pool.length;
    o.d.textContent = teks; o.d.className = 'teks-melayang ' + kelas; o.d.style.display = 'block'; o.t = 0; o.p.set(x, y, z);
  }
  update(dt, kamera, w, h) {
    const v = new THREE.Vector3();
    for (const o of this.pool) {
      if (o.d.style.display === 'none') continue;
      o.t += dt; if (o.t > 1) { o.d.style.display = 'none'; continue; }
      v.copy(o.p); v.y += o.t * .8; v.project(kamera);
      o.d.style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h}px) translate(-50%,-50%) scale(${1 + .3 * Math.max(0, .2 - o.t) * 5})`;
      o.d.style.opacity = String(1 - Math.max(0, o.t - .6) / .4);
    }
  }
  bersih() { this.pool.forEach((o) => { o.d.style.display = 'none'; }); }
}
