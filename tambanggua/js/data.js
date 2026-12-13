// Data statis game Tambang Gua: tema, barang, alat, harga, misi, pencapaian.
export const VERSION = '1.0.0';
export const VERSION_DATE = '13 Desember 2026';

/* ---------- utilitas ---------- */
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash32(s) {
  if (typeof s === 'number') { let h = s | 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return (h ^ (h >>> 16)) >>> 0; }
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function fmt(n) {
  n = Math.floor(n);
  if (n < 1000) return String(n);
  const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
  let i = 0, v = n;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  const s = v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
  return parseFloat(s) + u[i];
}
export function dayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

/* ---------- tingkatan alat ---------- */
export const TIER_NAMES = ['Kayu', 'Batu', 'Besi', 'Baja', 'Berlian', 'Mitril', 'Adamantit', 'Kosmik'];
export const TIER_COLORS = [0x9b6b3a, 0x8d8d8d, 0xdad2c8, 0xa8bdd0, 0x4ff0ff, 0x4a8cff, 0xff4fa0, 0xb070ff];

export const GEAR = {
  pick:  { name: 'Beliung', icon: '⛏️', price: [0, 150, 600, 2200, 8000, 28000, 100000, 380000],
           dur: [60, 120, 220, 400, 700, 1200, 2000, 3500], speed: [0.9, 1.4, 2.0, 2.8, 4, 5.6, 8, 12] },
  bor:   { name: 'Bor', icon: '🔩', price: [300, 1000, 3800, 14000, 50000, 180000, 640000, 2400000],
           dur: [40, 70, 130, 240, 420, 720, 1200, 2100], speed: [1.1, 1.8, 2.5, 3.5, 5, 7, 10, 15] },
  sword: { name: 'Pedang', icon: '🗡️', price: [0, 120, 500, 1800, 6500, 22000, 80000, 300000],
           dur: [60, 110, 200, 350, 600, 1000, 1700, 3000], dmg: [8, 14, 24, 40, 66, 105, 165, 260] },
  bow:   { name: 'Busur', icon: '🏹', price: [100, 400, 1500, 5500, 19000, 68000, 250000, 900000],
           dur: [50, 90, 160, 280, 480, 800, 1300, 2200], dmg: [6, 12, 20, 34, 56, 90, 140, 220] },
  armor: { name: 'Zirah', icon: '🛡️', price: [80, 350, 1400, 5000, 18000, 64000, 230000, 800000],
           dur: [80, 140, 240, 420, 720, 1200, 2000, 3400], red: [0.08, 0.16, 0.26, 0.36, 0.46, 0.55, 0.63, 0.70] },
};
export const ARMOR_NAMES = ['Kulit', 'Rantai', 'Besi', 'Baja', 'Berlian', 'Mitril', 'Adamantit', 'Kosmik'];
export function gearName(kind, t) {
  if (kind === 'armor') return 'Zirah ' + ARMOR_NAMES[t - 1];
  return GEAR[kind].name + ' ' + TIER_NAMES[t - 1];
}
export function gearMaxDur(kind, t, enc) { return Math.round(GEAR[kind].dur[t - 1] * (1 + 0.04 * (enc || 0))); }
export function enchantCost(kind, t, enc) {
  return Math.round((GEAR[kind].price[t - 1] * 0.5 + 200) * Math.pow(1.55, enc));
}
export function repairCost(kind, g) {
  const max = gearMaxDur(kind, g.t, g.enc);
  const miss = Math.max(0, max - g.dur) / max;
  return Math.ceil(Math.max(40, GEAR[kind].price[g.t - 1]) * 0.4 * miss);
}

/* ---------- tas, kereta, lampu ---------- */
const BAG_CAPS = [20, 32, 48, 70, 100, 140, 200, 280, 400];
const BAG_COSTS = [120, 400, 1300, 4200, 14000, 45000, 150000, 480000];
export function bagCap(l) { return l < BAG_CAPS.length ? BAG_CAPS[l] : Math.round(400 * Math.pow(1.38, l - 8)); }
export function bagCost(l) { return l < BAG_COSTS.length ? BAG_COSTS[l] : Math.round(480000 * Math.pow(3.2, l - 7)); }
const CART_CAPS = [0, 20, 45, 80, 130, 200, 300, 440, 620, 850];
const CART_COSTS = [300, 1100, 3800, 13000, 42000, 140000, 450000, 1400000, 4500000];
export function cartCap(l) { return l < CART_CAPS.length ? CART_CAPS[l] : Math.round(850 * Math.pow(1.35, l - 9)); }
export function cartCost(l) { return l < CART_COSTS.length ? CART_COSTS[l] : Math.round(4500000 * Math.pow(3.2, l - 8)); }
export const LAMP = { tank: [360, 540, 780, 1100, 1500, 2200], radius: [12, 14, 17, 20, 24, 28], cost: [150, 600, 2400, 9000, 30000] };

export const CONS = {
  potion: { name: 'Ramuan Penyembuh', icon: '🧪', price: 40, max: 20, desc: 'Memulihkan 50% HP' },
  dynamite: { name: 'Dinamit', icon: '🧨', price: 60, max: 20, desc: 'Meledakkan batu di area 2,6 blok' },
  oil: { name: 'Botol Minyak', icon: '🛢️', price: 35, max: 20, desc: 'Mengisi 60% tangki lampu' },
  scroll: { name: 'Gulungan Pulang', icon: '📜', price: 120, max: 10, desc: 'Teleport ke permukaan (3 detik)' },
  arrow: { name: 'Panah', icon: '➳', price: 3, max: 99, desc: 'Peluru busur' },
};
export function insurancePrice(maxLevel) { return Math.round(150 + 40 * maxLevel * (1 + maxLevel / 30)); }
export function liftPrice(k) { return Math.round(60 * Math.pow(1.8, k)); }

/* ---------- tema gua ---------- */
export const RARITY = ['biasa', 'jarang', 'epik', 'legendaris'];
export const RARITY_COLOR = ['#d8d8d8', '#5ec8ff', '#c070ff', '#ffb020'];
export const THEMES = [
  { name: 'Gua Batu',      fog: 0x040405, boss: 'Raja Tengkorak',     kit: ['smash', 'summon'],
    mobW: { skeleton: 4, archer: 1, bat: 3, slime: 3, spider: 1, golem: 0 }, skin: 0xe6e1cc, eye: 0xff3030, body: 0x8c7a5a },
  { name: 'Gua Es',        fog: 0x03060a, boss: 'Ratu Salju',         kit: ['volley', 'summon'],
    mobW: { skeleton: 3, archer: 3, bat: 2, slime: 1, spider: 2, golem: 1 }, skin: 0xcfeaff, eye: 0x40d0ff, body: 0x6aa0d0 },
  { name: 'Gua Lava',      fog: 0x0a0302, boss: 'Penguasa Lava',      kit: ['smash', 'charge'],
    mobW: { skeleton: 3, archer: 2, bat: 1, slime: 3, spider: 1, golem: 2 }, skin: 0x4a3a38, eye: 0xff9020, body: 0x8a2a10 },
  { name: 'Gua Kristal',   fog: 0x06030a, boss: 'Ratu Kristal',       kit: ['volley', 'charge'],
    mobW: { skeleton: 2, archer: 2, bat: 2, slime: 1, spider: 4, golem: 2 }, skin: 0xe0b8ff, eye: 0xff60ff, body: 0x7a40b0 },
  { name: 'Dunia Bawah',   fog: 0x050006, boss: 'Iblis Void',         kit: ['smash', 'volley', 'summon', 'charge'],
    mobW: { skeleton: 3, archer: 3, bat: 3, slime: 1, spider: 2, golem: 3 }, skin: 0x35304a, eye: 0xa050ff, body: 0x201830 },
];
export function levelInfo(L) {
  const n = Math.floor((L - 1) / 10);
  const t = n % 5, cyc = Math.floor(n / 5);
  const th = THEMES[t];
  return { n, t, cyc, theme: th, name: th.name + (cyc > 0 ? ' ' + roman(cyc + 1) : ''), boss: L % 10 === 0, grade: Math.floor((L - 1) / 5) };
}
function roman(n) { const r = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']; return n < r.length ? r[n] : String(n); }
export function bossName(L) {
  const li = levelInfo(L - 0);
  const base = THEMES[Math.floor((L - 1) / 10) % 5].boss;
  const cyc = Math.floor((L - 1) / 50);
  return cyc > 0 ? base + ' Bangkit ' + roman(cyc + 1) : base;
}

/* ---------- bijih & barang ---------- */
export const ORE_NAMES = [
  ['Batu Bara', 'Tembaga', 'Besi', 'Emas', 'Kuarsa', 'Fosil Purba'],
  ['Safir Es', 'Perak Beku', 'Kristal Salju', 'Akuamarin', 'Mutiara Es', 'Amber Purba'],
  ['Belerang', 'Rubi', 'Obsidian Murni', 'Batu Api', 'Inti Magma', 'Garnet Agung'],
  ['Ametis', 'Zamrud', 'Topaz', 'Opal', 'Berlian', 'Kristal Pelangi'],
  ['Besi Hitam', 'Mitril', 'Jiwa Beku', 'Adamantit', 'Inti Bintang', 'Pecahan Void'],
];
export const ORE_COLORS = [
  [0x1c1c1c, 0xc87533, 0xe0b8a0, 0xffd23a, 0xf4f4ff, 0xd8c890],
  [0x3a8cff, 0xcfd8e6, 0xe8ffff, 0x3de0c8, 0xdcc8ff, 0xffb43a],
  [0xe8e03a, 0xe0243a, 0x3a2a5a, 0xff7a1a, 0xff4a00, 0xb01040],
  [0xa050e0, 0x20d060, 0xffb020, 0x90f0f0, 0x6ff3ff, -1],
  [0x4a4a5a, 0x5aa0ff, 0x60ffd0, 0xe03060, 0xfff6a0, 0x8a30e0],
];
export const ORE_MULT = [1, 2, 4, 9, 20, 60];
export const ORE_W = [40, 28, 17, 9, 5, 1.5];
export const ORE_TIER_OFF = [0, 0, 1, 2, 2, 3];
export const ORE_RARITY = [0, 0, 1, 1, 2, 3];
export function oreTier(i, L) { return Math.min(8, 1 + ORE_TIER_OFF[i] + Math.floor(Math.floor((L - 1) / 10) * 0.9)); }

export const MOB_TYPES = ['skeleton', 'archer', 'bat', 'spider', 'slime', 'golem'];
const MOB_ITEM = ['Tulang', 'Busur Patah', 'Sayap Kelelawar', 'Benang Laba-laba', 'Lendir', 'Inti Golem'];
const MOB_MULT = [0.8, 1, 1, 1.4, 1, 6];
const ADJ = ['', ' Beku', ' Hangus', ' Kristal', ' Void'];
const RELIC = ['Relik Raja Purba', 'Relik Es Abadi', 'Relik Api Dunia', 'Relik Kristal Agung', 'Relik Void'];
const TROPHY = ['Mahkota Raja Tengkorak', 'Hati Ratu Salju', 'Tanduk Penguasa Lava', 'Mata Ratu Kristal', 'Jantung Iblis Void'];
const MOB_COLOR = [0xe6e1cc, 0x9a7a4a, 0x3a3040, 0x40283a, 0x4ac060, 0x808080];

export const ITEMS = {};
for (let t = 0; t < 5; t++) {
  for (let i = 0; i < 6; i++) {
    const id = 'o' + t + i;
    ITEMS[id] = { id, name: ORE_NAMES[t][i], mult: ORE_MULT[i], rar: ORE_RARITY[i], theme: t, kind: 'ore', color: ORE_COLORS[t][i], idx: i };
  }
  for (let i = 1; i < 6; i++) {
    const id = 'i' + t + i;
    ITEMS[id] = { id, name: 'Batang ' + ORE_NAMES[t][i], mult: ORE_MULT[i] * 1.6, rar: ORE_RARITY[i], theme: t, kind: 'ingot', color: ORE_COLORS[t][i] === -1 ? -1 : ORE_COLORS[t][i], idx: i };
  }
  for (let k = 0; k < 6; k++) {
    const id = 'm' + t + k;
    ITEMS[id] = { id, name: MOB_ITEM[k] + ADJ[t], mult: MOB_MULT[k], rar: k === 5 ? 1 : 0, theme: t, kind: 'mob', color: MOB_COLOR[k], idx: k };
  }
  ITEMS['r' + t] = { id: 'r' + t, name: RELIC[t], mult: 150, rar: 2, theme: t, kind: 'relic', color: 0xffc040, idx: 0 };
  ITEMS['b' + t] = { id: 'b' + t, name: TROPHY[t], mult: 600, rar: 3, theme: t, kind: 'trophy', color: 0xff4040, idx: 0 };
}
export function itemValue(id, g) { return Math.round(3 * ITEMS[id].mult * Math.pow(1.95, g)); }
export function keyId(key) { return key.split('@')[0]; }
export function keyGrade(key) { return +key.split('@')[1]; }
export function itemName(key) {
  const id = keyId(key), g = keyGrade(key);
  return ITEMS[id].name + (g > 0 ? ' ★' + g : '');
}
export const THEME_SET_REWARD = [800, 6000, 40000, 260000, 1800000];

/* ---------- musuh ---------- */
export const MOB_STATS = {
  skeleton: { name: 'Tengkorak',        hp: 20, dmg: 7,  spd: 2.7, hw: 0.3,  h: 1.8, xp: 8 },
  archer:   { name: 'Tengkorak Pemanah', hp: 16, dmg: 6,  spd: 2.2, hw: 0.3,  h: 1.8, xp: 10 },
  bat:      { name: 'Kelelawar',        hp: 8,  dmg: 4,  spd: 3.6, hw: 0.25, h: 0.5, xp: 5 },
  spider:   { name: 'Laba-laba',        hp: 14, dmg: 5,  spd: 3.8, hw: 0.6,  h: 0.7, xp: 9 },
  slime:    { name: 'Slime',            hp: 26, dmg: 6,  spd: 2.2, hw: 0.45, h: 0.9, xp: 7 },
  golem:    { name: 'Golem',            hp: 90, dmg: 16, spd: 1.5, hw: 0.65, h: 2.6, xp: 30 },
  boss:     { name: 'Bos',              hp: 420, dmg: 22, spd: 2.4, hw: 0.9, h: 4.6, xp: 300 },
};
export function mobScale(L) { return { hp: 1 + 0.16 * (L - 1), dmg: 1 + 0.12 * (L - 1) }; }

/* ---------- hewan peliharaan ---------- */
export const PETS = {
  keledai: { name: 'Keledai Mini', icon: '🫏', price: 800, desc: '+25 kapasitas kereta', color: 0x9a8a78 },
  tikus:   { name: 'Tikus Tanah',  icon: '🐭', price: 1500, desc: 'Menunjukkan bijih langka di dekat Anda', color: 0xb0a090 },
  serigala:{ name: 'Serigala Penjaga', icon: '🐺', price: 3000, desc: 'Menyerang musuh di dekat Anda', color: 0x707880 },
};

/* ---------- skill ---------- */
export const SKILLS = [
  { id: 'tambang', name: 'Penambang Ulung', desc: '+6% kecepatan menambang per tingkat', max: 10 },
  { id: 'vital', name: 'Raga Baja', desc: '+12 HP maksimum per tingkat', max: 10 },
  { id: 'tas', name: 'Tas Lega', desc: '+5% kapasitas tas per tingkat', max: 10 },
  { id: 'hoki', name: 'Beruntung', desc: '+5% peluang barang ganda per tingkat', max: 10 },
  { id: 'dagang', name: 'Pedagang Ulung', desc: '+3% harga jual per tingkat', max: 10 },
  { id: 'pendekar', name: 'Pendekar', desc: '+6% damage per tingkat', max: 10 },
  { id: 'hemat', name: 'Perawat Alat', desc: '-5% pemakaian durabilitas per tingkat', max: 10 },
];
export function xpNeed(lv) { return Math.round(30 * Math.pow(lv, 1.7)); }

/* ---------- pencapaian ---------- */
export const ACHIEVEMENTS = [
  { id: 'a_turun', name: 'Langkah Pertama', desc: 'Masuk ke gua untuk pertama kali', stat: 'descents', goal: 1, reward: 50 },
  { id: 'a_blok1', name: 'Penggali Pemula', desc: 'Tambang 100 blok', stat: 'blocks', goal: 100, reward: 150 },
  { id: 'a_blok2', name: 'Penggali Sejati', desc: 'Tambang 2.000 blok', stat: 'blocks', goal: 2000, reward: 3000 },
  { id: 'a_blok3', name: 'Raja Tambang', desc: 'Tambang 20.000 blok', stat: 'blocks', goal: 20000, reward: 60000 },
  { id: 'a_dalam1', name: 'Menyelam', desc: 'Capai tingkat 10', stat: 'maxLevel', goal: 10, reward: 500 },
  { id: 'a_dalam2', name: 'Jauh di Bawah', desc: 'Capai tingkat 25', stat: 'maxLevel', goal: 25, reward: 8000 },
  { id: 'a_dalam3', name: 'Pusat Bumi', desc: 'Capai tingkat 50', stat: 'maxLevel', goal: 50, reward: 150000 },
  { id: 'a_dalam4', name: 'Tanpa Dasar', desc: 'Capai tingkat 100', stat: 'maxLevel', goal: 100, reward: 6000000 },
  { id: 'a_bunuh1', name: 'Pemburu', desc: 'Kalahkan 100 musuh', stat: 'kills', goal: 100, reward: 400 },
  { id: 'a_bunuh2', name: 'Penumpas', desc: 'Kalahkan 1.000 musuh', stat: 'kills', goal: 1000, reward: 20000 },
  { id: 'a_bos1', name: 'Pembunuh Bos', desc: 'Kalahkan 1 bos', stat: 'bosses', goal: 1, reward: 800 },
  { id: 'a_bos2', name: 'Penakluk Bos', desc: 'Kalahkan 5 bos', stat: 'bosses', goal: 5, reward: 40000 },
  { id: 'a_koleksi1', name: 'Kolektor Pemula', desc: 'Temukan 20 jenis barang', stat: 'found', goal: 20, reward: 1500 },
  { id: 'a_koleksi2', name: 'Kolektor Ulung', desc: 'Temukan 50 jenis barang', stat: 'found', goal: 50, reward: 90000 },
  { id: 'a_jual', name: 'Saudagar', desc: 'Jual barang senilai total 100.000', stat: 'sold', goal: 100000, reward: 5000 },
  { id: 'a_mati', name: 'Tak Kenal Takut', desc: 'Pingsan 5 kali di dalam gua', stat: 'deaths', goal: 5, reward: 300 },
];

export const MONSTER_LABEL = { skeleton: 'Tengkorak', archer: 'Tengkorak Pemanah', bat: 'Kelelawar', spider: 'Laba-laba', slime: 'Slime', golem: 'Golem' };
