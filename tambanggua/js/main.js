// Tambang Gua — permainan utama.
import * as THREE from 'three';
import {
  VERSION, VERSION_DATE, GEAR, CONS, LAMP, ITEMS, ORE_NAMES, ORE_COLORS, ORE_W, MOB_TYPES, THEMES, TIER_NAMES, gearName, gearMaxDur,
  levelInfo, oreTier, itemName, keyId, fmt, hash32, mulberry32, bossName, PETS, ACHIEVEMENTS, xpNeed,
} from './data.js';
import { B, buildDefs, isOre, oreInfo, isStone } from './blocks.js';
import { buildAtlas } from './textures.js';
import { VoxelWorld } from './world.js';
import { genCave, genSurface, CAVE, SURF } from './gen.js';
import { MobSystem } from './mobs.js';
import { Particles, Rings } from './fx.js';
import * as M from './models.js';
import * as St from './state.js';
import { UI } from './ui.js';
import { Akun, AKUN_AKTIF } from './akun.js';
import { initAudio, sfx as playSfx, setSound } from './audio.js';

const $ = (id) => document.getElementById(id);
const SLOTS = [
  { k: 'pick', ic: '⛏️', kind: 'gear' }, { k: 'bor', ic: '🔩', kind: 'gear' }, { k: 'sword', ic: '🗡️', kind: 'gear' }, { k: 'bow', ic: '🏹', kind: 'gear' },
  { k: 'potion', ic: '🧪', kind: 'cons' }, { k: 'dynamite', ic: '🧨', kind: 'cons' }, { k: 'oil', ic: '🛢️', kind: 'cons' }, { k: 'scroll', ic: '📜', kind: 'cons' },
];
const IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0');

function blockProps(id, L) {
  if (isStone(id)) return { name: 'Batu', hard: 1.2, tier: 0 };
  if (isOre(id)) { const o = oreInfo(id); return { name: ORE_NAMES[o.t][o.i], hard: 1.6 + o.i * 1.0, tier: oreTier(o.i, L), ore: o }; }
  switch (id) {
    case B.CRUMBLE: return { name: 'Batu Rapuh', hard: 0.5, tier: 0 };
    case B.CHEST: return { name: 'Peti Harta', hard: Infinity, tier: 0 };
    case B.STAIRS_DOWN: return { name: 'Tangga Turun', hard: Infinity, tier: 0 };
    case B.STAIRS_UP: return { name: 'Tangga Naik', hard: Infinity, tier: 0 };
    case B.LIFT: return { name: 'Lift', hard: Infinity, tier: 0 };
    case B.BEDROCK: return { name: 'Batuan Dasar', hard: Infinity, tier: 0 };
  }
  return { name: 'Blok', hard: Infinity, tier: 0 };
}
const blockColor = (id) => {
  if (isOre(id)) { const o = oreInfo(id); const c = ORE_COLORS[o.t][o.i]; return c === -1 ? 0xff80ff : c; }
  if (isStone(id)) return [0x7c7c7c, 0x9cc4e0, 0x3b2b2f, 0x4a3f7a, 0x2a1626][id - B.STONE];
  return 0x8a8a8a;
};

