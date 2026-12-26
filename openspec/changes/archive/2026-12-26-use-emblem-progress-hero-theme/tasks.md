# Tasks

## 1. Remove the reward pictures

- [x] 1.1 Delete `app/public/rewards/` (pictures and `CREDITS.md`), `app/public/fallback-reward.svg` and `app/src/ui/reward.ts`; remove `planReveal`, `uncoveredTiles`, `pickReward` and their tests from `app/src/game/progress.ts` / `app/tests/progress.test.ts`, and the tile plan and picture-aspect parameter from `Run`; verify `npm test` and `npm run build` pass and `grep -ri reward app/src` finds nothing
- [x] 1.2 Stop `app/scripts/build-decks.mjs` writing `rewards.json` (and its warning), drop `loadRewards`/`FALLBACK_REWARD` from `app/src/data.ts`, update `app/tests/build-decks.test.ts`; verify `npm test` passes and the build output has no `data/rewards.json`

## 2. Emblem component and hero data

- [x] 2.1 Copy the emblem SVG and its CSS from `design/emblems/demo.html` to `app/src/ui/emblem/red-lion.svg` and `app/src/ui/emblem/emblem.css` (progress transition about 0.9 s), and add a line to `design/emblems/README.md` pointing to the app copy; verify `design/emblems/red-lion.svg` is unchanged in `git diff`
- [x] 2.2 Add `app/src/heroes.ts` with `RED_LION` (id, name, svg, colours main/accent/ink) and `CURRENT_HERO`; verify it type-checks in `npm run build`
- [x] 2.3 Add the `Emblem` class (`app/src/ui/emblem/emblem.ts`): per-instance id suffixing, `setProgress(p, { animate })` with the demo's radius table, `data-progress`, `play(mode)` returning a promise for one-time modes and returning to idle, `settleFastSpin` when leaving full power, immediate resolve under reduced motion; add unit tests that two instances share no ids and that the fill radius follows the demo's table (pure helpers in `progress.ts`, so no DOM library is needed; `data-progress` is checked by the screen tests); verify `npm test` passes

## 3. Emblem in the run

- [x] 3.1 Replace the top-bar miniature with an `Emblem` (about 96 px on a phone) that opens a large emblem overlay on tap and closes on tap; start each run at 0% with `play("entrance")` while the first side shows at once; verify by hand on a phone-sized window that the top bar fits and the overlay opens and closes on the same side
- [x] 3.2 Implement the "Dobrze" feedback: triumph sound, overlay emblem at the old progress plays `correct`, then rises to the new progress, holds about 1 s, closes, top-bar emblem shows the new value; on the last side go straight to the end screen; keep timings as named constants; verify by hand and with the e2e progress check in 5.1
- [x] 3.3 Implement the "Jeszcze nie" feedback: top-bar emblem plays `incorrect` alongside the wrong sound and "oznacza" sentence, next side after both finish, emblem back to idle; verify the double-tap and missed-side e2e tests still pass
- [x] 3.4 Rebuild the end screen: large emblem at 100% plays `entrance` then loops `full`, confetti, `super_moc_aktywacja.mp3` (preloaded in `startRun`) instead of the triumph sound, "Brawo!" on a starburst, "Wróć na start" stops sound; verify by hand that the catchphrase plays once and leaving stops it

## 4. Superhero look

- [x] 4.1 Apply hero colours on the run and end screens via `--hero-main`/`--hero-accent`/`--hero-ink` set from `CURRENT_HERO` (red background with black halftone, yellow accents, white card), and give "Dobrze"/"Jeszcze nie" black comic outlines while keeping green/red; verify by changing `CURRENT_HERO` colours locally to blue that the run and end screens follow with no other change
- [x] 4.2 Restyle the start, deck selection and loading screens as the comic hero HQ: night-blue sky, inline SVG skyline, halftone dots, black outlines with hard shadows, "Super Fiszki" on a starburst, deck buttons as tilted comic panels; verify no hero colour variables are used on these screens
- [x] 4.3 Add the golden hero belt to the start screen: five slots, idle Red Lion at 100% in the centre, four dark empty outlines (`app/src/ui/emblem/emblem-outline.svg`, copied from `design/emblems/` and bundled inline), `pointer-events: none`; verify in a phone-sized window and a PC window that the belt and "Start" are both visible without scrolling or overlap
- [x] 4.4 Check reduced motion and Firefox: with reduced motion on, belt, starbursts and emblems are still while progress still shows; in Firefox on Windows the emblems' clip paths and the card flip show no stray lines; verify by hand in Chrome (phone emulation) and Firefox

## 5. Screen tests

- [x] 5.1 Update `app/e2e/fixtures.ts` (no `rewards.json` route) and `run.spec.ts`: drop the reward picture check, add the `data-progress` check after a "Dobrze" (25% on the 4-side test deck), the incorrect-mode check after "Jeszcze nie", and the end-screen full power emblem and `super_moc_aktywacja.mp3` in the recorded sounds; emulate `reducedMotion: "reduce"` for screenshots; verify `npm run e2e` passes on both projects
- [x] 5.2 Regenerate the saved screen pictures for phone and PC in the fixed Playwright image (CI manual update input), commit them, and verify the `screens` job passes on the PR twice in a row
- [x] 5.3 Update `app/README.md` where it mentions reward pictures (adding pictures, credits) and describe the emblem and hero colours; verify no remaining mention of `public/rewards`

## 6. Phone feedback

- [x] 6.1 Remove the pause after the progress rise, run the roar (1.12 s) and the rise (0.72 s) at 0.8x their first times; verify the whole-run e2e test passes
- [x] 6.2 A tap on the large emblem during the "Dobrze" reveal closes it at once and goes on with the run; verify with the new e2e test that the next side shows within a second of the tap at 25%
- [x] 6.3 Put a dark backing in the emblem's own shape behind the top-bar emblem and the large emblem so its red fill shows on the red screen; verify in the saved card pictures

## Workflow follow-up

- Publish a pre-release from the PR branch and have Wojciech try the run on his phone (timing of the "Dobrze" feedback, readability of the answer buttons, the belt).
- Start a separate review thread that runs /openspec-verify-change on this change, then archive and merge.
