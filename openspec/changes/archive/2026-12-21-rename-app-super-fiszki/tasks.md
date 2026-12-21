# Tasks

## 1. Name

- [x] 1.1 Set the page title in `app/index.html` to "Super Fiszki" (verify: `grep "<title>Super Fiszki</title>" app/index.html`)
- [x] 1.2 Set the PWA manifest `name` and `short_name` to "Super Fiszki" and `description` to "Super Fiszki do nauki angielskiego" in `app/vite.config.ts` (verify: after `npm run build`, `app/dist/manifest.webmanifest` shows the new name)
- [x] 1.3 Change the start-screen heading in `app/src/ui/app.ts` to "Super Fiszki" (verify: start screen shows "Super Fiszki" in a browser screenshot)

## 2. Icon

- [x] 2.1 Add the logo sources `design/logo/app-icon.svg`, `design/logo/app-icon-maskable.svg` and a `design/logo/README.md` (verify: files exist and open in a browser)
- [x] 2.2 Replace `app/public/icons/icon-192.png`, `icon-512.png` and `icon-maskable-512.png` with renders of those SVGs at the same sizes (verify: `file app/public/icons/*.png` shows 192x192 and 512x512; the maskable icon's picture stays inside the central circle)

## 3. Check

- [x] 3.1 Run the app's type check, tests and build (verify: `npm run build` and `npm test` in `app/` pass)
