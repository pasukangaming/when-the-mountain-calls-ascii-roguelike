// Turn rules: movement, bump combat, brace / throw-stone choices, monster AI,
// gear-gated hazards, quest completion, the changed return, win and death.
import { buildWorld, tileAt, SOLID, W, H } from './world.js';
import { GEAR, questForSeed } from './quest.js';

export function newRun(seedText, rng) {
  const quest = questForSeed(rng);
  const regions = buildWorld(rng, quest);
  return {
    seed: seedText, rng, quest, regions,
    region: 0, x: 4, y: 9,
    hp: 24, maxHp: 24, turn: 0, stones: 3,
    gear: [], log: [
      `The mountain calls. Quest: ${quest.title}.`,
      'Read the clue-stone (?) east of you. Gear gates danger — gather it.',
      'Reach region 9, do the deed, then return to region 1 alive.',
    ],
    questDone: false, changed: false, over: null, braced: false,
    visitedCount: 1, kills: 0,
  };
}

export function say(state, line) {
  state.log.push(line);
  if (state.log.length > 30) state.log.splice(0, state.log.length - 30);
}
export const has = (state, id) => state.gear.includes(id);
export const here = (state) => state.regions[state.region];
export function monsterAt(state, x, y) {
  return here(state).monsters.find((m) => m.alive && m.x === x && m.y === y);
}
export function adjacentMonster(state) {
  return here(state).monsters.find(
    (m) => m.alive && Math.abs(m.x - state.x) + Math.abs(m.y - state.y) === 1);
}

function damage(state, amount, why) {
  if (state.braced) amount = Math.max(0, Math.floor(amount / 2));
  state.hp -= amount;
  say(state, `${why} (-${amount} HP)`);
  if (state.hp <= 0 && !state.over) {
    state.hp = 0;
    state.over = 'death';
    say(state, 'You fall. The mountain keeps you.');
  }
}

function completeQuest(state, how) {
  if (state.questDone) return;
  state.questDone = true;
  state.changed = true;
  say(state, how);
  say(state, '⚠ THE PASS HAS CHANGED: a storm rises, rockfall blocks the cave (region 6), wolves grow bold, the tarn floods.');
  // Rockfall: rubble wall across region 6 corridor (pick clears it, or detour rows).
  const cave = state.regions[5];
  for (let y = 3; y < H - 3; y++) if (y !== 4) cave.tiles[y][19] = 'R';
  // Flooded ford in region 4 and bolder wolves in region 7.
  const tarn = state.regions[3];
  for (let y = 2; y < H - 2; y++) if (tarn.tiles[y][14] === '=') tarn.tiles[y][14] = '~';
  state.regions[6].monsters.push(
    { glyph: 'w', name: 'Storm Wolf', hp: 8, maxHp: 8, dmg: 3, x: 26, y: 6, distracted: 0, alive: true });
}

function pickUp(state) {
  const region = here(state);
  const idx = region.items.findIndex((it) => it.x === state.x && it.y === state.y);
  if (idx === -1) return;
  const item = region.items[idx];
  if (item.kind === 'clue') { say(state, state.quest.clue); return; }
  region.items.splice(idx, 1);
  if (item.kind === 'gear') {
    state.gear.push(item.id);
    say(state, `Picked up ${GEAR[item.id].name} — gates ${GEAR[item.id].gates}.`);
  } else if (item.kind === 'stone') {
    state.stones += 2;
    say(state, 'Gathered throwing stones (+2). Press t beside a monster.');
  } else if (item.kind === 'food') {
    state.hp = Math.min(state.maxHp, state.hp + 6);
    say(state, 'Ate trail rations (+6 HP).');
  } else if (item.kind === 'quest') {
    if (state.quest.id === 'curse' && !has(state, 'lantern')) {
      region.items.push(item);
      say(state, 'The shrine repels you — its curse needs lantern-light. Find the Storm Lantern (region 5).');
    } else {
      completeQuest(state, state.quest.id === 'relic'
        ? 'You lift the Sun Relic! It is warm as morning. Now get home.'
        : 'Lantern-light shatters the curse! The shrine goes quiet. Now get home.');
    }
  }
}

