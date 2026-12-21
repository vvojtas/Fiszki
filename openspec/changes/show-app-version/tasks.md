# Tasks

## 1. Version label at build time

- [x] 1.1 Add `app/src/version.ts` with a pure `formatVersion({ tag, hash, dirty })` that returns `v1.2 [a1b2c3d]`, `[a1b2c3d]`, `[a1b2c3d+]`, `v1.2 [a1b2c3d+]` or `""` when there is no hash; add `app/tests/version.test.ts` covering each case and verify `npm test` passes
- [x] 1.2 In `app/vite.config.ts`, read the tag (`git describe --tags --exact-match HEAD`), short hash (`git rev-parse --short=7 HEAD`) and uncommitted changes (`git status --porcelain`) with `execFileSync` in `try`/`catch`, and pass `formatVersion(...)` as `__APP_VERSION__` through `define`; declare it in a `.d.ts` in `app/src/`; verify `npm run build` passes and `dist/` contains the expected label for the current commit
- [x] 1.3 Verify the fallback: build a copy of `app/` and `datasets/` outside any git repository (or with git hidden from `PATH`) and check the build succeeds with an empty label

## 2. Start screen label

- [x] 2.1 In `App.showStart()` (`app/src/ui/app.ts`) add `<p class="app-version">` with `__APP_VERSION__` only when it is not empty; style it in `app/src/style.css` as small, faint text fixed in the lower right corner with `pointer-events: none`; verify in `npm run dev` on a 360x640 viewport and a PC window that it sits in the lower right corner, does not overlap the Start button, and is absent on deck selection and card screens
- [x] 2.2 Verify the dirty marker: with an uncommitted edit, `npm run build` shows `[<hash>+]`; after reverting it, `[<hash>]`
- [x] 2.3 Mention the version label (format and where it comes from) in `app/README.md`; verify the text matches the spec scenarios
- [x] 2.4 Run `npm test` and `npm run build` in `app/`; both pass

## 3. Release check

- [x] 3.1 On a pre-release tagged on the feature branch, check the preview address shows `<tag> [<hash>]` with no `+`; if the tag is missing, add `fetch-tags: true` to the checkout step in `.github/workflows/publish-app.yml` and try again

## Workflow follow-up

- Start a separate review thread that runs /openspec-verify-change on this change.
- Archive the change after Wojciech's OK, then merge.
