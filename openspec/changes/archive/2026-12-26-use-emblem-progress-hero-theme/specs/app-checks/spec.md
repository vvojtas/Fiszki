# Spec Delta

## ADDED Requirements

### Requirement: Emblem feedback checked
The screen tests SHALL check that the emblem follows the run: its progress after each "Dobrze", the animation it plays for "Jeszcze nie", and the full power emblem and catchphrase recording on the end screen.

#### Scenario: Progress after Dobrze
- **GIVEN** a run of 4 card sides
- **WHEN** the test answers one side "Dobrze"
- **THEN** the top-bar emblem shows 25% progress once the next side is shown

#### Scenario: End screen emblem and catchphrase
- **WHEN** the test answers the last side "Dobrze"
- **THEN** the end screen shows the emblem in full power and the recorded sounds include "super moc aktywacja"

## MODIFIED Requirements

### Requirement: Repeatable runs
The screen tests SHALL fix the app's random choices, so the card order is the same in every run of a test. They SHALL use their own small test deck, so adding or changing a deck in `datasets/` does not change their results.

#### Scenario: Same order twice
- **WHEN** the same test runs twice
- **THEN** both runs show the sides in the same order

#### Scenario: New deck added
- **GIVEN** the screen tests pass
- **WHEN** a new deck is added to `datasets/`
- **THEN** the screen tests still pass without updating any saved picture

### Requirement: Screen pictures compared
The screen tests SHALL compare the start screen, the deck selection, both sides of a card and the end screen with saved pictures, separately for the phone screen and the PC window. The pictures SHALL be taken with all animations stopped, so the emblem's motion never makes them differ. A difference SHALL fail the check and the differing pictures SHALL be available from the failed run. The version label SHALL be left out of the comparison.

#### Scenario: Layout change
- **GIVEN** a change that moves the answer buttons
- **WHEN** the screen tests run
- **THEN** the card picture comparison fails and the run keeps the expected, actual and difference pictures

#### Scenario: Intended change
- **WHEN** the developer updates the saved pictures after an intended layout change
- **THEN** the next run passes with the new pictures

#### Scenario: Animated emblem
- **GIVEN** the emblem is idling or in full power
- **WHEN** the same screen picture is taken in two test runs
- **THEN** both pictures are the same
