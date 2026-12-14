// Keadaan permainan: inventaris, ekonomi, misi, simpan/muat.
import {
  GEAR, CONS, SKILLS, ITEMS, ACHIEVEMENTS, THEMES, ORE_NAMES,
  bagCap, cartCap, itemValue, keyId, keyGrade, itemName, xpNeed, dayKey, hash32, mulberry32, levelInfo, THEME_SET_REWARD, LAMP,
  MOB_STATS, MONSTER_LABEL, fmt,
} from './data.js';

export const GUEST_KEY = 'tambanggua_save_v1';
let KEY = GUEST_KEY, lastJson = '';
export const userKey = (u) => 'tambanggua_save_u_' + u;
export function setSaveKey(k) { KEY = k || GUEST_KEY; }
export function getSaveKey() { return KEY; }

export function newState() {
  return {
    v: 1, money: 0,
    gear: { pick: { t: 1, dur: 60, enc: 0 }, sword: { t: 1, dur: 60, enc: 0 }, bow: null, bor: null, armor: null },
    bagLv: 0, cartLv: 0, lampLv: 0, lamp: LAMP.tank[0],
    inv: {}, cons: { potion: 0, dynamite: 0, oil: 0, scroll: 0, arrow: 0 },
    maxLevel: 0, checkpoints: 0, bossDone: {},
    xp: 0, lvl: 1, skillPts: 0, skills: {},
    collection: {}, setClaimed: {},
    stats: { blocks: 0, kills: 0, bosses: 0, descents: 0, deaths: 0, sold: 0, found: 0, maxLevel: 0 },
    ach: {}, pets: { owned: {}, active: null },
    quests: { day: '', list: [] },
    stars: 0, insured: false, inCave: false, level: 1,
    settings: { sound: true, arrow: true, sens: 1, tapMine: false }, created: Date.now(), hp: 0,
  };
}
/* Rapikan objek simpanan (dari penyimpanan lokal, impor, atau akun) agar semua kolom ada. */
export function normalize(o) {
  const n = newState();
  if (!o || typeof o !== 'object') return n;
  for (const k of Object.keys(n)) if (o[k] !== undefined && o[k] !== null) n[k] = o[k];
  n.stats = Object.assign(newState().stats, o.stats || {});
  n.settings = Object.assign(newState().settings, o.settings || {});
  n.cons = Object.assign(newState().cons, o.cons || {});
  return n;
}
export function readRaw(key) {
  try { const raw = localStorage.getItem(key); return raw ? normalize(JSON.parse(raw)) : null; } catch (e) { return null; }
}
export function loadState() { return readRaw(KEY) || newState(); }
export function saveState(S) {
  lastJson = JSON.stringify(S);   // dipakai juga untuk sinkronisasi akun
  try { localStorage.setItem(KEY, lastJson); return true; } catch (e) { return false; }
}
export const lastSaved = () => lastJson;
export function resetAll() { try { localStorage.removeItem(KEY); } catch (e) {} lastJson = ''; }
export const hasProgress = (S) => S.maxLevel > 0 || S.money > 0 || S.stats.blocks > 0;
export function summary(S) { return { tingkat: S.maxLevel || 0, uang: S.money || 0, bintang: S.stars || 0, level: S.lvl || 1 }; }
export function exportSave(S) { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
export function importSave(txt) { try { const o = JSON.parse(decodeURIComponent(escape(atob(txt.trim())))); if (o && o.v) return o; } catch (e) {} return null; }

/* ---------- skill & statistik turunan ---------- */
export const sk = (S, id) => S.skills[id] || 0;
export function maxHp(S) { return 100 + 12 * sk(S, 'vital') + 2 * (S.lvl - 1); }
export function capacity(S) {
  const pet = S.pets.active === 'keledai' ? 25 : 0;
  return Math.round((bagCap(S.bagLv) + cartCap(S.cartLv) + pet) * (1 + 0.05 * sk(S, 'tas')));
}
export function invCount(S) { let n = 0; for (const k in S.inv) n += S.inv[k]; return n; }
export function sellMult(S) { return 1 + 0.03 * sk(S, 'dagang') + 0.12 * S.stars; }
export function luckBonus(S) { return 0.05 * sk(S, 'hoki') + 0.04 * S.stars; }
export function dmgMult(S) { return 1 + 0.06 * sk(S, 'pendekar'); }
export function mineSpeedMult(S) { return 1 + 0.06 * sk(S, 'tambang'); }

export function gearStat(S, kind) {
  const g = S.gear[kind]; if (!g) return 0;
  const d = GEAR[kind];
  const e = 1 + 0.08 * g.enc;
  if (kind === 'pick' || kind === 'bor') return d.speed[g.t - 1] * e * mineSpeedMult(S);
  if (kind === 'sword' || kind === 'bow') return d.dmg[g.t - 1] * e * dmgMult(S);
  if (kind === 'armor') return Math.min(0.9, 1 - (1 - d.red[g.t - 1]) * Math.pow(0.97, g.enc));
  return 0;
}
export function wear(S, kind, n = 1) {
  const g = S.gear[kind]; if (!g || g.dur <= 0) return false;
  if (Math.random() < 1 - 0.05 * sk(S, 'hemat')) g.dur = Math.max(0, g.dur - n);
  return g.dur <= 0;
}

/* ---------- barang ---------- */
export function addItem(S, key, n = 1) {
  const room = Math.max(0, capacity(S) - invCount(S));
  const add = Math.min(room, n);
  if (add > 0) {
    S.inv[key] = (S.inv[key] || 0) + add;
    const id = keyId(key), g = keyGrade(key);
    if (S.collection[id] === undefined) { S.collection[id] = g; S.stats.found = Object.keys(S.collection).length; }
    else if (g > S.collection[id]) S.collection[id] = g;
  }
  return add;
}
export function addCons(S, id, n = 1) {
  const max = CONS[id].max, room = Math.max(0, max - S.cons[id]);
  const a = Math.min(room, n); S.cons[id] += a; return a;
}
export function invList(S) {
  return Object.keys(S.inv).filter((k) => S.inv[k] > 0).sort((a, b) => {
    const ia = ITEMS[keyId(a)], ib = ITEMS[keyId(b)];
    return itemValue(keyId(b), keyGrade(b)) - itemValue(keyId(a), keyGrade(a));
  });
}

/* ---------- pasar ---------- */
export function marketFactor(id) {
  const h = hash32(dayKey() + id);
  return 0.85 + (h % 36) / 100;
}
export function demandIds(S) {
  const lv = Math.max(1, S.maxLevel), n = levelInfo(lv).n;
  const maxT = Math.min(4, n);
  const pool = [];
  for (let t = 0; t <= maxT; t++) for (let i = 0; i < 5; i++) pool.push('o' + t + i);
  const rng = mulberry32(hash32(dayKey() + 'demand'));
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}
export function unitPrice(S, key) {
  const id = keyId(key);
  let p = itemValue(id, keyGrade(key)) * marketFactor(id) * sellMult(S);
  if (demandIds(S).includes(id)) p *= 2;
  return Math.max(1, Math.round(p));
}
export function sell(S, key, n) {
  n = Math.min(n, S.inv[key] || 0); if (n <= 0) return 0;
  const total = unitPrice(S, key) * n;
  S.inv[key] -= n; if (S.inv[key] <= 0) delete S.inv[key];
  S.money += total; S.stats.sold += total;
  return total;
}
export function sellAll(S) {
  let total = 0; for (const k of Object.keys(S.inv)) total += sell(S, k, S.inv[k]); return total;
}
export function invValue(S) { let v = 0; for (const k in S.inv) v += unitPrice(S, k) * S.inv[k]; return v; }

/* ---------- XP ---------- */
export function addXP(S, amt) {
  S.xp += amt; let up = 0;
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; S.skillPts++; up++; }
  return up;
}

