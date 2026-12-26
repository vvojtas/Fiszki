# Design

## Context

- The run screen (`app/src/ui/app.ts`, `RunScreen`) shows progress with `RewardView` (`app/src/ui/reward.ts`): a picture under a tile grid planned by `planReveal` in `app/src/game/progress.ts`. `Run` (`app/src/game/run.ts`) carries the tile plan, and `startRun` measures the picture's aspect before it starts. `build-decks.mjs` writes `data/rewards.json` from `public/rewards/`.
- The emblem lives in `design/emblems/`. `demo.html` holds the version the app needs: one inline SVG with mode classes (`m-base`, `m-entrance`, `m-correct`, `m-incorrect`, `m-full`, `m-settle`), the CSS for all of them, `setEmblemProgress(p)` (radius table + ring dash offset, with a 0.5 s CSS transition) and `playMode()` / `settleFastSpin()`. The SVG uses fixed ids (`emb-clip`, `fill`, `fill-clip`, `fill-clip-c`, `ring`). `design/emblems/red-lion.svg` must never change.
- The screens use one global blue-purple gradient in `style.css`. The catchphrase `public/sounds/pl/super_moc_aktywacja.mp3` is already shipped but not used.
- Screen tests use Playwright with `animations: "disabled"` for screenshots and route data files in `e2e/fixtures.ts`, including an empty `rewards.json`.

## Goals / Non-Goals

**Goals:**
- One emblem component that the run screen, the large overlay, the end screen and the start-screen belt all create, each as its own inline SVG.
- Hero data (colours + emblem markup) in one place, so a second hero is a data addition.
- Keep run logic (queue, retries, counter) unchanged apart from dropping the tile plan.

