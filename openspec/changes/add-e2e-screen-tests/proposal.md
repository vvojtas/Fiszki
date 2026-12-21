# Proposal

## Why

The app has unit tests for its game logic only. Nothing checks the screens: that the buttons appear, that a run can be played to the end, that the right sounds play, or that the layout looks right on a phone and in a PC browser window. Bugs like the stray line after tapping the sound button (PR 11) were found only by hand on the phone. A test run now happens on every pull request (the Tests workflow), so screen tests added there catch such problems before a merge.

## What Changes

- Add end-to-end screen tests that open the built app in a real browser and play it like the child does: Start, pick a deck, Sprawdź / Odwróć, Dobrze, Jeszcze nie, the end screen and the back buttons.
- Run every screen test twice: on an Android phone-sized screen (touch) and in a PC browser window.
- Check which sounds the app plays (side audio, flip audio, the "oznacza" sentence) without needing speakers.
- Make runs repeatable: the same card order and reward picture every time.
- Compare a few key screens with saved pictures on both screen sizes, so a layout change is visible on the PR.
- Check that the built app opens offline once it has been loaded.
- Run the screen tests in the Tests workflow on every pull request and push to `main`; on a failure, keep the test report with the differing pictures for download.
- One command runs them locally (`npm run e2e` in `app/`).

The app's behaviour does not change.

## Capabilities

### New Capabilities
- `app-checks`: the automatic checks that guard every change to the app: when they run, which screen sizes the screen tests cover, what they check, and how screen pictures are compared.

### Modified Capabilities

None. The run-through and app-delivery requirements stay as they are; the screen tests check some of them.

## Impact

- New dev dependency `@playwright/test` in `app/` and a Chromium download (CI and local).
- New `app/e2e/` folder (tests, helpers, saved screen pictures) and `app/playwright.config.ts`.
- `.github/workflows/tests.yml` gets a screen-test job.
- `app/README.md` documents running and updating the screen tests.
- No change to the app's source or to what is published.
