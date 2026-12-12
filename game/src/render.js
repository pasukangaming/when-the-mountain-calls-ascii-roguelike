// Rendering: coloured ASCII map on the left, always-visible quest panel on the
// right, message log and controls below. Everything a judge needs is on screen.
import { W, H, REGION_DEFS } from './world.js';
import { GEAR } from './quest.js';
import { here, adjacentMonster, has } from './combat.js';

const TILE_CLASS = {
  '#': 'wall', 'T': 'tree', '^': 'peak', '~': 'water', '=': 'ice', 'O': 'chasm',
  '+': 'exit', 'R': 'rubble', '.': 'floor', ':': 'scree',
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function sightRadius(state) {
  if (here(state).def.hazard === 'dark' && !has(state, 'lantern')) return 3;
  if (state.changed) return 17; // storm narrows sight
  return 99;
}

function mapHtml(state) {
  const region = here(state);
  const radius = sightRadius(state);
  const itemAt = new Map(region.items.map((it) => [`${it.x},${it.y}`, it]));
  const monAt = new Map(region.monsters.filter((m) => m.alive).map((m) => [`${m.x},${m.y}`, m]));
  let html = '';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dist = Math.max(Math.abs(x - state.x), Math.abs(y - state.y));
      if (dist > radius) { html += '<span class="dark"> </span>'; continue; }
      if (x === state.x && y === state.y) { html += '<span class="player">@</span>'; continue; }
      const m = monAt.get(`${x},${y}`);
      if (m) { html += `<span class="${m.beast ? 'beast' : 'monster'}">${m.glyph}</span>`; continue; }
      const item = itemAt.get(`${x},${y}`);
      if (item) {
        const cls = item.kind === 'quest' ? 'quest-item' : item.kind === 'gear' ? 'gear-item' : 'item';
        html += `<span class="${cls}">${esc(item.glyph)}</span>`; continue;
      }
      const tile = region.tiles[y][x];
      html += `<span class="${TILE_CLASS[tile] || 'floor'}">${tile}</span>`;
    }
    html += '\n';
  }
  return html;
}

function passMapHtml(state) {
  // 3x3 mini-map of the nine regions; @ = you, * = quest, ✓ = visited.
  const cells = REGION_DEFS.map((def, i) => ({ def, i })).sort(
    (a, b) => a.def.row - b.def.row || a.def.col - b.def.col);
  let html = '<div class="passmap">';
  for (const { i } of cells) {
    const mark = i === state.region ? '@' : i === 8 ? '*' : state.regions[i].visited ? '✓' : '·';
    html += `<span class="${i === state.region ? 'here' : ''}">${i + 1}${mark}</span>`;
  }
  return html + '</div>';
}

function outcomeHtml(state) {
  const win = state.over === 'victory';
  return `<div class="outcome">
    <div class="outcome-title ${win ? 'win' : 'lose'}">${win ? '★ VICTORY ★' : '✝ YOU DIED ✝'}</div>
    <p>${win ? 'Quest complete and home alive. The pass closes behind you.' :
      'Death ends the run. The mountain keeps another name.'}</p>
    <table>
      <tr><td>Quest</td><td>${state.quest.title} — ${state.questDone ? 'DONE' : 'unfinished'}</td></tr>
      <tr><td>Seed</td><td>${esc(state.seed)}</td></tr>
      <tr><td>Turns</td><td>${state.turn}</td></tr>
      <tr><td>Regions visited</td><td>${state.visitedCount} / 9</td></tr>
      <tr><td>Monsters slain</td><td>${state.kills}</td></tr>
      <tr><td>Gear carried</td><td>${state.gear.map((g) => GEAR[g].name).join(', ') || 'none'}</td></tr>
    </table>
    <p class="epitaph">${win ? '"She came back down, and the mountain was quiet."' :
      '"He climbed for the calling, and the calling kept him."'}</p>
    <p class="again">Press <b>R</b> for a new seed · same seed always rebuilds this pass</p>
  </div>`;
}

export function render(state, els) {
  const region = here(state);
  els.map.innerHTML = state.over ? outcomeHtml(state) : mapHtml(state);
  const foe = adjacentMonster(state);
  const gearList = Object.entries(GEAR).map(([id, g]) =>
    `<li class="${has(state, id) ? 'have' : 'lack'}">${g.glyph} ${g.name} — ${g.gates}${has(state, id) ? ' ✓' : ' ✗'}</li>`).join('');
  els.panel.innerHTML = `
    <h1>WHEN THE<br>MOUNTAIN CALLS</h1>
    <div class="sub">an ASCII roguelike · 9 regions · 1 quest</div>
    <div class="row"><span>Seed</span><b>${esc(state.seed)}</b></div>
    <div class="row"><span>Region</span><b>${state.region + 1}/9 ${region.def.name}</b></div>
    ${passMapHtml(state)}
    <div class="row"><span>HP</span><b class="${state.hp <= 7 ? 'hurt' : ''}">${'█'.repeat(Math.max(0, Math.round(state.hp / 2)))}${state.hp}/${state.maxHp}</b></div>
    <div class="row"><span>Turn</span><b>${state.turn}</b><span>Stones</span><b>${state.stones} (t)</b></div>
    <h2>QUEST ${state.questDone ? '✓ DONE — RETURN HOME' : ''}</h2>
    <p class="quest">${state.quest.title}. ${state.quest.goal}</p>
    <h2>TRUE CLUE</h2>
    <p class="clue">${state.quest.clue}</p>
    ${state.changed ? '<div class="changed">⚠ PASS CHANGED: storm + rockfall (6) + bold wolves + flooded tarn. Get home!</div>' : ''}
    <h2>GEAR (gates danger)</h2>
    <ul class="gear">${gearList}</ul>
    ${foe && !state.over ? `<div class="choice">⚔ ${foe.name} (HP ${foe.hp}/${foe.maxHp}) lunges next turn!<br>
      <b>[move into it]</b> attack · <b>[move away]</b> dodge/flee<br>
      <b>[b]</b> brace (½ damage) · <b>[t]</b> throw stone (distract)<br>
      <b>[.]</b> wait &amp; watch · use ice/chasm/doorways as terrain</div>` : ''}
    <div class="credits">ASCII art &amp; code: audiospain812 for @arif-teguh-ristyan — original, no external assets, no libraries.</div>`;
  els.log.innerHTML = state.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('');
}
