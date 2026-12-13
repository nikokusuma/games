// Model karakter berbentuk blok dengan "tulang" (sendi) dan animasi lewat kode.
import * as THREE from 'three';
import { THEMES, PETS, ORE_COLORS } from './data.js';

const geoCache = {};
function boxGeo(w, h, d, top) {
  const k = w + '_' + h + '_' + d + '_' + (top ? 1 : 0);
  if (!geoCache[k]) { const g = new THREE.BoxGeometry(w, h, d); if (top) g.translate(0, -h / 2, 0); geoCache[k] = g; }
  return geoCache[k];
}
function lam(color, extra) { return new THREE.MeshLambertMaterial(Object.assign({ color }, extra || {})); }
function part(w, h, d, mat, x, y, z, top) {
  const m = new THREE.Mesh(boxGeo(w, h, d, top), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}
function faceTexture(draw, base) {
  const c = document.createElement('canvas'); c.width = c.height = 8;
  const g = c.getContext('2d');
  g.fillStyle = '#' + base.toString(16).padStart(6, '0'); g.fillRect(0, 0, 8, 8);
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hexs = (c) => '#' + c.toString(16).padStart(6, '0');

function skullFace(skin, eye) {
  return faceTexture((g) => {
    g.fillStyle = '#16121a'; g.fillRect(1, 2, 2, 2); g.fillRect(5, 2, 2, 2);
    g.fillStyle = hexs(eye); g.fillRect(2, 3, 1, 1); g.fillRect(5, 3, 1, 1);
    g.fillStyle = '#16121a'; g.fillRect(3, 4, 2, 1); g.fillRect(2, 6, 4, 1);
    g.fillStyle = hexs(skin); g.fillRect(3, 6, 1, 1); g.fillRect(5, 6, 1, 1);
  }, skin);
}
function humanFace(skin, mood) {
  return faceTexture((g) => {
    g.fillStyle = '#ffffff'; g.fillRect(1, 3, 2, 1); g.fillRect(5, 3, 2, 1);
    g.fillStyle = '#2a1a10'; g.fillRect(2, 3, 1, 1); g.fillRect(5, 3, 1, 1);
    g.fillStyle = '#a05040'; g.fillRect(3, 6, 2, 1);
    if (mood) { g.fillRect(2, 5, 1, 1); g.fillRect(5, 5, 1, 1); }
  }, skin);
}
function fierceFace(skin, eye) {
  return faceTexture((g) => {
    g.fillStyle = '#100808'; g.fillRect(0, 2, 3, 1); g.fillRect(5, 2, 3, 1); g.fillRect(1, 3, 2, 2); g.fillRect(5, 3, 2, 2);
    g.fillStyle = hexs(eye); g.fillRect(2, 3, 1, 2); g.fillRect(5, 3, 1, 2);
    g.fillStyle = '#100808'; g.fillRect(2, 6, 4, 1); g.fillRect(2, 5, 1, 1); g.fillRect(5, 5, 1, 1);
  }, skin);
}

/* ---------- humanoid ---------- */
function humanoid(o) {
  const g = new THREE.Group(), mats = [];
  const M = (c, ex) => { const m = lam(c, ex); mats.push(m); return m; };
  const aw = o.thin ? 0.16 : 0.25, lw = o.thin ? 0.18 : 0.25;
  const body = M(o.body), legm = M(o.leg != null ? o.leg : o.body), skin = M(o.skin);
  const torso = part(o.thin ? 0.42 : 0.5, 0.75, o.thin ? 0.2 : 0.25, body, 0, 1.125, 0);
  g.add(torso);
  const tex = o.faceTex;
  const sm = [skin, skin, skin, skin, new THREE.MeshLambertMaterial({ map: tex }), skin];
  mats.push(sm[4]);
  const head = new THREE.Group(); head.position.y = 1.5; g.add(head);
  const hm = new THREE.Mesh(boxGeo(0.5, 0.5, 0.5), sm); hm.position.y = 0.25; head.add(hm);
  if (o.hair) { const hr = part(0.54, 0.14, 0.54, M(o.hair), 0, 0.5, 0); head.add(hr); head.add(part(0.54, 0.3, 0.1, M(o.hair), 0, 0.33, -0.22)); }
  if (o.crown) {
    const gm = new THREE.MeshBasicMaterial({ color: 0xffd23a });
    head.add(part(0.56, 0.1, 0.56, gm, 0, 0.52, 0));
    for (let i = 0; i < 4; i++) head.add(part(0.1, 0.16, 0.1, gm, -0.21 + i * 0.14, 0.64, 0.2 * (i % 2 ? 1 : -1)));
  }
  if (o.horns) {
    const hm2 = M(0x2a2a2a);
    head.add(part(0.1, 0.3, 0.1, hm2, -0.22, 0.62, 0)); head.add(part(0.1, 0.3, 0.1, hm2, 0.22, 0.62, 0));
  }
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-(0.25 + aw / 2) - (o.thin ? 0.0 : 0), 1.5, 0); armR.position.set(0.25 + aw / 2, 1.5, 0);
  const am = o.sleeve != null ? M(o.sleeve) : body;
  armL.add(part(aw, 0.75, aw, am, 0, 0, 0, true)); armR.add(part(aw, 0.75, aw, am, 0, 0, 0, true));
  g.add(armL, armR);
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.125, 0.75, 0); legR.position.set(0.125, 0.75, 0);
  legL.add(part(lw, 0.75, lw, legm, 0, 0, 0, true)); legR.add(part(lw, 0.75, lw, legm, 0, 0, 0, true));
  g.add(legL, legR);
  const rig = { kind: 'humanoid', head, armL, armR, legL, legR, torso, mats, t: Math.random() * 10 };
  if (o.bow) {
    const bw = M(0x5a3a1a);
    const bowm = part(0.06, 0.7, 0.06, bw, 0.0, -0.55, 0.28); armR.add(bowm);
    const str = part(0.02, 0.62, 0.02, new THREE.MeshBasicMaterial({ color: 0xdddddd }), 0, -0.55, 0.22); armR.add(str);
    rig.bow = true;
  }
  if (o.scale) g.scale.setScalar(o.scale);
  if (o.spikes) {
    const sp = M(0x1a1a1a);
    for (const sx of [-1, 1]) { const s = part(0.12, 0.35, 0.12, sp, sx * 0.42, 1.68, 0); s.rotation.z = -sx * 0.4; g.add(s); }
  }
  rig.anim = (t, mv, atk, extra) => {
    const sw = Math.sin(t * (o.swing || 9)) * 0.85 * mv;
    legL.rotation.x = sw; legR.rotation.x = -sw;
    armL.rotation.x = -sw * 0.8; armR.rotation.x = sw * 0.8;
    head.rotation.y = Math.sin(t * 0.7 + rig.t) * 0.15 * (1 - mv);
    torso.position.y = 1.125 + Math.sin(t * 2 + rig.t) * 0.008;
    if (atk > 0) { armR.rotation.x = -Math.PI * 0.75 * Math.sin(atk * Math.PI) - 0.2; armL.rotation.x = -Math.PI * 0.4 * Math.sin(atk * Math.PI); }
    if (rig.bow && extra === 'aim') { armR.rotation.x = -1.45; armL.rotation.x = -1.2; }
    if (extra === 'raise') { armL.rotation.x = -Math.PI * 0.95; armR.rotation.x = -Math.PI * 0.95; }
  };
  return { group: g, rig };
}

