// Pembuat dunia: gua tak terbatas (per tingkat) dan desa di permukaan.
import { B, oreId } from './blocks.js';
import { mulberry32, hash32, levelInfo, ORE_W, MOB_TYPES } from './data.js';

export const CAVE = { sx: 48, sy: 24, sz: 48 };
export const SURF = { sx: 64, sy: 32, sz: 64 };

function setRaw(w, x, y, z, id) { if (x >= 0 && y >= 0 && z >= 0 && x < w.sx && y < w.sy && z < w.sz) w.data[(y * w.sz + z) * w.sx + x] = id; }
function getRaw(w, x, y, z) { return w.get(x, y, z); }

/* ================= GUA ================= */
export function genCave(w, L, opt = {}) {
  const sx = w.sx, sy = w.sy, sz = w.sz;
  const rng = mulberry32(hash32(L * 7919 + 13));
  const R = (a, b) => a + rng() * (b - a);
  const RI = (a, b) => Math.floor(R(a, b + 1));
  const li = levelInfo(L), t = li.t, STONE = B.STONE + t;
  const boss = li.boss;
  w.data.fill(STONE);
  for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++)
    if (x === 0 || z === 0 || y === 0 || x === sx - 1 || z === sz - 1 || y === sy - 1) setRaw(w, x, y, z, B.BEDROCK);

  const carve = (cx, cy, cz, rx, ry, rz) => {
    for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(sy - 2, Math.ceil(cy + ry)); y++)
      for (let z = Math.max(1, Math.floor(cz - rz)); z <= Math.min(sz - 2, Math.ceil(cz + rz)); z++)
        for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(sx - 2, Math.ceil(cx + rx)); x++) {
          const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry, c = (z + 0.5 - cz) / rz;
          if (a * a + b * b + c * c <= 1) setRaw(w, x, y, z, 0);
        }
  };
  const carveBox = (x0, y0, z0, x1, y1, z1) => {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (x > 0 && z > 0 && y > 0 && x < sx - 1 && z < sz - 1 && y < sy - 1) setRaw(w, x, y, z, 0);
  };

  // titik awal dan tujuan
  const fx = rng() < 0.5, fz = rng() < 0.5;
  const ex = (v) => (fx ? sx - 1 - v : v), ez = (v) => (fz ? sz - 1 - v : v);
  const S = { x: ex(RI(7, 12)), y: boss ? RI(5, 7) : RI(4, sy - 9), z: ez(RI(7, 12)) };
  let T = { x: ex(sx - 1 - RI(7, 12)), y: RI(4, sy - 9), z: ez(sz - 1 - RI(7, 12)) };
  const AC = { x: sx >> 1, y: 5, z: sz >> 1 }; // pusat arena bos
  if (boss) T = { ...AC };

  const trail = [];
  let px = S.x + 0.5, py = S.y + 1.2, pz = S.z + 0.5, dx = 0, dy = 0, dz = 0;
  const tgt = boss ? { x: AC.x + 0.5, y: AC.y + 1, z: AC.z + 0.5 } : { x: T.x + 0.5, y: T.y + 1, z: T.z + 0.5 };
  for (let i = 0; i < 900; i++) {
    const tx = tgt.x - px, ty = tgt.y - py, tz = tgt.z - pz, d = Math.hypot(tx, ty, tz);
    if (d < 2.5) break;
    dx = dx * 0.55 + (tx / d) * 0.6 + (rng() - 0.5) * 0.9;
    dy = dy * 0.5 + (ty / d) * 0.45 + (rng() - 0.5) * 0.3;
    dz = dz * 0.55 + (tz / d) * 0.6 + (rng() - 0.5) * 0.9;
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    px = Math.max(3, Math.min(sx - 4, px + dx)); py = Math.max(3.5, Math.min(sy - 5, py + dy)); pz = Math.max(3, Math.min(sz - 4, pz + dz));
    const r = R(1.9, 2.8);
    carve(px, py, pz, r, r * 0.85, r);
    trail.push([px, py, pz]);
  }
  const all = trail.slice();
  const nW = RI(11, 17);
  for (let k = 0; k < nW; k++) {
    const st = trail[Math.floor(rng() * trail.length)] || [S.x, S.y + 1, S.z];
    let x = st[0], y = st[1], z = st[2];
    let ax = R(-1, 1), ay = R(-0.3, 0.3), az = R(-1, 1);
    const len = RI(30, 90), r = R(1.2, 2.3);
    for (let i = 0; i < len; i++) {
      ax += R(-0.5, 0.5); ay += R(-0.2, 0.2); az += R(-0.5, 0.5);
      ay *= 0.6; const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      x = Math.max(3, Math.min(sx - 4, x + ax)); y = Math.max(3.5, Math.min(sy - 5, y + ay)); z = Math.max(3, Math.min(sz - 4, z + az));
      carve(x, y, z, r, r * 0.85, r); all.push([x, y, z]);
    }
  }
  for (let k = 0; k < 5; k++) {
    const c = all[Math.floor(rng() * all.length)];
    carve(c[0], c[1], c[2], R(3.5, 6.5), R(2, 3.4), R(3.5, 6.5));
  }

  // ruang awal
  carveBox(S.x - 2, S.y, S.z - 2, S.x + 2, S.y + 2, S.z + 2);
  for (let z = S.z - 2; z <= S.z + 2; z++) for (let x = S.x - 2; x <= S.x + 2; x++) setRaw(w, x, S.y - 1, z, STONE);
  setRaw(w, S.x + 2, S.y, S.z, B.STAIRS_UP);
  let lift = null;
  if (L > 1 && L % 10 === 1) { lift = { x: S.x - 2, y: S.y, z: S.z }; setRaw(w, lift.x, lift.y, lift.z, B.LIFT); }
  const spawnUp = { x: S.x + 0.5, y: S.y, z: S.z + 0.5 };

  let stairsDown = null, downSpawn, bossPos = null, arena = null;
  if (boss) {
    const cx = AC.x, cz = AC.z;
    for (let z = cz - 14; z <= cz + 14; z++) for (let x = cx - 14; x <= cx + 14; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 12.8) { for (let y = 5; y <= 13; y++) setRaw(w, x, y, z, 0); setRaw(w, x, 4, z, STONE); }
    }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4, qx = Math.round(cx + Math.cos(a) * 8), qz = Math.round(cz + Math.sin(a) * 8);
      for (let y = 5; y <= 13; y++) for (let ox = 0; ox < 2; ox++) for (let oz = 0; oz < 2; oz++) setRaw(w, qx + ox, y, qz + oz, STONE);
    }
    arena = { x: cx + 0.5, y: 5, z: cz + 0.5, r: 12.5 };
    bossPos = { x: cx + 0.5, y: 5, z: cz + 6.5 };
    stairsDown = { x: cx, y: 5, z: cz };
    downSpawn = { x: cx + 0.5, y: 5, z: cz + 2.5 };
    if (opt.bossDone) { setRaw(w, cx, 5, cz, B.STAIRS_DOWN); bossPos = null; }
  } else {
    carveBox(T.x - 2, T.y, T.z - 2, T.x + 2, T.y + 2, T.z + 2);
    for (let z = T.z - 2; z <= T.z + 2; z++) for (let x = T.x - 2; x <= T.x + 2; x++) setRaw(w, x, T.y - 1, z, STONE);
    setRaw(w, T.x, T.y, T.z, B.STAIRS_DOWN);
    stairsDown = { x: T.x, y: T.y, z: T.z };
    downSpawn = { x: T.x + 0.5, y: T.y, z: T.z + 1.5 };
  }

  const standable = () => {
    const out = [];
    for (let y = 1; y < sy - 3; y++) for (let z = 2; z < sz - 2; z++) for (let x = 2; x < sx - 2; x++) {
      if (w.data[(y * sz + z) * sx + x] !== 0) continue;
      if (w.data[((y + 1) * sz + z) * sx + x] !== 0) continue;
      const below = w.data[((y - 1) * sz + z) * sx + x];
      if (below === 0 || below === B.LAVA || below === B.CRUMBLE) continue;
      out.push([x, y, z]);
    }
    return out;
  };
  let cells = standable();
  const farFrom = (c, p, d) => Math.hypot(c[0] - p.x, c[2] - p.z, (c[1] - p.y) * 0.5) > d;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  // bijih
  const nV = Math.floor(75 + Math.min(L, 120) * 0.35);
  const luck = opt.luck || 0;
  const wts = ORE_W.map((v, i) => (i >= 3 ? v * (1 + 0.012 * (L - 1) + luck) : v));
  const wsum = wts.reduce((a, b) => a + b, 0);
  for (let v = 0; v < nV; v++) {
    let r = rng() * wsum, i = 0;
    while (i < 5 && r > wts[i]) { r -= wts[i]; i++; }
    let x, y, z;
    if (rng() < 0.65 && cells.length) {
      const c = pick(cells); x = c[0] + RI(-2, 2); y = c[1] + RI(-1, 2); z = c[2] + RI(-2, 2);
    } else { x = RI(2, sx - 3); y = RI(2, sy - 3); z = RI(2, sz - 3); }
    const size = i < 2 ? RI(2, 6) : i < 4 ? RI(1, 3) : RI(1, 2);
    for (let s = 0; s < size; s++) {
      if (x > 0 && y > 0 && z > 0 && x < sx - 1 && y < sy - 1 && z < sz - 1 && w.data[(y * sz + z) * sx + x] === STONE) setRaw(w, x, y, z, oreId(t, i));
      const a = RI(0, 2), sg = rng() < 0.5 ? -1 : 1;
      if (a === 0) x += sg; else if (a === 1) y += sg; else z += sg;
    }
  }

  // batu rapuh di sepanjang jalur utama
  if (L >= 2) {
    const nC = Math.min(22, 7 + Math.floor(L * 0.3));
    for (let k = 0; k < nC && trail.length; k++) {
      const p = trail[Math.floor(rng() * trail.length)];
      const x = Math.round(p[0]), z = Math.round(p[2]);
      for (let y = Math.round(p[1]); y > 1; y--) {
        if (w.data[(y * sz + z) * sx + x] === 0 && w.data[((y - 1) * sz + z) * sx + x] !== 0) {
          const c = [x, y, z];
          if (farFrom(c, S, 6) && farFrom(c, stairsDown, 6) && w.data[((y - 1) * sz + z) * sx + x] === STONE) {
            setRaw(w, x, y - 1, z, B.CRUMBLE);
            if (rng() < 0.5 && w.data[((y - 1) * sz + z) * sx + x + 1] === STONE) setRaw(w, x + 1, y - 1, z, B.CRUMBLE);
          }
          break;
        }
      }
    }
  }
  // lava
  if (L >= 4) {
    const nL = (t === 2 ? 9 : 3) + Math.floor(L / 12);
    for (let k = 0; k < nL; k++) {
      const c = pick(cells); if (!c) break;
      if (!farFrom(c, S, 9) || !farFrom(c, stairsDown, 7)) continue;
      if (boss && Math.hypot(c[0] - AC.x, c[2] - AC.z) < 15) continue;
      const bl = w.data[((c[1] - 1) * sz + c[2]) * sx + c[0]];
      if (bl === STONE || (bl >= B.ORE && bl < B.ORE + 30)) setRaw(w, c[0], c[1] - 1, c[2], B.LAVA);
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (rng() < 0.55 && w.data[((c[1] - 1) * sz + c[2] + oz) * sx + c[0] + ox] === STONE && w.data[(c[1] * sz + c[2] + oz) * sx + c[0] + ox] === 0)
          setRaw(w, c[0] + ox, c[1] - 1, c[2] + oz, B.LAVA);
      }
    }
  }
  // peti harta
  const chests = [];
  const nCh = 1 + (rng() < 0.6 ? 1 : 0) + (rng() < 0.25 ? 1 : 0);
  for (let k = 0, tries = 0; k < nCh && tries < 80; tries++) {
    const c = pick(cells); if (!c) break;
    if (!farFrom(c, S, 14) || !farFrom(c, stairsDown, 6)) continue;
    if (boss && Math.hypot(c[0] - AC.x, c[2] - AC.z) < 14) continue;
    setRaw(w, c[0], c[1], c[2], B.CHEST); chests.push({ x: c[0], y: c[1], z: c[2] }); k++;
  }
  cells = standable();
  // kantong gas
  const gas = [];
  if (L >= 6) {
    const nG = Math.min(6, 1 + Math.floor(L / 12));
    for (let k = 0, tries = 0; k < nG && tries < 60; tries++) {
      const c = pick(cells); if (!c) break;
      if (!farFrom(c, S, 10) || !farFrom(c, stairsDown, 8)) continue;
      if (boss && Math.hypot(c[0] - AC.x, c[2] - AC.z) < 15) continue;
      gas.push({ x: c[0] + 0.5, y: c[1] + 1.2, z: c[2] + 0.5, r: R(2.4, 3.6) }); k++;
    }
  }
  // tempat musuh
  const nM = boss ? RI(6, 8) + Math.floor(L * 0.1) : Math.min(46, Math.floor(14 + L * 0.5));
  const spots = [];
  const pool = boss ? cells.filter((c) => Math.hypot(c[0] - AC.x, c[2] - AC.z) > 15) : cells;
  for (let k = 0, tries = 0; k < nM && tries < 400 && pool.length; tries++) {
    const c = pick(pool);
    if (!farFrom(c, S, 11)) continue;
    spots.push({ x: c[0] + 0.5, y: c[1], z: c[2] + 0.5 });
    k++;
  }
  return {
    L, t, li, S, spawnUp, downSpawn, stairsDown, lift, bossPos, arena, chests, gas, spots, boss, cells,
    stairsUpCell: { x: S.x + 2, y: S.y, z: S.z },
  };
}

