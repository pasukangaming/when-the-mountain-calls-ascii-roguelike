// World generation: nine connected regions in a 3x3 snake pass.
// Each region is a tile grid; exits (+) lead to the neighbouring region.
import { GEAR, GEAR_REGION } from './quest.js';

export const W = 38;
export const H = 19;

// Snake layout on the 3x3 pass map: 1-2-3 / 6-5-4 / 7-8-9 (reading the mini-map).
export const REGION_DEFS = [
  { name: 'Trailhead',          col: 0, row: 0, floor: '.', scatter: 'T', hazard: null,    note: 'The carved clue-stone stands here.' },
  { name: 'Pine Hollow',        col: 1, row: 0, floor: '.', scatter: 'T', hazard: null,    note: 'Old camp gear lies in the pines.' },
  { name: 'Scree Slope',        col: 2, row: 0, floor: ':', scatter: '^', hazard: 'chasm', note: 'A chasm cuts the slope. Rope crosses it.' },
  { name: 'Frozen Tarn',        col: 2, row: 1, floor: '.', scatter: '~', hazard: 'ice',   note: 'Black ice. Crampons grip; bare boots slide.' },
  { name: 'Wind Gap',           col: 1, row: 1, floor: '.', scatter: '^', hazard: 'cold',  note: 'Killing wind. A warm cloak answers it.' },
  { name: 'Hollow Cave',        col: 0, row: 1, floor: '.', scatter: '#', hazard: 'dark',  note: 'Pitch dark beyond a few steps. Bring light.' },
  { name: 'Wolf Den',           col: 0, row: 2, floor: '.', scatter: 'T', hazard: 'wolves',note: 'Wolves den here. Wolfbane keeps them off.' },
  { name: 'Summit Cairn',       col: 1, row: 2, floor: ':', scatter: '^', hazard: 'icecold', note: 'Ice and wind together, near the top.' },
  { name: 'Heart of the Mountain', col: 2, row: 2, floor: '.', scatter: '^', hazard: 'cold', note: 'Whatever the seed sent you for is here.' },
];

const MONSTERS = [
  [], // 1 trailhead: safe
  [{ glyph: 'r', name: 'Cave Rat', hp: 3, dmg: 1 }],
  [{ glyph: 'g', name: 'Scree Goat', hp: 5, dmg: 2 }],
  [{ glyph: 's', name: 'Ice Serpent', hp: 5, dmg: 2 }],
  [{ glyph: 'h', name: 'Wind Harpy', hp: 6, dmg: 2 }],
  [{ glyph: 'b', name: 'Cave Bat', hp: 4, dmg: 1 }, { glyph: 'b', name: 'Cave Bat', hp: 4, dmg: 1 }],
  [{ glyph: 'w', name: 'Grey Wolf', hp: 7, dmg: 3 }, { glyph: 'w', name: 'Grey Wolf', hp: 7, dmg: 3 }],
  [{ glyph: 'Y', name: 'Summit Yeti', hp: 10, dmg: 3 }],
  [{ glyph: 'w', name: 'Grey Wolf', hp: 7, dmg: 3 }],
];

// Direction from region i to i+1 in the snake, and the exit tile for it.
function linkDir(i) {
  const a = REGION_DEFS[i], b = REGION_DEFS[i + 1];
  if (b.col > a.col) return 'E';
  if (b.col < a.col) return 'W';
  return 'S';
}
const EXIT_POS = { E: [W - 1, 9], W: [0, 9], S: [19, H - 1], N: [19, 0] };
const OPPOSITE = { E: 'W', W: 'E', S: 'N', N: 'S' };

function blankRegion(def, rng) {
  const tiles = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const border = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      row.push(border ? '#' : def.floor);
    }
    tiles.push(row);
  }
  // Seeded scatter of scenery, kept off the middle corridor so paths stay open.
  for (let n = 0; n < 85; n++) {
    const x = rng.int(1, W - 2), y = rng.int(1, H - 2);
    if (Math.abs(y - 9) <= 1 || Math.abs(x - 19) <= 1) continue;
    if (rng.chance(0.75)) tiles[y][x] = def.scatter;
  }
  return tiles;
}

