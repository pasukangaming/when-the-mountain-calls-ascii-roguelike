// Screenshot staging (?shot=1..4): each scene sets real game state, then the
// normal renderer draws it — no fake overlays, same code a player sees.
import { say } from './combat.js';
import { GEAR } from './quest.js';

function give(state, ids) {
  for (const id of ids) if (!state.gear.includes(id)) state.gear.push(id);
  for (const region of state.regions)
    region.items = region.items.filter((it) => !(it.kind === 'gear' && ids.includes(it.id)));
}
function visit(state, upTo) {
  state.regions.forEach((r, i) => { if (i <= upTo) r.visited = true; });
  state.visitedCount = upTo + 1;
}

export function stageShot(state, shot) {
  if (shot === '1') {
    // Cover: region 2 pines, first gear in hand, quest + clue + pass map legible.
    give(state, ['cloak', 'rope']);
    visit(state, 1);
    state.region = 1; state.x = 14; state.y = 9; state.turn = 23;
    state.log = [
      state.quest.clue,
      'Picked up Warm Cloak — gates cold wind (regions 5, 8, 9).',
      'Picked up Hemp Rope — gates the chasm (region 3).',
      'Region 2/9 — Pine Hollow. East (+) climbs to the Scree Slope.',
    ];
  } else if (shot === '2') {
    // Ordinary encounter: a wolf adjacent in region 7, choice prompt showing.
    give(state, ['cloak', 'rope', 'crampons', 'lantern', 'spear', 'wolfbane']);
    visit(state, 6);
    state.region = 6; state.x = 18; state.y = 9; state.turn = 141; state.hp = 17; state.stones = 4;
    const den = state.regions[6];
    den.monsters = [
      { glyph: 'w', name: 'Grey Wolf', hp: 5, maxHp: 7, dmg: 3, x: 19, y: 9, distracted: 0, alive: true },
      { glyph: 'w', name: 'Grey Wolf', hp: 7, maxHp: 7, dmg: 3, x: 25, y: 6, distracted: 0, alive: true },
    ];
    state.log = [
      'Region 7/9 — Wolf Den. Wolves den here. Wolfbane keeps them off.',
      'You hit the Grey Wolf for 4 (HP 5/7).',
      'The second wolf circles north. The doorway west is a chokepoint.',
      'Choose: attack, dodge, brace [b], throw a stone [t], or flee.',
    ];
  } else if (shot === '3') {
    // Changed return: quest done, storm up, rockfall rubble in the cave.
    give(state, Object.keys(GEAR));
    visit(state, 8);
    state.questDone = true; state.changed = true;
    const cave = state.regions[5];
    for (let y = 3; y < 16; y++) if (y !== 4) cave.tiles[y][19] = 'R';
    cave.monsters.push({ glyph: 'b', name: 'Cave Bat', hp: 4, maxHp: 4, dmg: 1, x: 24, y: 7, distracted: 0, alive: true });
    state.region = 5; state.x = 15; state.y = 9; state.turn = 268; state.hp = 13;
    state.log = [
      'Quest done in the Heart (9). You turn for home —',
      '⚠ THE PASS HAS CHANGED: storm rises, rockfall blocks the cave, wolves grow bold, the tarn floods.',
      'Rockfall rubble (R) walls the corridor. Your Rock Pick can crack it; the gap north is a detour.',
      'Region 6/9 — Hollow Cave, on the way back. Regions 5→1 still to cross.',
    ];
  } else if (shot === '4') {
    // Outcome: victory screen with full run report.
    give(state, Object.keys(GEAR));
    visit(state, 8);
    state.questDone = true; state.changed = true; state.over = 'victory';
    state.region = 0; state.turn = 341; state.hp = 9; state.kills = 6;
    state.log = ['You reach the Trailhead alive. The mountain lets you go — this time.'];
    say(state, 'Run complete. Press R for a new seed.');
  }
  return state;
}
