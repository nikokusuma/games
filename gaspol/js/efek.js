// Benda bergerak dan efek: kotak lampion, rempah, item, rintangan, percikan, asap, bayangan gokart, papan nama.
import * as THREE from 'three';
import { Rangkai, gelap } from './bentuk.js';
import { teksturCahaya } from './dunia.js';
import { hidupkan } from './model.js';
import { tingkat } from './sim.js';

const lam = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
const WARNA_ISI = ['#ffffff', '#5fffb0', '#ffe14d', '#ff6ad5'];
export const BENTUK = {
  jamu(R, x = 0) { R.tabung('#2f9e5b', 0.24, 0.26, 0.62, [x, 0.36, 0], undefined, 14).bola('#2f9e5b', [0.24, 0.2, 0.24], [x, 0.66, 0]).tabung('#2f9e5b', 0.09, 0.1, 0.34, [x, 0.92, 0], undefined, 10).tabung('#b97a43', 0.1, 0.09, 0.16, [x, 1.14, 0], undefined, 10).kotak('#ffe8a8', [0.3, 0.3, 0.5], [x, 0.4, 0]).geo(new THREE.ConeGeometry(0.1, 0.2, 3), '#d8232a', [x, 0.42, 0.27]); },
  jamu3(R) { for (const [x, z] of [[-0.42, 0], [0.42, 0], [0, 0.42]]) { const g = new Rangkai(); BENTUK.jamu(g); R.geoWarna(g.jadi(), [x, 0, z], 0.85); } },
  durian(R) { R.bola('#8fa334', [0.5, 0.56, 0.5], [0, 0.56, 0], undefined, 12); for (let i = 0; i < 70; i++) { const y = 1 - (i + 0.5) / 35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)); R.kerucut(i % 2 ? '#a9bd45' : '#7d9130', 0.085, 0.22, [n.x * 0.54, 0.56 + n.y * 0.6, n.z * 0.54], [e.x, e.y, e.z], 4); } R.tabung('#7a5230', 0.06, 0.08, 0.3, [0, 1.24, 0], [0.2, 0, 0], 7); },
  takraw(R) { R.bola('#8a5a2b', [0.41, 0.41, 0.41], [0, 0.5, 0], undefined, 12); for (let i = 0; i < 6; i++) for (const d of [-0.09, 0.09]) R.cincin(i % 2 ? '#f0c777' : '#dca650', 0.43, 0.042, [0, 0.5, 0], [i * 1.05, i * 0.8 + d * 2, d]); },
  payung(R) { R.tabung('#8a5a32', 0.03, 0.03, 1.3, [0, 0.65, 0], undefined, 6); for (let i = 0; i < 10; i++) R.geo(new THREE.ConeGeometry(1, 0.42, 2, 1, true, i * Math.PI / 5, Math.PI / 5), i % 2 ? '#fff4d6' : '#d8232a', [0, 1.3, 0]); R.cincin('#ffc629', 0.98, 0.03, [0, 1.09, 0], [Math.PI / 2, 0, 0]).bola('#ffc629', [0.06, 0.1, 0.06], [0, 1.55, 0]); },
  sate(R) { for (let i = -1; i <= 1; i++) { R.tabung('#e3bf80', 0.025, 0.025, 1.5, [i * 0.28, 0.66, 0], [0, 0, i * -0.16], 5); for (let q = 0; q < 4; q++) R.kotak(q % 2 ? '#9c4a1e' : '#7a3616', [0.2, 0.2, 0.2], [i * 0.28 + i * (q * 0.24 - 0.12) * 0.16, 0.55 + q * 0.23, 0], [0, 0.4, i * -0.16], 0.07); } R.bola('#d9d3cc', [0.2, 0.14, 0.14], [0.5, 1.45, -0.1]).bola('#efeae4', [0.16, 0.12, 0.12], [0.3, 1.6, -0.1]); },
  angklung(R) { for (const [x, y, z] of [[0, 0.15, 0], [0, 1.4, 0]]) R.tabung('#8a5a32', 0.04, 0.04, 1.3, [x, y, z], [0, 0, Math.PI / 2], 7); for (const x of [-0.6, 0, 0.6]) R.tabung('#8a5a32', 0.04, 0.04, 1.3, [x, 0.75, 0], undefined, 7); for (const [x, t] of [[-0.3, 1.0], [0.3, 0.7]]) R.tabung('#e6b45c', 0.13, 0.13, t, [x, 0.25 + t / 2, 0.02], undefined, 10).tabung('#c08a35', 0.1, 0.1, 0.03, [x, 0.26 + t, 0.02], undefined, 10).cincin('#d8232a', 0.135, 0.025, [x, 0.4, 0.02], [Math.PI / 2, 0, 0]); },
  layang(R) { const b = [[0, 1], [0.72, 0.25], [0, -0.85], [-0.72, 0.25]], w = ['#ff5a4f', '#ffc629', '#2f9bff', '#27c281']; for (let i = 0; i < 4; i++) { const s = new THREE.Shape([new THREE.Vector2(0, 0.25), new THREE.Vector2(...b[i]), new THREE.Vector2(...b[(i + 1) % 4])]); R.geo(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), w[i], [0, 0.75, 0]); } R.balok('#8a5a32', [0.04, 1.85, 0.05], [0, 0.82, 0.02]).balok('#8a5a32', [1.44, 0.04, 0.05], [0, 1.0, 0.02]); for (let i = 0; i < 4; i++) R.kotak(w[(i + 1) % 4], [0.2, 0.09, 0.03], [Math.sin(i * 1.3) * 0.1, -0.2 - i * 0.18, 0], [0, 0, i % 2 ? 0.5 : -0.5], 0.01); },
};
Rangkai.prototype.geoWarna = function (g, p, s) { g = g.clone(); g.scale(s, s, s); g.translate(...p); this.g.push(g); return this; };
const bentuk = new Map(); export const ambilBentuk = (n) => { if (!bentuk.has(n)) { const R = new Rangkai(); (BENTUK[n] || HIDUPAN[n] || LAIN[n])(R); bentuk.set(n, R.jadi()); } return bentuk.get(n); };
const LAIN = {
  lampion(R) { R.bola('#ff5140', [0.62, 0.56, 0.62], [0, 0, 0], undefined, 14); for (let i = 0; i < 8; i++) R.cincin('#ffc629', 0.6, 0.025, [0, 0, 0], [0, i * Math.PI / 8, 0], [1.03, 0.94, 1]); for (const s of [-1, 1]) R.tabung('#ffc629', 0.26, 0.3, 0.14, [0, s * 0.55, 0], s < 0 ? [Math.PI, 0, 0] : undefined, 12); R.kerucut('#ffc629', 0.09, 0.5, [0, -0.84, 0], undefined, 6).cincin('#fff4d6', 0.12, 0.025, [0, 0.72, 0]); },
  rempah(R) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; R.bola('#e8952a', [0.27, 0.09, 0.1], [Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [0, -a, 0], 8).bola('#fff0a8', [0.08, 0.06, 0.05], [Math.cos(a) * 0.36, 0.07, Math.sin(a) * 0.36], [0, -a, 0], 6); } R.bola('#ffcf4a', [0.13, 0.11, 0.13], [0, 0, 0], undefined, 8); },
  bintang(R) { const b = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.09 : 0.2, a = i / 10 * 6.283 + Math.PI / 2; b.push([Math.cos(a) * r, Math.sin(a) * r]); } R.tunas('#ffe14d', b, 0.04); },
};
const HIDUPAN = {
  kepiting(R) { R.bola('#f0532d', [0.85, 0.45, 0.6], [0, 0.6, 0], undefined, 14).bola('#ffd9b8', [0.6, 0.25, 0.4], [0, 0.42, 0.1]); for (const s of [-1, 1]) { R.tabung('#f0532d', 0.05, 0.06, 0.4, [s * 0.25, 1.08, 0.3], undefined, 6).bola('#fff', [0.15, 0.17, 0.15], [s * 0.25, 1.32, 0.3]).bola('#1b1a22', [0.08, 0.09, 0.06], [s * 0.25, 1.33, 0.42]); R.pipa('#e0431f', [[s * 0.7, 0.6, 0.3], [s * 1.15, 0.75, 0.6], [s * 1.0, 0.85, 1.0]], 0.1, 6).bola('#f0532d', [0.27, 0.2, 0.32], [s * 0.95, 0.9, 1.15]).kerucut('#ffd9b8', 0.1, 0.3, [s * 0.85, 0.95, 1.48], [Math.PI / 2, 0, 0], 6); for (let i = 0; i < 3; i++) R.pipa('#d63c1a', [[s * 0.65, 0.5, -0.05 - i * 0.2], [s * 1.15, 0.6, -0.1 - i * 0.28], [s * 1.35, 0, -0.12 - i * 0.32]], 0.06, 5, 0.6); } },
  kerbau(R) { const w = '#5c5a66'; R.bola(w, [0.85, 0.8, 1.35], [0, 1.45, 0], undefined, 14).bola(w, [0.45, 0.48, 0.55], [0, 1.6, 1.5]).bola('#7d7a86', [0.33, 0.28, 0.3], [0, 1.42, 1.95]); for (const s of [-1, 1]) { R.pipa('#efe3c8', [[s * 0.3, 1.95, 1.45], [s * 0.95, 2.1, 1.3], [s * 1.25, 2.5, 1.0]], 0.12, 8, 0.25).bola(w, [0.32, 0.1, 0.16], [s * 0.6, 1.75, 1.4]).bola('#fff', [0.1, 0.11, 0.07], [s * 0.24, 1.72, 1.92]).bola('#1b1a22', [0.055, 0.06, 0.05], [s * 0.24, 1.72, 1.97]).bola('#2b2a33', [0.05, 0.04, 0.04], [s * 0.12, 1.42, 2.24]); for (const z of [-0.8, 0.8]) R.tabung(gelap(w, 0.15), 0.2, 0.17, 0.95, [s * 0.45, 0.48, z], undefined, 8); } R.cincin('#ffc629', 0.45, 0.06, [0, 1.42, 1.15], [0.3, 0, 0]).bola('#ffc629', [0.13, 0.15, 0.13], [0, 0.98, 1.3]).pipa(w, [[0, 1.8, -1.3], [0, 1.4, -1.6], [0, 0.9, -1.55]], 0.06, 6); },
  gerobak(R) { R.kotak('#2f9bff', [2.0, 1.0, 1.1], [0, 0.95, 0]).kotak('#fff4d6', [2.04, 0.2, 1.14], [0, 1.05, 0]).kotak('#bfe8ff', [1.0, 0.7, 1.0], [-0.45, 1.8, 0], undefined, 0.03); for (const x of [-0.95, 0.95]) for (const z of [-0.5, 0.5]) R.tabung('#8a5a32', 0.04, 0.04, 1.4, [x, 2.0, z], undefined, 5); for (let i = 0; i < 6; i++) R.balok(i % 2 ? '#fff4d6' : '#d8232a', [0.4, 0.08, 1.5], [-1 + i * 0.4, 2.72, 0]); for (const z of [-0.6, 0.6]) R.tabung('#25232b', 0.42, 0.42, 0.1, [-0.3, 0.42, z], [Math.PI / 2, 0, 0], 14); R.tabung('#c9d0d8', 0.28, 0.24, 0.45, [0.55, 1.65, 0]); for (const [x, z] of [[-0.6, 0.2], [-0.35, -0.1], [-0.5, -0.25]]) R.bola('#c79a7a', [0.13, 0.13, 0.13], [x, 1.62, z], undefined, 7); R.tabung('#8a5a32', 0.035, 0.035, 0.8, [1.35, 1.2, 0.4], [0, 0, 1.3], 5).tabung('#8a5a32', 0.035, 0.035, 0.8, [1.35, 1.2, -0.4], [0, 0, 1.3], 5); },
  uap(R) { R.cincin('#6a4a4a', 1.15, 0.34, [0, 0.08, 0], [Math.PI / 2, 0, 0]).tabung('#ff8a2a', 1.0, 1.0, 0.08, [0, 0.12, 0], undefined, 14); },
};

