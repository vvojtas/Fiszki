# Proposal

## Why

After finishing a deck the only way on is "Wybierz zestaw", and the deck selection screen has no way back at all, so the child can never return to the start screen without reloading the app. Wojciech wants both screens to lead back to the start screen.

## What Changes

- The button on the end-of-run screen leads to the start screen instead of deck selection. It shows a house icon and the Polish label "Wróć na start".
- The deck selection screen gets a back button with a house icon and the label "Wróć na start" that leads to the start screen.
- The icon list for buttons gains the house icon for these two buttons.
- Not changed: the cross button that ends a run early still goes to deck selection.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `run-through`: "End of run" now leads to the start screen; "Deck selection" gains a back button to the start screen; "Icons on buttons" adds the house icon.

## Impact

- `app/src/ui/app.ts` (deck selection and end screens), `app/src/ui/dom.ts` (new house icon), `app/src/style.css` (back button placement on deck selection).
- No data, audio, hosting or dependency changes.