function batModel(th) {
  const g = new THREE.Group(), mats = [];
  const c = [0x3a3040, 0x7098b8, 0x701810, 0x7a40b0, 0x2a2040][th];
  const m = lam(c); mats.push(m);
  const em = new THREE.MeshBasicMaterial({ color: THEMES[th].eye });
  g.add(part(0.3, 0.26, 0.38, m, 0, 0.25, 0));
  g.add(part(0.06, 0.06, 0.04, em, -0.07, 0.3, 0.2)); g.add(part(0.06, 0.06, 0.04, em, 0.07, 0.3, 0.2));
  g.add(part(0.08, 0.14, 0.06, m, -0.1, 0.45, 0.08)); g.add(part(0.08, 0.14, 0.06, m, 0.1, 0.45, 0.08));
  const wl = new THREE.Group(), wr = new THREE.Group();
  wl.position.set(-0.15, 0.28, 0); wr.position.set(0.15, 0.28, 0);
  const wm = lam(c * 0.8 | 0); mats.push(wm);
  const pl = part(0.7, 0.04, 0.4, wm, -0.35, 0, 0), pr = part(0.7, 0.04, 0.4, wm, 0.35, 0, 0);
  wl.add(pl); wr.add(pr); g.add(wl, wr);
  const rig = { kind: 'bat', mats, anim: (t) => { const f = Math.sin(t * 16) * 0.8; wl.rotation.z = f; wr.rotation.z = -f; } };
  return { group: g, rig };
}
function spiderModel(th) {
  const g = new THREE.Group(), mats = [];
  const c = [0x2a2020, 0x506880, 0x401810, 0x502a70, 0x201830][th];
  const m = lam(c); mats.push(m);
  const em = new THREE.MeshBasicMaterial({ color: THEMES[th].eye });
  g.add(part(0.7, 0.45, 0.8, m, 0, 0.45, -0.38));
  g.add(part(0.46, 0.36, 0.42, m, 0, 0.4, 0.2));
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) g.add(part(0.07, 0.07, 0.04, em, sx * 0.1, 0.45 + i * 0.08, 0.42));
  const legs = [];
  const lm = lam(c * 0.85 | 0); mats.push(lm);
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const j = new THREE.Group(); j.position.set(sx * 0.2, 0.42, 0.25 - i * 0.22);
    const up = part(0.5, 0.07, 0.07, lm, sx * 0.25, 0, 0); j.add(up);
    const lo = part(0.07, 0.45, 0.07, lm, sx * 0.5, -0.2, 0); j.add(lo);
    j.rotation.y = sx * (0.45 - i * 0.28); g.add(j); legs.push({ j, ph: i * 1.3 + (sx > 0 ? 0.7 : 0), base: j.rotation.y });
  }
  const rig = { kind: 'spider', mats, anim: (t, mv) => { legs.forEach((l) => { l.j.rotation.y = l.base + Math.sin(t * 14 + l.ph) * 0.3 * mv; l.j.rotation.z = Math.max(0, Math.sin(t * 14 + l.ph)) * 0.25 * mv; }); } };
  return { group: g, rig };
}
function slimeModel(th) {
  const g = new THREE.Group(), mats = [];
  const c = [0x4ac060, 0x60d0e8, 0xff6a20, 0xb060e0, 0x6040a0][th];
  const outer = lam(c, { transparent: true, opacity: 0.78 }); mats.push(outer);
  const inner = lam(c * 0.55 | 0); mats.push(inner);
  const body = new THREE.Group(); g.add(body);
  body.add(part(0.9, 0.9, 0.9, outer, 0, 0.45, 0));
  body.add(part(0.4, 0.4, 0.4, inner, 0, 0.4, 0));
  const eyem = new THREE.MeshBasicMaterial({ color: 0x101010 });
  body.add(part(0.14, 0.14, 0.04, eyem, -0.2, 0.6, 0.46)); body.add(part(0.14, 0.14, 0.04, eyem, 0.2, 0.6, 0.46));
  const rig = { kind: 'slime', mats, anim: (t, mv, atk, extra, vy) => { const s = 1 + Math.max(-0.25, Math.min(0.35, (vy || 0) * 0.05)); body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); } };
  return { group: g, rig };
}

