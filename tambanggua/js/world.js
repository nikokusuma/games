// Dunia voxel: penyimpanan blok, mesh per chunk (dengan AO), raycast, tabrakan.
import * as THREE from 'three';
import { B } from './blocks.js';

const CS = 16;
// urutan sisi: kiri(-x), kanan(+x), bawah(-y), atas(+y), belakang(-z), depan(+z)
const FACES = [
  { dir: [-1, 0, 0], shade: 0.8, c: [[0, 1, 0, 0, 1], [0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 0, 1, 1, 0]] },
  { dir: [1, 0, 0], shade: 0.8, c: [[1, 1, 1, 0, 1], [1, 0, 1, 0, 0], [1, 1, 0, 1, 1], [1, 0, 0, 1, 0]] },
  { dir: [0, -1, 0], shade: 0.5, c: [[1, 0, 1, 1, 0], [0, 0, 1, 0, 0], [1, 0, 0, 1, 1], [0, 0, 0, 0, 1]] },
  { dir: [0, 1, 0], shade: 1.0, c: [[0, 1, 1, 1, 1], [1, 1, 1, 0, 1], [0, 1, 0, 1, 0], [1, 1, 0, 0, 0]] },
  { dir: [0, 0, -1], shade: 0.68, c: [[1, 0, 0, 0, 0], [0, 0, 0, 1, 0], [1, 1, 0, 0, 1], [0, 1, 0, 1, 1]] },
  { dir: [0, 0, 1], shade: 0.68, c: [[0, 0, 1, 0, 0], [1, 0, 1, 1, 0], [0, 1, 1, 0, 1], [1, 1, 1, 1, 1]] },
];
const AO_K = [0.45, 0.65, 0.82, 1.0];

export class VoxelWorld {
  constructor(sx, sy, sz, material, atlas, defs, scene) {
    this.sx = sx; this.sy = sy; this.sz = sz;
    this.data = new Uint8Array(sx * sy * sz);
    this.material = material; this.atlas = atlas; this.defs = defs; this.scene = scene;
    this.group = new THREE.Group(); scene.add(this.group);
    this.ncx = Math.ceil(sx / CS); this.ncz = Math.ceil(sz / CS);
    this.meshes = new Array(this.ncx * this.ncz).fill(null);
    this.dirty = new Set();
    this.solidT = defs.solid;
    this.mutable = true; // permukaan: tidak bisa ditambang
  }
  idx(x, y, z) { return (y * this.sz + z) * this.sx + x; }
  inb(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.sx && y < this.sy && z < this.sz; }
  get(x, y, z) {
    if (y >= this.sy) return 0;
    if (x < 0 || z < 0 || y < 0 || x >= this.sx || z >= this.sz) return B.BEDROCK;
    return this.data[(y * this.sz + z) * this.sx + x];
  }
  set(x, y, z, id) {
    if (!this.inb(x, y, z)) return;
    this.data[(y * this.sz + z) * this.sx + x] = id;
    const cx = Math.floor(x / CS), cz = Math.floor(z / CS);
    this.dirty.add(cx + cz * this.ncx);
    if (x % CS === 0 && cx > 0) this.dirty.add(cx - 1 + cz * this.ncx);
    if (x % CS === CS - 1 && cx < this.ncx - 1) this.dirty.add(cx + 1 + cz * this.ncx);
    if (z % CS === 0 && cz > 0) this.dirty.add(cx + (cz - 1) * this.ncx);
    if (z % CS === CS - 1 && cz < this.ncz - 1) this.dirty.add(cx + (cz + 1) * this.ncx);
  }
  isSolid(x, y, z) { return this.solidT[this.get(x, y, z)] === 1; }
  buildAll() { for (let i = 0; i < this.ncx * this.ncz; i++) this.buildChunk(i); this.dirty.clear(); }
  flush() { if (!this.dirty.size) return; this.dirty.forEach((i) => this.buildChunk(i)); this.dirty.clear(); }
  dispose() {
    this.meshes.forEach((m) => { if (m) { m.geometry.dispose(); } });
    this.scene.remove(this.group);
  }