/* ---------- mati ---------- */
export function applyDeath(S) {
  let lost = 0, kept = 0;
  const total = invCount(S);
  if (S.insured) {
    for (const k of Object.keys(S.inv)) { const keep = Math.ceil(S.inv[k] / 2); kept += keep; lost += S.inv[k] - keep; S.inv[k] = keep; }
  } else { lost = total; S.inv = {}; }
  for (const c of Object.keys(S.cons)) S.cons[c] = 0;
  for (const kind of Object.keys(S.gear)) { const g = S.gear[kind]; if (g) g.dur = Math.max(1, Math.floor(g.dur / 2)); }
  S.insured = false; S.stats.deaths++;
  return { lost, kept, total };
}

/* ---------- koleksi ---------- */
export function setIds(t) {
  const ids = [];
  for (let i = 0; i < 6; i++) ids.push('o' + t + i);
  for (let k = 0; k < 6; k++) ids.push('m' + t + k);
  ids.push('r' + t, 'b' + t);
  return ids;
}
export function setProgress(S, t) { const ids = setIds(t); return { have: ids.filter((i) => S.collection[i] !== undefined).length, total: ids.length }; }
export function claimSet(S, t) {
  const p = setProgress(S, t);
  if (p.have < p.total || S.setClaimed[t]) return false;
  S.setClaimed[t] = true; S.money += THEME_SET_REWARD[t]; S.skillPts += 2; return true;
}