function monsterTurns(state) {
  const region = here(state);
  for (const m of region.monsters) {
    if (!m.alive || state.over) continue;
    if (m.distracted > 0) { m.distracted--; continue; }
    const dist = Math.abs(m.x - state.x) + Math.abs(m.y - state.y);
    const wolfShy = (m.glyph === 'w' || m.beast) && has(state, 'wolfbane') && dist <= 2;
    if (dist === 1) {
      if (wolfShy && state.rng.chance(0.6)) { say(state, `${m.name} shies from your wolfbane.`); continue; }
      damage(state, m.dmg, `${m.name} hits you`);
    } else if (dist <= 8 && !wolfShy) {
      const dx = Math.sign(state.x - m.x), dy = Math.sign(state.y - m.y);
      const tries = Math.abs(state.x - m.x) > Math.abs(state.y - m.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
      for (const [mx, my] of tries) {
        const nx = m.x + mx, ny = m.y + my;
        if (!SOLID.has(tileAt(region, nx, ny)) && tileAt(region, nx, ny) !== 'O' &&
            !monsterAt(state, nx, ny) && !(nx === state.x && ny === state.y)) {
          m.x = nx; m.y = ny; break;
        }
      }
    }
  }
}

function hazardTurn(state) {
  const def = here(state).def;
  const cold = def.hazard === 'cold' || def.hazard === 'icecold' || (state.changed && state.region >= 4);
  if (cold && !has(state, 'cloak') && state.turn % 2 === 0) damage(state, 1, 'The cold wind bites (no Warm Cloak)');
  else if (state.changed && state.region >= 4 && has(state, 'cloak') && state.turn % 6 === 0) say(state, 'Storm wind howls; your cloak holds.');
}

function endTurn(state) {
  state.turn++;
  monsterTurns(state);
  if (!state.over) hazardTurn(state);
  state.braced = false;
  if (!state.over && state.questDone && state.region === 0) {
    state.over = 'victory';
    say(state, 'You reach the Trailhead alive. The mountain lets you go — this time.');
  }
}

export function act(state, action) {
  if (state.over) return;
  const region = here(state);
  if (action.type === 'wait') { say(state, 'You wait, watching.'); endTurn(state); return; }
  if (action.type === 'brace') {
    state.braced = true;
    say(state, 'You brace — next damage halved, and your counter is ready.');
    endTurn(state); return;
  }
  if (action.type === 'throw') {
    const m = adjacentMonster(state) ||
      region.monsters.find((mm) => mm.alive && Math.abs(mm.x - state.x) + Math.abs(mm.y - state.y) <= 4);
    if (state.stones <= 0) { say(state, 'No stones left. Gather more (o).'); return; }
    if (!m) { say(state, 'No monster in stone range.'); return; }
    state.stones--;
    m.distracted = 3;
    say(state, `Stone clatters past the ${m.name} — it chases the noise (distracted 3 turns). Slip away!`);
    endTurn(state); return;
  }
  if (action.type !== 'move') return;
  const nx = state.x + action.dx, ny = state.y + action.dy;
  const target = monsterAt(state, nx, ny);
  if (target) {
    let dmg = 2 + state.rng.int(0, 2) + (has(state, 'spear') ? 2 : 0);
    if (target.beast && has(state, 'wolfbane')) dmg += 2;
    target.hp -= dmg;
    say(state, `You hit the ${target.name} for ${dmg} (HP ${Math.max(0, target.hp)}/${target.maxHp}).`);
    if (target.hp <= 0) {
      target.alive = false; state.kills++;
      if (target.beast) completeQuest(state, 'The Beast flees howling into the storm — driven out! Now get home.');
      else say(state, `The ${target.name} dies.`);
    }
    endTurn(state); return;
  }
  const tile = tileAt(region, nx, ny);
  if (tile === '+') {
    const dir = nx === 0 ? 'W' : nx === W - 1 ? 'E' : ny === 0 ? 'N' : 'S';
    const dest = region.exits[dir];
    if (dest === undefined) { say(state, 'That path is snowed shut.'); return; }
    state.region = dest;
    const d = here(state);
    if (!d.visited) { d.visited = true; state.visitedCount++; }
    // Enter from the opposite edge.
    if (dir === 'E') { state.x = 1; state.y = 9; }
    if (dir === 'W') { state.x = W - 2; state.y = 9; }
    if (dir === 'S') { state.x = 19; state.y = 1; }
    if (dir === 'N') { state.x = 19; state.y = H - 2; }
    say(state, `Region ${dest + 1}/9 — ${d.def.name}. ${d.def.note}`);
    endTurn(state); return;
  }
  if (tile === 'R') {
    if (has(state, 'pick')) {
      region.tiles[ny][nx] = '.';
      say(state, 'Your Rock Pick cracks the rockfall rubble open.');
      endTurn(state);
    } else say(state, 'Rockfall rubble (R) blocks you. A Rock Pick (region 7) clears it — or find a gap.');
    return;
  }
  if (tile === 'O') {
    if (has(state, 'rope')) {
      state.x = nx; state.y = ny;
      say(state, 'You cross the chasm on your rope, hand over hand.');
      endTurn(state);
    } else say(state, 'A chasm (O)! Without a Hemp Rope (region 2) you cannot cross.');
    return;
  }
  if (SOLID.has(tile)) { say(state, tile === '~' ? 'Deep water blocks you.' : 'Blocked.'); return; }
  state.x = nx; state.y = ny;
  pickUp(state);
  // Ice slide without crampons.
  if (tile === '=' && !has(state, 'crampons')) {
    const sx = state.x + action.dx, sy = state.y + action.dy;
    if (!SOLID.has(tileAt(region, sx, sy)) && !monsterAt(state, sx, sy)) {
      state.x = sx; state.y = sy;
      say(state, 'Ice! You slide an extra tile (Iron Crampons would grip).');
      pickUp(state);
    }
  }
  endTurn(state);
}
