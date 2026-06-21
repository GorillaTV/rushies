# Gold Rush: A Digger's Tale

An educational browser game about the 1850s Victorian (Australian) gold rush, told
from the perspective of a young immigrant digger. Built for Year 5–6 students on
**touch-screen** devices. This repository contains **Chapter 1 — "Panning the Creek"**.

Historical content is grounded in the National Museum of Australia "Gold rushes" and
"Eureka Stockade" defining-moments resources.

## The game (Chapter 1)

- **Story intro** — you play a named digger whose **origin is randomly chosen** from
  nationalities genuinely present at the Eureka Stockade (Irish, Italian, Chinese,
  German, English, Scottish, Welsh, American). This seeds the multicultural goldfields
  that matter later at Eureka.
- **Map of Ballarat hub** — choose one of several **creek/river pins** to pan, or visit
  **Home Camp**. You get **3 panning days (turns) total**.
- **Panning mini-game (touch-first)** — drag a finger to **swirl and wash the dirt** out
  of the pan, revealing gold specks, then **pick them out** before your water runs low.
  Richer spots hold more gold; re-panning a spot gives diminishing returns.
- **Home Camp** — spend gold on a **better pan** (washes faster, more water) or a
  **meal** (steadier hands next pan), and read short story beats and "Did you know?"
  facts.
- Ends with a tally and a lead-in to Chapter 2 (The Deep Lead — licence pressure mining).

## Tech

- [Phaser 3](https://phaser.io/) + TypeScript, bundled with [Vite](https://vitejs.dev/).
- Single-player, no backend. Progress is saved to the browser's `localStorage`.
- Renders at 1280×720 and scales to fit any screen; mouse and touch both work.

## Run it

```bash
npm install
npm run dev      # start the dev server (Vite prints the local URL)
```

Open the printed URL (e.g. http://localhost:5173/) in a browser.

## Build & deploy

```bash
npm run build    # type-checks then outputs a static site to dist/
npm run preview  # locally preview the production build
```

`dist/` is a fully static bundle. It uses relative paths (`base: "./"`), so it can be
hosted on GitHub Pages or any static host — just upload the contents of `dist/`.

## Smoke test (optional)

A headless check that boots every scene and exercises the panning mechanic, failing on
any console/page error. Requires Microsoft Edge installed (path set in `smoke-test.mjs`).

```bash
npm run dev          # in one terminal (defaults shown assume port 5180)
npm run smoke        # in another
```

## Project layout

```
src/
  main.ts            # Phaser game config + scene list
  data/              # constants, origins, spots, shop, facts (game content)
  systems/           # GameState, SaveManager, UI helpers
  scenes/
    BootScene        # boot
    PreloadScene     # loads art, generates textures (brush, speck, pin)
    MenuScene        # title screen (splash art)
    IntroScene       # origin-flavoured opening story
    MapScene         # Map of Ballarat hub + pins
    PanScene         # core touch panning mini-game
    CampScene        # Home Camp shop / rest / story
    InterstitialScene# "Did you know?" cards between turns
    ChapterEndScene  # end-of-chapter tally + Chapter 2 teaser
public/assets/img/   # title.png, map_ballarat.png
```

## Coming next

- **Chapter 2 — The Deep Lead:** shaft mining and money management under the historical
  Miner's Licence fees and random "licence-hunt" inspections.
- **Chapter 3 — The Eureka Stockade:** an age-appropriate, non-graphic retelling of the
  1854 rebellion and the democratic reforms that followed.
