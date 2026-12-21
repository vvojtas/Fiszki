# Proposal

## Why

The app is getting a superhero theme (Red Lion emblem, hero character). Wojciech wants the name and logo to match: the app becomes "Super Fiszki", and its icon becomes a flashcard flying with a superhero cape.

## What Changes

- The app's name changes from "Fiszki" to "Super Fiszki" everywhere the child or parent sees it: the browser tab title, the installed app's name under its home-screen icon, and the heading on the start screen.
- The app icon (home screen, browser tab, start-screen logo) changes to the new logo: a white card with a red "S" outlined in black and yellow, flying with a red cape that comes out of its upper-left corner. The icon PNGs keep their file names; SVG sources go in `design/logo/`.
- The install description becomes "Super Fiszki do nauki angielskiego".

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-delivery`: the installed app's name is "Super Fiszki" and its icon is the caped-card logo.

## Impact

- `app/index.html` (title), `app/vite.config.ts` (PWA manifest name, short_name, description), `app/src/ui/app.ts` (start-screen heading).
- `app/public/icons/*.png` replaced; new `design/logo/` folder with the SVG sources.
- Phones that already installed the app pick up the new name and icon when the browser refreshes the manifest; this can take a while and is up to the browser.
