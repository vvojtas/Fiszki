# hero-emblem Specification

## Purpose

Defines the superhero team emblem: one outline shared by every hero, each hero's own look, the emblem as a progress indicator, and its animations.

## Requirements

### Requirement: Shared emblem outline
Every hero emblem SHALL use the same outline: a regular hexagon with a drop-shaped window at each of its six corners, the drop's tip breaking through the corner by a hairline, with softened edges that flow into each drop.

#### Scenario: Two heroes side by side
- **WHEN** two different hero emblems are shown together
- **THEN** both have the identical outline and differ only in colours and the symbol inside

### Requirement: Red Lion emblem colours
The Red Lion emblem SHALL use only red, yellow and black: a black outer border, a thin yellow line just inside the border, a red body and a red front-facing lion head drawn with black lines and yellow ear insides.

#### Scenario: Colour check
- **WHEN** the Red Lion emblem is shown
- **THEN** no colours other than red, yellow and black (and transparency) appear in it

### Requirement: Progress border
When the emblem shows progress, its yellow inner line SHALL be drawn clockwise from the top centre in proportion to the progress, from nothing at 0% to the full line at 100%.

#### Scenario: Half done
- **WHEN** progress is 50%
- **THEN** the yellow line runs from the top centre clockwise to the bottom centre and the rest of the line is not drawn

### Requirement: Progress fill
When the emblem shows progress, a red fill SHALL grow as a circle from the centre, clipped to the emblem, so that the visible red area outside the lion is proportional to the progress; the unfilled part SHALL be transparent.

#### Scenario: Empty emblem
- **WHEN** progress is 0%
- **THEN** only the outline and the lion are drawn and the background shows through the rest of the emblem

#### Scenario: Two thirds done
- **WHEN** progress is 65%
- **THEN** about two thirds of the visible emblem area is red and the corners are still unfilled

### Requirement: App sets progress
The app SHALL be able to set the emblem's progress to any value from 0% to 100% at any time, and the change SHALL animate smoothly.

#### Scenario: Progress goes up
- **WHEN** the app raises progress from 40% to 60%
- **THEN** the yellow line and the red fill grow to 60% in a short animation

### Requirement: Idle animation
In idle, the emblem SHALL turn by 60° and pause, repeating without ever jumping back, while a shine sweeps across the red part without turning with the emblem, the lion breathes and blinks, and the yellow line in the mane runs like energy.

#### Scenario: Full turn
- **WHEN** the idle emblem completes six 60° turns
- **THEN** it continues into the next turn with no backward spin

### Requirement: One-time animations
The emblem SHALL offer three animations that play once: entrance (the emblem spins in from nothing, then the lion pops in), correct (the lion roars: the mane puffs, the mouth opens and yellow lines burst out) and incorrect (the emblem wobbles, then the lion winks).

#### Scenario: Correct answer
- **WHEN** the app plays the correct animation
- **THEN** the lion roars once and the emblem returns to rest

#### Scenario: Replay
- **WHEN** the app plays the same one-time animation again
- **THEN** it plays again from the start

### Requirement: Full power animation
When the emblem is fully powered, it SHALL loop a full power animation: the emblem spins constantly at one turn every 2 seconds, all six drop windows flash lightning sparks together, energy runs along the pulsing yellow line, and the lion's eyes turn yellow; neither the emblem nor the lion shakes.

#### Scenario: Full power
- **WHEN** the app switches the emblem to full power
- **THEN** the emblem spins continuously, one full turn every 2 seconds, all six sparks flash at the same moments, and the lion's eyes are yellow and its head does not shake

### Requirement: Mane energy in every animation
The running yellow line in the lion's mane SHALL loop in every animation, while the idle spin, shine, breathing and blinking SHALL run only in idle.

#### Scenario: Incorrect answer
- **WHEN** the incorrect animation plays
- **THEN** the mane's yellow line keeps running and the emblem does not idle-spin

### Requirement: Rotation continuity
Switching between animations SHALL NOT reset the emblem's angle, and when full power ends the emblem SHALL finish turning to the next 60° step and rest there, so idle turns stay on 60° steps.

#### Scenario: Leaving full power
- **WHEN** the app switches from full power back to idle mid-turn
- **THEN** the emblem turns on to the next multiple of 60° and idle continues from that angle

### Requirement: Reduced motion
The emblem SHALL show no animation when the device asks for reduced motion, while still showing progress. In full power it SHALL show all six lightning sparks as a still picture.

#### Scenario: Reduced motion on
- **WHEN** the device's reduced-motion setting is on
- **THEN** the emblem is still, and the progress line and fill still reflect the current value

#### Scenario: Reduced motion at full power
- **WHEN** the device's reduced-motion setting is on and the emblem is in full power
- **THEN** all six lightning sparks are shown, without moving or flashing
