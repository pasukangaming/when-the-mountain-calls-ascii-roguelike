// The seed's one quest, its true clue, and the gear that gates the pass.
// Gear is always placed before the danger it answers, so every seed is solvable.
export const GEAR = {
  cloak:    { glyph: '(', name: 'Warm Cloak',     gates: 'cold wind (regions 5, 8, 9)' },
  rope:     { glyph: '/', name: 'Hemp Rope',      gates: 'the chasm (region 3)' },
  crampons: { glyph: 'v', name: 'Iron Crampons',  gates: 'ice — no sliding (4, 8)' },
  lantern:  { glyph: '!', name: 'Storm Lantern',  gates: 'cave dark (region 6)' },
  spear:    { glyph: '|', name: 'Ash Spear',      gates: '+2 damage; wounds the Beast' },
  wolfbane: { glyph: '%', name: 'Wolfbane Charm', gates: 'wolves keep their distance' },
  pick:     { glyph: 'T', name: 'Rock Pick',      gates: 'clears rockfall rubble' },
};

// Which region each piece of gear waits in (1-based). Always before its gate.
export const GEAR_REGION = {
  cloak: 2, rope: 2, crampons: 3, lantern: 5, spear: 6, wolfbane: 6, pick: 7,
};

export const QUESTS = [
  {
    id: 'relic',
    title: 'Recover the Sun Relic',
    goal: 'Take the Sun Relic (*) in region 9, then return alive to region 1.',
    clue: 'Carved stone: "The Sun Relic sleeps in the Heart (9), past ice, dark and wolves. Bring it home."',
    targetGlyph: '*',
    targetName: 'Sun Relic',
  },
  {
    id: 'curse',
    title: 'Break the Mountain Curse',
    goal: 'Reach the cursed shrine (&) in region 9 and break it with lantern-light (bump it), then return to region 1.',
    clue: 'Carved stone: "A curse festers on the shrine in the Heart (9). Lantern-light breaks it. Then come home."',
    targetGlyph: '&',
    targetName: 'Cursed Shrine',
  },
  {
    id: 'beast',
    title: 'Drive Out the Beast',
    goal: 'Drive the Beast (B) from region 9 — spear or wolfbane helps — then return alive to region 1.',
    clue: 'Carved stone: "The Beast lairs in the Heart (9). It fears ash-wood and wolfbane. Drive it out, come home."',
    targetGlyph: 'B',
    targetName: 'The Beast',
  },
];

export function questForSeed(rng) {
  return QUESTS[rng.int(0, QUESTS.length - 1)];
}