export function createMobModel(type, th) {
  const T = THEMES[th];
  switch (type) {
    case 'skeleton': return humanoid({ skin: T.skin, body: T.skin, thin: true, faceTex: skullFace(T.skin, T.eye), swing: 9 });
    case 'archer': return humanoid({ skin: T.skin, body: T.skin, thin: true, faceTex: skullFace(T.skin, T.eye), bow: true, sleeve: T.body, swing: 8 });
    case 'golem': { const r = humanoid({ skin: T.body, body: T.body, leg: T.body * 0.8 | 0, faceTex: fierceFace(T.body, T.eye), scale: 1.45, swing: 5 }); r.group.scale.set(1.6, 1.45, 1.5); return r; }
    case 'bat': return batModel(th);
    case 'spider': return spiderModel(th);
    case 'slime': return slimeModel(th);
    case 'boss': return humanoid({ skin: T.skin, body: T.body, leg: T.body * 0.7 | 0, faceTex: fierceFace(T.skin, T.eye), scale: 2.55, crown: th !== 2, horns: th === 2 || th === 4, spikes: true, swing: 5 });
  }
  return humanoid({ skin: 0xaaaaaa, body: 0x888888, faceTex: skullFace(0xaaaaaa, 0xff0000) });
}
export function setFlash(rig, on) {
  rig.mats.forEach((m) => { if (m.emissive) m.emissive.setHex(on ? 0xb02020 : 0x000000); });
}