/* ================= DESA ================= */
export const BUILDINGS = [
  { id: 'toko', title: 'Toko Peralatan', npc: 'Pak Gunawan', x0: 13, z0: 18, w: 7, d: 7, h: 4, door: 'E', wall: B.PLANKS, shirt: 0xb04030 },
  { id: 'kandang', title: 'Kandang Hewan', npc: 'Mbak Tika', x0: 13, z0: 28, w: 7, d: 7, h: 4, door: 'E', wall: B.PLANKS, shirt: 0x3a9a5a },
  { id: 'pasar', title: 'Pasar Kolektor', npc: 'Bu Sari', x0: 13, z0: 38, w: 7, d: 7, h: 4, door: 'E', wall: B.BRICK, shirt: 0xd09020 },
  { id: 'bengkel', title: 'Bengkel & Peleburan', npc: 'Pak Tarno', x0: 44, z0: 18, w: 7, d: 7, h: 4, door: 'W', wall: B.COBBLE, shirt: 0x606878 },
  { id: 'museum', title: 'Museum Koleksi', npc: 'Prof. Lestari', x0: 44, z0: 28, w: 7, d: 7, h: 4, door: 'W', wall: B.BRICK, shirt: 0x7040a0 },
  { id: 'pelatih', title: 'Aula Pelatih', npc: 'Pak Bayu', x0: 44, z0: 38, w: 7, d: 7, h: 4, door: 'W', wall: B.COBBLE, shirt: 0x2a6ab0 },
  { id: 'balai', title: 'Balai Misi', npc: 'Pak Kades', x0: 29, z0: 47, w: 7, d: 7, h: 4, door: 'N', wall: B.PLANKS, shirt: 0x8a5a2a },
  { id: 'pos', title: 'Pos Gerbang Tambang', npc: 'Penjaga Gerbang', x0: 36, z0: 14, w: 6, d: 6, h: 4, door: 'S', wall: B.COBBLE, shirt: 0x3a3a50 },
];

