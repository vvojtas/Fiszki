# Tasks

## 1. Emblem artwork

- [x] 1.1 Add the shared outline `design/emblems/emblem-outline.svg` and verify it opens as a black-stroke hexagon with six corner drop windows
- [x] 1.2 Add the Red Lion emblem `design/emblems/red-lion.svg` and verify it uses only red, yellow and black

## 2. Animations

- [x] 2.1 Add `red-lion-anim.svg` (idle: 60° turns with no jump back, level shine, breathing, blinking, mane energy) and verify by opening it in a browser
- [x] 2.2 Add `red-lion-entrance.svg`, `red-lion-correct.svg` and `red-lion-incorrect.svg` (play once, mane energy loops) and verify each plays once in a browser
- [x] 2.3 Add `red-lion-full.svg` (constant 2 s spin, six sparks together, pulsing border, lion buzz) and verify in a browser
- [x] 2.4 Verify every animation stops under reduced motion

## 3. Progress and demo

- [x] 3.1 Add `design/emblems/demo.html` with a 0-100% slider and buttons for all five animations; verify the border draws clockwise from the top, the fill is transparent when empty and about two thirds red at 65%
- [x] 3.2 Verify in the demo that switching animations keeps the emblem's angle and that leaving full power stops on a 60° step
- [x] 3.3 Document files, colours, the progress API and mode classes in `design/emblems/README.md`

## Workflow follow-up

- Code review in a separate thread, including `/openspec-verify-change`.
- Archive the change after the review, then merge PR 8.
