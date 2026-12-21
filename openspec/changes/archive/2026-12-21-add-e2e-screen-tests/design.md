# Design

## Context

See proposal.md for why. The app is plain TypeScript building the DOM itself (`app/src/ui/app.ts`), with no UI framework. Relevant facts for testing:

- Random choices (card order, reward picture, reveal plan, confetti) all go through `Math.random`.
- Sound goes through one `AudioEngine` (`app/src/audio/engine.ts`): recordings are fetched, decoded with `AudioContext.decodeAudioData` and played as buffer sources; triumph and wrong sounds are oscillators.
- Decks and rewards are loaded from `data/decks.json` and `data/rewards.json`; the version label is fixed at build time.
- A Dobrze answer waits about 1.6 s (reveal animation); a Jeszcze nie answer waits for the wrong sound and the spoken sentence.
- The parent develops on Windows; CI and cloud sessions run Linux. The phone is Android only.

## Goals / Non-Goals

**Goals:**
- Real-browser tests of the built app on a phone screen and a PC window, run on every PR.
- No change to the app's source code for testability.

**Non-Goals:**
- Testing on a real Android device or in Firefox/Safari.
- Checking how sounds actually sound (only which recordings play, in which order).
- Testing the publish workflow or the Cloudflare host.
- Replacing the unit tests; game rules stay tested there.

## Decisions

**Playwright Test (`@playwright/test`), Chromium only.** Chosen by the parent over Vitest DOM tests and Vitest browser mode, because it drives the built, installable app (service worker, offline) like a person. Chromium matches Chrome on Android and Chrome/Edge on the PC. The version is pinned exactly in `package.json`, so CI, Windows and cloud sessions use the same browser build.

**Two projects in `playwright.config.ts`.** `phone` uses Playwright's Android phone preset (Pixel 7: about 412×915, touch, mobile user agent); `desktop` uses the Desktop Chrome preset (1280×720). Every test runs in both. Tests tap with `click()`, which Playwright turns into taps on the touch project.

**Test the production build.** The config's `webServer` runs `npm run build` then `vite preview` on a fixed port; locally it reuses a running server. This is the same output that gets published, including the service worker.

**Fixed test data via network routes, not app changes.** Each test routes `data/decks.json` to a fixture deck of two real cards from `tig-1` (oczy/eyes, uszy/ears, with copies of their pictures and recordings in `app/e2e/fixtures/`) and `data/rewards.json` to an empty list, so the reward is always the app's built-in rocket. Adding decks to `datasets/` therefore never changes test results or saved pictures. Alternative: a test-only build flag or URL parameter in the app; rejected because it adds code that ships to the child.

**Seeded randomness via an init script.** Before the app loads, an init script replaces `Math.random` with a seeded generator (the same mulberry32 the unit tests use), seed set per test. Same order every run; a test can pick a seed that gives a Polish-first side.

**Sound recorder via an init script.** The init script wraps `fetch` (remembering which URL each `arrayBuffer()` came from), `AudioContext.prototype.decodeAudioData` (mapping the decoded buffer to that URL) and `AudioBufferSourceNode.prototype.start` (pushing the URL onto `window.__played`). Oscillator sounds are recorded as `triumph` / `wrong` by wrapping `OscillatorNode.prototype.start`. Chromium is launched with `--autoplay-policy=no-user-gesture-required` and plays into its built-in fake output, so no sound device is needed and the real timing (end of each clip) still applies. Alternative: a full fake `AudioContext`; rejected because the real one keeps the app's waiting behaviour honest.

**Screen pictures with `toHaveScreenshot`.** Start, deck selection, Polish side, English side (after flip) and the end screen, per project. Animations are disabled, the caret hidden, and the version label masked. A small tolerance (`maxDiffPixelRatio` about 0.01) absorbs anti-aliasing. Saved pictures live in `app/e2e/__screenshots__/<project>/`.

**Pictures compared only in one fixed image.** Fonts differ between machines: the first CI run failed because the cloud session (Inter) and the GitHub runner resolved `system-ui` to different fonts. So the `screens` CI job runs in the official Playwright Docker image of the pinned version, prepared by `app/e2e/ci/setup-container.sh` (PyYAML for the build, Roboto as the only sans-serif, matching Android). Picture checks run only when `FISZKI_SCREEN_PICTURES=1`, which the CI job sets; elsewhere (Windows, other Linux) they are skipped and flow, sound and offline tests still run. New pictures are made in the same image with Docker, or by the workflow's manual "update screenshots" input, which uploads them as an artifact. Alternative: bundle a web font for tests only; rejected because it changes how the app looks under test.

**Offline check (desktop project only).** Load the app, wait for `navigator.serviceWorker.ready` and the precache, set the browser context offline, reload, then start the test deck. One project is enough: the service worker does not depend on screen size.

**CI job.** A third job `screens` in `.github/workflows/tests.yml` runs inside the pinned Playwright image (`container: mcr.microsoft.com/playwright:v1.63.0-noble`, browser included), runs `app/e2e/ci/setup-container.sh`, then `npm ci` and `npm run e2e` with `FISZKI_SCREEN_PICTURES=1`. On failure it uploads `playwright-report/` and `test-results/` (expected/actual/diff pictures). A manual run with "update screenshots" makes new pictures and uploads them as an artifact. Retries: 0 locally, 1 in CI, with traces only on retry.

## Risks / Trade-offs

- [Saved pictures depend on the image's fonts and Chromium build] → one pinned image everywhere; the image tag and `@playwright/test` version are updated together.
- [Real audio timing makes tests slower (~2 s per answer)] → the fixture deck has only 2 cards (4 sides); total run target under 2 minutes for both projects.
- [Local runs skip picture checks, so a local pass is not the full result] → stated in the README and in the skip message; CI decides.
- [Wrapping browser APIs could hide an app bug in sound loading] → the recorder only observes and forwards calls; a missing recording still shows up as a missing entry.
- [Pulling the Playwright image (~1 GB) on every CI run] → acceptable for a free public-repo runner (about a minute); no browser download step is needed.