export function genSurface(w) {
  const sx = w.sx, sy = w.sy, sz = w.sz, GY = 4;
  const rng = mulberry32(hash32('desa'));
  w.data.fill(0);
  for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
    setRaw(w, x, 0, z, B.BEDROCK);
    for (let y = 1; y < GY; y++) setRaw(w, x, y, z, B.DIRT);
    setRaw(w, x, GY, z, B.GRASS);
    const d = Math.min(x, z, sx - 1 - x, sz - 1 - z);
    if (d < 6) {
      const h = Math.floor((6 - d) * 1.7 + rng() * 1.6);
      for (let y = GY + 1; y <= GY + h; y++) setRaw(w, x, y, z, y === GY + h ? B.GRASS : B.STONE);
    }
  }
  // bukit gua di utara
  for (let z = 0; z <= 11; z++) for (let x = 22; x <= 42; x++) {
    const edge = Math.min(x - 22, 42 - x, 11 - z) ;
    const hh = 8 - Math.max(0, 2 - edge) * 2;
    for (let y = GY + 1; y <= GY + hh; y++) setRaw(w, x, y, z, y === GY + hh ? B.GRASS : B.STONE);
  }
  // terowongan
  for (let z = 2; z <= 11; z++) for (let x = 30; x <= 34; x++) for (let y = 5; y <= 8; y++) setRaw(w, x, y, z, 0);
  for (let y = 5; y <= 9; y++) { setRaw(w, 29, y, 11, B.DARKBRICK); setRaw(w, 35, y, 11, B.DARKBRICK); }
  for (let x = 29; x <= 35; x++) setRaw(w, x, 9, 11, B.DARKBRICK);
  setRaw(w, 31, 8, 7, B.LANTERN); setRaw(w, 33, 8, 7, B.LANTERN);
  setRaw(w, 32, 5, 3, B.STAIRS_DOWN);

  const labels = [], npcs = [];
  const fillBox = (x0, y0, z0, x1, y1, z1, id) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) setRaw(w, x, y, z, id); };
  const doors = [];
  for (const b of BUILDINGS) {
    const { x0, z0, w: bw, d: bd, h } = b;
    fillBox(x0, GY, z0, x0 + bw - 1, GY, z0 + bd - 1, B.PLANKS);
    fillBox(x0, 5, z0, x0 + bw - 1, 4 + h, z0 + bd - 1, b.wall);
    fillBox(x0 + 1, 5, z0 + 1, x0 + bw - 2, 4 + h, z0 + bd - 2, 0);
    // atap
    fillBox(x0 - 1, 5 + h, z0 - 1, x0 + bw, 5 + h, z0 + bd, B.ROOF);
    fillBox(x0, 6 + h, z0, x0 + bw - 1, 6 + h, z0 + bd - 1, B.ROOF);
    fillBox(x0 + 1, 7 + h, z0 + 1, x0 + bw - 2, 7 + h, z0 + bd - 2, B.ROOF);
    // lentera
    const cxm = x0 + (bw >> 1), czm = z0 + (bd >> 1);
    setRaw(w, cxm, 4 + h, czm, B.LANTERN);
    // pintu & meja
    let dc, nx, nz, yaw, label;
    if (b.door === 'E') { const wx = x0 + bw - 1, zc = z0 + (bd >> 1); fillBox(wx, 5, zc - 1, wx, 7, zc + 1, 0); fillBox(wx, 5, zc - 1, wx, 5, zc + 1, B.COUNTER); nx = wx - 2 + 0.5; nz = zc + 0.5; yaw = Math.PI / 2; label = [wx + 0.5, 9.4, zc + 0.5]; doors.push({ side: 'E', x: wx + 1, z: zc }); }
    else if (b.door === 'W') { const wx = x0, zc = z0 + (bd >> 1); fillBox(wx, 5, zc - 1, wx, 7, zc + 1, 0); fillBox(wx, 5, zc - 1, wx, 5, zc + 1, B.COUNTER); nx = wx + 2 + 0.5; nz = zc + 0.5; yaw = -Math.PI / 2; label = [wx + 0.5, 9.4, zc + 0.5]; doors.push({ side: 'W', x: wx - 1, z: zc }); }
    else if (b.door === 'N') { const wz = z0, xc = x0 + (bw >> 1); fillBox(xc - 1, 5, wz, xc + 1, 7, wz, 0); fillBox(xc - 1, 5, wz, xc + 1, 5, wz, B.COUNTER); nx = xc + 0.5; nz = wz + 2 + 0.5; yaw = Math.PI; label = [xc + 0.5, 9.4, wz + 0.5]; doors.push({ side: 'N', x: xc, z: wz - 1 }); }
    else { const wz = z0 + bd - 1, xc = x0 + (bw >> 1); fillBox(xc - 1, 5, wz, xc + 1, 7, wz, 0); fillBox(xc - 1, 5, wz, xc + 1, 5, wz, B.COUNTER); nx = xc + 0.5; nz = wz - 2 + 0.5; yaw = 0; label = [xc + 0.5, 9.4, wz + 0.5]; doors.push({ side: 'S', x: xc, z: wz + 1 }); }
    npcs.push({ id: b.id, name: b.npc, title: b.title, x: nx, y: 5, z: nz, yaw, shirt: b.shirt });
    labels.push({ text: b.title, x: label[0], y: label[1], z: label[2] });
  }
  // jalan
  const path = (x, z) => { if (w.get(x, GY, z) === B.GRASS) setRaw(w, x, GY, z, B.PATH); };
  for (let z = 12; z <= 49; z++) for (let x = 31; x <= 33; x++) path(x, z);
  for (let z = 22; z <= 42; z++) for (let x = 20; x <= 44; x++) { if (Math.hypot(x - 32, z - 32) <= 9.5) path(x, z); }
  for (const dr of doors) {
    if (dr.side === 'E') for (let x = dr.x; x <= 32; x++) for (let k = -1; k <= 1; k++) path(x, dr.z + k);
    else if (dr.side === 'W') for (let x = 32; x <= dr.x; x++) for (let k = -1; k <= 1; k++) path(x, dr.z + k);
    else if (dr.side === 'N') for (let z = 40; z <= dr.z; z++) for (let k = -1; k <= 1; k++) path(dr.x + k, z);
    else if (dr.side === 'S') { for (let z = dr.z; z <= 24; z++) for (let k = -1; k <= 1; k++) path(dr.x + k, z); for (let x = 32; x <= dr.x; x++) for (let k = -1; k <= 1; k++) path(x, 24 + k); }
  }
  // pohon
  const occupied = (x, z) => BUILDINGS.some((b) => x >= b.x0 - 3 && x <= b.x0 + b.w + 2 && z >= b.z0 - 3 && z <= b.z0 + b.d + 2);
  let placed = 0;
  for (let tries = 0; tries < 400 && placed < 34; tries++) {
    const x = 8 + Math.floor(rng() * (sx - 16)), z = 8 + Math.floor(rng() * (sz - 16));
    if (occupied(x, z) || Math.hypot(x - 32, z - 32) < 12 || (x >= 21 && x <= 43 && z <= 14) || (x >= 29 && x <= 35)) continue;
    if (w.get(x, GY, z) !== B.GRASS || w.get(x, GY + 1, z) !== 0) continue;
    const th = 4 + Math.floor(rng() * 2);
    for (let y = 5; y < 5 + th; y++) setRaw(w, x, y, z, B.LOG);
    for (let ly = 3; ly <= th + 1; ly++) for (let lz = -2; lz <= 2; lz++) for (let lx = -2; lx <= 2; lx++) {
      const rr = Math.abs(lx) + Math.abs(lz);
      if (ly >= th ? rr > 1 : rr > 3) continue;
      if (lx === 0 && lz === 0 && ly < th) continue;
      if (w.get(x + lx, 4 + ly, z + lz) === 0) setRaw(w, x + lx, 4 + ly, z + lz, B.LEAVES);
    }
    placed++;
  }
  return { spawn: { x: 32.5, y: 5, z: 15.5 }, caveSpawn: { x: 32.5, y: 5, z: 13.5 }, npcs, labels, entrance: { x: 32, y: 5, z: 3 } };
}
