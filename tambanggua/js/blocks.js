// Jenis blok dan tabel sifatnya.
export const B = {
  AIR: 0, BEDROCK: 1, STONE: 2, // STONE..STONE+4 = batu dasar tiap tema
  ORE: 10, // 10..39 = bijih (tema*6 + indeks)
  LAVA: 40, CRUMBLE: 41, CHEST: 42, STAIRS_DOWN: 43, STAIRS_UP: 44, LIFT: 45,
  GRASS: 50, DIRT: 51, PLANKS: 52, COBBLE: 53, LOG: 54, LEAVES: 55, ROOF: 56, PATH: 57, BRICK: 58, SAND: 59,
  LANTERN: 60, DARKBRICK: 61, COUNTER: 62,
};
export const oreId = (t, i) => B.ORE + t * 6 + i;
export const isOre = (id) => id >= B.ORE && id < B.ORE + 30;
export const oreInfo = (id) => ({ t: Math.floor((id - B.ORE) / 6), i: (id - B.ORE) % 6 });
export const isStone = (id) => id >= B.STONE && id < B.STONE + 5;

// Daftar nama tile untuk setiap blok: [samping, atas, bawah]
export function tileNamesFor(id) {
  if (id === B.BEDROCK) return ['bedrock', 'bedrock', 'bedrock'];
  if (isStone(id)) { const n = 'stone' + (id - B.STONE); return [n, n, n]; }
  if (isOre(id)) { const o = oreInfo(id); const n = 'ore_' + o.t + '_' + o.i; return [n, n, n]; }
  switch (id) {
    case B.LAVA: return ['lava', 'lava', 'lava'];
    case B.CRUMBLE: return ['crumble', 'crumble', 'crumble'];
    case B.CHEST: return ['chest_side', 'chest_top', 'chest_top'];
    case B.STAIRS_DOWN: return ['stairs_side', 'stairs_down', 'stairs_side'];
    case B.STAIRS_UP: return ['stairs_side', 'stairs_up', 'stairs_side'];
    case B.LIFT: return ['lift_side', 'lift_top', 'lift_side'];
    case B.GRASS: return ['grass_side', 'grass_top', 'dirt'];
    case B.DIRT: return ['dirt', 'dirt', 'dirt'];
    case B.PLANKS: return ['planks', 'planks', 'planks'];
    case B.COBBLE: return ['cobble', 'cobble', 'cobble'];
    case B.LOG: return ['log_side', 'log_top', 'log_top'];
    case B.LEAVES: return ['leaves', 'leaves', 'leaves'];
    case B.ROOF: return ['roof', 'roof', 'roof'];
    case B.PATH: return ['path', 'path', 'path'];
    case B.BRICK: return ['brick', 'brick', 'brick'];
    case B.SAND: return ['sand', 'sand', 'sand'];
    case B.LANTERN: return ['lantern', 'lantern', 'lantern'];
    case B.DARKBRICK: return ['darkbrick', 'darkbrick', 'darkbrick'];
    case B.COUNTER: return ['counter', 'counter', 'counter'];
  }
  return null;
}
export function allTileNames() {
  const s = new Set();
  for (let id = 1; id < 70; id++) { const t = tileNamesFor(id); if (t) t.forEach((n) => s.add(n)); }
  return [...s];
}

// Tabel pencarian cepat untuk mesher dan fisika.
export function buildDefs(tileIndex) {
  const solid = new Uint8Array(256), bright = new Uint8Array(256);
  const faceTile = new Int16Array(256 * 6).fill(-1);
  for (let id = 1; id < 70; id++) {
    const t = tileNamesFor(id);
    if (!t) continue;
    solid[id] = id === B.LAVA ? 0 : 1;
    const [side, top, bot] = t.map((n) => tileIndex[n]);
    const f = [side, side, bot, top, side, side];
    for (let k = 0; k < 6; k++) faceTile[id * 6 + k] = f[k];
  }
  [B.LAVA, B.STAIRS_DOWN, B.STAIRS_UP, B.LIFT, B.LANTERN, B.CHEST].forEach((id) => (bright[id] = 1));
  for (let id = B.ORE; id < B.ORE + 30; id++) bright[id] = 2; // bijih sedikit lebih terang
  return { solid, bright, faceTile };
}
