# Design

## Context

The app has one `App` class in `app/src/ui/app.ts` that swaps whole screens: `showStart`, `showDecks`, `showEnd`. The start button also unlocks audio (`audio.unlock()`), which is safe to call again. Button icons are inline SVG paths in `ICONS` in `app/src/ui/dom.ts`. The deck list screen scrolls as a whole (`.screen-decks { overflow-y: auto }`).

## Goals / Non-Goals

**Goals:**
- One shared "back to start" action used by both the deck screen and the end screen.
- The back button on deck selection stays reachable however many decks there are.

**Non-Goals:**
- Changing the cross button that ends a run early (still goes to deck selection).
- Browser/Android back-button (history) handling; the app keeps no navigation history.

## Decisions

- **Label "Wróć na start" with a house icon on both buttons.** One label for one action is easier for a slow reader to learn. A plain left arrow was considered, but the house says "main screen" more clearly. Alternative label "Ekran główny" is longer and less childlike.
- **Deck screen: back button in a header row above the list**, left of the "Wybierz zestaw" title, kept outside the scrolling list so it stays visible. Putting it at the bottom of the list was rejected because with many decks the child would have to scroll to find it.
- **New `backToStart()` on `App`** that stops audio and calls `showStart()`; `showEnd` wires its button to it. The existing `backToDecks()` stays for the cross button.
- **House icon** as a Material-style 24×24 SVG path added to `ICONS` as `home`, matching the other icons.

## Risks / Trade-offs

- [The child taps "Wróć na start" by accident on deck selection] → Harmless: one tap on "Start" brings the list back, nothing is lost.
- [Header row makes the deck screen title smaller on narrow phones] → Check on a 360 px wide viewport; let the title wrap if needed.