function paintHazard(tiles, def, rng) {
  if (def.hazard === 'chasm') {
    for (let y = 1; y < H - 1; y++) tiles[y][24] = 'O'; // chasm column; rope bridges it
    tiles[9][24] = 'O';
  }
  if (def.hazard === 'ice' || def.hazard === 'icecold') {
    for (let y = 2; y < H - 2; y++)
      for (let x = 4; x < W - 4; x++)
        if (rng.chance(0.55)) tiles[y][x] = '=';
  }
  if (def.hazard === 'dark') {
    for (let n = 0; n < 26; n++) {
      const x = rng.int(2, W - 3), y = rng.int(2, H - 3);
      if (Math.abs(y - 9) > 1) tiles[y][x] = '#';
    }
  }
}

export function buildWorld(rng, quest) {
  const regions = REGION_DEFS.map((def, i) => {
    const tiles = blankRegion(def, rng);
    paintHazard(tiles, def, rng);
    const exits = {};
    if (i < 8) {
      const d = linkDir(i);
      const [x, y] = EXIT_POS[d];
      tiles[y][x] = '+';
      exits[d] = i + 1;
    }
    if (i > 0) {
      const d = OPPOSITE[linkDir(i - 1)];
      const [x, y] = EXIT_POS[d];
      tiles[y][x] = '+';
      exits[d] = i - 1;
    }
    // Keep a walkable corridor to every exit.
    for (let x = 1; x < W - 1; x++) if (tiles[9][x] === '#' || tiles[9][x] === 'T') tiles[9][x] = def.floor;
    for (let y = 1; y < H - 1; y++) if (tiles[y][19] === '#' || tiles[y][19] === 'T') tiles[y][19] = def.floor;
    if (def.hazard === 'chasm') tiles[9][24] = 'O';
    return { index: i, def, tiles, exits, items: [], monsters: [], visited: i === 0 };
  });

  // Gear, stones and food placed in their guaranteed regions.
  for (const [id, regionNo] of Object.entries(GEAR_REGION)) {
    const r = regions[regionNo - 1];
    r.items.push({ kind: 'gear', id, glyph: GEAR[id].glyph, x: 8 + rng.int(0, 6), y: 5 + rng.int(0, 3) });
  }
  regions.forEach((r, i) => {
    if (i > 0) r.items.push({ kind: 'stone', glyph: 'o', x: rng.int(4, W - 5), y: 7 });
    if (i % 2 === 1) r.items.push({ kind: 'food', glyph: ',', x: rng.int(4, W - 5), y: 12 });
    for (const m of MONSTERS[i]) {
      r.monsters.push({ ...m, maxHp: m.hp, x: rng.int(22, W - 5), y: rng.int(4, H - 5), distracted: 0, alive: true });
    }
  });
  // Nothing spawns inside rock or trees: clear the tile under every item/monster.
  for (const r of regions) {
    for (const it of r.items) {
      if (SOLID.has(r.tiles[it.y][it.x])) r.tiles[it.y][it.x] = r.def.floor;
      if (it.kind === 'gear') // carve a path from the corridor so gear is always reachable
        for (let y = Math.min(it.y, 9); y <= Math.max(it.y, 9); y++)
          if (r.tiles[y][it.x] !== 'O') r.tiles[y][it.x] = r.def.floor;
    }
    for (const m of r.monsters) if (SOLID.has(r.tiles[m.y][m.x])) r.tiles[m.y][m.x] = r.def.floor;
  }
  // Clue stone in region 1.
  regions[0].items.push({ kind: 'clue', glyph: '?', x: 12, y: 7 });
  // Quest target in region 9.
  const heart = regions[8];
  if (quest.id === 'beast') {
    heart.monsters.push({ glyph: 'B', name: 'The Beast', hp: 16, maxHp: 16, dmg: 4, x: 28, y: 9, distracted: 0, alive: true, beast: true });
  } else {
    heart.items.push({ kind: 'quest', glyph: quest.targetGlyph, x: 29, y: 9 });
  }
  return regions;
}

export const SOLID = new Set(['#', 'T', '^', '~']);
export function tileAt(region, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return '#';
  return region.tiles[y][x];
}
