# Lanternfall

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cunong05/lanternfall-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cunong05/lanternfall-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder. The lighthouse drowned a century ago; the light did
not get the message — and neither did the Fog. Climb 15 floors of branching
rooms, draft a deck card by card, read enemy intents, spend your Flame, and
relight the lamp at the top. Death ends the run; the seed deals a new tower.

## Play

Static files, no build step, no network requests. Serve `game/` with any
static server, or use the bundled one:

```
node serve.ts        # then open http://localhost:8080
```

Mouse and keyboard: click cards or press **1–9**, click an enemy to target,
**Space** ends the turn, **D** views the deck, **H** help, **M** sound.

## What's inside

- **2 keepers** with different starter decks and relics (Maren, Ivo)
- **40+ cards** — attacks, skills and powers in three rarities, all upgradeable,
  built around Stoke, Cracked, Dimmed and Rot
- **A branching map** of battles, elites, a chandler's shop (buy + card
  removal), dry landings (heal or upgrade), strange rooms and sealed caches
- **Enemies with readable intents**, elites that drop relics, and a boss,
  The Fog Itself, with a charged attack you must Guard through
- **14 relics, 7 potions**, curses, deck/draw/discard viewers, synthesized
  sound and a tower drone — all art and audio generated in code, no assets

## Layout

```
game/index.html        page shell
game/src/main.js       boot, input, screen flow, screenshot staging
game/src/cards.js      the card pool and draft logic
game/src/combat.js     turn engine: Flame, Guard, statuses, intents
game/src/enemies.js    the drowned things and their move tables
game/src/mapgen.js     the branching tower map
game/src/run.js        heroes, rewards, shop, rest, events, relics
game/src/render.js     every screen as DOM over the painted tower
game/src/art.js        procedural SVG creatures, icons, backdrop
game/src/audio.js      WebAudio synth effects and drone
main.ts                hands game/ + screenshots/ to /output with a dossier
vendor/makefun-game.ts the make.fun kit library, unmodified
screenshots/           1-combat (cover), 2-map, 3-reward, 4-boss
```

Screenshots are real renders: `?shot=combat|map|reward|boss&seed=7` stages a
deterministic mid-run scene through the game's own state code.

## License

MIT — see [LICENSE](LICENSE).
