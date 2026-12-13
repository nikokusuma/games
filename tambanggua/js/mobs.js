// Musuh, bos, dan proyektil: kecerdasan buatan sederhana + pertarungan.
import * as THREE from 'three';
import { MOB_STATS, THEMES, mobScale, bossName, MOB_TYPES } from './data.js';
import { createMobModel, setFlash, createArrowMesh, createOrbMesh } from './models.js';

const GRAV = 26;
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class MobSystem {
  constructor(G) {
    this.G = G; this.list = []; this.proj = []; this.boss = null;
    this.group = new THREE.Group(); G.scene.add(this.group); this.spawnT = 25;
  }
  clear() {
    this.list.forEach((m) => { this.group.remove(m.group); m.rig.mats.forEach((x) => x.dispose()); });
    this.proj.forEach((p) => this.group.remove(p.mesh));
    this.list = []; this.proj = []; this.boss = null;
  }
  alive() { return this.list.filter((m) => !m.dead).length; }

  los(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1;
    const h = this.G.world.raycast(ax, ay, az, dx / d, dy / d, dz / d, d);
    return !h || h.dist > d - 0.6;
  }

  spawn(type, x, y, z, opt = {}) {
    const G = this.G, L = G.L, th = G.theme;
    const st = MOB_STATS[type], sc = mobScale(L), isBoss = type === 'boss';
    const model = createMobModel(type, th);
    let hp = st.hp * sc.hp, dmg = st.dmg * sc.dmg;
    if (isBoss) { hp = st.hp * (1 + 0.12 * (L - 1)); dmg = 18 * sc.dmg; }
    const m = {
      type, isBoss, st, group: model.group, rig: model.rig, x, y: y + 0.001, z, vx: 0, vy: 0, vz: 0, hw: st.hw, h: st.h,
      onGround: false, yaw: Math.random() * 6.28, hp, maxHp: hp, dmg, spd: st.spd * (isBoss ? 1 : 1 + Math.min(0.5, (L - 1) * 0.004)),
      atkCd: 0.6 + Math.random(), hurtT: 0, dead: false, deadT: 0, stun: 0, wanderT: 0, wx: 0, wz: 0, aggro: 0, losT: Math.random() * 0.3, los: false,
      t: Math.random() * 10, mv: 0, atk: null, aim: 0, hopT: Math.random(), fly: type === 'bat', leapCd: 1, strafe: 1, strafeT: 0,
      minion: !!opt.minion, name: isBoss ? bossName(L) : st.name, act: null, cds: { smash: 3, volley: 4, charge: 7 }, thr: [0.75, 0.5, 0.25], poisonHit: type === 'spider',
      kit: isBoss ? THEMES[th].kit : null, flyY: y + 1.5 + Math.random(),
    };
    this.group.add(m.group); m.group.position.set(m.x, m.y, m.z);
    this.list.push(m); if (isBoss) this.boss = m;
    return m;
  }

  pickType() {
    const w = THEMES[this.G.theme].mobW;
    let tot = 0; MOB_TYPES.forEach((t) => (tot += w[t]));
    let r = Math.random() * tot;
    for (const t of MOB_TYPES) { r -= w[t]; if (r <= 0) return t; }
    return 'skeleton';
  }

  damage(m, amt, sx, sz, kb = 7) {
    if (m.dead) return;
    const G = this.G;
    m.hp -= amt; m.hurtT = 0.18; m.aggro = 8;
    const d = Math.hypot(m.x - sx, m.z - sz) || 1;
    const k = m.isBoss ? 0 : (m.type === 'golem' ? kb * 0.3 : kb);
    if (k > 0) { m.vx = ((m.x - sx) / d) * k; m.vz = ((m.z - sz) / d) * k; m.vy = Math.max(m.vy, m.fly ? 1 : 3.5); m.stun = 0.25; }
    G.floatText(m.x, m.y + m.h + 0.3, m.z, Math.round(amt), '#ffe070');
    G.sfx('hit');
    if (m.hp <= 0) this.kill(m);
    else if (m.isBoss) {
      for (const th of m.thr) if (m.hp / m.maxHp <= th && !m['s' + th] && m.kit.includes('summon')) { m['s' + th] = true; m.summonQ = (m.summonQ || 0) + 1; }
    }
  }
  kill(m) {
    m.dead = true; m.deadT = 0; m.atk = null; m.act = null;
    this.G.particles.burst(m.x, m.y + m.h * 0.5, m.z, THEMES[this.G.theme].skin, m.isBoss ? 40 : 12, m.isBoss ? 7 : 4);
    this.G.onMobKilled(m);
    if (m.isBoss) { this.G.rings.add(m.x, m.y, m.z, 10, 0xffe070, 0.9); this.boss = null; }
  }
  damageArea(x, y, z, r, dmg) {
    this.list.forEach((m) => { if (!m.dead && Math.hypot(m.x - x, m.y + m.h / 2 - y, m.z - z) <= r + m.hw) this.damage(m, dmg, x, z, 10); });
  }

  shoot(kind, x, y, z, vx, vy, vz, dmg, friendly, opt = {}) {
    let mesh;
    if (kind === 'arrow') mesh = createArrowMesh(friendly ? 0xe8e0c0 : 0xb0a890);
    else mesh = createOrbMesh(opt.color || 0xff6030, 0.32);
    mesh.position.set(x, y, z); this.group.add(mesh);
    this.proj.push({ kind, mesh, x, y, z, vx, vy, vz, dmg, friendly, life: 5, grav: kind === 'arrow' ? 9 : 0, color: opt.color || 0xff6030, wearKind: opt.wearKind });
  }

  updateProj(dt) {
    const G = this.G, P = G.player;
    for (let i = this.proj.length - 1; i >= 0; i--) {
      const p = this.proj[i];
      p.life -= dt; p.vy -= p.grav * dt;
      const n = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy, p.vz) * dt / 0.4)), h = dt / n;
      let dead = p.life <= 0;
      for (let s = 0; s < n && !dead; s++) {
        p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
        if (G.world.isSolid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) { dead = true; G.particles.burst(p.x, p.y, p.z, p.kind === 'arrow' ? 0xbbbbbb : p.color, 6, 2.5, 0.4); break; }
        if (!p.friendly) {
          if (Math.abs(p.x - P.x) < 0.5 && Math.abs(p.z - P.z) < 0.5 && p.y > P.y - 0.1 && p.y < P.y + 1.9) {
            G.hurtPlayer(p.dmg, p.x - p.vx, p.z - p.vz); dead = true; G.particles.burst(p.x, p.y, p.z, p.color, 6, 3, 0.4);
          }
        } else {
          for (const m of this.list) {
            if (m.dead) continue;
            if (Math.abs(p.x - m.x) < m.hw + 0.25 && Math.abs(p.z - m.z) < m.hw + 0.25 && p.y > m.y - 0.15 && p.y < m.y + m.h + 0.15) {
              this.damage(m, p.dmg, p.x - p.vx, p.z - p.vz, 5); dead = true; break;
            }
          }
          if (dead) break;
        }
      }
      if (dead) { this.group.remove(p.mesh); this.proj.splice(i, 1); continue; }
      p.mesh.position.set(p.x, p.y, p.z);
      if (p.kind === 'arrow') p.mesh.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
      else p.mesh.rotation.y += dt * 6;
    }
  }

  // ---------- pembaruan utama ----------
  update(dt) {
    const G = this.G, P = G.player;
    this.updateProj(dt);
    // munculnya musuh baru secara perlahan
    this.spawnT -= dt;
    if (this.spawnT <= 0 && !G.info.boss) {
      this.spawnT = 28;
      const cap = G.info.spots.length;
      if (this.alive() < cap * 0.8) {
        for (let k = 0; k < 20; k++) {
          const c = G.info.cells[Math.floor(Math.random() * G.info.cells.length)];
          if (!c) break;
          const d = Math.hypot(c[0] + 0.5 - P.x, c[2] + 0.5 - P.z);
          if (d < 16 || d > 40) continue;
          if (this.los(P.x, P.y + 1.5, P.z, c[0] + 0.5, c[1] + 1, c[2] + 0.5)) continue;
          this.spawn(this.pickType(), c[0] + 0.5, c[1], c[2] + 0.5); break;
        }
      }
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i];
      if (m.dead) {
        m.deadT += dt;
        m.group.rotation.x = -Math.min(1, m.deadT / 0.3) * (m.type === 'bat' ? 2.4 : 1.5);
        m.group.position.y -= (m.fly ? 6 : 0) * dt * (m.deadT < 0.6 ? 1 : 0);
        if (m.deadT > 1.0) { this.group.remove(m.group); m.rig.mats.forEach((x) => x.dispose()); this.list.splice(i, 1); }
        continue;
      }
      const dx = P.x - m.x, dz = P.z - m.z, dy = (P.y + 0.9) - (m.y + m.h * 0.5), dist = Math.hypot(dx, dz) || 0.001;
      if (dist > 48 && !m.isBoss) continue;
      m.t += dt; m.hurtT = Math.max(0, m.hurtT - dt); m.atkCd -= dt; m.stun -= dt;
      setFlash(m.rig, m.hurtT > 0);
      m.losT -= dt;
      if (m.losT <= 0) { m.losT = 0.3; m.los = this.los(m.x, m.y + m.h * 0.7, m.z, P.x, P.y + 1.5, P.z); }
      const range = m.isBoss ? 60 : m.type === 'archer' ? 17 : 13;
      if (!G.playerDead && ((dist < range && m.los) || dist < 4.5)) m.aggro = 6; else m.aggro = Math.max(0, m.aggro - dt);
      if (G.playerDead) m.aggro = 0;
      const ctx = { dx, dz, dy, dist, ux: dx / dist, uz: dz / dist };
      let want = null; // {x,z,speed}
      switch (m.type) {
        case 'skeleton': want = this.aiMelee(m, dt, ctx, 1.5, 1.0); break;
        case 'archer': want = this.aiArcher(m, dt, ctx); break;
        case 'bat': this.aiBat(m, dt, ctx); break;
        case 'spider': want = this.aiSpider(m, dt, ctx); break;
        case 'slime': this.aiSlime(m, dt, ctx); break;
        case 'golem': want = this.aiGolem(m, dt, ctx); break;
        case 'boss': want = this.aiBoss(m, dt, ctx); break;
      }
      // pergerakan
      if (!m.fly) {
        if (m.stun <= 0 && want && m.type !== 'slime') {
          const k = 1 - Math.exp(-10 * dt);
          m.vx += (want.x * want.speed - m.vx) * k; m.vz += (want.z * want.speed - m.vz) * k;
        } else if (m.stun <= 0 && m.type !== 'slime' && !m.charging) { m.vx *= Math.exp(-8 * dt); m.vz *= Math.exp(-8 * dt); }
        m.vy = Math.max(-30, m.vy - GRAV * dt);
      }
      G.world.move(m, dt, !m.fly && m.type !== 'slime');
      if (!m.fly && m.type === 'slime' && m.onGround) { m.vx *= Math.exp(-8 * dt); m.vz *= Math.exp(-8 * dt); }
      if (m.y < -5) m.hp = 0;
      m.mv = Math.min(1, Math.hypot(m.vx, m.vz) / 3);
      // arah hadap
      let ty = m.yaw;
      if (m.aggro > 0 && (m.type !== 'bat')) ty = Math.atan2(dx, dz);
      else if (Math.hypot(m.vx, m.vz) > 0.3) ty = Math.atan2(m.vx, m.vz);
      m.yaw += wrap(ty - m.yaw) * Math.min(1, dt * 9);
      m.group.rotation.y = m.yaw;
      m.group.position.set(m.x, m.y + (m.fly ? Math.sin(m.t * 5) * 0.08 : 0), m.z);
      const prog = m.atk ? m.atk.t / m.atk.dur : 0;
      const extra = m.act && m.act.k === 'summon' ? 'raise' : (m.aim > 0 ? 'aim' : (m.act && m.act.k === 'smash' ? 'raise' : ''));
      m.rig.anim(m.t, m.mv, m.atk ? prog : 0, extra, m.vy);
      if (m.hp <= 0 && !m.dead) this.kill(m);
    }
  }

  // wander saat tidak mengejar
  wander(m, dt) {
    m.wanderT -= dt;
    if (m.wanderT <= 0) { m.wanderT = 1.5 + Math.random() * 3; if (Math.random() < 0.5) { m.wx = 0; m.wz = 0; } else { const a = Math.random() * 6.28; m.wx = Math.cos(a); m.wz = Math.sin(a); } }
    return { x: m.wx, z: m.wz, speed: m.spd * 0.35 };
  }
  hitIn(m, dt, range, dmgMult, onHit) {
    if (!m.atk) return;
    m.atk.t += dt;
    const G = this.G, P = G.player;
    if (!m.atk.fired && m.atk.t >= m.atk.dur * 0.5) {
      m.atk.fired = true;
      const d = Math.hypot(P.x - m.x, P.z - m.z);
      if (d <= range + 0.4 && Math.abs(P.y - m.y) < 2.2 && !G.playerDead) { G.hurtPlayer(m.dmg * dmgMult, m.x, m.z, { poison: m.poisonHit }); if (onHit) onHit(); }
    }
    if (m.atk.t >= m.atk.dur) m.atk = null;
  }
  aiMelee(m, dt, c, range, cd) {
    this.hitIn(m, dt, range, 1);
    if (m.aggro <= 0) return this.wander(m, dt);
    if (!m.atk && c.dist < range + 0.2 && Math.abs(c.dy) < 2 && m.atkCd <= 0) { m.atk = { t: 0, dur: 0.5, fired: false }; m.atkCd = cd; }
    const stop = c.dist < range * 0.8;
    return { x: stop ? 0 : c.ux, z: stop ? 0 : c.uz, speed: m.atk ? m.spd * 0.3 : m.spd };
  }
  aiArcher(m, dt, c) {
    if (m.aggro <= 0) { m.aim = 0; return this.wander(m, dt); }
    m.strafeT -= dt; if (m.strafeT <= 0) { m.strafeT = 1.5 + Math.random() * 2; m.strafe = Math.random() < 0.5 ? 1 : -1; }
    let x = 0, z = 0, sp = m.spd;
    if (c.dist < 5.5) { x = -c.ux; z = -c.uz; sp *= 1.15; }
    else if (c.dist > 10) { x = c.ux; z = c.uz; }
    else { x = -c.uz * m.strafe * 0.6; z = c.ux * m.strafe * 0.6; sp *= 0.6; }
    if (m.aim > 0) {
      m.aim -= dt; sp *= 0.1;
      if (m.aim <= 0) {
        const G = this.G, P = G.player;
        const ox = m.x, oy = m.y + 1.4, oz = m.z;
        const tx = P.x + (Math.random() - 0.5) * 0.6, ty = P.y + 1.1, tz = P.z + (Math.random() - 0.5) * 0.6;
        const dd = Math.hypot(tx - ox, tz - oz), sp2 = 16, t = dd / sp2;
        this.shoot('arrow', ox, oy, oz, ((tx - ox) / dd) * sp2, (ty - oy) / t + 9 * t * 0.5, ((tz - oz) / dd) * sp2, m.dmg, false);
        G.sfx('bow');
      }
    } else if (m.atkCd <= 0 && c.dist < 16 && m.los && !this.G.playerDead) { m.aim = 0.55; m.atkCd = 2.2 + Math.random() * 0.6; }
    return { x, z, speed: sp };
  }
  aiBat(m, dt, c) {
    const P = this.G.player;
    let tx, ty, tz, sp = m.spd;
    if (m.aggro > 0) {
      const dive = m.atkCd <= 0 && c.dist < 9;
      if (dive) { tx = P.x; ty = P.y + 1.2; tz = P.z; sp *= 1.7; }
      else { tx = P.x + Math.cos(m.t * 2) * 2.4; ty = P.y + 2.0 + Math.sin(m.t * 3) * 0.6; tz = P.z + Math.sin(m.t * 2) * 2.4; }
      const d3 = Math.hypot(P.x - m.x, P.y + 1.2 - m.y, P.z - m.z);
      if (dive && d3 < 1.2) { this.G.hurtPlayer(m.dmg, m.x, m.z); m.atkCd = 1.5; m.vy = 4; }
    } else { tx = m.x + Math.cos(m.t) * 2; ty = m.flyY + Math.sin(m.t * 0.8); tz = m.z + Math.sin(m.t * 1.3) * 2; sp *= 0.4; }
    const ddx = tx - m.x, ddy = ty - (m.y + 0.3), ddz = tz - m.z, dd = Math.hypot(ddx, ddy, ddz) || 1;
    const k = 1 - Math.exp(-4 * dt);
    if (m.stun <= 0) { m.vx += (ddx / dd * sp - m.vx) * k; m.vy += (ddy / dd * sp - m.vy) * k; m.vz += (ddz / dd * sp - m.vz) * k; }
    else { m.vy *= Math.exp(-3 * dt); }
  }
  aiSpider(m, dt, c) {
    this.hitIn(m, dt, 1.5, 1);
    if (m.aggro <= 0) return this.wander(m, dt);
    m.leapCd -= dt;
    if (m.onGround && m.leapCd <= 0 && c.dist > 2.2 && c.dist < 6 && m.los) { m.vy = 7; m.vx = c.ux * 9; m.vz = c.uz * 9; m.leapCd = 2.5 + Math.random(); m.stun = 0.5; }
    if (!m.atk && c.dist < 1.7 && Math.abs(c.dy) < 1.8 && m.atkCd <= 0) { m.atk = { t: 0, dur: 0.35, fired: false }; m.atkCd = 0.9; }
    const stop = c.dist < 1.2;
    return { x: stop ? 0 : c.ux, z: stop ? 0 : c.uz, speed: m.spd };
  }
  aiSlime(m, dt, c) {
    const G = this.G;
    if (!m.onGround) return;
    m.hopT -= dt;
    if (m.hopT <= 0) {
      m.hopT = 0.9 + Math.random() * 0.6;
      m.vy = 7.2;
      if (m.aggro > 0) { m.vx = c.ux * m.spd * 1.6; m.vz = c.uz * m.spd * 1.6; }
      else { const a = Math.random() * 6.28; m.vx = Math.cos(a) * 1.6; m.vz = Math.sin(a) * 1.6; }
    }
    if (m.aggro > 0 && c.dist < 1.15 && Math.abs(c.dy) < 1.5 && m.atkCd <= 0 && !G.playerDead) { G.hurtPlayer(m.dmg, m.x, m.z); m.atkCd = 1.0; }
  }
  aiGolem(m, dt, c) {
    const G = this.G;
    if (m.atk) {
      m.atk.t += dt;
      if (!m.atk.fired && m.atk.t >= m.atk.dur * 0.6) {
        m.atk.fired = true; G.rings.add(m.x, m.y, m.z, 4.2, 0xb0a080, 0.4); G.sfx('smash');
        if (Math.hypot(G.player.x - m.x, G.player.z - m.z) < 3.8 && Math.abs(G.player.y - m.y) < 2.5) G.hurtPlayer(m.dmg, m.x, m.z, { kb: 11 });
      }
      if (m.atk.t >= m.atk.dur) m.atk = null;
      return { x: 0, z: 0, speed: 0 };
    }
    if (m.aggro <= 0) return this.wander(m, dt);
    if (c.dist < 3.2 && m.atkCd <= 0) { m.atk = { t: 0, dur: 1.0, fired: false }; m.atkCd = 2.2; return { x: 0, z: 0, speed: 0 }; }
    return { x: c.ux, z: c.uz, speed: m.spd };
  }
  aiBoss(m, dt, c) {
    const G = this.G, P = G.player;
    for (const k in m.cds) m.cds[k] -= dt;
    const dmgMul = 1;
    // sedang menjalankan jurus
    if (m.act) {
      const a = m.act; a.t += dt;
      if (a.k === 'smash') {
        if (!a.f && a.t >= 0.75) { a.f = true; G.rings.add(m.x, m.y, m.z, 8, 0xff8040, 0.5); G.sfx('smash'); G.shake(0.5); if (Math.hypot(P.x - m.x, P.z - m.z) < 8 && P.y - m.y < 2.4) G.hurtPlayer(m.dmg * 1.1, m.x, m.z, { kb: 13 }); }
        if (a.t >= 1.2) m.act = null; return { x: 0, z: 0, speed: 0 };
      }
      if (a.k === 'volley') {
        if (!a.f && a.t >= 0.5) {
          a.f = true; const n = G.L > 40 ? 7 : G.L > 20 ? 6 : 5, col = THEMES[G.theme].eye;
          const base = Math.atan2(P.x - m.x, P.z - m.z);
          for (let i = 0; i < n; i++) { const ang = base + (i - (n - 1) / 2) * 0.22; this.shoot('orb', m.x, m.y + 3.2, m.z, Math.sin(ang) * 11, -0.4, Math.cos(ang) * 11, m.dmg * 0.55, false, { color: col }); }
          G.sfx('bow');
        }
        if (a.t >= 0.9) m.act = null; return { x: 0, z: 0, speed: 0 };
      }
      if (a.k === 'summon') {
        if (!a.f && a.t >= 0.6) {
          a.f = true;
          for (let i = 0; i < 3; i++) {
            const ang = (i / 3) * 6.28 + Math.random(), r = 3;
            const types = ['skeleton', 'bat', 'skeleton', 'archer'], tp = types[Math.floor(Math.random() * types.length)];
            const sx = m.x + Math.cos(ang) * r, sz = m.z + Math.sin(ang) * r;
            this.spawn(tp, sx, m.y, sz, { minion: true });
            G.particles.burst(sx, m.y + 0.6, sz, 0xff60ff, 10, 3);
          }
          G.rings.add(m.x, m.y, m.z, 5, 0xc060ff, 0.5);
        }
        if (a.t >= 1.1) m.act = null; return { x: 0, z: 0, speed: 0 };
      }
      if (a.k === 'charge') {
        if (a.t < 0.8) { return { x: 0, z: 0, speed: 0 }; }
        if (!a.dir) { const l = Math.hypot(P.x - m.x, P.z - m.z) || 1; a.dir = { x: (P.x - m.x) / l, z: (P.z - m.z) / l }; m.charging = true; }
        m.vx = a.dir.x * 15; m.vz = a.dir.z * 15;
        if (!a.hit && Math.hypot(P.x - m.x, P.z - m.z) < 2.4 && Math.abs(P.y - m.y) < 2.5) { a.hit = true; G.hurtPlayer(m.dmg * 1.3, m.x, m.z, { kb: 12 }); }
        if (a.t >= 1.5 || m.hitX || m.hitZ) { m.act = null; m.charging = false; G.shake(0.25); }
        return null;
      }
    }
    this.hitIn(m, dt, 3.9, dmgMul);
    if (m.summonQ > 0 && !m.atk) { m.summonQ--; m.act = { k: 'summon', t: 0 }; return { x: 0, z: 0, speed: 0 }; }
    if (m.aggro <= 0) return this.wander(m, dt);
    if (!m.atk) {
      if (m.kit.includes('smash') && m.cds.smash <= 0 && c.dist < 8) { m.cds.smash = 7; m.act = { k: 'smash', t: 0 }; return { x: 0, z: 0, speed: 0 }; }
      if (m.kit.includes('volley') && m.cds.volley <= 0 && c.dist > 4) { m.cds.volley = 6; m.act = { k: 'volley', t: 0 }; return { x: 0, z: 0, speed: 0 }; }
      if (m.kit.includes('charge') && m.cds.charge <= 0 && c.dist > 5 && c.dist < 18) { m.cds.charge = 9; m.act = { k: 'charge', t: 0 }; return { x: 0, z: 0, speed: 0 }; }
      if (c.dist < 4.0 && m.atkCd <= 0) { m.atk = { t: 0, dur: 0.7, fired: false }; m.atkCd = 1.5; }
    }
    const stop = c.dist < 3.2;
    return { x: stop ? 0 : c.ux, z: stop ? 0 : c.uz, speed: m.atk ? m.spd * 0.25 : m.spd };
  }
}
