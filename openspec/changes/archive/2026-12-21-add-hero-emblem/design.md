# Design

## Context

The assets are hand-built SVG in `design/emblems/`. The run-through app (a Vite + TypeScript PWA, see the `app-delivery` and `run-through` specs) will use them later. The child uses the app mostly on an Android phone.

## Goals / Non-Goals

**Goals:**
- Assets that need no animation library and work offline.
- One emblem element the app can drive: progress plus an animation mode.

**Non-Goals:**
- Wiring the emblem into the app's screens (a later change to `run-through`).
- Other heroes; they reuse the outline with their own colours and symbol.

## Decisions

- **SVG with CSS animations inside, not Lottie or sprites.** Keeps the files small, editable and library-free; Lottie (researched for rewards) would need a player and a separate authoring tool. Alternative considered: Lottie for the emblem, rejected for the extra dependency.
- **One inline emblem, switched by classes.** The app inlines one emblem SVG and sets a mode class (`m-base`, `m-entrance`, `m-correct`, `m-incorrect`, `m-full`). Swapping separate SVG files would restart every animation and lose the angle. The per-animation SVG files exist for preview only and carry the same styles.
- **Spin on its own layers.** The idle spin and the full-power spin each sit on their own group and are paused (not removed) outside their mode, so the angle survives mode changes. The shine sits inside counter-rotating groups so it stays level. Idle uses 60° steps over a 24 s cycle so a half-drawn border never jumps back.
- **Progress with `pathLength="100"` and a radius table.** The border uses a dash offset of `100 - percent`. The fill is a circle clipped to the emblem; its radius comes from a 21-entry table computed from the real visible area, so the red area matches the percentage (a plain radius makes 65% look full).
- **Settling full power in script.** CSS cannot stop a running spin at a chosen angle, so the demo's `playMode()` lets the fast spin run to the next 60° step, then snaps it exactly there. The app copies this function.

## Risks / Trade-offs

- [The app must inline the SVG to set progress] → Documented in `design/emblems/README.md`; the demo shows the pattern.
- [Older browsers without CSS `r` property support would not animate the fill] → Target is a current Android Chrome; the fill still updates there.
- [Script timing can land a frame late when settling] → The demo snaps the paused animation to the exact step after pausing.