**Non-Goals:**
- Choosing between heroes, unlocking belt slots, or saving earned emblems (the belt's empty slots are decoration).
- New sounds besides the existing catchphrase; the triumph and wrong sounds stay synthesized.
- Web fonts or new image assets; the skyline, halftone and starbursts are CSS/inline SVG.

## Decisions

### Emblem markup and CSS move into the app as source files
Copy the `<svg>` from `demo.html` to `app/src/ui/emblem/red-lion.svg` and its emblem CSS (the `.lion-emblem`/`m-*` rules, keyframes and reduced-motion rule) to `app/src/ui/emblem/emblem.css`. The SVG is imported with Vite's `?raw`, so it ships in the JS bundle and works offline without an extra request.
*Alternative:* import `design/emblems/demo.html` directly and cut the SVG out at build time. Rejected: it couples the app to a demo page's layout. The design folder stays the reference; `design/emblems/README.md` gets a line saying the app's copy is in `app/src/ui/emblem/`.

### `Emblem` class with unique ids per instance
`new Emblem(hero)` parses the markup, rewrites every `id` and `url(#…)` reference with a per-instance suffix (up to four emblems can be on screen: belt, top bar, overlay, end screen), and exposes:
- `setProgress(p, { animate })`: the demo's radius table and ring offset. The progress transition is lengthened from 0.5 s to 0.72 s for the "rise gradually" step; `animate: false` sets it at once (new overlay, belt, end screen).
- `play(mode)`: the demo's `playMode`, including `settleFastSpin`. Returns a promise that resolves when a one-time animation ends (entrance 1.6 s, correct 1.12 s, incorrect 2 s; resolves at once under reduced motion), then switches back to `m-base` unless told otherwise.
- `data-progress` (0–100, rounded) and `data-mode` on the root SVG for the screen tests.

The id suffixing and radius table are pure functions (`emblem/progress.ts`), unit tested without a DOM library.

### Feedback timing in the run
```
Dobrze:   triumph sound + open overlay (emblem at old %, play "correct")
          -> after roar (1.12 s): setProgress(new %, animate) (0.72 s)
          -> close overlay at once -> top-bar emblem setProgress(new %) -> next side
          (a tap on the overlay jumps straight to "close overlay")
Last:     triumph skipped; showEnd() straight away
Jeszcze nie: top-bar play("incorrect") in parallel with wrong sound + "oznacza" sequence
          -> next side once both are done (emblem already back in idle)
Run start: top-bar emblem at 0%, play("entrance") -> idle; first side shown at once
```
The overlay emblem is a fresh instance created at the old progress, so the top-bar emblem keeps its idle angle; the top bar takes the new progress (without transition) when the overlay closes. The tile-reveal code goes away. After trying it on the phone, Wojciech asked for no pause after the rise and for the roar and rise to run at 0.8x their first times, so the app's copy of the roar is 1.12 s (the demo keeps 1.4 s).

### End screen
The end screen creates a large emblem at 100% (no transition), plays `entrance`, then `full` (loops). Confetti starts with it; `super_moc_aktywacja.mp3` is preloaded in `startRun` with the deck audio and played through `AudioEngine.play` instead of `triumph()`. "Brawo!" sits on a CSS/SVG starburst.

### Small emblem backing
On a red hero screen the red fill of the top-bar emblem would vanish. The emblem SVG has a `.backing` path (the emblem's own outline shape, first in the turning group) filled with `--emblem-backing`, transparent by default. The top-bar emblem and the large emblem over the card set it to the hero's ink colour at about 80%, so the fill and ring show while the shape stays the emblem's.

### Hero data and colours as CSS custom properties
`app/src/heroes.ts` exports `RED_LION = { id: "red-lion", name: "Red Lion", svg, colors: { main: "#D62828", accent: "#FFC300", ink: "#111111" } }` and `CURRENT_HERO = RED_LION`. The run and end screens set `--hero-main`, `--hero-accent`, `--hero-ink` from it on their `<main>` element; their CSS uses only these variables (backgrounds: main with a halftone of ink; top bar and starburst: accent + ink outline). Answer buttons keep fixed `--good`/`--bad` and gain `outline`/`box-shadow` in black.
*Alternative:* one CSS class per hero. Rejected: colours would live in two places (CSS and the emblem).

### Comic HQ screens (start, deck selection, loading)
A hero-independent palette: night blue (`#0B1440` to `#1E2A78`), comic yellow for highlights, white panels with 3–4 px black outlines and offset hard shadows. The skyline is one inline SVG silhouette at the bottom of the screen layer; halftone dots are a `radial-gradient` background. The title "Super Fiszki" sits on an SVG starburst. Deck buttons become white comic panels with black outlines and a slight tilt alternating left/right.

### Hero belt
A flex row at the bottom of the start screen inside a golden band (yellow-to-amber gradient, black outline, stitched dashed line). Five slots of equal size (about 64 px on a phone, capped for PC): slot 3 holds an `Emblem` at 100% in idle; the other four hold the shared outline (`design/emblems/emblem-outline.svg` copied to `app/src/ui/emblem/emblem-outline.svg` and inlined) filled dark night blue. The belt has `pointer-events: none`. The start screen layout becomes a column whose middle (logo, title, Start) shrinks before the belt does, so both fit on a phone.

### Removing the reward pictures
Delete `public/rewards/`, `public/fallback-reward.svg`, `src/ui/reward.ts`, `pickReward`/`planReveal`/`uncoveredTiles` and their tests; `Run` drops its `reveal` and picture-aspect parameter. `build-decks.mjs` stops writing `rewards.json` (and its warning); `data.ts` drops `loadRewards`/`FALLBACK_REWARD`. The service worker precache list follows the build output, so the pictures drop out of it automatically.

### Screen tests
Fixtures stop routing `rewards.json`. Screenshots keep `animations: "disabled"`, and the e2e context also emulates `reducedMotion: "reduce"`, so idle and full-power emblems are still in pictures (in full power the six sparks show as a still picture, which is deterministic). Tests read `data-progress` from `.topbar .lion-emblem` after each "Dobrze", and check the recorded sounds on the end screen include `super_moc_aktywacja.mp3`. Saved pictures for both screen sizes are updated once the look is final.

## Risks / Trade-offs

- [The "Dobrze" feedback grows from about 1.6 s to about 2 s] → no hold after the rise, a tap skips the reveal, and the timings are named constants.
- [Four SVG emblems with infinite CSS animations could cost battery or frame rate on an older Android phone] → only the top-bar or overlay emblem animates during a run (the overlay is removed after closing), the belt exists only on the start screen, and reduced motion stops all of it.
- [Duplicate ids across emblem instances break clip paths, especially in Firefox] → id suffixing in `Emblem`; a unit test checks that two instances share no ids.
- [Red background makes the red "Jeszcze nie" button hard to see] → black outline and hard shadow on both answer buttons, kept white text; checked in the saved screen pictures.
- [The app's emblem copy can drift from `design/emblems/`] → README note pointing to the app copy; the design files stay the reference for future heroes.

## Migration Plan

Ship as a normal app release. Rollback is the previous GitHub release. Nothing is stored on the device, so no data migration.