export class Efek {
  constructor(scene, B, malam) {
    this.S = scene; this.B = B; this.t = 0; this.obj = new Map(); this.tubuh = []; const o = (this.o = new THREE.Object3D());
    const L = B.L, cah = (this.cah = teksturCahaya());
    this.kotak = new THREE.InstancedMesh(ambilBentuk('lampion'), lam({ emissive: '#ff6a3a', emissiveIntensity: malam ? 0.75 : 0.35 }), L.kotak.length);
    this.rempah = new THREE.InstancedMesh(ambilBentuk('rempah'), lam({ emissive: '#ff9a1a', emissiveIntensity: malam ? 0.8 : 0.4 }), L.rempah.length);
    this.kotak.frustumCulled = this.rempah.frustumCulled = false; scene.add(this.kotak, this.rempah);
    this.rint = L.rintangan.map((r) => { const m = new THREE.Mesh(ambilBentuk(r.jenis), lam()); scene.add(m); return m; });
    // percikan
    const n = (this.n = 700), g = new THREE.BufferGeometry(); this.pp = new Float32Array(n * 3); this.pc = new Float32Array(n * 3); this.ps = new Float32Array(n); this.pv = new Float32Array(n * 3); this.pu = new Float32Array(n); this.pl = new Float32Array(n); this.pg = new Float32Array(n); this.pb = new Float32Array(n); this.pi = 0;
    g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); g.setAttribute('warna', new THREE.BufferAttribute(this.pc, 3)); g.setAttribute('besar', new THREE.BufferAttribute(this.ps, 1));
    this.titik = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: cah }, h: { value: 600 } }, vertexShader: 'attribute vec3 warna;attribute float besar;varying vec3 c;uniform float h;void main(){c=warna;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=besar*h/max(.5,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform sampler2D m;varying vec3 c;void main(){float a=texture2D(m,gl_PointCoord).a;if(a<.02)discard;gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' })); this.titik.frustumCulled = false; this.titik.renderOrder = 5; scene.add(this.titik);
    // kepulan asap
    this.asap = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: malam ? '#a79fc4' : '#e9e4dc', transparent: true, opacity: 0.86, emissive: '#554f58', emissiveIntensity: 0.4 }), 220); this.asap.frustumCulled = false; this.asap.count = 0; this.asap.renderOrder = 4; scene.add(this.asap);
    this.halusM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: malam ? '#8d86ad' : '#f4ead6', transparent: true, opacity: 0.3, depthWrite: false }), 120); this.halusM.frustumCulled = false; this.halusM.count = 0; this.halusM.renderOrder = 4; scene.add(this.halusM);
    const mb = new THREE.MeshBasicMaterial({ map: cah, color: '#000', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), gb = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), api = new THREE.ConeGeometry(0.16, 0.95, 8).rotateX(-Math.PI / 2).translate(0, 0, -0.45), ma = new THREE.MeshBasicMaterial({ color: '#ffb52e' }), mi = new THREE.MeshBasicMaterial({ color: '#fff6c8' }), sorot = new THREE.MeshBasicMaterial({ map: cah, color: '#fff0b8', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
    this.perangkat = B.kart.map(() => {
      const q = {}; q.bayang = new THREE.Mesh(gb, mb); q.bayang.scale.set(2.5, 1, 3.5); q.bayang.renderOrder = 1; scene.add(q.bayang);
      q.api = new THREE.Group(); for (const s of [-0.26, 0.26]) { const a = new THREE.Mesh(api, ma), b = new THREE.Mesh(api, mi); b.scale.set(0.55, 0.55, 0.6); a.position.set(s, 0.36, -1.15); b.position.copy(a.position); q.api.add(a, b); }
      q.payung = new THREE.Mesh(ambilBentuk('payung'), lam({ side: THREE.DoubleSide })); q.payung.position.set(0, 1.5, -0.25); q.payung.scale.setScalar(1.12);
      q.layang = new THREE.Group(); const l = new THREE.Mesh(ambilBentuk('layang'), lam({ side: THREE.DoubleSide, emissive: '#333' })); l.scale.setScalar(1.7); l.position.set(0, 3.0, 4.2); l.rotation.x = 0.5; const tali = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.7, 4), new THREE.MeshBasicMaterial({ color: '#fff' })); tali.position.set(0, 2.35, 2.6); tali.rotation.x = 0.92; q.layang.add(l, tali); q.lk = l;
      q.bintang = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(ambilBentuk('bintang'), lam({ emissive: '#8a6a00' })); b.position.set(Math.cos(i * 1.57) * 0.6, 0, Math.sin(i * 1.57) * 0.6); q.bintang.add(b); } q.bintang.position.y = 2.15;
      if (malam) { q.sorot = new THREE.Mesh(gb, sorot); q.sorot.scale.set(5, 1, 9); q.sorot.position.set(0, 0.12, 5.4); q.sorot.renderOrder = 2; }
      return q;
    });
    this.gel = []; this.debu = [];
  }
  pasang(model) { this.model = model; model.forEach((m, i) => { const q = this.perangkat[i]; m.g.add(q.api); m.akar.add(q.payung, q.layang, q.bintang); if (q.sorot) m.akar.add(q.sorot); }); }
  percik(x, y, z, vx, vy, vz, warna, besar, umur, grav = 9) { const i = this.pi = (this.pi + 1) % this.n, c = new THREE.Color(warna); this.pp.set([x, y, z], i * 3); this.pv.set([vx, vy, vz], i * 3); this.pc.set([c.r, c.g, c.b], i * 3); this.pb[i] = besar; this.pl[i] = this.pu[i] = umur; this.pg[i] = grav; }
  semburan(x, y, z, warna, n = 14, kuat = 5, besar = 0.5) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = kuat * (0.4 + Math.random() * 0.7); this.percik(x, y + 0.5, z, Math.cos(a) * v, 2 + Math.random() * kuat, Math.sin(a) * v, Array.isArray(warna) ? warna[i % warna.length] : warna, besar * (0.6 + Math.random() * 0.7), 0.5 + Math.random() * 0.4); } }
  kepul(x, y, z, r, umur, naik = 0.6, dx = 0, dz = 0) { if (this.debu.length < 120) this.debu.push({ x, y, z, r, umur, lama: umur, naik, dx, dz }); }

  kejadian(e) {
    const k = e.k;
    if (e.jenis === 'kotak') { const b = this.B.L.kotak[e.i]; this.semburan(b.x, b.y + 0.6, b.z, ['#ff5140', '#ffc629', '#fff4d6'], 18, 6, 0.55); }
    else if (e.jenis === 'kena') this.semburan(k.x, k.y, k.z, e.oleh === 'durian' ? ['#a9bd45', '#ffe9a0', '#7d9130'] : ['#ffe14d', '#fff', '#ff8a3d'], 20, 6, 0.6);
    else if (e.jenis === 'tangkis') this.semburan(k.x, k.y + 1, k.z, ['#d8232a', '#fff4d6', '#ffc629'], 22, 7, 0.6);
    else if (e.jenis === 'getar') { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true })); const p = this.B.L.proyeksi(e.x, e.z, -1); m.position.set(e.x, p.y + 0.8, e.z); this.S.add(m); this.gel.push({ m, t: 0 }); }
    else if (e.jenis === 'hilang' && e.o.jenis !== 'asap') this.semburan(e.o.x, e.o.y, e.o.z, ['#dca650', '#fff4d6'], 10, 4, 0.45);
    else if (e.jenis === 'mendarat' || e.jenis === 'tembok') for (let i = 0; i < 4; i++) this.kepul(k.x + (Math.random() - 0.5) * 1.6, k.y + 0.2, k.z + (Math.random() - 0.5) * 1.6, 0.35, 0.5, 1.2);
    else if (e.jenis === 'tamat' && k.jenis === 'lokal') for (let q = 0; q < 3; q++) this.semburan(k.x, k.y + 1.5, k.z, ['#ff5a4f', '#2f9bff', '#ffc629', '#27c281', '#ff8fc0'], 26, 8, 0.7);
  }

  perbarui(dt) {
    const B = this.B, L = B.L, o = this.o, t = (this.t += dt);
    L.kotak.forEach((b, i) => { const m = B.kotakT[i] > 0 ? Math.max(0, 1 - B.kotakT[i] / 0.35) : 1; o.position.set(b.x, b.y + 1.15 + Math.sin(t * 2.4 + i) * 0.13, b.z); o.rotation.set(Math.sin(t * 1.7 + i) * 0.12, t * 1.4 + i, 0); o.scale.setScalar(Math.max(0.001, m * 1.12)); o.updateMatrix(); this.kotak.setMatrixAt(i, o.matrix); }); this.kotak.instanceMatrix.needsUpdate = true;
    L.rempah.forEach((b, i) => { o.position.set(b.x, b.y + 0.75, b.z); o.rotation.set(1.25, t * 3 + i * 0.3, 0, 'YXZ'); o.scale.setScalar(B.rempahT[i] > 0 ? 0.001 : 0.95); o.updateMatrix(); this.rempah.setMatrixAt(i, o.matrix); }); this.rempah.instanceMatrix.needsUpdate = true; o.rotation.order = 'XYZ';
    L.rintangan.forEach((r, i) => { const p = B.posRintangan(r), m = this.rint[i]; m.position.set(p.x, p.y, p.z); if (r.jenis === 'uap') { if (p.aktif && Math.random() < dt * 34) this.kepul(p.x + (Math.random() - 0.5), p.y + 0.3, p.z + (Math.random() - 0.5), 0.7, 0.9, 7); } else { m.rotation.y = p.a + (r.jenis === 'kepiting' ? 0 : -Math.PI / 2 * p.hadap) + (r.jenis === 'gerobak' ? Math.PI / 2 : 0); m.position.y += Math.abs(Math.sin(t * (r.jenis === 'kepiting' ? 11 : 6))) * 0.1; m.rotation.z = Math.sin(t * (r.jenis === 'kepiting' ? 11 : 6)) * 0.04; } });

    // benda yang dilempar
    let na = 0; const taruh = (x, y, z, s) => { if (na < 220 && s > 0.02) { o.position.set(x, y, z); o.rotation.set(x, z, 0); o.scale.setScalar(s); o.updateMatrix(); this.asap.setMatrixAt(na++, o.matrix); } };
    for (const [id, b] of B.obj) {
      if (b.jenis === 'asap') { const f = Math.min(1, b.umur * 2.5) * Math.min(1, (8 - b.umur) * 0.8); for (let i = 0; i < 6; i++) { const a = i * 2.1 + b.x; taruh(b.x + Math.cos(a) * 1.7 * f, b.y + 0.9 + (i % 3) * 0.75 + Math.sin(t + i) * 0.15, b.z + Math.sin(a) * 1.7 * f, f * (1.15 + (i % 2) * 0.35)); } continue; }
      let m = this.obj.get(id); if (!m) { m = new THREE.Mesh(ambilBentuk(b.jenis), lam()); this.S.add(m); this.obj.set(id, m); }
      m.position.set(b.x, b.y + (b.jenis === 'durian' ? Math.max(0, 1 - b.umur * 4) * 1.2 : 0), b.z); m.scale.setScalar(b.jenis === 'durian' ? 1.05 : 1.15);
      if (b.jenis === 'takraw') { m.rotation.set(0, b.a || 0, 0); m.rotateX(t * 16); m.position.y += 0.55; m.translateY(-0.55); if (Math.random() < 0.4) this.percik(b.x, b.y + 0.4, b.z, 0, 1, 0, '#ffe2a0', 0.3, 0.35, 0); } else m.rotation.y = b.x;
    }
    for (const [id, m] of this.obj) if (!B.obj.has(id)) { this.S.remove(m); m.material.dispose(); this.obj.delete(id); }

    // gokart
    B.kart.forEach((k, i) => {
      const m = this.model[i], q = this.perangkat[i], p = L.titikDi(k.s || 0, 0), das = k.darat ? k.y : Math.max(-60, L.tinggi(k.s || 0, k.lat || 0, p.y));
      m.akar.position.set(k.x, k.y, k.z); const putar = k.putarT > 0 ? k.putarT * 11 : 0; m.akar.rotation.y = k.arah; m.g.rotation.y = k.serong + putar;
      const i2 = (p.i + 2) % L.n, lereng = Math.atan2(L.y[i2] - L.y[p.i], 2 * L.ds) * Math.cos(k.arah - L.sudut[p.i]); m.kemiringan = (m.kemiringan || 0) + ((k.darat ? -lereng - (k.vy > 3 ? 0.12 : 0) : Math.max(-0.3, Math.min(0.25, -k.vy * 0.03))) - (m.kemiringan || 0)) * Math.min(1, dt * 9); m.akar.rotation.order = 'YXZ'; m.akar.rotation.x = m.kemiringan;
      if (k.gaya) { m.gayaT = (m.gayaT || 0) + dt * 9.5; if (k.gaya === 2) m.g.rotation.y += Math.min(m.gayaT, 6.283); else m.g.rotation.z = -k.gaya * Math.min(m.gayaT, 6.283); } else if (m.gayaT) { m.gayaT = 0; m.g.rotation.z = 0; }
      m.g.visible = !(k.kebalT > 0 && k.putarT <= 0 && Math.sin(t * 30) > 0.72);
      k.senang = k.selesai > 0 && k.pos <= 3; hidupkan(m, k, t, dt);
      q.bayang.visible = das > -50; q.bayang.position.set(k.x, das + 0.09, k.z); q.bayang.rotation.y = k.arah + k.serong; const s = Math.max(0.4, 1 - (k.y - das) * 0.16); q.bayang.scale.set(2.5 * s, 1, 3.5 * s);
      q.api.visible = k.dorongT > 0 || k.layangT > 0; if (q.api.visible) q.api.scale.set(1, 1, 0.8 + Math.random() * 0.7);
      q.payung.visible = k.payungT > 0 && !(k.payungT < 2 && k.payungT > 1 && Math.sin(t * 20) > 0); q.payung.rotation.y = t * 1.5; q.layang.visible = k.layangT > 0; q.lk.rotation.z = Math.sin(t * 3) * 0.2; q.lk.position.x = Math.sin(t * 2) * 0.4;
      q.bintang.visible = k.putarT > 0; q.bintang.rotation.y = t * 5; if (q.sorot) q.sorot.visible = k.darat;
      const bx = Math.sin(k.arah + k.serong), bz = Math.cos(k.arah + k.serong);
      if (k.drift && k.darat && B.t > 0) { const n = tingkat(k.isi); for (const s2 of [-0.72, 0.72]) if (Math.random() < dt * (n ? 55 : 22)) { const x = k.x - bx * 0.85 + bz * s2, z = k.z - bz * 0.85 - bx * s2; if (n) this.percik(x, k.y + 0.12, z, -bx * 3 + (Math.random() - 0.5) * 4, 1.5 + Math.random() * 3, -bz * 3 + (Math.random() - 0.5) * 4, WARNA_ISI[n], 0.34 + n * 0.09, 0.32); else this.kepul(x, k.y + 0.15, z, 0.26, 0.4, 0.8); } }
      else if (k.darat && k.w && Math.abs(k.lat) > k.w + 0.4 && k.v > 8 && Math.random() < dt * 16) this.kepul(k.x - bx, k.y + 0.15, k.z - bz, 0.34, 0.55, 1);
      if (k.dorongT > 0 && Math.random() < dt * 30) this.percik(k.x - bx * 1.3, k.y + 0.4, k.z - bz * 1.3, -bx * 4, 0.6, -bz * 4, Math.random() < 0.5 ? '#ffb52e' : '#ff6a1a', 0.5, 0.3, 0);
      if (k.layangT > 0 && Math.random() < dt * 40) this.percik(k.x + (Math.random() - 0.5) * 2, k.y + Math.random() * 2, k.z + (Math.random() - 0.5) * 2, 0, 0.5, 0, '#dff6ff', 0.35, 0.5, 0);
    });
    let nd = 0; const debu = (x, y, z, s) => { if (nd < 120 && s > 0.02) { o.position.set(x, y, z); o.rotation.set(x, z, 0); o.scale.setScalar(s); o.updateMatrix(); this.halusM.setMatrixAt(nd++, o.matrix); } };
    for (let i = this.debu.length - 1; i >= 0; i--) { const d = this.debu[i]; d.umur -= dt; if (d.umur <= 0) { this.debu.splice(i, 1); continue; } const f = 1 - d.umur / d.lama; d.y += d.naik * dt; (d.naik > 5 ? taruh : debu)(d.x, d.y, d.z, d.r * (0.5 + f * 1.3) * Math.min(1, (1 - f) * 2.5)); }
    this.halusM.count = nd; this.halusM.instanceMatrix.needsUpdate = true;
    this.asap.count = na; this.asap.instanceMatrix.needsUpdate = true;
    for (let i = this.gel.length - 1; i >= 0; i--) { const g = this.gel[i]; g.t += dt; const f = g.t / 0.55; g.m.scale.set(1 + f * 16, 1 + f * 4, 1 + f * 16); g.m.material.opacity = 1 - f; if (f >= 1) { this.S.remove(g.m); g.m.geometry.dispose(); g.m.material.dispose(); this.gel.splice(i, 1); } }
    for (let i = 0; i < this.n; i++) { if (this.pu[i] <= 0) { this.ps[i] = 0; continue; } this.pu[i] -= dt; const j = i * 3; this.pv[j + 1] -= this.pg[i] * dt; this.pp[j] += this.pv[j] * dt; this.pp[j + 1] += this.pv[j + 1] * dt; this.pp[j + 2] += this.pv[j + 2] * dt; this.ps[i] = this.pb[i] * Math.max(0, this.pu[i] / this.pl[i]); }
    const a = this.titik.geometry.attributes; a.position.needsUpdate = a.warna.needsUpdate = a.besar.needsUpdate = true;
  }
}
export function papanNama(nama, warna) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 80; const g = c.getContext('2d'); g.font = '800 42px "Barlow Semi Condensed", sans-serif'; const l = Math.min(300, g.measureText(nama).width + 36); g.fillStyle = 'rgba(20,18,30,.82)'; g.beginPath(); g.roundRect(160 - l / 2, 8, l, 58, 14); g.fill(); g.fillStyle = warna; g.fillRect(160 - l / 2 + 12, 58, l - 24, 5); g.fillStyle = '#fff8e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nama, 160, 35, 280);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, depthWrite: false })); s.scale.set(3.0, 0.75, 1); s.position.y = 3.05; return s;
}
