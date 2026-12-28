// Perangkai bentuk: menggabungkan banyak bentuk sederhana berwarna menjadi satu mesh (hemat panggilan gambar).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
export class Rangkai {
  constructor() { this.g = []; }
  geo(g, warna, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    g = g.index ? g.toNonIndexed() : g.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    if (typeof s === 'number') s = [s, s, s];
    g.applyMatrix4(_m.compose(_p.fromArray(p), _q.setFromEuler(_e.set(...r)), _s.fromArray(s)));
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    if (typeof warna === 'function') { const P = g.attributes.position; for (let i = 0; i < n; i++) { _c.set(warna(P.getX(i), P.getY(i), P.getZ(i))); _c.toArray(c, i * 3); } } else { _c.set(warna); for (let i = 0; i < n; i++) _c.toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.g.push(g); return this;
  }
  bola(w, s, p, r, d = 10) { return this.geo(new THREE.SphereGeometry(1, d, Math.round(d * 0.75)), w, p, r, s); }
  kotak(w, s, p, r, bulat = 0.06) { return this.geo(new RoundedBoxGeometry(s[0], s[1], s[2], 1, Math.min(bulat, Math.min(...s) * 0.49)), w, p, r); }
  balok(w, s, p, r) { return this.geo(new THREE.BoxGeometry(...s), w, p, r); }
  tabung(w, r1, r2, t, p, r, d = 14) { return this.geo(new THREE.CylinderGeometry(r1, r2, t, d), w, p, r); }
  kerucut(w, j, t, p, r, d = 12, s) { return this.geo(new THREE.ConeGeometry(j, t, d), w, p, r, s); }
  kapsul(w, j, t, p, r, s) { return this.geo(new THREE.CapsuleGeometry(j, t, 3, 10), w, p, r, s); }
  cincin(w, j, t, p, r, s, busur = Math.PI * 2) { return this.geo(new THREE.TorusGeometry(j, t, 6, 16, busur), w, p, r, s); }
  pipa(w, titik, j, seg = 14, ujung = 1) { // pipa melengkung, dapat meruncing
    const c = new THREE.CatmullRomCurve3(titik.map((q) => new THREE.Vector3(...q))), g = new THREE.TubeGeometry(c, seg, 1, 6, false), P = g.attributes.position, t = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, t); const k = j * (1 + (ujung - 1) * i / seg); for (let q = 0; q <= 6; q++) { const n = i * 7 + q; v.fromBufferAttribute(P, n).sub(t).multiplyScalar(k).add(t); P.setXYZ(n, v.x, v.y, v.z); } }
    g.computeVertexNormals(); return this.geo(g, w);
  }
  tunas(w, titik, tebal, p, r, s) { const b = new THREE.Shape(titik.map((q) => new THREE.Vector2(...q))); const g = new THREE.ExtrudeGeometry(b, { depth: tebal, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -tebal / 2); return this.geo(g, w, p, r, s); }
  jadi() { const g = mergeGeometries(this.g, false); g.computeBoundingSphere(); this.g.length = 0; return g; }
}
export const gelap = (w, f) => '#' + new THREE.Color(w).lerp(new THREE.Color('#000'), f).getHexString();
export const terang = (w, f) => '#' + new THREE.Color(w).lerp(new THREE.Color('#fff'), f).getHexString();