export function createNPCModel(shirt, hairColor) {
  const o = humanoid({ skin: 0xf0c8a0, body: shirt, leg: 0x3a3a4a, hair: hairColor, faceTex: humanFace(0xf0c8a0, true), swing: 6 });
  return o;
}
export function makeLabel(text, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.font = 'bold 44px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 40;
  g.fillStyle = 'rgba(20,12,4,.78)'; g.fillRect(256 - w / 2, 14, w, 68);
  g.strokeStyle = color || '#ffd070'; g.lineWidth = 4; g.strokeRect(256 - w / 2, 14, w, 68);
  g.fillStyle = color || '#ffe9b0'; g.fillText(text, 256, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(5.3, 1.0, 1);
  return s;
}

/* ---------- hewan peliharaan ---------- */
export function createPetModel(kind) {
  const g = new THREE.Group(); const c = PETS[kind].color;
  const m = lam(c), dm = lam(c * 0.75 | 0);
  const legs = [];
  let sz = kind === 'keledai' ? 1 : kind === 'serigala' ? 0.95 : 0.4;
  const bw = 0.5 * sz, bh = 0.45 * sz, bl = 0.85 * sz, ll = 0.4 * sz;
  g.add(part(bw, bh, bl, m, 0, ll + bh / 2, 0));
  const head = new THREE.Group(); head.position.set(0, ll + bh * 0.9, bl / 2); g.add(head);
  head.add(part(0.36 * sz, 0.34 * sz, 0.4 * sz, m, 0, 0.1 * sz, 0.12 * sz));
  head.add(part(0.2 * sz, 0.16 * sz, 0.2 * sz, dm, 0, 0.04 * sz, 0.38 * sz));
  const eye = new THREE.MeshBasicMaterial({ color: 0x101010 });
  head.add(part(0.05 * sz, 0.05 * sz, 0.03, eye, -0.1 * sz, 0.18 * sz, 0.33 * sz)); head.add(part(0.05 * sz, 0.05 * sz, 0.03, eye, 0.1 * sz, 0.18 * sz, 0.33 * sz));
  const ear = kind === 'keledai' ? [0.1 * sz, 0.3 * sz] : [0.1 * sz, 0.14 * sz];
  head.add(part(ear[0], ear[1], 0.08, dm, -0.12 * sz, 0.36 * sz, 0.06 * sz)); head.add(part(ear[0], ear[1], 0.08, dm, 0.12 * sz, 0.36 * sz, 0.06 * sz));
  for (const sx of [-1, 1]) for (const sz2 of [-1, 1]) {
    const j = new THREE.Group(); j.position.set(sx * bw * 0.35, ll, sz2 * bl * 0.38);
    j.add(part(0.14 * sz, ll, 0.14 * sz, dm, 0, 0, 0, true)); g.add(j); legs.push({ j, ph: (sx * sz2 > 0 ? 0 : Math.PI) });
  }
  const tail = part(0.08 * sz, kind === 'serigala' ? 0.4 * sz : 0.3 * sz, 0.08 * sz, dm, 0, ll + bh * 0.8, -bl / 2 - 0.05); tail.rotation.x = 0.7; g.add(tail);
  if (kind === 'keledai') { const bag = part(0.62, 0.22, 0.4, lam(0x9a6a30), 0, ll + bh + 0.1, 0); g.add(bag); }
  const rig = { mats: [m, dm], anim: (t, mv) => { legs.forEach((l) => { l.j.rotation.x = Math.sin(t * 10 + l.ph) * 0.7 * mv; }); tail.rotation.z = Math.sin(t * 6) * 0.3; head.rotation.x = Math.sin(t * 1.3) * 0.05; } };
  return { group: g, rig };
}

/* ---------- kereta tambang ---------- */
const WOOD = [0x8a5a2a, 0x9a6a34, 0xa0a0a8, 0xc0a040, 0x40d0e0, 0x4a8cff, 0xff4fa0, 0xb070ff];
export function createCartModel(level) {
  const g = new THREE.Group();
  const col = WOOD[Math.min(7, Math.floor((level - 1) / 2))];
  const wm = lam(col), dm = lam(0x3a2410), met = lam(0x444450);
  g.add(part(0.9, 0.1, 1.3, dm, 0, 0.42, 0));
  g.add(part(0.9, 0.35, 0.08, wm, 0, 0.62, 0.62)); g.add(part(0.9, 0.35, 0.08, wm, 0, 0.62, -0.62));
  g.add(part(0.08, 0.35, 1.3, wm, 0.41, 0.62, 0)); g.add(part(0.08, 0.35, 1.3, wm, -0.41, 0.62, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(part(0.1, 0.34, 0.34, met, sx * 0.5, 0.22, sz * 0.42));
  const loadc = [0x222222, 0xc87533, 0xffd23a, 0xe0e0ff];
  for (let i = 0; i < 6; i++) g.add(part(0.2, 0.18, 0.2, lam(loadc[i % 4]), -0.25 + (i % 3) * 0.25, 0.8 + (i > 2 ? 0.1 : 0), -0.2 + (i > 2 ? 0.3 : 0)));
  g.add(part(0.06, 0.06, 0.5, met, 0, 0.35, 0.95));
  return { group: g };
}

/* ---------- benda kecil ---------- */
export function createDropMesh(color) {
  const c = color === -1 ? 0xff80ff : color;
  const m = new THREE.Mesh(boxGeo(0.28, 0.28, 0.28), new THREE.MeshBasicMaterial({ color: c }));
  return m;
}
export function createArrowMesh(color) {
  const g = new THREE.Group();
  g.add(part(0.05, 0.05, 0.6, new THREE.MeshBasicMaterial({ color: color || 0xd8d0b8 }), 0, 0, 0));
  g.add(part(0.12, 0.12, 0.12, new THREE.MeshBasicMaterial({ color: 0x909090 }), 0, 0, 0.32));
  return g;
}
export function createOrbMesh(color, size) {
  const m = new THREE.Mesh(boxGeo(size || 0.3, size || 0.3, size || 0.3), new THREE.MeshBasicMaterial({ color }));
  return m;
}
export function createDynamiteMesh() {
  const g = new THREE.Group();
  g.add(part(0.14, 0.38, 0.14, new THREE.MeshBasicMaterial({ color: 0xcc2a20 }), 0, 0, 0));
  g.add(part(0.04, 0.12, 0.04, new THREE.MeshBasicMaterial({ color: 0xffd040 }), 0, 0.25, 0));
  return g;
}

/* ---------- alat di tangan (pandangan orang pertama) ---------- */
export function createHeldItem(kind, tier) {
  const g = new THREE.Group();
  const tc = [0x9b6b3a, 0x8d8d8d, 0xdad2c8, 0xa8bdd0, 0x4ff0ff, 0x4a8cff, 0xff4fa0, 0xb070ff][Math.max(0, (tier || 1) - 1)];
  const B_ = (c) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, fog: false });
  const add = (w, h, d, c, x, y, z) => { const m = part(w, h, d, B_(c), x, y, z); m.renderOrder = 999; g.add(m); return m; };
  const wood = 0x7a4a20;
  if (kind === 'pick') {
    add(0.07, 0.62, 0.07, wood, 0, 0, 0);
    add(0.5, 0.09, 0.09, tc, 0, 0.3, 0); add(0.09, 0.14, 0.09, tc, -0.25, 0.25, 0); add(0.09, 0.14, 0.09, tc, 0.25, 0.25, 0);
  } else if (kind === 'bor') {
    add(0.14, 0.4, 0.14, 0x404048, 0, -0.05, 0); add(0.09, 0.5, 0.09, tc, 0, 0.3, 0); add(0.16, 0.08, 0.16, 0xffd23a, 0, 0.08, 0);
  } else if (kind === 'sword') {
    add(0.07, 0.62, 0.03, tc, 0, 0.3, 0); add(0.3, 0.06, 0.06, 0x5a3a1a, 0, 0, 0); add(0.06, 0.2, 0.06, wood, 0, -0.14, 0);
  } else if (kind === 'bow') {
    add(0.05, 0.7, 0.05, 0x6a4020, 0, 0, 0); add(0.05, 0.18, 0.05, 0x6a4020, 0.1, 0.38, 0); add(0.05, 0.18, 0.05, 0x6a4020, 0.1, -0.38, 0);
    add(0.015, 0.78, 0.015, 0xeeeeee, 0.16, 0, 0);
  } else if (kind === 'potion') {
    add(0.18, 0.22, 0.18, 0xff4060, 0, 0, 0); add(0.08, 0.12, 0.08, 0xb0d0ff, 0, 0.16, 0);
  } else if (kind === 'dynamite') {
    add(0.14, 0.4, 0.14, 0xcc2a20, 0, 0, 0); add(0.04, 0.14, 0.04, 0xffd040, 0, 0.26, 0);
  } else if (kind === 'oil') {
    add(0.18, 0.26, 0.18, 0xe0a030, 0, 0, 0); add(0.08, 0.1, 0.08, 0x40302a, 0, 0.17, 0);
  } else if (kind === 'scroll') {
    add(0.34, 0.2, 0.2, 0xf0e0b0, 0, 0, 0); add(0.36, 0.04, 0.22, 0xb04030, 0, 0.1, 0);
  } else if (kind === 'fist') {
    add(0.14, 0.14, 0.14, 0xf0c8a0, 0, 0, 0);
  }
  return g;
}
export { ORE_COLORS };
