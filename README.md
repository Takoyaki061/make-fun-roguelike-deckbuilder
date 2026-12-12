# LAMPWICK

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Takoyaki061/make-fun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Takoyaki061/make-fun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about keeping one small light alive. You are the last
keeper of a lighthouse whose lamp is going out — and the things in the dark
have learned to sip its light. Climb the Stair of Tides through nine floors of
fights, elites, shops, rests and mysteries, build your deck card by card, and
face **The Dark Tender** in the lamp room.

## The twist: Wick

Your energy is **Wick** — the lamp's flame itself. It carries over between
turns (gain 3 a turn, cap 6), cards stoke it, moths sip it straight out of
your lamp, and if you end a turn at zero Wick the dark lapses in and bites.
Hoard it for a huge **Last Light**, or spend it every turn before something
drinks it.

## How to play

- **Map:** click a glowing room. Fights win cards, elites win relics, rests
  heal or upgrade, shops sell cards/relics/removal, mysteries are mysteries.
- **Combat:** click a card to play it. Attack cards with several enemies
  ask you to click a target. Every enemy shows its **intent** — block the
  big hit, Dazzle the swarm, Smolder what you cannot reach.
- **Statuses:** Smolder burns each turn, Dazzle weakens attacks by 25%,
  Exposed takes +50% damage, Kindled adds damage to your attacks, Soot
  clogs your deck.
- **Win:** kill the Dark Tender on floor 9. **Lose:** your HP hits zero.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Play cards, pick targets, choose rooms and rewards |
| `1`–`9` | Play the card in that hand slot |
| `E` / `Space` | End turn |
| `Esc` | Cancel targeting / close deck view |
| `M` | Mute |

Runs are seeded: open `game/index.html?seed=anything` to replay a run.
Screenshot states: `?shot=cover|map|reward|shop&seed=7` (see `shots.json`).

## Run it

No build step, no network, no dependencies. Open `game/index.html` in a
desktop browser, or serve the folder with any static server. All art is
hand-drawn inline SVG and all sound is synthesized with WebAudio — there are
no image or audio files.

## Structure

```
game/index.html        page shell, loads the scripts below
game/style.css         the lamplit night: scenery, cards, map, overlays
game/src/rng.js        seeded RNG (?seed= reproduces a run)
game/src/data-cards.js 33 cards: starters, commons, uncommons, rares, Soot
game/src/data-enemies.js 10 enemies, encounter tables, 10 relics, 4 events
game/src/art.js        inline SVG sprites (keeper, moths, boss) and icons
game/src/audio.js      WebAudio synth sound effects
game/src/state.js      run state and the branching 9-floor map generator
game/src/combat.js     Wick, hand, intents, statuses, enemy turns
game/src/render.js     combat / map / shop / reward / title screens
game/src/main.js       game flow, input, screenshot states
main.ts                hand-in: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts kit library (unchanged)
screenshots/           1-cover, 2-map, 3-reward, 4-shop
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
