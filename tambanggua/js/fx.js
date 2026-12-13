// Efek visual: partikel balok kecil dan cincin gelombang kejut.
import * as THREE from 'three';

export class Particles {
  constructor(scene, max = 320) {
    this.max = max;
    const geo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.p = [];
    for (let i = 0; i < max; i++) this.p.push({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1 });
    this.idx = 0; this.dummy = new THREE.Object3D(); this.col = new THREE.Color();
    const hide = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < max; i++) { this.mesh.setMatrixAt(i, hide); this.mesh.setColorAt(i, this.col.setHex(0xffffff)); }
    scene.add(this.mesh);
  }
  burst(x, y, z, color, n = 8, speed = 3, life = 0.6) {
    for (let i = 0; i < n; i++) {
      const p = this.p[this.idx]; const ix = this.idx; this.idx = (this.idx + 1) % this.max;
      p.life = life * (0.6 + Math.random() * 0.7); p.max = p.life;
      p.x = x + (Math.random() - 0.5) * 0.4; p.y = y + (Math.random() - 0.5) * 0.4; p.z = z + (Math.random() - 0.5) * 0.4;
      p.vx = (Math.random() - 0.5) * speed; p.vy = Math.random() * speed * 0.9 + 0.5; p.vz = (Math.random() - 0.5) * speed;
      p.s = 0.6 + Math.random() * 0.8;
      this.mesh.setColorAt(ix, this.col.setHex(color));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  update(dt) {
    const d = this.dummy;
    for (let i = 0; i < this.max; i++) {
      const p = this.p[i];
      if (p.life <= 0) { if (p.shown) { d.scale.set(0, 0, 0); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); p.shown = false; } continue; }
      p.life -= dt; p.vy -= 12 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = Math.max(0, p.life / p.max) * p.s;
      d.position.set(p.x, p.y, p.z); d.scale.set(k, k, k); d.rotation.set(p.life * 5, p.life * 3, 0); d.updateMatrix();
      this.mesh.setMatrixAt(i, d.matrix); p.shown = true;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class Rings {
  constructor(scene) { this.scene = scene; this.list = []; }
  add(x, y, z, radius, color, dur = 0.45) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.16, 28, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    m.position.set(x, y + 0.1, z); m.scale.set(0.2, 1, 0.2); this.scene.add(m);
    this.list.push({ m, t: 0, dur, radius });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const r = this.list[i]; r.t += dt; const k = r.t / r.dur;
      if (k >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.list.splice(i, 1); continue; }
      r.m.scale.set(r.radius * k + 0.2, 1, r.radius * k + 0.2); r.m.material.opacity = 0.8 * (1 - k);
    }
  }
  clear() { this.list.forEach((r) => { this.scene.remove(r.m); }); this.list = []; }
}
