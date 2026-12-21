# Hero team emblems

Every superhero in the app shares one emblem outline: a regular hexagon with a small drop-shaped window at each corner, the tip breaking through the corner by a hairline.

| File | What it is |
|---|---|
| `emblem-outline.svg` | The shared outline only (black stroke, no fill). |
| `red-lion.svg` | Red Lion, the first hero. |
| `red-lion-anim.svg` | Red Lion, animated with CSS inside the SVG: loops forever. A shine glides across the badge, the emblem turns 60° and pauses, the lion breathes and blinks, and the mane line runs like energy. |
| `red-lion-entrance.svg` | Mane line loops; plays once: the emblem spins in from nothing, then the lion pops in with a bounce. |
| `red-lion-correct.svg` | Mane line loops; plays once, for a correct answer: the lion roars (the mane puffs, the mouth opens, yellow lines burst out). |
| `red-lion-full.svg` | Loops while the emblem is fully powered: the emblem spins constantly, one turn every 2 seconds, all six sparks crackle together in the drop windows, energy runs along the pulsing yellow border, the lion's eyes turn yellow and its mane pulses (nothing shakes). |
| `red-lion-incorrect.svg` | Mane line loops; plays once, for a wrong answer: the badge wobbles, then the lion winks (try again). |

All animations are CSS inside the SVG, so they need no library. They stop when the device asks for reduced motion; in full power the six lightning sparks then stay lit as a still picture. To replay a play-once file, insert the element again.

Emblem style: black outer border, red fill, a thin yellow line just inside the border. Only red `#D62828`, yellow `#FFC300` and black `#111111`.

## Emblem as a progress bar

`demo.html` shows the emblem used as a progress bar, with a slider and buttons for the five animations. Open it in a browser.

- The yellow border line draws itself clockwise from the top centre (`pathLength="100"`, so `stroke-dashoffset = 100 - percent`).
- The red fill is a circle growing from the centre, clipped to the emblem shape. The unfilled part is transparent. The circle's radius comes from a small table, so the red area you can see matches the percentage (corners fill last).
- The SVG must be inline in the page (not an `<img>`) so the app can set the value. The page's `setEmblemProgress(p)` (p from 0 to 1) is the whole API; the one-time animations are started with the classes `m-base`, `m-entrance`, `m-correct` and `m-incorrect` on the `<svg>`, and `m-full` loops once the emblem is full.

The spin, shine, breathing and blinking run only in the idle loop. The mane's yellow line loops in every mode and file. The spin turns 60° at a time and keeps counting up (it never jumps back), and outside idle it is paused, not removed, so the emblem keeps its angle when the animation changes. The shine is turned back the other way at the same pace, so it stays level while the emblem turns.

When the app leaves full power, the fast spin runs on to the next 60° step and stops there, so the emblem always rests square and the idle turns stay on 60° steps. The demo's `playMode()` does this.

The app uses its own copy of the emblem: `app/src/ui/emblem/red-lion.svg` (the demo's `<svg>`) and `app/src/ui/emblem/emblem.css` (the demo's emblem CSS, with a faster roar, a slower progress rise and an optional backing shape). Change the demo first, then copy the change across.
