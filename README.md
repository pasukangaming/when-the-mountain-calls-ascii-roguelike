[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/pasukangaming/when-the-mountain-calls-ascii-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/pasukangaming/when-the-mountain-calls-ascii-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

# When the Mountain Calls — The ASCII Roguelike

A seeded ASCII roguelike in the browser. Each seed builds a mountain pass of
**nine connected regions** (Trailhead → Pine Hollow → Scree Slope → Frozen
Tarn → Wind Gap → Hollow Cave → Wolf Den → Summit Cairn → Heart of the
Mountain) and sets exactly **one quest**: recover the Sun Relic, break the
curse, or drive out the Beast. A carved clue-stone in region 1 always tells
the truth about your seed.

Gear found in the pass gates danger: Hemp Rope crosses the chasm, Iron
Crampons grip ice, a Warm Cloak answers the killing wind, a Storm Lantern
lights the cave, an Ash Spear and Wolfbane Charm face the wolves and the
Beast, and a Rock Pick clears rockfall. Ordinary encounters are tactical:
attack, dodge, brace (`b`, half damage), throw a stone (`t`, distracts for
3 turns), wait (`.`), or use ice, chasms and doorways as terrain.

Finish the quest and the pass **changes** for the way back — storm, rockfall
in the cave, bolder wolves, a flooded tarn. Return to region 1 alive to win;
death ends the run and reports its outcome.

## How to play

Open `game/index.html` in desktop Chrome (no network, no build step), or:

```sh
node serve.ts          # then open http://localhost:8080
```

Controls: arrows / WASD / hjkl move (bump = attack), `.` wait, `b` brace,
`t` throw stone, `+` exits lead to the next region, `R` new seed.
Add `?seed=word-1234` to replay the exact same pass.

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

ASCII art & code: audiospain812 for @arif-teguh-ristyan — original work, no
external assets, no libraries. MIT licensed.