class Game {
  constructor() {
    this.canvas = $('gl');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.05, 220);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);
    this.scene.add(new THREE.AmbientLight(0xffffff, 2.0));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(0.4, 1, 0.6); this.scene.add(dl);
    this.atlas = buildAtlas();
    this.defs = buildDefs(this.atlas.index);
    this.mat = new THREE.MeshBasicMaterial({ map: this.atlas.texture, vertexColors: true });
    this.akun = new Akun(this); // memulihkan sesi akun (dan kunci simpanan) lebih dulu
    this.S = St.loadState();
    this.player = { x: 32.5, y: 5, z: 15.5, vx: 0, vy: 0, vz: 0, hw: 0.3, h: 1.8, yaw: Math.PI, pitch: 0, onGround: false };
    this.particles = new Particles(this.scene); this.rings = new Rings(this.scene);
    this.mobs = new MobSystem(this);
    this.ui = new UI(this);
    this.world = null; this.inCave = false; this.L = 0; this.theme = 0; this.info = null; this.li = null;
    this.keys = {}; this.fire = false; this.touchFire = false; this.touchLatch = false; this.jumpReq = 0; this.interactReq = false;
    this.slot = 0; this.swingT = 0; this.cd = 0; this.mine = null; this.target = null; this.ray = null;
    this.drops = []; this.dyn = []; this.gasPts = []; this.floats = []; this.camOff = 0; this.shakeAmt = 0;
    this.invT = 0; this.poison = null; this.recall = 0; this.playerDead = false; this.transition = false; this.modalOpen = false; this.started = false;
    this.fogFar = 20; this.timeAcc = 0; this.saveT = 0; this.lampWarn = 0; this.regenT = 0; this.crumbleT = 0; this.hazT = 0; this.lastDir = { x: 0, z: 1 };
    this.joy = { id: null, x: 0, y: 0 }; this.look = { id: null, x: 0, y: 0 };
    this.petObj = null; this.cartObj = null; this.sparkle = null; this.mouseLocked = false; this.fallPeak = 0; this.wasAir = false; this.bagMsgT = 0;
    const mm = (q) => (window.matchMedia ? window.matchMedia(q).matches : false);
    this.touchUI = mm('(pointer: coarse)') || (IS_TOUCH && !mm('(any-pointer: fine)'));
    this.buildOutline(); this.buildHeld(); this.buildSurface(); this.buildHotbar(); this.bindInput(); this.resize();
    window.addEventListener('resize', () => this.resize());
    $('ver').textContent = 'v' + VERSION;
    $('title-ver').textContent = 'Versi ' + VERSION + ' · ' + VERSION_DATE;
    this.setupTitle();
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  get sfx() { return playSfx; }

  /* ---------- pemuatan ---------- */
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  setupTitle() {
    this.refreshTitle();
    $('go-continue').addEventListener('click', () => this.start());
    $('go-akun').classList.toggle('hide', !AKUN_AKTIF);
    $('go-akun').addEventListener('click', () => { this.sfx('ui'); this.ui.open('akun'); });
    this.applyInputMode();
    try { $('go-continue').focus({ preventScroll: true }); } catch (_) {}
    $('title').addEventListener('keydown', (e) => {
      if (!/^Arrow/.test(e.code)) return;
      const l = [...$('title').querySelectorAll('button')].filter((b) => !b.classList.contains('hide')); if (!l.length) return;
      const i = Math.max(0, l.indexOf(document.activeElement)), d = (e.code === 'ArrowLeft' || e.code === 'ArrowUp') ? -1 : 1;
      e.preventDefault(); l[(i + d + l.length) % l.length].focus();
    });
    let armed = false;
    $('go-new').addEventListener('click', () => {
      if (!armed) { armed = true; $('go-new').textContent = this.akun.masuk ? 'Yakin? Progres akun ikut terhapus. Klik lagi' : 'Yakin? Klik lagi'; return; }
      armed = false; this.resetGame();
    });
    this.titleArm = () => { armed = false; };
    // sesi akun lama: cocokkan dengan data di akun
    if (this.akun.masuk) this.akun.startSync().then((r) => this.terapkanAkun(r, true));
  }
  refreshTitle() {
    const S = this.S, A = this.akun, has = St.hasProgress(S);
    $('go-continue').textContent = has ? '▶ LANJUTKAN' : '▶ MULAI';
    $('go-new').classList.toggle('hide', !has); $('go-new').textContent = 'Permainan baru'; if (this.titleArm) this.titleArm();
    $('go-akun').textContent = A.masuk ? '👤 Akun' : '👤 Masuk / Daftar';
    $('acct').textContent = !AKUN_AKTIF ? '' : A.masuk ? '👤 ' + A.u.nama + ' (@' + A.u.username + ') · ' + A.statusText() : 'Bermain tanpa akun — progres hanya di perangkat ini.';
  }
  /* ---------- akun ---------- */
  onAkunStatus() { if (!this.started && this.akun) this.refreshTitle(); }
  onKonflik() {
    if (this.modalOpen) { this.toast('⚠ Data akun berbeda dengan perangkat ini. Buka Menu → Akun.', 'bad'); return; }
    this.ui.open('akun');
  }
  /** Ganti seluruh keadaan permainan (masuk, keluar, impor, reset, prestise). */
  gantiState(S, bersih) {
    this.S = S; this.achSeen = null; this.playerDead = false; $('death').classList.add('hide');
    this.fire = false; this.mine = null; this.setLatch(false);
    St.saveState(S);
    if (bersih) this.akun.markClean(); else this.akun.touch(true);
    if (this.started) this.reenter(); else this.refreshTitle();
    this.refreshHud(true);
  }
  reenter() {
    const S = this.S;
    if (S.hp <= 0) S.hp = St.maxHp(S);
    if (S.inCave && S.level >= 1) this.buildCave(S.level, 'resume'); else this.buildSurfaceArea(true);
    this.setHeld(); this.refreshHud(true);
  }
  /** Hasil masuk/sinkronisasi dari Akun.adopt(). */
  terapkanAkun(r, awal) {
    if (!r) return;
    if (r.act === 'konflik') { this.refreshTitle(); this.ui.open('akun'); return; }
    if (r.act === 'server' || r.act === 'baru') this.gantiState(r.S, true);
    else if (r.act === 'lokal') { if (!awal) this.gantiState(r.S, !this.akun.dirty); else this.refreshTitle(); }
    else this.refreshTitle();
    if (!awal && r.ok) this.toast('Masuk sebagai ' + this.akun.u.nama, 'good');
    if (this.akun.dirty) this.akun.touch(true);
  }
  akunBaru(unggah) {
    if (unggah) { St.saveState(this.S); this.akun.markClean(); this.refreshTitle(); } else this.gantiState(St.newState(), true);
    this.refreshTitle();
  }
  terapkanKeluar() { this.gantiState(St.loadState(), true); }
  importState(o) { this.ui.close(); this.gantiState(St.normalize(o), false); this.toast('Kode simpan dimuat!', 'good'); }
  resetGame() {
    if (this.started) this.ui.close();
    this.gantiState(St.newState(), !this.akun.masuk);
    if (this.akun.masuk && this.akun.siap) this.akun.forcePush();
    this.toast('Permainan diulang dari awal.', '');
  }
  doPrestige() {
    this.ui.close(); this.sfx('levelup');
    this.gantiState(St.doPrestige(this.S), false);
    this.toast('⭐ Prestise! Bintang +1, bonus penjualan naik.', 'good'); this.akun.pushNow();
  }
  async start() {
    if (this.akun.conflict) { this.ui.open('akun'); return; }
    if (this.akun.syncing) {
      $('go-continue').textContent = '☁ Menyinkronkan…';
      await Promise.race([this.akun.syncing, new Promise((r) => setTimeout(r, 6000))]);
      if (this.akun.conflict) { this.ui.open('akun'); return; }
      this.refreshTitle();
    }
    if (this.started) return;
    initAudio(); this.applySettings();
    $('title').classList.add('hide'); $('hud').classList.remove('hide');
    this.started = true; this.applyInputMode();
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    if (this.S.hp <= 0) this.S.hp = St.maxHp(this.S);
    if (this.S.inCave && this.S.level >= 1) this.buildCave(this.S.level, 'resume');
    else this.buildSurfaceArea(true);
    if (!this.touchUI && this.canvas.requestPointerLock) { try { const r = this.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {} }
    this.refreshHud(true);
    this.toast('Selamat datang, Kolektor! Desa ada di sekitarmu; gua di utara.', '');
    if (this.touchUI && window.innerHeight > window.innerWidth && window.innerWidth < 600) setTimeout(() => this.toast('Tips: putar HP ke mode mendatar agar layar lebih luas', ''), 1500);
  }
  applySettings() { setSound(this.S.settings.sound); if (!this.S.settings.tapMine && this.touchLatch) this.setLatch(false); }

  buildOutline() {
    const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004));
    this.outline = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    this.outline.visible = false; this.scene.add(this.outline);
    this.crack = new THREE.Mesh(new THREE.BoxGeometry(1.01, 1.01, 1.01), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
    this.crack.visible = false; this.scene.add(this.crack);
    this.sparkleMesh = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.08, 1.08), new THREE.MeshBasicMaterial({ color: 0x80ffff, transparent: true, opacity: 0.35, depthTest: false }));
    this.sparkleMesh.visible = false; this.sparkleMesh.renderOrder = 5; this.scene.add(this.sparkleMesh);
  }
  buildHeld() {
    this.hand = new THREE.Group(); this.hand.scale.setScalar(0.5); this.hand.position.set(0.42, -0.36, -0.7); this.camera.add(this.hand);
    this.heldKey = '';
  }
  setHeld() {
    const S = this.S, sl = SLOTS[this.slot];
    let key = sl.k, tier = 1;
    if (sl.kind === 'gear') { const g = S.gear[sl.k]; if (!g || g.dur <= 0) key = 'fist'; else tier = g.t; }
    const id = key + tier;
    if (id === this.heldKey) return; this.heldKey = id;
    while (this.hand.children.length) { const c = this.hand.children[0]; this.hand.remove(c); }
    const m = M.createHeldItem(key, tier); this.hand.add(m); this.heldMesh = m;
    this.hand.rotation.set(0, 0, 0);
  }

  buildSurface() {
    const world = new VoxelWorld(SURF.sx, SURF.sy, SURF.sz, this.mat, this.atlas, this.defs, this.scene);
    world.mutable = false;
    const info = genSurface(world); world.buildAll();
    this.surf = { world, info, npcs: [], group: new THREE.Group(), clouds: new THREE.Group() };
    this.scene.add(this.surf.group); this.scene.add(this.surf.clouds);
    const hairs = [0x3a2418, 0x1a1a1a, 0x8a5a2a, 0x602020, 0xc8c8c8, 0x2a2a3a, 0x4a3018, 0x1a1a1a];
    info.npcs.forEach((n, i) => {
      const m = M.createNPCModel(n.shirt, hairs[i % hairs.length]);
      m.group.position.set(n.x, n.y, n.z); m.group.rotation.y = n.yaw; this.surf.group.add(m.group);
      this.surf.npcs.push({ ...n, group: m.group, rig: m.rig, baseYaw: n.yaw, yaw: n.yaw });
    });
    info.labels.forEach((l) => { const s = M.makeLabel(l.text); s.position.set(l.x, l.y, l.z); this.surf.group.add(s); });
    const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
    const rng = mulberry32(77);
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(5 + rng() * 6, 1.4, 4 + rng() * 5), cm); b.position.set((rng() - 0.5) * 8, (rng() - 0.5) * 0.8, (rng() - 0.5) * 6); c.add(b); }
      c.position.set(rng() * 140 - 40, 44 + rng() * 10, rng() * 140 - 40); this.surf.clouds.add(c);
    }
    this.surf.group.visible = false; this.surf.clouds.visible = false; world.group.visible = false;
  }

  buildHotbar() {
    const hb = $('hotbar'); hb.innerHTML = '';
    SLOTS.forEach((s, i) => {
      const d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
      d.innerHTML = `<em>${i + 1}</em>${s.ic}<small></small><div class="d"><i></i></div>`;
      d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.pressSlot(i); });
      hb.appendChild(d);
    });
    this.slotEls = [...hb.children];
  }
  pressSlot(i) {
    if (this.modalOpen || !this.started) return;
    initAudio();
    const sl = SLOTS[i];
    if (this.slot === i && sl.kind === 'cons') { this.useConsumable(sl.k); return; }
    this.slot = i; this.mine = null; this.setHeld(); this.sfx('ui'); this.refreshHud(true);
  }

  /* ---------- area ---------- */
  setFogColor(c, near, far) {
    this.scene.background = new THREE.Color(c); this.scene.fog = new THREE.Fog(c, near, far);
  }
  clearCaveEntities() {
    this.mobs.clear(); this.rings.clear();
    this.drops.forEach((d) => this.scene.remove(d.mesh)); this.drops = [];
    this.dyn.forEach((d) => this.scene.remove(d.mesh)); this.dyn = [];
    this.gasPts.forEach((g) => { this.scene.remove(g.pts); g.pts.geometry.dispose(); }); this.gasPts = [];
    if (this.petObj) { this.scene.remove(this.petObj.group); this.petObj = null; }
    if (this.cartObj) { this.scene.remove(this.cartObj.group); this.cartObj = null; }
    this.mine = null; this.recall = 0; this.poison = null; this.setLatch(false);
  }
  fade(text, fn) {
    this.transition = true; const f = $('fade'); f.textContent = text || ''; f.classList.add('on');
    setTimeout(() => { try { fn(); } catch (e) { console.error(e); } setTimeout(() => { f.classList.remove('on'); this.transition = false; }, 250); }, 380);
  }
  buildSurfaceArea(first) {
    const S = this.S;
    this.clearCaveEntities();
    if (this.cave) { this.cave.world.dispose(); this.cave = null; }
    this.world = this.surf.world; this.world.group.visible = true; this.surf.group.visible = true; this.surf.clouds.visible = true;
    this.inCave = false; this.L = 0; this.info = null; this.li = null; this.theme = 0;
    this.setFogColor(0x8fd0ff, 50, 140);
    const sp = first && !S.inCave ? this.surf.info.spawn : this.surf.info.caveSpawn;
    Object.assign(this.player, { x: sp.x, y: sp.y, z: sp.z, vx: 0, vy: 0, vz: 0, yaw: Math.PI, pitch: 0 });
    S.inCave = false; S.insured = false; S.hp = St.maxHp(S); S.lamp = LAMP.tank[S.lampLv];
    this.playerDead = false; this.invT = 0;
    St.ensureQuests(S); this.spawnFollowers(); this.setHeld(); this.save(!first);
  }
  exitToSurface(reason) {
    this.fade('Kembali ke desa…', () => {
      this.buildSurfaceArea(false);
      if (reason === 'death') this.toast('Kamu terbangun di desa. Jangan menyerah!', 'bad');
      else this.toast('Kembali ke desa. Jual hasil tambangmu di Pasar Kolektor!', 'good');
      this.refreshHud(true);
    });
  }
  enterCave(L, how) {
    this.fade('Tingkat ' + L + '\n' + levelInfo(L).name, () => this.buildCave(L, how));
  }
  buildCave(L, how) {
    const S = this.S;
    this.clearCaveEntities();
    this.surf.world.group.visible = false; this.surf.group.visible = false; this.surf.clouds.visible = false;
    if (this.cave) this.cave.world.dispose();
    const world = new VoxelWorld(CAVE.sx, CAVE.sy, CAVE.sz, this.mat, this.atlas, this.defs, this.scene);
    const info = genCave(world, L, { bossDone: !!S.bossDone[L], luck: St.luckBonus(S) });
    world.buildAll();
    this.cave = { world, info }; this.world = world; this.info = info; this.inCave = true;
    this.L = L; this.li = levelInfo(L); this.theme = this.li.t;
    const th = THEMES[this.theme]; this.setFogColor(th.fog, 1, 20); this.fogFar = LAMP.radius[S.lampLv];
    const spawn = how === 'up' ? info.downSpawn : info.spawnUp;
    Object.assign(this.player, { x: spawn.x, y: spawn.y, z: spawn.z, vx: 0, vy: 0, vz: 0, pitch: 0 });
    // menghadap ke ruangan
    this.player.yaw = how === 'up' ? Math.PI : Math.PI / 2;
    this.wasAir = false; this.fallPeak = spawn.y;
    for (const sp of info.spots) { if (Math.hypot(sp.x - spawn.x, sp.z - spawn.z) < 9 && Math.abs(sp.y - spawn.y) < 6) continue; this.mobs.spawn(this.mobs.pickType(), sp.x, sp.y, sp.z); }
    if (info.boss && !S.bossDone[L]) { this.mobs.spawn('boss', info.bossPos.x, info.bossPos.y, info.bossPos.z); this.sfx('boss'); this.toast('⚠ ' + bossName(L) + ' menjaga tangga ke bawah!', 'bad'); }
    // gas
    const tex = this.glowTex();
    for (const z of info.gas) {
      const n = 26, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const r = z.r * Math.cbrt(Math.random()) * 0.9, a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1); pos[i * 3] = Math.sin(b) * Math.cos(a) * r; pos[i * 3 + 1] = Math.cos(b) * r * 0.7; pos[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.4, map: tex, color: 0x60ff60, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true }));
      pts.position.set(z.x, z.y, z.z); this.scene.add(pts); this.gasPts.push({ pts, z });
    }
    S.level = L; S.inCave = true;
    if (how === 'surface' || how === 'lift') { S.lamp = LAMP.tank[S.lampLv]; S.stats.descents++; }
    if (how !== 'resume') S.hp = Math.max(S.hp, 1);
    if (L > S.maxLevel) { S.maxLevel = L; S.stats.maxLevel = L; if (L > 1) this.toast('Rekor baru: tingkat ' + L + '!', 'good'); }
    this.spawnFollowers(); this.checkAch(); this.setHeld(); this.save(); this.refreshHud(true);
  }
  glowTex() {
    if (this._glow) return this._glow;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); this._glow = new THREE.CanvasTexture(c); return this._glow;
  }
  spawnFollowers() {
    const S = this.S, P = this.player;
    if (this.petObj) { this.scene.remove(this.petObj.group); this.petObj = null; }
    if (this.cartObj) { this.scene.remove(this.cartObj.group); this.cartObj = null; }
    if (S.pets.active) {
      const m = M.createPetModel(S.pets.active); this.scene.add(m.group);
      this.petObj = { kind: S.pets.active, group: m.group, rig: m.rig, x: P.x + 1, y: P.y, z: P.z + 1, vx: 0, vy: 0, vz: 0, hw: 0.3, h: 0.8, onGround: false, t: 0, bite: 0, yaw: 0 };
    }
    if (S.cartLv > 0) { const m = M.createCartModel(S.cartLv); this.scene.add(m.group); this.cartObj = { group: m.group, x: P.x, y: P.y, z: P.z - 2, level: S.cartLv }; }
  }
  onGearChanged() {
    this.heldKey = ''; this.setHeld();
    if (this.petObj && this.petObj.kind !== this.S.pets.active || (!this.petObj && this.S.pets.active) || (this.cartObj && this.cartObj.level !== this.S.cartLv) || (!this.cartObj && this.S.cartLv > 0)) this.spawnFollowers();
    this.refreshHud(true);
  }

  /* ---------- masukan ---------- */
  bindInput() {
    const GAMEKEYS = /^(Key[WASDEFJQRKIPM]|Arrow(Up|Down|Left|Right)|Space|Digit[1-8])$/;
    window.addEventListener('keydown', (e) => {
      if (!this.started || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (GAMEKEYS.test(e.code)) this.setInputMode(false);
      if (this.modalOpen || this.playerDead) return; // panel ditangani UI (ui.js); layar pingsan memakai Enter/Spasi pada tombolnya
      const ae = document.activeElement; if (ae && ae.classList && ae.classList.contains('ibtn')) ae.blur();
      if (e.code === 'Tab' || e.code === 'Space' || /^Arrow/.test(e.code)) e.preventDefault();
      this.keys[e.code] = true;
      if (e.code === 'Space') this.jumpReq = 0.15;
      if (e.code === 'KeyE') this.interactReq = true;
      if ((e.code === 'KeyF' || e.code === 'KeyJ') && !e.repeat) this.firePressed = true;
      if (e.code === 'KeyI' || e.code === 'Tab') this.ui.open('bag');
      if (e.code === 'KeyK') this.ui.open('skill');
      if (e.code === 'Escape' || e.code === 'KeyP') this.ui.open('menu');
      if (e.code === 'KeyQ' && !e.repeat) this.pressSlotDirect((this.slot + 7) % 8);
      if (e.code === 'KeyR' && !e.repeat) this.pressSlotDirect((this.slot + 1) % 8);
      if (e.code === 'KeyM') { this.S.settings.sound = !this.S.settings.sound; this.applySettings(); this.toast(this.S.settings.sound ? 'Suara aktif' : 'Suara mati', ''); }
      const m = /^Digit([1-8])$/.exec(e.code); if (m && !e.repeat) this.pressSlot(+m[1] - 1);
    });
    // deteksi perangkat masukan: sentuh <-> mouse
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') this.setInputMode(true);
      else if (e.pointerType === 'mouse') this.setInputMode(false);
    }, true);
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.started || this.modalOpen) return;
      initAudio();
      if (!this.touchUI && document.pointerLockElement !== this.canvas) { try { const r = this.canvas.requestPointerLock && this.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {} return; }
      if (e.button === 0) { this.fire = true; this.firePressed = true; }
      if (e.button === 2) this.interactReq = true;
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.fire = false; });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement !== this.canvas || this.modalOpen) return;
      const s = 0.0022 * this.S.settings.sens;
      this.player.yaw -= e.movementX * s; this.player.pitch = Math.max(-1.5, Math.min(1.5, this.player.pitch - e.movementY * s));
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement !== this.canvas && this.started && !this.modalOpen && !this.touchUI && !this.transition && !this.playerDead) this.ui.open('menu');
    });
    window.addEventListener('wheel', (e) => { if (this.started && !this.modalOpen) this.pressSlotDirect((this.slot + (e.deltaY > 0 ? 1 : 7)) % 8); }, { passive: true });
    window.addEventListener('blur', () => { this.keys = {}; this.fire = false; });
    // sentuh
    const joyEl = $('joy'), stick = $('stick');
    const inUi = (t) => t.closest && t.closest('#hotbar, .ibtn, #modal, .tb, #joy, #title, #death');
    window.addEventListener('touchstart', (e) => {
      if (!this.started) return;
      for (const t of e.changedTouches) {
        if (t.target.closest && t.target.closest('#joy')) { this.joy.id = t.identifier; this.updateJoy(t); }
        else if (!inUi(t.target) && this.look.id === null && !this.modalOpen) { this.look.id = t.identifier; this.look.x = t.clientX; this.look.y = t.clientY; }
      }
      if (!this.modalOpen && !inUi(e.target)) e.preventDefault();
      else if (!this.modalOpen && e.target.closest && e.target.closest('#joy')) e.preventDefault();
    }, { passive: false });
    window.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joy.id) this.updateJoy(t);
        else if (t.identifier === this.look.id) {
          const s = 0.0055 * this.S.settings.sens;
          this.player.yaw -= (t.clientX - this.look.x) * s; this.player.pitch = Math.max(-1.5, Math.min(1.5, this.player.pitch - (t.clientY - this.look.y) * s));
          this.look.x = t.clientX; this.look.y = t.clientY;
        }
      }
      if (!this.modalOpen) e.preventDefault();
    }, { passive: false });
    const endT = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joy.id) { this.joy.id = null; this.joy.x = this.joy.y = 0; stick.style.transform = ''; }
        if (t.identifier === this.look.id) this.look.id = null;
      }
    };
    window.addEventListener('touchend', endT); window.addEventListener('touchcancel', endT);
    const bind = (id, down, up) => {
      const el = $(id);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); initAudio(); el.classList.add('dn'); try { el.setPointerCapture(e.pointerId); } catch (_) {} down(); });
      const u = (e) => { el.classList.remove('dn'); up && up(); };
      el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('lostpointercapture', u);
    };
    bind('t-act', () => {
      this.firePressed = true;
      if (this.S.settings.tapMine) { this.setLatch(!this.touchLatch); } else this.touchFire = true;
    }, () => { if (!this.S.settings.tapMine) this.touchFire = false; });
    // cegah menu tekan-lama / gestur browser (mis. Vivaldi) membatalkan tombol yang ditahan
    ['t-act', 't-jump', 't-use'].forEach((id) => {
      const el = $(id);
      el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      el.addEventListener('contextmenu', (e) => e.preventDefault());
      el.addEventListener('selectstart', (e) => e.preventDefault());
      el.addEventListener('dragstart', (e) => e.preventDefault());
    });
    bind('t-jump', () => { this.jumpReq = 0.15; this.jumpHeld = true; }, () => { this.jumpHeld = false; });
    bind('t-use', () => { this.interactReq = true; });
    $('bt-bag').addEventListener('click', (e) => { e.currentTarget.blur(); if (this.started) this.ui.open('bag'); });
    $('bt-skill').addEventListener('click', (e) => { e.currentTarget.blur(); if (this.started) this.ui.open('skill'); });
    $('bt-menu').addEventListener('click', (e) => { e.currentTarget.blur(); if (this.started) this.ui.open('menu'); });
    $('death-ok').addEventListener('click', () => { $('death').classList.add('hide'); this.exitToSurface('death'); });
    window.addEventListener('beforeunload', () => { this.save(); this.akun.flush(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.save(); this.akun.flush(); } });
  }
  applyInputMode() {
    const t = this.touchUI;
    document.body.classList.toggle('kb', !t);
    if (this.started) $('touch').classList.toggle('hide', !t);
    $('how-kb').classList.toggle('hide', t); $('how-touch').classList.toggle('hide', !t);
    if (!t) this.setLatch(false);
  }
  setInputMode(t) { if (this.touchUI === t) return; this.touchUI = t; this.applyInputMode(); }
  setLatch(on) {
    this.touchLatch = !!on; this.touchFire = this.touchLatch;
    const b = $('t-act'); if (b) b.classList.toggle('on', this.touchLatch);
  }
  pressSlotDirect(i) { this.slot = i; this.mine = null; this.setHeld(); this.refreshHud(true); }
  updateJoy(t) {
    const r = $('joy').getBoundingClientRect(); if (r.width < 10) return; const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = t.clientX - cx, dy = t.clientY - cy; const m = Math.hypot(dx, dy), R = r.width * 0.4;
    if (m > R) { dx = dx / m * R; dy = dy / m * R; }
    this.joy.x = dx / R; this.joy.y = dy / R;
    $('stick').style.transform = `translate(${dx}px,${dy}px)`;
  }
  onModal(open) {
    this.modalOpen = open;
    if (!open && !this.started) { try { if (!this.touchUI) $('go-continue').focus({ preventScroll: true }); } catch (_) {} this.refreshTitle(); }
    if (open) { this.fire = false; this.keys = {}; this.setLatch(false); this.mine = null; if (document.pointerLockElement) document.exitPointerLock(); }

  }

  /* ---------- umpan balik ---------- */
  toast(text, kind) {
    const box = $('toasts'); const d = document.createElement('div'); d.textContent = text; if (kind) d.className = kind;
    box.appendChild(d); while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => d.remove(), 3400);
  }
  feed(text, color) {
    const box = $('feed'); const d = document.createElement('div'); d.textContent = text; d.style.color = color || '#fff';
    box.appendChild(d); while (box.children.length > 6) box.removeChild(box.firstChild);
    setTimeout(() => d.remove(), 2600);
  }
  floatText(x, y, z, text, color) {
    if (this.floats.length > 24) { const o = this.floats.shift(); o.el.remove(); }
    const el = document.createElement('div'); el.textContent = text; el.style.color = color || '#fff'; $('fl').appendChild(el);
    this.floats.push({ el, x, y, z, t: 0 });
  }
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); }
  save(urgent) {
    if (!this.started || this.akun.conflict) return; // saat memilih data akun, jangan menimpa salinan perangkat
    this.S.hp = Math.max(1, this.S.hp); St.saveState(this.S); this.akun.touch(urgent);
  }
  checkAch() { const n = St.achReady(this.S); const d = $('dot-skill'); }

  /* ---------- HUD ---------- */
  setBar(id, frac, text) {
    const el = $(id), i = el.firstElementChild, b = el.querySelector('b');
    const w = Math.max(0, Math.min(1, frac)) * 100 + '%'; if (i.style.width !== w) i.style.width = w;
    if (b && b.textContent !== text) b.textContent = text;
  }
  refreshHud(force) {
    const S = this.S, mhp = St.maxHp(S);
    this.setBar('b-hp', S.hp / mhp, '❤ ' + Math.ceil(S.hp) + '/' + mhp);
    const tank = LAMP.tank[S.lampLv];
    this.setBar('b-lamp', S.lamp / tank, '🔦 ' + Math.ceil(S.lamp) + 's');
    const cap = St.capacity(S), cnt = St.invCount(S);
    this.setBar('b-bag', cnt / cap, '🎒 ' + cnt + '/' + cap);
    this.setBar('b-xp', S.xp / xpNeed(S.lvl), 'Lv ' + S.lvl);
    const dp = this.inCave ? 'Tingkat ' + this.L + ' · ' + this.li.name : '🏠 Desa Penambang';
    if ($('depth').textContent !== dp) $('depth').textContent = dp;
    const mo = '🪙 ' + fmt(S.money) + (S.insured ? ' · 🛡️' : '');
    if ($('money').textContent !== mo) $('money').textContent = mo;
    SLOTS.forEach((s, i) => {
      const el = this.slotEls[i]; let off = false, count = '', dur = -1;
      if (s.kind === 'gear') {
        const g = S.gear[s.k]; if (!g) off = true; else { dur = g.dur / gearMaxDur(s.k, g.t, g.enc); if (g.dur <= 0) off = true; }
        if (s.k === 'bow') count = String(S.cons.arrow);
      } else { count = String(S.cons[s.k]); if (!S.cons[s.k]) off = true; }
      el.classList.toggle('sel', i === this.slot); el.classList.toggle('off', off);
      const sm = el.querySelector('small'); if (sm.textContent !== count) sm.textContent = count;
      const d = el.querySelector('.d'); d.style.display = dur >= 0 ? 'block' : 'none';
      if (dur >= 0) { const bar = d.firstElementChild; bar.style.width = Math.max(0, dur) * 100 + '%'; bar.style.background = dur > 0.5 ? '#58c860' : dur > 0.2 ? '#e8b84a' : '#e0483c'; }
    });
    const pts = S.skillPts; const dot = $('dot-skill'); dot.classList.toggle('hide', pts <= 0); dot.textContent = pts;
    const ico = SLOTS[this.slot].k === 'sword' ? '⚔️' : SLOTS[this.slot].k === 'bow' ? '🏹' : SLOTS[this.slot].kind === 'cons' ? '✋' : '⛏️';
    if ($('t-act').textContent !== ico) $('t-act').textContent = ico;
  }

  /* ---------- aksi pemain ---------- */
  eye() { const P = this.player; return { x: P.x, y: P.y + 1.62 + this.camOff, z: P.z }; }
  lookDir() { const P = this.player, c = Math.cos(P.pitch); return { x: -Math.sin(P.yaw) * c, y: Math.sin(P.pitch), z: -Math.cos(P.yaw) * c }; }

  hurtPlayer(dmg, sx, sz, opt = {}) {
    if (this.playerDead || this.transition) return;
    if (!opt.dot && this.invT > 0) return;
    const S = this.S, P = this.player;
    let red = 0; const ar = S.gear.armor;
    if (ar && ar.dur > 0 && !opt.pure) red = St.gearStat(S, 'armor');
    const fin = Math.max(1, dmg * (1 - red));
    S.hp -= fin;
    if (!opt.dot) {
      this.invT = 0.45;
      if (ar && ar.dur > 0 && !opt.pure && St.wear(S, 'armor', 1)) this.toast('Zirahmu rusak!', 'bad');
      const d = Math.hypot(P.x - sx, P.z - sz) || 1, kb = opt.kb !== undefined ? opt.kb : 6;
      P.vx += ((P.x - sx) / d) * kb; P.vz += ((P.z - sz) / d) * kb; P.vy = Math.max(P.vy, 4.5);
      this.sfx('hurt'); this.shake(0.3);
      if (this.recall > 0) { this.recall = 0; this.toast('Gulungan batal karena terserang!', 'bad'); }
    }
    const f = $('flash'); f.style.opacity = '1'; setTimeout(() => (f.style.opacity = '0'), 120);
    if (opt.poison) this.poison = { t: 3.5, dps: fin * 0.3 };
    this.regenT = 5;
    if (S.hp <= 0) this.die();
  }
  die() {
    if (this.playerDead) return;
    this.playerDead = true; this.fire = false; this.setLatch(false); this.mine = null;
    const S = this.S; this.sfx('die');
    const r = St.applyDeath(S); S.inCave = false; S.hp = 1; S.level = 1;
    let t = 'Kamu kehilangan <b>' + r.lost + '</b> barang bawaan' + (r.kept ? ' (asuransi menyelamatkan <b>' + r.kept + '</b>)' : '') + '.<br>Semua perbekalan hilang. Alat dan senjata kini <b>setengah awet</b>.';
    $('death-txt').innerHTML = t; $('death').classList.remove('hide'); try { $('death-ok').focus(); } catch (_) {}
    if (document.pointerLockElement) document.exitPointerLock();
    St.saveState(S); this.akun.touch(true);
  }
  useConsumable(k) {
    const S = this.S, P = this.player;
    if (S.cons[k] <= 0) { this.sfx('no'); this.toast('Kamu tidak punya ' + CONS[k].name, 'bad'); return; }
    if (k === 'potion') {
      const mhp = St.maxHp(S); if (S.hp >= mhp) { this.toast('HP sudah penuh', ''); return; }
      S.cons.potion--; S.hp = Math.min(mhp, S.hp + mhp * 0.5); this.sfx('drink'); this.feed('+HP', '#ff8080'); this.swingT = 1;
    } else if (k === 'oil') {
      const tank = LAMP.tank[S.lampLv]; if (S.lamp >= tank * 0.98) { this.toast('Lampu masih penuh', ''); return; }
      S.cons.oil--; S.lamp = Math.min(tank, S.lamp + tank * 0.6); this.sfx('drink'); this.feed('+Minyak', '#ffe070'); this.swingT = 1;
    } else if (k === 'scroll') { this.useScroll(); }
    else if (k === 'dynamite') {
      if (!this.inCave) { this.toast('Dinamit hanya dipakai di gua', ''); return; }
      S.cons.dynamite--; const e = this.eye(), d = this.lookDir();
      const mesh = M.createDynamiteMesh(); this.scene.add(mesh);
      this.dyn.push({ mesh, x: e.x + d.x * 0.6, y: e.y - 0.2, z: e.z + d.z * 0.6, vx: d.x * 13 + P.vx * 0.5, vy: d.y * 13 + 3.5, vz: d.z * 13 + P.vz * 0.5, hw: 0.12, h: 0.3, fuse: 1.7, onGround: false });
      this.swingT = 1; this.sfx('swing');
    }
    this.refreshHud(true);
  }
  useScroll() {
    const S = this.S;
    if (!this.inCave) { this.toast('Gulungan hanya dipakai di dalam gua', ''); return; }
    if (this.recall > 0) return;
    if (S.cons.scroll <= 0) { this.sfx('no'); this.toast('Kamu tidak punya Gulungan Pulang', 'bad'); return; }
    this.recall = 3; this.toast('Diam sebentar… gulungan bekerja', '');
  }

  findMob(range, arcDot, blockDist) {
    const e = this.eye(), d = this.lookDir(); let best = null, bd = 1e9;
    for (const m of this.mobs.list) {
      if (m.dead) continue;
      const cx = m.x - e.x, cy = m.y + m.h * 0.5 - e.y, cz = m.z - e.z, dist = Math.hypot(cx, cy, cz);
      if (dist > range + m.hw + 0.4) continue;
      const dot = (cx * d.x + cy * d.y + cz * d.z) / dist;
      const need = Math.min(arcDot, Math.cos(Math.min(1.2, Math.atan2(m.hw + 0.35, dist))));
      if (dot < need) continue;
      if (blockDist !== undefined && blockDist !== null && dist - m.hw > blockDist + 0.3) continue;
      if (dist < bd) { bd = dist; best = m; }
    }
    return best;
  }
  meleeHit(m, dmg, kb) {
    const P = this.player;
    this.mobs.damage(m, dmg, P.x, P.z, kb || 7);
    this.particles.burst(m.x, m.y + m.h * 0.6, m.z, 0xffffff, 4, 3, 0.3);
  }

  giveItem(key, n, pos) {
    const S = this.S, id = keyId(key), first = S.collection[id] === undefined;
    const add = St.addItem(S, key, n);
    if (add > 0) { this.sfx('pickup'); this.feed('+' + add + ' ' + itemName(key), hex(ITEMS[id].color === -1 ? 0xff80ff : ITEMS[id].color)); }
    if (first && add > 0) this.toast('✨ Barang baru di koleksi: ' + itemName(key), 'good');
    if (add < n) {
      if (performance.now() - this.bagMsgT > 2500) { this.toast('Tas penuh! Sisanya jatuh di tanah.', 'bad'); this.bagMsgT = performance.now(); }
      const p = pos || this.player;
      for (let i = 0; i < n - add; i++) this.spawnDrop(key, p.x + (Math.random() - 0.5) * 0.5, p.y + 0.5, p.z + (Math.random() - 0.5) * 0.5);
    }
  }
  spawnDrop(key, x, y, z) {
    const it = ITEMS[keyId(key)], mesh = M.createDropMesh(it.color); this.scene.add(mesh);
    this.drops.push({ mesh, key, x, y, z, vy: 3, vx: (Math.random() - 0.5) * 2, vz: (Math.random() - 0.5) * 2, t: 0, hw: 0.14, h: 0.28, onGround: false });
  }
  grade() { return this.li ? this.li.grade : 0; }

  breakBlock(x, y, z) {
    const w = this.world, id = w.get(x, y, z), S = this.S, P = this.player;
    w.set(x, y, z, 0);
    this.particles.burst(x + 0.5, y + 0.5, z + 0.5, blockColor(id), 9, 3.2, 0.7);
    this.sfx('break');
    S.stats.blocks++;
    const pr = blockProps(id, this.L);
    let xp = 1 + (pr.ore ? pr.ore.i * 2 : 0) + Math.floor(this.L / 5);
    if (pr.ore) {
      const key = 'o' + pr.ore.t + pr.ore.i + '@' + this.grade();
      let n = 1; if (Math.random() < St.luckBonus(S)) n = 2;
      this.giveItem(key, n, { x: x + 0.5, y: y + 0.3, z: z + 0.5 });
    }
    if (id === B.CRUMBLE) this.sfx('crumble');
    if (St.addXP(S, xp)) { this.sfx('levelup'); this.toast('Naik level! Poin skill +' + 1 + ' (tekan K)', 'good'); }
  }
  wearTool(kind, n = 1) {
    const S = this.S;
    if (St.wear(S, kind, n)) { this.toast(gearName(kind, S.gear[kind].t) + ' rusak! Perbaiki di Bengkel.', 'bad'); this.heldKey = ''; this.setHeld(); }
  }

  explode(x, y, z) {
    const S = this.S, r = 2.6, w = this.world;
    this.sfx('explode'); this.shake(0.7); this.particles.burst(x, y, z, 0xffa030, 40, 8, 0.8); this.particles.burst(x, y, z, 0x555555, 25, 5, 0.9); this.rings.add(x, y - 0.3, z, r + 1, 0xffc060, 0.4);
    const R = Math.ceil(r);
    for (let yy = -R; yy <= R; yy++) for (let zz = -R; zz <= R; zz++) for (let xx = -R; xx <= R; xx++) {
      if (xx * xx + yy * yy + zz * zz > r * r) continue;
      const bx = Math.floor(x) + xx, by = Math.floor(y) + yy, bz = Math.floor(z) + zz, id = w.get(bx, by, bz);
      if (!id || id === B.BEDROCK || id === B.STAIRS_DOWN || id === B.STAIRS_UP || id === B.LIFT || id === B.CHEST || id === B.LAVA) continue;
      if (bx <= 0 || bz <= 0 || by <= 0 || bx >= w.sx - 1 || bz >= w.sz - 1 || by >= w.sy - 1) continue;
      this.breakBlock(bx, by, bz);
    }
    this.mobs.damageArea(x, y, z, r + 0.8, 70 + 7 * this.L);
    const P = this.player; if (Math.hypot(P.x - x, P.y + 0.9 - y, P.z - z) < r + 1.0) this.hurtPlayer(30 + 4 * this.L, x, z, { kb: 10 });
  }

  openChest(r) {
    const S = this.S, t = this.theme, g = this.grade();
    this.world.set(r.x, r.y, r.z, 0); this.sfx('chest'); this.particles.burst(r.x + 0.5, r.y + 0.6, r.z + 0.5, 0xffd23a, 20, 4, 0.9);
    const n = 3 + Math.floor(Math.random() * 3);
    const wts = [17, 9, 5, 1.5], idx = [2, 3, 4, 5], tot = wts.reduce((a, b) => a + b, 0);
    for (let k = 0; k < n; k++) {
      let rr = Math.random() * tot, j = 0; while (j < 3 && rr > wts[j]) { rr -= wts[j]; j++; }
      this.giveItem('o' + t + idx[j] + '@' + g, 1 + Math.floor(Math.random() * 2), { x: r.x + 0.5, y: r.y + 0.5, z: r.z + 0.5 });
    }
    if (Math.random() < 0.45) this.giveItem('r' + t + '@' + g, 1, { x: r.x + 0.5, y: r.y + 0.5, z: r.z + 0.5 });
    if (Math.random() < 0.5) { St.addCons(S, 'potion', 1); this.feed('+1 Ramuan', '#ff8080'); }
    if (Math.random() < 0.5) { St.addCons(S, 'arrow', 8); this.feed('+8 Panah', '#ddd'); }
    this.toast('📦 Peti harta terbuka!', 'good');
  }

  onMobKilled(m) {
    const S = this.S, g = this.grade();
    St.onKill(S, m.type === 'boss' ? 'boss' : m.type);
    const sc = 1 + 0.1 * (this.L - 1);
    if (St.addXP(S, Math.round(m.st.xp * sc))) { this.sfx('levelup'); this.toast('Naik level! Poin skill +1 (tekan K)', 'good'); }
    const pos = { x: m.x, y: m.y + 0.4, z: m.z };
    if (m.isBoss) {
      S.stats.bosses++; S.bossDone[this.L] = true;
      const k = Math.floor(this.L / 10); S.checkpoints = Math.max(S.checkpoints, k);
      this.giveItem('b' + this.theme + '@' + g, 1, pos); this.giveItem('r' + this.theme + '@' + g, 1, pos);
      for (let i = 0; i < 3; i++) this.giveItem('o' + this.theme + (3 + Math.floor(Math.random() * 3)) + '@' + g, 1 + Math.floor(Math.random() * 2), pos);
      this.world.set(this.info.stairsDown.x, this.info.stairsDown.y, this.info.stairsDown.z, B.STAIRS_DOWN);
      this.sfx('win'); this.toast('🏆 ' + m.name + ' dikalahkan! Tangga terbuka & lift ke tingkat ' + (this.L + 1) + ' dibuka.', 'big');
      St.addXP(S, 200);
      return;
    }
    if (m.minion && Math.random() < 0.7) return;
    const ki = MOB_TYPES.indexOf(m.type);
    if (Math.random() < 0.55 + St.luckBonus(S)) this.giveItem('m' + this.theme + ki + '@' + g, 1, pos);
    if (Math.random() < 0.07) { if (St.addCons(S, 'potion', 1)) this.feed('+1 Ramuan', '#ff8080'); }
    if (m.type === 'archer' && Math.random() < 0.3) { if (St.addCons(S, 'arrow', 4)) this.feed('+4 Panah', '#ddd'); }
  }

  /* ---------- pembaruan ---------- */
  loop(now) {
    requestAnimationFrame(this.loop);
    let dt = (now - this.last) / 1000; this.last = now; if (dt > 0.05) dt = 0.05; if (dt <= 0) return;
    this.timeAcc += dt;
    try { if (this.started) { this.update(dt); this.akun.tick(dt); } this.render(dt); } catch (e) { console.error(e); if (!this._err) { this._err = true; this.toast('Kesalahan: ' + e.message, 'bad'); } }
  }
  update(dt) {
    const S = this.S;
    if (this.world) this.world.flush();
    this.updateFloats(dt);
    if (this.transition || this.modalOpen) { this.updateNPC(dt); return; }
    this.particles.update(dt); this.rings.update(dt);
    if (!this.playerDead) {
      this.updatePlayer(dt);
      this.updateTargeting(dt);
      this.updateAction(dt);
    }
    if (this.inCave) {
      this.mobs.update(dt);
      this.updateHazards(dt);
      this.updateDrops(dt); this.updateDyn(dt);
      this.updateGas(dt);
    } else { this.updateNPC(dt); S.hp = St.maxHp(S); S.lamp = LAMP.tank[S.lampLv]; }
    this.updateFollowers(dt);
    this.invT -= dt;
    this.regenT -= dt;
    if (this.inCave && this.regenT <= 0 && S.hp < St.maxHp(S) && !this.playerDead) S.hp = Math.min(St.maxHp(S), S.hp + St.maxHp(S) * 0.006 * dt * 10);
    this.saveT += dt; if (this.saveT > 8) { this.saveT = 0; this.save(); }
    this.updateHudDynamic(dt);
    this.updateInteractables(dt);
  }

  updatePlayer(dt) {
    const P = this.player, k = this.keys, w = this.world;
    let f = 0, s = 0;
    if (k.KeyW) f += 1; if (k.KeyS) f -= 1; if (k.KeyA) s -= 1; if (k.KeyD) s += 1;
    const ls = this.S.settings.sens;
    if (k.ArrowLeft) P.yaw += 2.3 * ls * dt; if (k.ArrowRight) P.yaw -= 2.3 * ls * dt;
    if (k.ArrowUp) P.pitch = Math.min(1.5, P.pitch + 1.7 * ls * dt); if (k.ArrowDown) P.pitch = Math.max(-1.5, P.pitch - 1.7 * ls * dt);
    if (Number.isFinite(this.joy.x) && Number.isFinite(this.joy.y)) { f += -this.joy.y; s += this.joy.x; }
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const sp = (this.inCave ? 4.7 : 5.6) * (this.recall > 0 ? 0.0 : 1);
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    const tx = (fx * f + rx * s) * sp, tz = (fz * f + rz * s) * sp;
    const kk = 1 - Math.exp(-(P.onGround ? 16 : 4.5) * dt);
    P.vx += (tx - P.vx) * kk; P.vz += (tz - P.vz) * kk;
    if (Math.hypot(tx, tz) > 0.5) { this.lastDir.x = tx; this.lastDir.z = tz; }
    this.jumpReq -= dt;
    if ((this.jumpReq > 0 || this.jumpHeld || k.Space) && P.onGround) { P.vy = 8.7; this.jumpReq = 0; P.onGround = false; }
    P.vy = Math.max(-35, P.vy - 28 * dt);
    if (this.recall > 0 && (f !== 0 || s !== 0)) { this.recall = 0; this.toast('Gulungan batal karena bergerak', 'bad'); }
    w.move(P, dt, true);
    if (P.stepped) this.camOff -= P.stepped;
    this.camOff += (0 - this.camOff) * Math.min(1, dt * 14);
    // jatuh
    if (!P.onGround) { this.wasAir = true; this.fallPeak = Math.max(this.fallPeak, P.y); }
    else { if (this.wasAir && this.inCave) { const d = this.fallPeak - P.y; if (d > 4.3) this.hurtPlayer((d - 3.5) * 7, P.x, P.z, { pure: true, dot: false, kb: 0 }); } this.wasAir = false; this.fallPeak = P.y; }
    if (this.playerBad()) this.unstick(false);
    // gulungan
    if (this.recall > 0) {
      this.recall -= dt; const bar = $('recall'); bar.classList.remove('hide'); bar.querySelector('i').style.width = (1 - this.recall / 3) * 100 + '%';
      if (this.recall <= 0) { this.recall = 0; bar.classList.add('hide'); this.S.cons.scroll--; this.exitToSurface('scroll'); }
    } else $('recall').classList.add('hide');
  }

  // Pengaman: jika pemain tertanam di blok / keluar peta / koordinat rusak, pindahkan ke tempat aman.
  playerBad() {
    const P = this.player, w = this.world;
    if (!(Number.isFinite(P.x) && Number.isFinite(P.y) && Number.isFinite(P.z))) return true;
    if (P.x < 0.25 || P.z < 0.25 || P.x > w.sx - 0.25 || P.z > w.sz - 0.25 || P.y < -2 || P.y > w.sy + 2) return true;
    return w.boxHits(P.x, P.y, P.z, P.hw, P.h);
  }
  unstick(manual) {
    const P = this.player, w = this.world;
    const free = (x, y, z) => !w.boxHits(x, y, z, P.hw, P.h) && w.isSolid(Math.floor(x), Math.floor(y - 0.5), Math.floor(z)) && !w.inLava(x, y, z, P.hw, P.h);
    let found = null;
    if (Number.isFinite(P.x) && Number.isFinite(P.y) && Number.isFinite(P.z)) {
      const cx = Math.floor(P.x), cy = Math.floor(P.y), cz = Math.floor(P.z);
      let bd = 1e9;
      for (let r = 1; r <= 8 && !found; r++) {
        for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
          const x = cx + dx + 0.5, y = cy + dy, z = cz + dz + 0.5;
          if (x < 1 || z < 1 || x > w.sx - 1 || z > w.sz - 1 || y < 1 || y > w.sy - 3) continue;
          if (!free(x, y, z)) continue;
          const d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; found = { x, y, z }; }
        }
      }
    }
    if (!found) {
      if (this.inCave && this.info) found = { x: this.info.spawnUp.x, y: this.info.spawnUp.y, z: this.info.spawnUp.z };
      else found = { x: this.surf.info.caveSpawn.x, y: this.surf.info.caveSpawn.y, z: this.surf.info.caveSpawn.z };
    }
    Object.assign(P, { x: found.x, y: found.y, z: found.z, vx: 0, vy: 0, vz: 0, onGround: false });
    this.fallPeak = P.y; this.wasAir = false; this.camOff = 0;
    if (this.petObj) { Object.assign(this.petObj, { x: P.x, y: P.y + 0.5, z: P.z, vx: 0, vy: 0, vz: 0 }); }
    if (this.cartObj) { this.cartObj.x = P.x; this.cartObj.y = P.y; this.cartObj.z = P.z; }
    this.toast(manual ? 'Kamu dipindahkan ke tempat aman.' : 'Kamu tersangkut, dipindahkan ke tempat aman.', manual ? '' : 'bad');
  }

  updateTargeting() {
    const e = this.eye(), d = this.lookDir();
    this.ray = this.world.raycast(e.x, e.y, e.z, d.x, d.y, d.z, 5.2);
    const r = this.ray;
    if (r) {
      this.outline.visible = true; this.outline.position.set(r.x + 0.5, r.y + 0.5, r.z + 0.5);
      const pr = blockProps(r.id, this.L);
      const tg = $('target'); tg.classList.remove('hide');
      let nm = pr.name; if (pr.ore) { const need = pr.tier; const have = this.toolTier(); nm = pr.name + (need > have ? ' (butuh ' + TIER_NAMES[need - 1] + ')' : ''); tg.style.color = need > have ? '#ff8a7a' : '#fff'; } else tg.style.color = '#fff';
      if ($('target-name').textContent !== nm) $('target-name').textContent = nm;
    } else { this.outline.visible = false; $('target').classList.add('hide'); this.crack.visible = false; }
  }
  toolTier() { const S = this.S, k = SLOTS[this.slot].k; const g = (k === 'pick' || k === 'bor') ? S.gear[k] : (S.gear.bor && S.gear.bor.dur > 0 ? S.gear.bor : S.gear.pick); return g && g.dur > 0 ? g.t : 0; }

  updateAction(dt) {
    const S = this.S, sl = SLOTS[this.slot], P = this.player;
    const fire = this.fire || this.touchFire || !!this.keys.KeyF || !!this.keys.KeyJ, press = this.firePressed; this.firePressed = false;
    this.cd -= dt; this.swingT = Math.max(0, this.swingT - dt * 2.6);
    const r = this.ray, e = this.eye(), d = this.lookDir();
    const blockDist = r ? r.dist : 99;
    let mining = false;
    if (this.interactReq) { this.interactReq = false; this.interact(); }
    if (sl.k === 'pick' || sl.k === 'bor') {
      if (fire && this.cd <= 0) {
        const mob = this.findMob(2.7, 0.8, blockDist);
        if (mob) {
          const g = S.gear[sl.k], dmg = (3 + (g && g.dur > 0 ? g.t * 2 : 0)) * St.dmgMult(S);
          this.meleeHit(mob, dmg, 6); this.cd = 0.55; this.swingT = 1; this.sfx('swing'); if (g && g.dur > 0 && Math.random() < 0.5) this.wearTool(sl.k, 1);
          return;
        }
      }
      if (fire && r && this.world.mutable) {
        const pr = blockProps(r.id, this.L);
        const g = S.gear[sl.k], usable = g && g.dur > 0;
        const tier = usable ? g.t : 0, speed = usable ? St.gearStat(S, sl.k) : 0.45 * St.mineSpeedMult(S);
        if (pr.hard !== Infinity && pr.tier <= tier) {
          if (!this.mine || this.mine.x !== r.x || this.mine.y !== r.y || this.mine.z !== r.z) this.mine = { x: r.x, y: r.y, z: r.z, p: 0, t: 0 };
          this.mine.p += dt * speed / (pr.hard * (1 + 0.03 * (this.L - 1)));
          this.mine.t -= dt; mining = true;
          if (this.mine.t <= 0) { this.mine.t = 0.17; this.sfx('mine'); this.particles.burst(r.x + 0.5 + r.nx * 0.5, r.y + 0.5 + r.ny * 0.5, r.z + 0.5 + r.nz * 0.5, blockColor(r.id), 2, 2, 0.35); this.swingT = 1; }
          this.crack.visible = true; this.crack.position.set(r.x + 0.5, r.y + 0.5, r.z + 0.5); this.crack.material.opacity = Math.min(0.7, this.mine.p * 0.7);
          const tb = $('target').querySelector('i'); tb.style.width = Math.min(100, this.mine.p * 100) + '%';
          if (this.mine.p >= 1) {
            this.mine = null; this.crack.visible = false;
            if (sl.k === 'bor') {
              for (let kx = 0; kx < 3; kx++) {
                const bx = r.x - r.nx * kx, by = r.y - r.ny * kx, bz = r.z - r.nz * kx, id = this.world.get(bx, by, bz);
                if (!id) continue; const p2 = blockProps(id, this.L);
                if (p2.hard === Infinity || p2.tier > tier) break;
                this.breakBlock(bx, by, bz);
              }
              this.wearTool('bor', 1);
            } else { this.breakBlock(r.x, r.y, r.z); this.wearTool('pick', 1); }
            this.refreshHud(true);
          }
        } else if (fire && press) { this.sfx('no'); }
      }
    } else if (sl.k === 'sword') {
      if (fire && this.cd <= 0) {
        this.cd = 0.45; this.swingT = 1; this.sfx('swing');
        const g = S.gear.sword, usable = g && g.dur > 0;
        const mob = this.findMob(3.1, 0.8, null);
        if (mob) {
          let dmg = usable ? St.gearStat(S, 'sword') : 3 * St.dmgMult(S); if (Math.random() < 0.12) { dmg *= 1.6; this.floatText(mob.x, mob.y + mob.h + 0.8, mob.z, 'KRITIS!', '#ff9040'); }
          this.meleeHit(mob, dmg, 8); if (usable) this.wearTool('sword', 1);
        }
      }
    } else if (sl.k === 'bow') {
      if (fire && this.cd <= 0) {
        const g = S.gear.bow;
        if (!g || g.dur <= 0) { if (press) { this.sfx('no'); this.toast(g ? 'Busurmu rusak!' : 'Kamu belum punya busur (Toko Peralatan)', 'bad'); } }
        else if (S.cons.arrow <= 0) { if (press) { this.sfx('no'); this.toast('Panah habis!', 'bad'); } }
        else {
          this.cd = 0.65; this.swingT = 1; S.cons.arrow--; this.sfx('bow');
          const sp = 32; this.mobs.shoot('arrow', e.x + d.x * 0.5, e.y - 0.15, e.z + d.z * 0.5, d.x * sp + P.vx * 0.3, d.y * sp, d.z * sp + P.vz * 0.3, St.gearStat(S, 'bow'), true);
          this.wearTool('bow', 1); this.refreshHud(true);
        }
      }
    } else if (sl.kind === 'cons') {
      if (press && this.cd <= 0) { this.cd = 0.4; this.useConsumable(sl.k); }
    }
    if (!mining) { if (this.mine) { this.mine.p = Math.max(0, this.mine.p - dt * 0.8); if (this.mine.p <= 0) this.mine = null; } if (!this.mine) { this.crack.visible = false; $('target').querySelector('i').style.width = '0%'; } else if (r) { this.crack.material.opacity = Math.min(0.7, this.mine.p * 0.7); } }
  }

  interact() {
    const r = this.ray, S = this.player;
    if (this.inCave) {
      if (!r || r.dist > 4.4) return;
      switch (r.id) {
        case B.CHEST: this.openChest(r); break;
        case B.STAIRS_DOWN: this.sfx('stairs'); this.enterCave(this.L + 1, 'down'); break;
        case B.STAIRS_UP: this.sfx('stairs'); if (this.L === 1) this.exitToSurface('stairs'); else this.enterCave(this.L - 1, 'up'); break;
        case B.LIFT: this.sfx('stairs'); this.exitToSurface('lift'); break;
      }
    } else {
      const n = this.nearNPC();
      if (n) { this.fire = false; this.sfx('ui'); this.ui.open(n.id); return; }
      if (r && r.id === B.STAIRS_DOWN && r.dist < 4.4) { this.sfx('stairs'); this.enterCave(1, 'surface'); }
    }
  }
  nearNPC() {
    const P = this.player; let best = null, bd = 5.2;
    for (const n of this.surf.npcs) { const d = Math.hypot(n.x - P.x, n.z - P.z); if (d < bd && Math.abs(n.y - P.y) < 3) { bd = d; best = n; } }
    return best;
  }
  updateInteractables() {
    let text = null;
    if (this.inCave) {
      const r = this.ray;
      if (r && r.dist <= 4.4) {
        if (r.id === B.CHEST) text = 'Buka peti harta';
        else if (r.id === B.STAIRS_DOWN) text = 'Turun ke tingkat ' + (this.L + 1);
        else if (r.id === B.STAIRS_UP) text = this.L === 1 ? 'Naik ke desa' : 'Naik ke tingkat ' + (this.L - 1);
        else if (r.id === B.LIFT) text = 'Naik lift ke desa';
      }
    } else {
      const n = this.nearNPC();
      if (n) text = 'Bicara dengan ' + n.name + ' — ' + n.title;
      else if (this.ray && this.ray.id === B.STAIRS_DOWN && this.ray.dist < 4.4) text = 'Masuk ke gua';
    }
    const el = $('prompt'), ub = $('t-use');
    if (text) {
      const t = (this.touchUI ? '' : '[E] ') + text; if (el.textContent !== t) el.textContent = t; el.classList.remove('hide'); ub.classList.remove('hide');
    } else { el.classList.add('hide'); ub.classList.add('hide'); }
  }

  updateHazards(dt) {
    const S = this.S, P = this.player, w = this.world;
    this.hazT -= dt;
    // lava
    const inLava = w.inLava(P.x, P.y, P.z, 0.28, 1.8);
    $('lavaov').style.opacity = inLava ? '1' : '0';
    if (inLava && this.hazT <= 0) { this.hazT = 0.3; this.hurtPlayer((14 + this.L * 0.7) * 0.3, P.x, P.z, { dot: true, pure: true }); this.particles.burst(P.x, P.y + 0.3, P.z, 0xff7020, 4, 3, 0.4); }
    // gas
    let inGas = false;
    for (const g of this.info.gas) if (Math.hypot(P.x - g.x, (P.y + 1 - g.y) * 1.2, P.z - g.z) < g.r) { inGas = true; break; }
    $('gasov').style.opacity = inGas || this.poison ? '1' : '0';
    if (inGas) this.poison = { t: 2.5, dps: 4 + this.L * 0.3 };
    if (this.poison) {
      this.poison.t -= dt;
      this.poison.tick = (this.poison.tick || 0) - dt;
      if (this.poison.tick <= 0) { this.poison.tick = 0.5; this.hurtPlayer(this.poison.dps * 0.5, P.x, P.z, { dot: true, pure: true }); }
      if (this.poison.t <= 0) this.poison = null;
    }
    // batu rapuh
    const bx = Math.floor(P.x), bz = Math.floor(P.z), by = Math.floor(P.y - 0.2);
    if (P.onGround && w.get(bx, by, bz) === B.CRUMBLE) {
      this.crumbleT += dt;
      if (Math.random() < dt * 8) this.particles.burst(bx + 0.5, by + 1, bz + 0.5, 0xa89870, 1, 1.5, 0.5);
      if (this.crumbleT > 0.6) {
        this.crumbleT = 0; this.sfx('crumble'); this.shake(0.25);
        for (let dy = 0; dy < 2; dy++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const id = w.get(bx + dx, by - dy, bz + dz);
          if ((dy === 0 && id === B.CRUMBLE) || (dx === 0 && dz === 0 && dy > 0 && isStone(id))) { w.set(bx + dx, by - dy, bz + dz, 0); this.particles.burst(bx + dx + 0.5, by - dy + 0.5, bz + dz + 0.5, 0xa89870, 6, 2.5); }
        }
      }
    } else this.crumbleT = 0;
    // lampu
    S.lamp = Math.max(0, S.lamp - dt);
    if (S.lamp <= 60 && S.lamp > 59 && this.lampWarn !== 1) { this.lampWarn = 1; this.toast('🔦 Minyak lampu tinggal 1 menit!', 'bad'); }
    if (S.lamp <= 0 && this.lampWarn !== 2) { this.lampWarn = 2; this.toast('🔦 Lampu padam! Pakai Botol Minyak atau pulang.', 'bad'); }
    if (S.lamp > 70) this.lampWarn = 0;
    // pemandu
    const gd = $('guide');
    if (S.settings.arrow && this.info.stairsDown && (!this.info.boss || S.bossDone[this.L] || this.world.get(this.info.stairsDown.x, this.info.stairsDown.y, this.info.stairsDown.z) === B.STAIRS_DOWN)) {
      const tx = this.info.stairsDown.x + 0.5 - P.x, tz = this.info.stairsDown.z + 0.5 - P.z;
      const a = tx * -Math.sin(P.yaw) + tz * -Math.cos(P.yaw), b = tx * Math.cos(P.yaw) + tz * -Math.sin(P.yaw);
      $('guide-arrow').style.transform = `rotate(${Math.atan2(b, a) - Math.PI / 2}rad)`;
      $('guide-txt').textContent = 'Tangga ↓ ' + Math.round(Math.hypot(tx, tz, this.info.stairsDown.y - P.y)) + ' m';
      gd.classList.remove('hide');
    } else gd.classList.add('hide');
    // bos
    const bs = this.mobs.boss, bel = $('boss');
    if (bs && !bs.dead) { bel.classList.remove('hide'); $('boss-name').textContent = bs.name; bel.querySelector('i').style.width = Math.max(0, bs.hp / bs.maxHp) * 100 + '%'; }
    else bel.classList.add('hide');
  }
  updateGas(dt) {
    for (const g of this.gasPts) { g.pts.rotation.y += dt * 0.25; g.pts.position.y = g.z.y + Math.sin(this.timeAcc * 1.2 + g.z.x) * 0.15; }
  }
  updateDrops(dt) {
    const P = this.player, w = this.world, S = this.S;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; d.t += dt;
      d.vy -= 22 * dt; w.move(d, dt, false); d.vx *= Math.exp(-3 * dt); d.vz *= Math.exp(-3 * dt);
      d.mesh.position.set(d.x, d.y + 0.2 + Math.sin(d.t * 3) * 0.05, d.z); d.mesh.rotation.y += dt * 2.5;
      if (d.t > 0.6 && Math.hypot(P.x - d.x, P.y + 0.8 - d.y, P.z - d.z) < 1.7 && St.invCount(S) < St.capacity(S)) {
        const key = d.key; St.addItem(S, key, 1); this.sfx('pickup'); this.feed('+1 ' + itemName(key), '#fff');
        this.scene.remove(d.mesh); this.drops.splice(i, 1);
      }
    }
  }
  updateDyn(dt) {
    for (let i = this.dyn.length - 1; i >= 0; i--) {
      const d = this.dyn[i]; d.fuse -= dt; d.vy -= 22 * dt;
      this.world.move(d, dt, false); if (d.onGround) { d.vx *= Math.exp(-6 * dt); d.vz *= Math.exp(-6 * dt); }
      d.mesh.position.set(d.x, d.y + 0.15, d.z); d.mesh.rotation.x += dt * 6; d.mesh.rotation.z += dt * 4;
      if (Math.random() < dt * 20) this.particles.burst(d.x, d.y + 0.4, d.z, 0xffc040, 1, 1, 0.3);
      if (d.fuse <= 0) { this.scene.remove(d.mesh); this.dyn.splice(i, 1); this.explode(d.x, d.y + 0.15, d.z); }
    }
  }
  updateNPC(dt) {
    const P = this.player;
    for (const n of this.surf.npcs) {
      const dx = P.x - n.x, dz = P.z - n.z, d = Math.hypot(dx, dz);
      const ty = d < 9 ? Math.atan2(dx, dz) : n.baseYaw;
      let df = ty - n.yaw; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2;
      n.yaw += df * Math.min(1, dt * 5); n.group.rotation.y = n.yaw;
      n.rig.anim(this.timeAcc, 0, 0);
    }
    this.surf.clouds.children.forEach((c) => { c.position.x += dt * 1.2; if (c.position.x > 110) c.position.x = -50; });
  }
  updateFollowers(dt) {
    const P = this.player, w = this.world, S = this.S;
    const c = this.cartObj;
    if (c) {
      const dl = Math.hypot(this.lastDir.x, this.lastDir.z) || 1;
      const tx = P.x - (this.lastDir.x / dl) * 2.1, tz = P.z - (this.lastDir.z / dl) * 2.1;
      c.x += (tx - c.x) * Math.min(1, dt * 6); c.z += (tz - c.z) * Math.min(1, dt * 6);
      let gy = Math.floor(P.y + 1.2); while (gy > 0 && !w.isSolid(Math.floor(c.x), gy - 1, Math.floor(c.z))) gy--;
      if (w.isSolid(Math.floor(c.x), gy, Math.floor(c.z))) { c.x = P.x; c.z = P.z; gy = Math.floor(P.y); }
      c.y += (gy - c.y) * Math.min(1, dt * 10);
      c.group.position.set(c.x, c.y, c.z); c.group.rotation.y = Math.atan2(this.lastDir.x, this.lastDir.z);
    }
    const p = this.petObj;
    if (p) {
      p.t += dt; p.bite -= dt;
      let tx = P.x - Math.sin(P.yaw + 0.8) * 1.8, tz = P.z - Math.cos(P.yaw + 0.8) * 1.8;
      let target = null;
      if (p.kind === 'serigala' && this.inCave) {
        let bd = 8; for (const m of this.mobs.list) { if (m.dead) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd && Math.hypot(m.x - P.x, m.z - P.z) < 12) { bd = d; target = m; } }
        if (target) { tx = target.x; tz = target.z; if (bd < 1.6 && p.bite <= 0) { p.bite = 1.1; this.mobs.damage(target, (14 + 3 * this.L) * (1 + 0.1 * (S.stars || 0)), p.x, p.z, 5); } }
      }
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
      const near = target ? 1.1 : 1.2;
      if (d > 20) { p.x = P.x; p.y = P.y + 0.5; p.z = P.z; p.vy = 0; }
      const sp = d > near ? Math.min(7.5, 2.2 + d * 1.6) : 0;
      p.vx += ((dx / (d || 1)) * sp - p.vx) * Math.min(1, dt * 8); p.vz += ((dz / (d || 1)) * sp - p.vz) * Math.min(1, dt * 8);
      p.vy = Math.max(-30, p.vy - 26 * dt); w.move(p, dt, true);
      if ((p.hitX || p.hitZ) && p.onGround) p.vy = 7;
      if (Math.hypot(p.vx, p.vz) > 0.3) p.yaw += (Math.atan2(p.vx, p.vz) - p.yaw) * Math.min(1, dt * 8);
      p.group.position.set(p.x, p.y, p.z); p.group.rotation.y = p.yaw;
      p.rig.anim(p.t, Math.min(1, Math.hypot(p.vx, p.vz) / 3));
      // tikus penunjuk bijih
      if (p.kind === 'tikus' && this.inCave) {
        p.scan = (p.scan || 0) - dt;
        if (p.scan <= 0) {
          p.scan = 1.0; let best = null, bd = 1e9; const R = 13;
          for (let y = Math.max(1, Math.floor(P.y - R)); y <= P.y + R; y++) for (let z = Math.floor(P.z - R); z <= P.z + R; z++) for (let x = Math.floor(P.x - R); x <= P.x + R; x++) {
            const id = w.get(x, y, z); if (!isOre(id)) continue; const o = oreInfo(id); if (o.i < 3) continue;
            const dd = (x - P.x) ** 2 + (y - P.y) ** 2 + (z - P.z) ** 2; if (dd < bd) { bd = dd; best = { x, y, z }; }
          }
          this.sparkle = best;
        }
      }
    }
    const sm = this.sparkleMesh;
    if (this.petObj && this.petObj.kind === 'tikus' && this.sparkle && this.inCave && w.get(this.sparkle.x, this.sparkle.y, this.sparkle.z) !== 0) {
      sm.visible = true; sm.position.set(this.sparkle.x + 0.5, this.sparkle.y + 0.5, this.sparkle.z + 0.5); sm.material.opacity = 0.25 + 0.2 * Math.sin(this.timeAcc * 6);
    } else sm.visible = false;
  }
  updateFloats(dt) {
    const W = window.innerWidth, H = window.innerHeight, v = new THREE.Vector3();
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i]; f.t += dt;
      if (f.t > 0.9) { f.el.remove(); this.floats.splice(i, 1); continue; }
      v.set(f.x, f.y + f.t * 0.9, f.z).project(this.camera);
      if (v.z > 1) { f.el.style.display = 'none'; continue; }
      f.el.style.display = 'block'; f.el.style.left = (v.x * 0.5 + 0.5) * W + 'px'; f.el.style.top = (-v.y * 0.5 + 0.5) * H + 'px'; f.el.style.opacity = String(1 - f.t / 0.9);
    }
  }
  updateHudDynamic(dt) {
    this.hudT = (this.hudT || 0) - dt; if (this.hudT <= 0) { this.hudT = 0.1; this.refreshHud(false); }
    this.achT = (this.achT || 0) - dt;
    if (this.achT <= 0) {
      this.achT = 2; this.achSeen = this.achSeen || new Set(this.S.ach ? Object.keys(this.S.ach) : []);
      for (const a of ACHIEVEMENTS) if (!this.achSeen.has(a.id) && St.achProgress(this.S, a) >= a.goal) { this.achSeen.add(a.id); this.toast('🏅 Pencapaian: ' + a.name + ' — ambil hadiah di Balai Misi', 'good'); }
    }
  }

  /* ---------- gambar ---------- */
  render(dt) {
    const P = this.player, cam = this.camera;
    const e = this.eye();
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 2.5);
    const sh = this.shakeAmt * 0.12;
    cam.position.set(e.x + (Math.random() - 0.5) * sh, e.y + (Math.random() - 0.5) * sh, e.z + (Math.random() - 0.5) * sh);
    cam.rotation.set(P.pitch, P.yaw, 0);
    if (this.started && this.scene.fog && this.inCave) {
      const S = this.S, target = S.lamp > 0 ? LAMP.radius[S.lampLv] : 3.2;
      this.fogFar += (target - this.fogFar) * Math.min(1, dt * 3);
      this.scene.fog.far = this.fogFar; this.scene.fog.near = Math.min(2, this.fogFar * 0.12);
      if (S.lamp > 0 && S.lamp < 45) this.scene.fog.far *= 0.75 + 0.25 * Math.abs(Math.sin(this.timeAcc * 4));
    }
    // tangan
    if (this.heldMesh) {
      const t = this.swingT, bob = Math.sin(this.timeAcc * 8) * Math.min(1, Math.hypot(P.vx, P.vz) / 4) * 0.015;
      const sw = Math.sin(t * Math.PI);
      this.hand.position.set(0.42 - sw * 0.1, -0.38 + bob - sw * 0.05, -0.7 - sw * 0.1);
      this.hand.rotation.set(-sw * 1.1, -0.3 + sw * 0.2, -0.25 + sw * 0.5);
      this.heldMesh.rotation.set(0, 0, 0);
    }
    this.renderer.render(this.scene, cam);
  }
}

window.__game = new Game();
