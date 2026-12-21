# Design

## Context

The app is a Vite + TypeScript PWA in `app/`. It is built either on the parent's PC (`npm run build` / `npm run dev`) or by the *Publish app* workflow, which checks out the release tag (`actions/checkout` with `ref: <tag>`) and runs `npm ci`, `npm test` and `npm run build`. The build generates `public/data/` from `datasets/`; that folder, `node_modules/` and `dist/` are git-ignored. The start screen is built in `App.showStart()` in `app/src/ui/app.ts`. Requirements: see `specs/app-delivery/spec.md`.

## Goals / Non-Goals

**Goals:**
- One way of finding the version that works the same in the workflow and on the PC.
- The label is a constant in the built files, so the service worker caches it with everything else.

**Non-Goals:**
- Using `package.json`'s `version` field. It is not kept in step with tags.
- Showing the build date, or a "new version available" notice.

## Decisions

### Read git in `vite.config.ts` and pass the label with `define`
At build time the config runs:
- `git describe --tags --exact-match HEAD` for the tag (fails when the commit has no tag),
- `git rev-parse --short=7 HEAD` for the hash,
- `git status --porcelain` for uncommitted changes (tracked changes and untracked files that are not ignored).

A small pure function, `formatVersion({ tag, hash, dirty })`, in its own module (`app/src/version.ts`), turns these into the label: `v1.2 [a1b2c3d]`, `[a1b2c3d]`, `[a1b2c3d+]`, or an empty string when there is no hash. The result goes into the app through Vite `define` as `__APP_VERSION__`, declared in a `.d.ts` file. The git calls run with `execFileSync` inside `try`/`catch`, so a missing git or a folder that is not a repository gives an empty label instead of a failed build.

Alternatives considered:
- *Pass the tag from the workflow as an environment variable* (`github.event.release.tag_name`). It would not show a tag for a local build of a tagged commit, and it would be a second way of doing the same thing. Kept only as a fallback if the risk below shows up.
- *Write a `version.json` file and fetch it when the app runs.* It needs one more file to cache and load, for no gain.

### Label element on the start screen only
`showStart()` adds `<p class="app-version">` when the label is not empty. CSS places it with `position: absolute` in the lower right corner of the start screen, with a small font and low opacity, and `pointer-events: none` so it never gets in the way of a tap. Other screens are not touched.

### Short hash fixed at 7 characters
`--short=7` keeps the label the same length everywhere. Git may print more characters if 7 are ambiguous in the repository; that is acceptable.

## Risks / Trade-offs

- [The workflow's shallow checkout of a tag might not leave the tag visible to `git describe`] → `actions/checkout` fetches the tag ref when `ref` is a tag, so it should work. A task checks it on a pre-release; if the tag is missing, add `fetch-tags: true` to the checkout step or pass the tag through an environment variable.
- [Files that the workflow creates but git does not ignore would add a `+` to a release] → the build only writes into ignored folders today. The pre-release check catches a `+` that should not be there.
- [Two tags on the same commit] → `git describe` picks one. Acceptable: releases get one tag each.
- [`npm run dev` computes the label once when the dev server starts] → editing files while it runs does not add `+` until restart. Acceptable for a development server.

## Migration Plan

Nothing to migrate. The label appears with the next release; the installed app shows it after it switches to that version.