  buildChunk(ci) {
    const cx = ci % this.ncx, cz = Math.floor(ci / this.ncx);
    const x0 = cx * CS, z0 = cz * CS, x1 = Math.min(x0 + CS, this.sx), z1 = Math.min(z0 + CS, this.sz);
    const pos = [], uv = [], col = [], ind = [];
    const { faceTile, bright } = this.defs;
    const { cols, rows } = this.atlas;
    const eu = 0.2 / (cols * 16), ev = 0.2 / (rows * 16);
    const solid = this.solidT;
    const occl = (x, y, z) => { const id = this.get(x, y, z); return id !== 0 && id !== B.LAVA ? 1 : 0; };
    let n = 0;
    for (let y = 0; y < this.sy; y++) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
      const id = this.data[(y * this.sz + z) * this.sx + x];
      if (id === 0) continue;
      const br = bright[id];
      for (let f = 0; f < 6; f++) {
        const F = FACES[f];
        const nx = x + F.dir[0], ny = y + F.dir[1], nz = z + F.dir[2];
        if (this.get(nx, ny, nz) !== 0) continue;
        const tile = faceTile[id * 6 + f];
        const tc = tile % cols, tr = Math.floor(tile / cols);
        const ao = [0, 0, 0, 0];
        for (let k = 0; k < 4; k++) {
          const c = F.c[k];
          pos.push(x + c[0], y + c[1], z + c[2]);
          uv.push((tc + c[3]) / cols + (c[3] ? -eu : eu), 1 - (tr + 1 - c[4]) / rows + (c[4] ? -ev : ev));
          let a = 3;
          if (br === 0 || br === 2) {
            // AO: ambil tetangga pada bidang sisi
            let u, v;
            if (F.dir[0] !== 0) { u = [0, c[1] ? 1 : -1, 0]; v = [0, 0, c[2] ? 1 : -1]; }
            else if (F.dir[1] !== 0) { u = [c[0] ? 1 : -1, 0, 0]; v = [0, 0, c[2] ? 1 : -1]; }
            else { u = [c[0] ? 1 : -1, 0, 0]; v = [0, c[1] ? 1 : -1, 0]; }
            const s1 = occl(nx + u[0], ny + u[1], nz + u[2]);
            const s2 = occl(nx + v[0], ny + v[1], nz + v[2]);
            const cc = occl(nx + u[0] + v[0], ny + u[1] + v[1], nz + u[2] + v[2]);
            a = s1 && s2 ? 0 : 3 - (s1 + s2 + cc);
          }
          ao[k] = a;
          let sh = br === 1 ? 1 : F.shade * AO_K[a];
          if (br === 2) sh = Math.min(1, sh * 1.18);
          col.push(sh, sh, sh);
        }
        if (ao[1] + ao[2] > ao[0] + ao[3]) ind.push(n, n + 1, n + 3, n, n + 3, n + 2);
        else ind.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
        n += 4;
      }
    }
    let m = this.meshes[ci];
    if (!n) { if (m) { this.group.remove(m); m.geometry.dispose(); this.meshes[ci] = null; } return; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ind);
    g.computeBoundingSphere();
    if (m) { m.geometry.dispose(); m.geometry = g; }
    else { m = new THREE.Mesh(g, this.material); this.group.add(m); this.meshes[ci] = m; }
  }

  // Raycast voxel (DDA). Mengabaikan udara dan lava.
  raycast(ox, oy, oz, dx, dy, dz, maxD) {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(1 / dx) : 1e30, tdy = dy !== 0 ? Math.abs(1 / dy) : 1e30, tdz = dz !== 0 ? Math.abs(1 / dz) : 1e30;
    let tmx = dx !== 0 ? ((dx > 0 ? x + 1 - ox : ox - x) * tdx) : 1e30;
    let tmy = dy !== 0 ? ((dy > 0 ? y + 1 - oy : oy - y) * tdy) : 1e30;
    let tmz = dz !== 0 ? ((dz > 0 ? z + 1 - oz : oz - z) * tdz) : 1e30;
    let nx = 0, ny = 0, nz = 0, t = 0;
    for (let i = 0; i < 64; i++) {
      const id = this.get(x, y, z);
      if (id !== 0 && id !== B.LAVA) return { x, y, z, id, nx, ny, nz, dist: t };
      if (tmx < tmy && tmx < tmz) { t = tmx; if (t > maxD) return null; x += sx; tmx += tdx; nx = -sx; ny = 0; nz = 0; }
      else if (tmy < tmz) { t = tmy; if (t > maxD) return null; y += sy; tmy += tdy; nx = 0; ny = -sy; nz = 0; }
      else { t = tmz; if (t > maxD) return null; z += sz; tmz += tdz; nx = 0; ny = 0; nz = -sz; }
    }
    return null;
  }

  boxHits(x, y, z, hw, h) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6);
    const y0 = Math.floor(y), y1 = Math.floor(y + h - 1e-6);
    const z0 = Math.floor(z - hw), z1 = Math.floor(z + hw - 1e-6);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (this.solidT[this.get(xx, yy, zz)]) return true;
    return false;
  }
  // true jika ada lava di dalam kotak
  inLava(x, y, z, hw, h) {
    const x0 = Math.floor(x - hw), x1 = Math.floor(x + hw - 1e-6);
    const y0 = Math.floor(y), y1 = Math.floor(y + h * 0.5);
    const z0 = Math.floor(z - hw), z1 = Math.floor(z + hw - 1e-6);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (this.get(xx, yy, zz) === B.LAVA) return true;
    return false;
  }

  // Gerakkan entitas {x,y,z,vx,vy,vz,hw,h} dengan tabrakan. Mengisi onGround, hitX, hitZ, stepped.
  move(e, dt, step) {
    if (!(Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.z))) return;
    if (!Number.isFinite(e.vx)) e.vx = 0; if (!Number.isFinite(e.vy)) e.vy = 0; if (!Number.isFinite(e.vz)) e.vz = 0;
    const dist = Math.max(Math.abs(e.vx), Math.abs(e.vy), Math.abs(e.vz)) * dt;
    const n = Math.max(1, Math.ceil(dist / 0.3));
    const h = dt / n;
    e.hitX = e.hitZ = false; e.stepped = 0;
    let grounded = false;
    for (let s = 0; s < n; s++) {
      // X
      let nx = e.x + e.vx * h;
      if (this.boxHits(nx, e.y, e.z, e.hw, e.h)) {
        if (step && e.onGround && !this.boxHits(nx, e.y + 1.02, e.z, e.hw, e.h) && !this.boxHits(e.x, e.y + 1.02, e.z, e.hw, e.h)) { e.y = Math.floor(e.y + 0.01) + 1; e.stepped += 1; e.x = nx; }
        else { e.vx = 0; e.hitX = true; }
      } else e.x = nx;
      // Z
      let nz = e.z + e.vz * h;
      if (this.boxHits(e.x, e.y, nz, e.hw, e.h)) {
        if (step && e.onGround && !this.boxHits(e.x, e.y + 1.02, nz, e.hw, e.h) && !this.boxHits(e.x, e.y + 1.02, e.z, e.hw, e.h)) { e.y = Math.floor(e.y + 0.01) + 1; e.stepped += 1; e.z = nz; }
        else { e.vz = 0; e.hitZ = true; }
      } else e.z = nz;
      // Y
      let ny = e.y + e.vy * h;
      if (this.boxHits(e.x, ny, e.z, e.hw, e.h)) {
        if (e.vy < 0) { e.y = Math.floor(ny) + 1; grounded = true; }
        else { e.y = Math.floor(ny + e.h - 1e-6) - e.h - 0.001; }
        e.vy = 0;
      } else e.y = ny;
    }
    e.onGround = grounded || (e.vy === 0 && this.boxHits(e.x, e.y - 0.05, e.z, e.hw, e.h) && !this.boxHits(e.x, e.y, e.z, e.hw, e.h));
  }
}