/* ---------- misi harian ---------- */
export function ensureQuests(S) {
  const day = dayKey();
  if (S.quests.day === day && S.quests.list.length) return;
  const rng = mulberry32(hash32(day + 'quest' + S.stars));
  const lv = Math.max(1, S.maxLevel), n = Math.min(4, levelInfo(lv).n);
  const list = [];
  // 1) antar barang
  {
    const t = Math.floor(rng() * (n + 1)), i = Math.floor(rng() * 4), id = 'o' + t + i;
    const cnt = 3 + Math.floor(rng() * 6);
    const unit = itemValue(id, Math.floor((Math.max(1, lv) - 1) / 5));
    list.push({ type: 'fetch', id, target: cnt, prog: 0, reward: Math.round(unit * cnt * 2.4 + 60), done: false, claimed: false });
  }
  // 2) kalahkan musuh
  {
    const types = ['skeleton', 'bat', 'slime', 'spider', 'archer'];
    const ty = types[Math.floor(rng() * types.length)], cnt = 6 + Math.floor(rng() * 10);
    list.push({ type: 'kill', mob: ty, target: cnt, prog: 0, reward: Math.round(cnt * (30 + lv * 8)), done: false, claimed: false });
  }
  // 3) capai kedalaman
  {
    const target = Math.max(3, S.maxLevel + 2 + Math.floor(rng() * 3));
    list.push({ type: 'depth', target, prog: 0, reward: Math.round(120 + target * target * 14), done: false, claimed: false });
  }
  S.quests = { day, list };
}
export function questText(q) {
  if (q.type === 'fetch') return 'Antar ' + q.target + '× ' + ITEMS[q.id].name + ' (kualitas apa pun)';
  if (q.type === 'kill') return 'Kalahkan ' + q.target + ' ' + MONSTER_LABEL[q.mob];
  return 'Capai tingkat ' + q.target + ' di gua';
}
export function questProgress(S, q) {
  if (q.type === 'fetch') { let n = 0; for (const k in S.inv) if (keyId(k) === q.id) n += S.inv[k]; return Math.min(q.target, n); }
  if (q.type === 'depth') return Math.min(q.target, S.maxLevel);
  return Math.min(q.target, q.prog);
}
export function claimQuest(S, i) {
  const q = S.quests.list[i]; if (!q || q.claimed) return false;
  if (questProgress(S, q) < q.target) return false;
  if (q.type === 'fetch') {
    let need = q.target;
    const keys = Object.keys(S.inv).filter((k) => keyId(k) === q.id).sort((a, b) => keyGrade(a) - keyGrade(b));
    for (const k of keys) { const take = Math.min(need, S.inv[k]); S.inv[k] -= take; need -= take; if (S.inv[k] <= 0) delete S.inv[k]; if (!need) break; }
  }
  q.claimed = true; S.money += q.reward; return true;
}
export function onKill(S, type) {
  S.stats.kills++;
  for (const q of S.quests.list) if (q.type === 'kill' && q.mob === type) q.prog++;
}

/* ---------- pencapaian ---------- */
export function achProgress(S, a) { return Math.min(a.goal, S.stats[a.stat] || 0); }
export function claimAch(S, id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a || S.ach[id] || achProgress(S, a) < a.goal) return false;
  S.ach[id] = true; S.money += a.reward; return true;
}
export function achReady(S) { return ACHIEVEMENTS.filter((a) => !S.ach[a.id] && achProgress(S, a) >= a.goal).length; }

/* ---------- prestise ---------- */
export function prestigeNeed(S) { return 25 + 10 * S.stars; }
export function canPrestige(S) { return S.maxLevel >= prestigeNeed(S); }
export function doPrestige(S) {
  const keep = { collection: S.collection, setClaimed: S.setClaimed, stats: S.stats, ach: S.ach, settings: S.settings, created: S.created, stars: S.stars + 1 };
  const n = newState();
  Object.assign(n, keep);
  n.stats = { ...S.stats };
  n.money = 150 * n.stars;
  return n;
}
