# app-checks Specification

## Purpose

Automatic checks that guard every change to the Super Fiszki app and its data: when they run, and what the screen tests check on a phone screen and in a PC browser window.

## Requirements

### Requirement: Checks on every pull request
The repository SHALL run all automatic checks (dataset check, tool tests, app unit tests, app build and screen tests) on every pull request and every push to `main`, and SHALL show the result on the pull request. The checks SHALL NOT publish the app or use the publishing secrets.

#### Scenario: Pull request with a broken screen
- **GIVEN** a pull request whose change hides the "Dobrze" button
- **WHEN** the checks run on it
- **THEN** the pull request shows a failed check naming the screen test that failed

#### Scenario: Checks never publish
- **WHEN** the checks run on a pull request or on `main`
- **THEN** the live and preview apps are unchanged

### Requirement: Phone screen and PC window
Every screen test SHALL run twice: once on an Android phone-sized screen with touch input, and once in a PC browser window.

#### Scenario: One test, two screens
- **WHEN** the screen tests run
- **THEN** each test reports a result for the phone screen and a result for the PC window

### Requirement: Whole run played through
The screen tests SHALL play a run through the built app the way the child does: Start, pick a deck, flip a card with "Sprawdź" and "Odwróć", answer "Jeszcze nie" and "Dobrze", reach the "Brawo!" end screen and return to the start screen.

#### Scenario: Run to the end
- **GIVEN** the app is open on the start screen
- **WHEN** the test taps Start, picks a deck and answers every side "Dobrze" after flipping it
- **THEN** the progress counter reaches its total, the end screen shows "Brawo!" and "Wróć na start" returns to the start screen

#### Scenario: Missed side comes back
- **WHEN** the test answers a side "Jeszcze nie"
- **THEN** the progress counter does not grow and that side is shown again later in the run

#### Scenario: Leaving early
- **WHEN** the test taps the cross during a run, then "Wróć na start" on the deck selection
- **THEN** the deck selection and then the start screen are shown

### Requirement: Sounds checked without speakers
The screen tests SHALL record which sounds the app plays, without needing a sound device, and SHALL check the side audio, the flip audio and the "oznacza" sentence.

#### Scenario: Side and flip audio
- **WHEN** a side is shown and then flipped
- **THEN** the recorded sounds are that side's recording, followed by the other side's recording

#### Scenario: Not yet sentence
- **GIVEN** a Polish-first side of the card "oczy" / "eyes"
- **WHEN** the test answers "Jeszcze nie"
- **THEN** the recorded sounds include the Polish recording, "oznacza" and the English recording, in that order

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

### Requirement: Offline after first load
The screen tests SHALL check that the built app, once loaded, opens again with the network switched off.

#### Scenario: Offline reopen
- **GIVEN** the app was loaded once and is ready to work offline
- **WHEN** the network is switched off and the app is opened again
- **THEN** the start screen is shown and a deck can be started

### Requirement: Local run
The screen tests SHALL run locally with one command from the `app/` folder, on Windows as well as Linux.

#### Scenario: Run on the PC
- **WHEN** the developer runs `npm run e2e` in `app/`
- **THEN** the app is built, served and tested on both screen sizes, and a report shows the results

### Requirement: Emblem feedback checked
The screen tests SHALL check that the emblem follows the run: its progress after each "Dobrze", the animation it plays for "Jeszcze nie", and the full power emblem and catchphrase recording on the end screen.

#### Scenario: Progress after Dobrze
- **GIVEN** a run of 4 card sides
- **WHEN** the test answers one side "Dobrze"
- **THEN** the top-bar emblem shows 25% progress once the next side is shown

#### Scenario: End screen emblem and catchphrase
- **WHEN** the test answers the last side "Dobrze"
- **THEN** the end screen shows the emblem in full power and the recorded sounds include "super moc aktywacja"
