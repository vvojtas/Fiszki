# App logo

The Super Fiszki logo is a white flashcard with a red-and-yellow "S", flying up and to the right with a red superhero cape. The cape comes out of the card's upper-left corner and billows out behind it.

| File | What it is |
|---|---|
| `app-icon.svg` | The logo on the app's blue-to-purple background. Source of `app/public/icons/icon-512.png` and `icon-192.png`. |
| `app-icon-maskable.svg` | The same picture, smaller, so it stays inside the round "safe zone" (the central circle, 80% of the width) that Android cuts maskable icons to. Source of `icon-maskable-512.png`. |

The "S" is drawn as a path (DejaVu Sans Bold), so the SVGs look the same on every computer. Colours follow the hero emblem: red `#D62828`, yellow `#FFC300`, black `#111111`, plus darker reds for the cape's folds and lining.

To remake the PNGs, open an SVG in a browser and save it at 512×512 (and 192×192 for `icon-192.png`), or use any SVG-to-PNG tool.
