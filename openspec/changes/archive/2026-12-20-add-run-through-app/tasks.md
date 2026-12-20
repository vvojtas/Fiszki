# Tasks

## 1. App scaffold

- [x] 1.1 Create `app/` with Vite + TypeScript, Vitest and `vite-plugin-pwa`; verify `npm run dev` serves a blank page and `npm test` runs with no tests failing
- [x] 1.2 Add `scripts/build-decks.mjs`: run the dataset check, convert `datasets/*.yaml` to `decks.json`, copy linked media; verify `npm run build` produces `dist/decks.json` with tig-1's 13 cards and its media, and fails with the check's message on a broken deck (unit test with a temporary datasets folder)
- [x] 1.3 Document running, building and testing the app in `app/README.md`; verify the documented commands run as written

## 2. Game logic

- [x] 2.1 Implement the run queue: two sides per card, seeded shuffle, no adjacent sides of one card; verify unit tests for run size, adjacency and the two-sides-left case
- [x] 2.2 Implement answers: "Dobrze" removes a side, "Jeszcze nie" reinserts it after 3-5 sides (capped, sibling-safe, repeats when last); verify unit tests for each scenario in the run-through spec
- [x] 2.3 Implement progress: grid choice for S steps, tile groups of size differing by at most one, random reveal order and reward choice; verify unit tests for 26 and 24 steps, that every step uncovers 1-2 tiles and that the last step completes the picture

## 3. Audio

- [x] 3.1 Implement audio loading and playback with Web Audio, unlocked by the Start press, with new sounds cancelling old ones; verify by hand on Chrome Android and desktop that a side's word plays once on show and on the sound button
- [x] 3.2 Implement the "<word> oznacza <word>" sequence and the synthesised triumph and wrong sounds; verify unit tests for the clip order from each starting side, and by ear on the phone
- [x] 3.3 Record `oznacza.mp3` with `tools/word_audio/word_audio.py` and the default Polish voice on the parent's PC; verify the file plays and the parent approves it by ear

## 4. Screens

- [x] 4.1 Build the start and deck selection screens in Polish; verify that "Start" leads to a list showing "Tiger 1, my body" and choosing it starts a run
- [x] 4.2 Build the card with Polish and English sides, flags, sound button and 3D flip, with the button reading "Sprawdź" before the first turn and "Odwróć" after; verify on a phone held upright and a PC window that both layouts match the spec without scrolling
- [x] 4.3 Show "Dobrze" and "Jeszcze nie" after the first flip and wire them to the game logic; verify a full run of tig-1 by hand, including a missed side coming back 3-5 sides later
- [x] 4.4 Build the progress miniature, the large view on tap, the automatic animated reveal after "Dobrze", and the end screen with confetti and a way back to deck selection; verify by hand that tapping the miniature opens and closes the large view without changing the card, that each "Dobrze" shows the reveal and then the next card, and that the picture is complete at the end

## 5. Reward pictures

- [x] 5.1 Download at least 5 free-licensed, child-friendly reward pictures on the parent's PC into `app/public/rewards/` and list source, author and licence of each in `CREDITS.md`; verify every picture has a CREDITS entry and the parent approves the selection

## 6. Install, offline and publishing

- [x] 6.1 Add the web manifest ("Fiszki", icons, full screen) and precache everything with the service worker activating on next open; verify Lighthouse reports the app installable and a run works with the network off in Chrome DevTools
- [x] 6.2 Add a GitHub Actions workflow that builds on `release: published` (and manual re-run for a tag) and deploys `app/dist` to Cloudflare (Workers static assets) with wrangler, pre-releases as a preview version; document the one-time Cloudflare project and secrets setup in `app/README.md`; verify that a merge to `main` does not change the live app and a test release publishes it at an HTTPS address
- [x] 6.3 Install on the Android phone, then test offline in airplane mode and an update after a new push; verify a full run offline and that a new version appears on the second open

## Workflow follow-up

- 6.2 and 6.3 were checked with pre-release `v0.1-test2` (preview address on the phone: install, full run, offline in airplane mode). The "new version appears on the second open" part of 6.3 is checked with the first normal release after merge.

- Review the PR in a separate thread, including `/openspec-verify-change`.
- Archive the change on the PR branch before merge.
