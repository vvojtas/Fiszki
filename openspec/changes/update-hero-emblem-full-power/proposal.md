# Proposal

## Why

After trying the demo, the parent wants full power to feel faster, and wants a child with reduced motion turned on to still see that the emblem is fully powered. The emblem outline file also used pure black instead of the emblem black.

## What Changes

- Full power spin speeds up from one turn every 2 seconds to one turn every second.
- With reduced motion on, full power shows its six lightning sparks as a still picture instead of hiding them.
- `emblem-outline.svg` strokes in `#111111` (the emblem black) instead of `#000000`. Not a requirement change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `hero-emblem`: full power spin speed; reduced motion shows still lightning in full power.

## Impact

- `design/emblems/` SVG files, `demo.html` and README. No app code yet.
