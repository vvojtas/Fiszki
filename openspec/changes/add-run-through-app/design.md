# Design

## Context

Decks are YAML files in `datasets/` with SVG pictures and MP3 recordings under `datasets/media/` (see the flashcard-datasets spec). Media is small (about 250 KB for the first 13-card deck). The parent develops on Windows; the child uses an Android phone. The app must run on the phone with no PC and no internet once installed (see proposal.md). Superhero theming and richer animations come later, so the structure should make visual changes cheap.

## Goals / Non-Goals

**Goals:**
- One codebase for phone and PC, installable and fully offline.
- Decks flow into the app from `datasets/` with no manual copying.
- Game logic (order of sides, retries, progress) kept apart from the screens, so it can be tested without a browser and reused when the look changes.

**Non-Goals:**
- iPhone and iPad: the child uses only Android, so Safari is not targeted or tested.
- Saving anything on the device, accounts, or a server.

## Decisions

### Installable web app (PWA), not Godot or a native app
A static web app with a web manifest and a service worker installs to the Android home screen and runs offline. Alternatives: Godot (stronger animation editor, but heavier build, Android-only sideload, and an import step for decks); Capacitor/APK (needs Android tooling). Web animation options are enough for later plans: CSS transitions and 3D transforms, canvas effects, and Lottie files from LottieFiles.

### Vite + plain TypeScript, no UI framework
The app has four screens and little state. Vite gives a dev server (also reachable from the phone on home Wi-Fi during development), a production build, and `vite-plugin-pwa` (Workbox) for the service worker. A framework such as React would add weight without a clear gain now; it can be added later if screens multiply. Tests use Vitest.

### Folder layout
```
app/
  package.json, vite.config.ts, index.html
  src/game/      run queue, retry rule, progress (pure TS, unit-tested)
  src/ui/        screens, card flip, reward reveal
  src/audio/     playback, sequences, generated sounds
  public/rewards/  reward pictures + CREDITS.md
  public/sounds/pl/oznacza.mp3
  scripts/build-decks.mjs
```

### Decks built at build time
`scripts/build-decks.mjs` runs before `vite build`: it first runs `python tools/check_datasets/check_datasets.py` (stop on failure), then reads `datasets/*.yaml` with `js-yaml`, writes `decks.json` (id, name, cards with labels and media paths), and copies only the linked media into the build output. Shared media between decks is copied once. Alternative of parsing YAML in the browser was rejected: it ships a parser and skips the check.

### Hosting: Cloudflare Workers static assets, deployed from GitHub releases
Cloudflare serves the app over HTTPS on its free plan as a Worker with only static assets (`app/wrangler.jsonc`); the current dashboard creates these through Create application, "Upload your static files" (classic Pages projects are no longer offered there). Publishing happens only on a GitHub release (spec: Published only from a release): a GitHub Actions workflow on `release: published` checks out the release tag, installs Python and Node, runs `npm ci && npm test && npm run build` in `app/` (which runs the dataset check), then `wrangler deploy` for a release, or `wrangler versions upload --preview-alias preview` for a pre-release. The pre-release becomes a preview version at `preview-fiszki.<subdomain>.workers.dev` without changing the live version. The workflow needs two repository secrets, an API token with Workers Scripts edit and the account id. A manual `workflow_dispatch` with a tag input allows re-publishing an older release for rollback. Alternatives: Cloudflare Pages direct upload (the first plan; not offered in the dashboard any more); Git-connected builds (rejected: publish on every merge); GitHub Pages (free only for public repositories); Netlify (kept as fallback).

### Offline and updates
Workbox precaches the whole build (app, `decks.json`, media, rewards, sounds); total size is small. The service worker does not take over mid-session: a new version installs in the background and becomes active the next time the app is opened, so a run is never interrupted (spec: Updates reach the phone).

### Run queue
A run starts with 2 x N card sides, shuffled (Fisher-Yates), then repaired so the two sides of one card are never adjacent where avoidable. On "Dobrze" the side is removed. On "Jeszcze nie" the side is reinserted after k other sides, k random in 3..5 and capped at what remains; if that slot would put it next to its sibling side, the slot moves by one. With a fixed random seed the queue is deterministic, which the unit tests use.

### Audio
Web Audio API: recordings are decoded once per run into buffers, which gives reliable sequencing ("oczy" -> "oznacza" -> "eyes") and no gap between clips. The "Start" press unlocks audio, as mobile browsers require a user gesture before sound. Triumph and wrong sounds are synthesised with oscillators (short rising arpeggio, short low buzz), so no sound licences are needed; each is behind one function, so a real file can replace it later. A new sound cancels any sound still playing, so quick flips do not overlap. The sound and flip buttons stay active while a word plays; after an answer, the controls are paused until the feedback (reveal or "oznacza" sentence) ends and the next side appears.

### "oznacza" recording
Made once with `tools/word_audio/word_audio.py` and the default Polish voice, stored in `app/public/sounds/pl/`. It needs the Google key, so it is recorded on the parent's PC.

### Reward reveal
The run has S = 2 x N steps (one per "Dobrze"). The picture is covered by an R x C grid of tiles: the grid with the fewest tiles (R x C >= S) whose tiles stay close to square, no tile more than 1.5 times wider than tall or the other way round (ties go to the squarer tiles) (26 steps on a square picture: 6 x 5 = 30 tiles; 24 steps: 5 x 5 = 25). The tiles are shuffled into a reveal order and split into S groups whose sizes differ by at most one, so each step uncovers 1 or 2 tiles (for 26 steps on 30 tiles: 22 steps uncover 1 tile and 4 steps uncover 2). The steps that uncover 2 tiles are spread at random, and the last step always uncovers whatever is left, so the picture is complete exactly at the end. This keeps every step visible and the uncovered area within one tile of the exact share. Considered: exactly S irregular pieces (jigsaw or Voronoi shapes), more striking but harder to draw and test; kept as a later theming option.

During a run a miniature of the covered picture sits in a corner; tapping it opens the large view. After "Dobrze" the large view opens by itself, the step's tiles flip away (short 3D flip with a sparkle), and the view closes after about one second; the next card side then appears. On the last step the full picture stays with a confetti burst (canvas, no asset). Reward pictures come from free-licensed sources (Wikimedia Commons CC0/public domain, Openclipart, Pixabay-style free licences); each is listed in `public/rewards/CREDITS.md` with source, author and licence. The cloud workspace cannot reach image sites, so pictures are downloaded on the parent's PC.

### Card flip
CSS 3D transform (`rotateY`) with front and back faces; the starting side is the front. Layout uses CSS grid with viewport units so it fits a phone held upright and a PC window.

## Risks / Trade-offs

- [Browser storage can be cleared by Android under storage pressure] -> The app re-downloads everything on next online open; data is small.
- [Cloudflare free-plan terms or dashboard change] -> The output is a plain static folder; any static host (Netlify, GitHub Pages if the repo goes public) works with the same build.
- [Cloudflare API token stored as a GitHub secret] -> Token scoped to Workers Scripts edit on one account only; rotate if leaked.
- [Synthesised sounds may feel plain] -> Isolated behind one function each; swap for free sound files later.
- [Reward picture licences misread] -> Only CC0/public domain or clearly free-use licences, recorded per picture.

## Migration Plan

New app; nothing to migrate. Rollback is re-running the publish workflow for an earlier release tag, or rolling back to an earlier version in the Cloudflare dashboard.
