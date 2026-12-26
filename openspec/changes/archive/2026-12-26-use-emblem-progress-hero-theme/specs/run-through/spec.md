# Spec Delta

## ADDED Requirements

### Requirement: Emblem progress
Each run SHALL show its progress on the hero emblem (the Red Lion for now): it starts at 0% and goes up by one step for each "Dobrze", so that its progress equals the share of card sides answered and reaches 100% when the run ends. "Jeszcze nie" SHALL NOT change it.

#### Scenario: Half done
- **GIVEN** a run of 26 card sides
- **WHEN** the child has answered 13 of them with "Dobrze"
- **THEN** the emblem shows 50% progress: its yellow line reaches the bottom centre and about half of it is filled red

#### Scenario: Missed side
- **GIVEN** a run at 10 of 26 steps
- **WHEN** the child answers "Jeszcze nie"
- **THEN** the emblem still shows 10 of 26

### Requirement: Emblem in the top bar
During a run the emblem SHALL be shown in the top bar, about one and a half times the size of the earlier picture miniature (about 96 px on a phone), large enough to see the lion's face, on a dark backing in the emblem's shape so that its red fill shows on the hero's red screen. Tapping it SHALL open the emblem large over the card with the same progress; tapping the large emblem SHALL close it and return to the same card side, unchanged.

#### Scenario: Looking at the progress
- **GIVEN** a run in progress at 40%
- **WHEN** the child taps the emblem in the top bar
- **THEN** the emblem opens large at 40%, and tapping it closes it and shows the same card side

#### Scenario: Top bar on a phone
- **GIVEN** a phone-sized screen
- **WHEN** a run is shown
- **THEN** the cross, the deck name, the counter and the emblem all fit in the top bar, and the card and buttons are fully visible

### Requirement: Run starts with the emblem entrance
When a run starts, the emblem in the top bar SHALL play its entrance animation once and then switch to its idle loop, which SHALL run whenever no other emblem animation is playing. The first card side SHALL be shown and heard at once, without waiting for the entrance.

#### Scenario: Starting a run
- **WHEN** the child chooses a deck
- **THEN** the first card side and its audio appear straight away, while the emblem in the top bar spins in and then starts idling

### Requirement: Emblem reveal after a correct answer
After "Dobrze", the app SHALL open the emblem large over the dimmed card, on the same dark backing as the top-bar emblem, play its correct (roar) animation, then raise its progress gradually to the new value, and close it as soon as the rise ends, without a pause, then show the next card side. A tap on the large emblem SHALL close it at once and go on with the run. The top-bar emblem SHALL then show the new progress and idle again.

#### Scenario: Correct answer feedback
- **GIVEN** a run at 10 of 26 steps
- **WHEN** the child presses "Dobrze"
- **THEN** the large emblem opens, the lion roars, then the yellow line and red fill grow from 10/26 to 11/26, the emblem closes right away, and the next card side is shown with the top-bar emblem idling at 11/26

#### Scenario: Skipping the reveal
- **GIVEN** the large emblem is showing after "Dobrze"
- **WHEN** the child taps it
- **THEN** it closes at once, the next card side is shown, and the top-bar emblem shows the new progress

### Requirement: Emblem reaction to a missed side
After "Jeszcze nie", the emblem in the top bar SHALL play its incorrect animation once, while the wrong sound and the "oznacza" sentence play, and then return to its idle loop.

#### Scenario: Missed side
- **GIVEN** a run in progress with the top-bar emblem idling
- **WHEN** the child presses "Jeszcze nie"
- **THEN** the top-bar emblem wobbles and the lion winks, and once the next card side is shown the emblem is idling again

## MODIFIED Requirements

### Requirement: Controls wait for feedback
After "Dobrze" or "Jeszcze nie" is pressed, the turn and answer buttons SHALL not react until the feedback (the emblem reveal, or the wrong sound and the "oznacza" sentence) has finished and the next card side is shown.

#### Scenario: Double tap on Dobrze
- **GIVEN** a run with 26 card sides left
- **WHEN** the child presses "Dobrze" twice quickly
- **THEN** only one card side is removed and 25 are left

### Requirement: Correct answer
When the child presses "Dobrze", the app SHALL play a triumph sound, remove that card side from the run, show the emblem reveal described in "Emblem reveal after a correct answer", and then show the next card side. On the last card side the app SHALL go straight to the end screen instead of the emblem reveal.

#### Scenario: Pressing Dobrze
- **GIVEN** a run with 26 card sides left, on the Polish side of "eyes/oczy"
- **WHEN** the child presses "Dobrze"
- **THEN** a triumph sound plays, the emblem's progress grows by one step, and 25 card sides are left

#### Scenario: Last side
- **GIVEN** a run with one card side left
- **WHEN** the child presses "Dobrze"
- **THEN** the end screen is shown straight away, without the large emblem reveal

### Requirement: End of run
When the last card side is answered with "Dobrze", the app SHALL show the end screen: a large emblem that plays its entrance at 100% and then loops its full power animation, with confetti, a Polish message, and the catchphrase recording "super moc aktywacja" played once. It SHALL offer a "Wróć na start" button that leads to the start screen.

#### Scenario: Finishing a run
- **WHEN** the last card side is answered with "Dobrze"
- **THEN** the end screen shows the large emblem spinning in fully powered and then looping full power, confetti falls, "super moc aktywacja" plays, and a "Wróć na start" button is shown

#### Scenario: Leaving the end screen
- **GIVEN** the end screen of a finished run is shown
- **WHEN** the child presses "Wróć na start"
- **THEN** the start screen is shown and any sound still playing stops

## REMOVED Requirements

### Requirement: Reward picture progress
**Reason**: Progress is now shown by the hero emblem; the reward pictures are removed from the app.
**Migration**: See "Emblem progress". The pictures and their credits are deleted from `app/public/rewards/`.

### Requirement: Progress miniature
**Reason**: The picture miniature is replaced by the emblem in the top bar.
**Migration**: See "Emblem in the top bar".

### Requirement: Progress reveal after a correct answer
**Reason**: The tile reveal on the large picture is replaced by the emblem's roar and progress rise.
**Migration**: See "Emblem reveal after a correct answer".
