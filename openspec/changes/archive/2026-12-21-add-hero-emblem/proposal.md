# Proposal

## Why

The app is getting a superhero theme with a young hero mascot. Every hero needs an emblem, and the emblem should also show the child's progress through a deck, so that finishing a deck "powers up" the hero. This change records the emblem design and its animations as requirements. The assets were designed with the parent and are already in `design/emblems/`.

## What Changes

- A shared emblem outline for the whole hero team: a regular hexagon with a small drop-shaped window at each of the six corners, the drop tip breaking through the corner by a hairline, all edges softened.
- The first hero emblem, **Red Lion**: only red `#D62828`, yellow `#FFC300` and black `#111111`; black outer border, thin yellow line just inside it, a friendly front-facing red lion head.
- The emblem as a progress indicator: the yellow border line draws itself and a red fill grows from the centre as progress goes from 0% to 100%; the unfilled part is transparent.
- Five emblem animations: idle loop, entrance, correct answer, incorrect answer and full power.
- A demo page (`design/emblems/demo.html`) with a progress slider and a button for each animation, showing how the app drives the emblem.

Out of scope: wiring the emblem into the run-through app screens, other heroes' emblems, sounds.

## Capabilities

### New Capabilities
- `hero-emblem`: the hero team's emblem: shared outline, per-hero look, progress display and animations.

### Modified Capabilities
<!-- none: the run-through app is not changed by this change -->

## Impact

- New design assets in `design/emblems/` (SVG files, demo page, README). No app code, dataset or tool changes; no new dependencies (animations are CSS inside the SVG, the demo uses plain JavaScript).
