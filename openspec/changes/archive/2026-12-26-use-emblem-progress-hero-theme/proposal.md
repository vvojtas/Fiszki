# Proposal

## Why

The Red Lion emblem was built as a progress indicator with its own animations (entrance, idle, correct, incorrect, full power), but the run still shows progress as a reward picture uncovered tile by tile. Swapping the picture for the emblem makes the run feel like charging up a superhero's power, gives the child a character that reacts to each answer, and lets the whole app take on the superhero look it was always meant to have.

## What Changes

- **BREAKING** The reward pictures, their credits, the fallback picture, the tile reveal and the reward list built from `public/rewards/` are removed from the app.
- During a run, the top bar shows the Red Lion emblem (inline SVG) as the progress indicator, a bit bigger than today's picture miniature (about 96 px instead of 64 px), so the lion's expressions can be seen. Tapping it still opens it large.
- A run starts with the emblem's entrance animation, then the emblem idles for the rest of the run.
- "Dobrze": the big emblem opens over the dimmed card, the lion roars with the triumph sound, then the progress (yellow line and red fill) rises gradually to the new value, and the next card side follows.
- "Jeszcze nie": the small emblem plays its incorrect animation alongside the wrong sound and the "oznacza" sentence, then returns to idle.
- End of run: right after the last "Dobrze", the end screen shows the big emblem's entrance followed by the full power loop, with confetti and the catchphrase `super_moc_aktywacja.mp3` instead of the fanfare. "Brawo!" becomes a comic starburst.
- The run and end screens take their colours from the current hero (Red Lion: red, yellow and black), stored per hero so later heroes can bring their own colours. The "Dobrze" and "Jeszcze nie" buttons stay green and red, with a black comic outline.
- The start and deck selection screens get a "comic hero HQ" look that does not depend on any one hero: night-blue sky with a city skyline, halftone dots, bold black outlines, a starburst title, deck buttons as comic panels. The start screen also gets a golden hero belt at the bottom with five emblem slots: the Red Lion in the centre and two empty slots on each side.
- Screen tests and saved screen pictures are updated to the new screens.

## Capabilities

### New Capabilities
- `app-theme`: the app's superhero look: the hero-independent comic HQ style of the start and deck screens, the hero belt, and how the run and end screens take the current hero's colours.

### Modified Capabilities
- `run-through`: progress is shown by the hero emblem instead of a reward picture; the correct, not-yet and end-of-run feedback plays the emblem's animations and the catchphrase.
- `app-checks`: repeatable runs no longer pick a reward picture; screen pictures must be taken with the emblem's animations still.

## Impact

- `app/src/ui/app.ts` (run screen, end screen, start and deck screens), `app/src/ui/reward.ts` (removed), a new emblem module in `app/src/ui/`, `app/src/style.css`.
- `app/src/game/progress.ts` and `app/src/game/run.ts` (tile plan removed; run keeps the done count), `app/tests/progress.test.ts`.
- `app/src/data.ts`, `app/scripts/build-decks.mjs`, `app/tests/build-decks.test.ts` (no reward list).
- Removed files: `app/public/rewards/` (8 pictures + `CREDITS.md`), `app/public/fallback-reward.svg`.
- The emblem SVG comes from `design/emblems/` (`red-lion` markup with the mode classes and `setEmblemProgress` logic from `demo.html`).
- `app/e2e/` tests, fixtures and saved screen pictures for phone and PC.
- No new dependencies.
