# Fiszki app

A Polish "check yourself" flashcard game: choose a deck, then go once through every card from the Polish side and from the English side. It runs in a phone or PC browser, installs to an Android home screen and then works offline.

Requirements: Node.js 22 or newer, and Python with PyYAML for the dataset check (the same setup as `tools/check_datasets`). On Windows the build calls `python`; elsewhere `python3`. Set the `PYTHON` variable to use another one.

## Run it while developing

```
cd app
npm install
npm run dev
```

`npm run dev` prints a local address and a network address. Open the network one on a phone on the same Wi-Fi to try it there (sound and install work fully only on the published HTTPS version).

## Test and build

```
npm test          # unit tests: run order, retries, progress, emblem ids, deck build
npm run build     # dataset check, decks -> public/data/, then dist/
npm run preview   # serves dist/ like the real host
```

The build stops with the check's message if any deck in `datasets/` is broken. Every deck in `datasets/` is included, newest first.

All checks (dataset check, tool tests, unit tests, build and screen tests) run on every pull request and push to `main` in `.github/workflows/tests.yml`. They never publish anything.

## Screen tests

The screen tests (`e2e/`, [Playwright](https://playwright.dev)) build the app, serve it and play it in Chromium twice: on an Android phone screen (`phone`) and in a 1280×720 PC window (`desktop`). They play a whole run, check which recordings play and in which order, compare key screens with saved pictures, and check that the app opens offline.

Once, install the browser:

```
npx playwright install chromium
```

Then:

```
npm run e2e                          # all screen tests, both screen sizes
npx playwright test --project phone  # only the phone screen
npx playwright test --headed         # watch them in a browser window
npx playwright show-report           # open the last report
```

- The tests use their own two-card deck and recordings (`e2e/fixtures/`) and a fixed shuffle, so new decks in `datasets/` never change their results.
- No sound device is needed: the tests record which recording the app starts.
- **Saved screen pictures** are in `e2e/__screenshots__/phone/` and `e2e/__screenshots__/desktop/`. Fonts differ from machine to machine, so pictures are compared only in CI, inside the official Playwright Docker image with the Android font Roboto (`e2e/ci/setup-container.sh`). Everywhere else those tests show as skipped and the rest still run. When a pull request fails a picture check, download the `playwright-report` artifact from the failed run: it shows the expected, actual and difference pictures.
- **After an intended layout change**, make new saved pictures in that same image, then look at them before committing:
  - with Docker, from the repository folder (the extra `node_modules` volume keeps the Linux packages inside the container, so your own `app/node_modules` stays as it is):

    ```
    docker run --rm -v "${PWD}:/repo" -v /repo/app/node_modules -w /repo/app -e FISZKI_SCREEN_PICTURES=1 mcr.microsoft.com/playwright:v1.63.0-noble bash -c "e2e/ci/setup-container.sh && npm ci && npm run e2e:update"
    ```

  - or without Docker: run the *Tests* workflow by hand (Actions → Tests → Run workflow) on your branch with *update screenshots* ticked, and copy the `screenshots` artifact into `e2e/__screenshots__/`. (This works once the workflow is on `main`.)
- When updating Playwright, change the image tag in `.github/workflows/tests.yml` and in the command above to the same version.

## Sounds and pictures

- **"oznacza"**: `public/sounds/pl/oznacza.mp3`, used after "Jeszcze nie". Record it once from the repository folder:

  ```
  python tools/word_audio/word_audio.py --voice pl-default --text "oznacza" --out app/public/sounds/pl/oznacza.mp3
  ```

  Add `--force` to record it again. Without the file the app skips the word.
- **"Super moc, aktywacja!"**: `public/sounds/pl/super_moc_aktywacja.mp3`, the child superhero mascot's catchphrase, in the mascot voice `pl-mascot`, played on the end screen when the emblem reaches full power. Record it from the repository folder:

  ```
  python tools/word_audio/word_audio.py --voice pl-mascot --text "Super moc, aktywacja!" --out app/public/sounds/pl/super_moc_aktywacja.mp3
  ```

- **Hero emblem**: a run's progress is shown on the current hero's emblem. The app's copy of the Red Lion is `src/ui/emblem/red-lion.svg` with its animations in `src/ui/emblem/emblem.css` (both copied from `design/emblems/demo.html`). `src/heroes.ts` holds each hero's emblem and colours; the run and end screens take their colours from it (`--hero-main`, `--hero-accent`, `--hero-ink`), while the start and deck screens use the hero-independent comic HQ colours in `src/style.css`. A new hero needs its emblem SVG (same ids and classes as the Red Lion) and an entry in `heroes.ts`.
- The triumph and wrong sounds are made in the browser (`src/audio/engine.ts`), so no files are needed.

## Publishing

The app is published to Cloudflare, as a Worker that only serves the built files (`app/wrangler.jsonc`), and only when you publish a GitHub release. Pushes and merges to any branch never change the live app. The workflow is `.github/workflows/publish-app.yml`.

### One-time setup

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) (a free account is enough).
2. Workers & Pages → Create application → *Upload your static files*, name it `fiszki`, and upload any small folder to finish. The app will live at `https://fiszki.<your-subdomain>.workers.dev`.
3. Create an API token: My Profile → API Tokens → Create Token → *Edit Cloudflare Workers* template (or a custom token with *Account → Workers Scripts → Edit*), for your account only.
4. Copy your Account ID from the Workers & Pages overview.
5. In GitHub: repository Settings → Environments → `Fiszki env` (create it if missing) → add:
   - secret `CLOUDFLARE_API_TOKEN`: the token
   - secret `CLOUDFLARE_ACCOUNT_ID`: the account id
   - variable `CLOUDFLARE_PROJECT`: the Worker name, if it is not `fiszki`

### Publish a version

On GitHub: Releases → Draft a new release → create a tag such as `v1` on `main` → Publish release. The *Publish app* action builds that tag (tests and dataset check included) and deploys it. The run's summary lists the address. To publish an older release again, run the action by hand from the Actions tab with its tag.

To try a version before merging, make a release from the feature branch with a tag such as `v1-test` and tick *Set as a pre-release*. It is uploaded as a preview version at `https://preview-fiszki.<your-subdomain>.workers.dev` and leaves the live app alone.

### Which version is running

The start screen shows the build's version in small text in its lower right corner. It is read from git when the app is built (`vite.config.ts`), so it also shows offline:

- built from a commit with a tag (every release and pre-release): the tag and the short commit hash, for example `v1.2 [a1b2c3d]`
- built from a commit without a tag (a local build): only the hash, for example `[a1b2c3d]`
- built with uncommitted changes: a `+` after the hash, for example `[a1b2c3d+]`
- built without git (for example from a downloaded zip): no version is shown

## Install on the phone

1. Open the app's address in Chrome on the Android phone, while online.
2. Chrome menu → *Add to Home screen* → *Install*.
3. The *Super Fiszki* icon opens the app full screen. It now works without internet.

A newly published version downloads in the background the next time the app is opened online, and is used from the start after that (close the app fully and open it again). A run in progress is never interrupted.
