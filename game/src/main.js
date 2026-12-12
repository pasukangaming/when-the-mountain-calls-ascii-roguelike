// Boot: read ?seed= / ?shot=, build the run, wire keys to turns, render.
import { makeRng, randomSeedText } from './rng.js';
import { newRun, act } from './combat.js';
import { render } from './render.js';
import { bindKeys } from './input.js';
import { stageShot } from './shots.js';

const els = {
  map: document.getElementById('map'),
  panel: document.getElementById('panel'),
  log: document.getElementById('log'),
};
const params = new URLSearchParams(location.search);
let state;

function start(seedText) {
  state = newRun(seedText, makeRng(seedText));
  const shot = params.get('shot');
  if (shot) stageShot(state, shot);
  render(state, els);
  window.__mountain = state; // handy for local play-testing in devtools
}

bindKeys(
  (action) => { act(state, action); render(state, els); },
  () => start(randomSeedText()),
);
start(params.get('seed') || 'falcon-2026');
