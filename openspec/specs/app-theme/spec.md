# app-theme Specification

## Purpose

Defines the app's superhero look: the comic "hero HQ" style shared by the screens outside a run, the hero belt on the start screen, and how the run and end screens take the colours of the current hero.

## Requirements

### Requirement: Comic hero HQ look
The start and deck selection screens SHALL use a comic "hero HQ" look that does not depend on any one hero's colours: a night-blue sky with a city skyline, halftone dots, bold black outlines on buttons and panels, and a starburst behind the screen title.

#### Scenario: Start screen look
- **WHEN** the start screen is shown
- **THEN** it shows a night-blue sky with a city skyline, the "Super Fiszki" title on a starburst and a "Start" button with a bold black outline

#### Scenario: No hero colours outside a run
- **WHEN** the start or deck selection screen is shown
- **THEN** its background and buttons do not use the Red Lion's red as their main colour

### Requirement: Deck buttons as comic panels
On the deck selection screen, each deck SHALL be shown as a comic panel: a light panel with a bold black outline, the deck name and its number of cards.

#### Scenario: Deck panel
- **GIVEN** the app contains the deck "Tiger 1, my body" with 13 cards
- **WHEN** the deck selection screen is shown
- **THEN** that deck appears as an outlined comic panel showing "Tiger 1, my body" and "13 kart"

### Requirement: Hero belt on the start screen
The start screen SHALL show a golden belt along its bottom with five emblem slots in the shared emblem outline: the Red Lion emblem in the centre slot, animated in its idle loop, and two empty slots on each side. The belt SHALL be decoration only; tapping it SHALL do nothing.

#### Scenario: Belt with one hero
- **WHEN** the start screen is shown
- **THEN** a golden belt runs along the bottom with five slots, the middle one holding the idle Red Lion emblem and the other four showing only a dark empty outline

#### Scenario: Tapping the belt
- **GIVEN** the start screen is shown
- **WHEN** the child taps an empty slot or the Red Lion in the belt
- **THEN** nothing happens and the start screen stays

#### Scenario: Belt on a small phone
- **GIVEN** a phone-sized screen
- **WHEN** the start screen is shown
- **THEN** the belt and the "Start" button are both fully visible without scrolling and do not overlap

### Requirement: Hero colours on run and end screens
The run and end screens SHALL take their background and accent colours from the current hero, so that a later hero with other colours changes these screens without changing their layout. For the Red Lion these colours SHALL be only red, yellow and black, apart from the white card, the flags, the card pictures and the answer buttons.

#### Scenario: Red Lion run screen
- **WHEN** a run is shown with the Red Lion as the hero
- **THEN** the background and accents are red, yellow and black, and the card stays white

#### Scenario: Another hero later
- **GIVEN** a second hero with blue as its main colour is added to the app
- **WHEN** a run uses that hero
- **THEN** the run screen uses the blue hero's colours with the same layout

### Requirement: Answer buttons keep their meaning colours
On the run screen, "Dobrze" SHALL stay green and "Jeszcze nie" SHALL stay red whatever the hero's colours, each with a bold black outline so that it stands out from the background.

#### Scenario: Red background, red button
- **GIVEN** a run with the Red Lion as the hero
- **WHEN** the answer buttons are shown
- **THEN** "Dobrze" is green, "Jeszcze nie" is red, and both have a black outline that separates them from the red background

### Requirement: Starburst Brawo
The end screen SHALL show "Brawo!" on a comic starburst in the hero's colours.

#### Scenario: End screen title
- **WHEN** the end screen is shown for the Red Lion
- **THEN** "Brawo!" is written on a yellow and red starburst with a black outline

### Requirement: Theme respects reduced motion
When the device asks for reduced motion, the theme's decorations (belt emblem, starbursts, background) SHALL be still.

#### Scenario: Reduced motion on the start screen
- **GIVEN** the device's reduced-motion setting is on
- **WHEN** the start screen is shown
- **THEN** the belt's Red Lion and the title starburst do not move
