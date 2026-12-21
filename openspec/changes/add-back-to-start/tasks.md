# Tasks

## 1. Back-to-start navigation

- [ ] 1.1 Add a `home` (house) icon to `ICONS` in `app/src/ui/dom.ts`; verify `npm run build` type-checks with `setLabel(button, "home", ...)`
- [ ] 1.2 Add `backToStart()` to `App` (stops audio, shows the start screen) and switch the end-screen button to "Wróć na start" with the house icon calling it; verify in `npm run dev` that finishing a short deck and pressing the button shows the start screen and "Start" opens deck selection again
- [ ] 1.3 Add a "Wróć na start" button with the house icon to the deck selection screen, in a header row above the deck list that does not scroll with the list; verify in `npm run dev` that it shows the start screen and stays visible on a 360×640 viewport with the list scrolled
- [ ] 1.4 Run `npm test` and `npm run build` in `app/`; both pass

## 2. Check on the phone

- [ ] 2.1 Publish a pre-release and check on the phone preview: deck screen back button, end screen button, and the cross button still going to deck selection

## Workflow follow-up

- Start a separate review thread that runs /openspec-verify-change on this change.
- Archive the change after Wojciech's OK, then merge.
