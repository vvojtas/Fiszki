# Proposal

## Why

After a release is published, the parent has no way to tell which build the phone is running: the installed app switches to a new version only on a later open, and a pre-release goes to a separate preview address. Wojciech wants the start screen to show the version, so he can check at a glance that the phone (or a local build on his PC) is the build he expects.

## What Changes

- The start screen shows a small, faint version label in its lower right corner. Tapping it does nothing.
- A build made from a tagged commit (every GitHub release and pre-release) shows the tag and the short commit hash in square brackets, for example `v1.2 [a1b2c3d]`.
- A build made from a commit without a tag (a local build) shows only the short commit hash in square brackets, for example `[a1b2c3d]`.
- If the working copy had uncommitted changes when the app was built, the hash is followed by `+`, for example `[a1b2c3d+]`.
- If the version cannot be found when the app is built (for example, no git), the label is left out and the build still succeeds.
- The version is fixed when the app is built, so it shows offline too.
- Not changed: the other screens, the game, publishing and hosting.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `app-delivery`: adds a requirement that the start screen shows which build of the app is running.

## Impact

- `app/vite.config.ts` (reads the tag and commit at build time and passes the label to the app), a small helper that builds the label text with unit tests in `app/tests/`, `app/src/ui/app.ts` (start screen), `app/src/style.css` (label placement).
- The release workflow already checks out the release tag; it may need the tag fetched explicitly so git can see it.
- No data, audio, hosting or dependency changes.
