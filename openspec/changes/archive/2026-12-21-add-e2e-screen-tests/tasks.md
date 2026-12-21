# Tasks

## 1. Setup

- [x] 1.1 Add `@playwright/test` (exact version) to `app/` dev dependencies, scripts `e2e` and `e2e:update`, and ignore `playwright-report/` and `test-results/`; verify `npx playwright --version` prints the pinned version
- [x] 1.2 Add `app/playwright.config.ts` with `phone` (Pixel 7) and `desktop` (Desktop Chrome) projects, `webServer` building and previewing the app, CI retries and the autoplay launch flag; verify `npx playwright test --list` lists both projects

## 2. Test helpers

- [x] 2.1 Add `app/e2e/fixtures.ts`: routes for the 2-card test deck and fixed reward, seeded `Math.random`, and the sound recorder exposed as a `played()` helper; verify with a smoke test that the start screen loads and the deck list shows only the test deck on both projects

## 3. Flow and sound tests

- [x] 3.1 Add the whole-run test (Start, deck, Sprawdź/Odwróć, Dobrze on every side, Brawo!, Wróć na start) checking the progress counter; verify it passes on both projects
- [x] 3.2 Add the Jeszcze nie test (counter stays, side returns later, sounds: side recording, wrong, PL recording, oznacza, EN recording) and the side/flip audio test; verify both pass on both projects
- [x] 3.3 Add the leaving-early test (cross to deck selection, Wróć na start to start screen); verify it passes on both projects
- [x] 3.4 Add a repeatability check: the same seed gives the same side order in two page loads; verify it passes

## 4. Screen pictures and offline

- [x] 4.1 Add picture comparisons for start, deck selection, PL side, EN side and end screen with animations off and the version label masked, compared only in the fixed Playwright image (FISZKI_SCREEN_PICTURES=1); generate saved pictures in that image and verify a second run passes and a deliberate CSS change fails with a diff
- [x] 4.2 Add the offline test on the desktop project; verify it passes, and fails when the service worker registration is removed

## 5. CI and docs

- [x] 5.1 Add the `screens` job to `.github/workflows/tests.yml` (Playwright browser cache, `npm run e2e`, report upload on failure, manual input to update pictures and upload them); verify the job passes on the PR
- [x] 5.2 Document running, reading the report and updating saved pictures (including the Windows note) in `app/README.md`; verify the documented commands run as written
- [x] 5.3 Verify a new deck added to `datasets/` in a scratch commit leaves the screen tests passing, then drop the scratch commit

## Workflow follow-up

- Start a review thread that runs /openspec-verify-change on this change.
- Archive the change after review and merge.
