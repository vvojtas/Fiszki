# Spec Delta

## Purpose

Defines one practice run through a chosen deck: the Polish screens the child moves through, how each card side is shown and heard, the "check yourself" game, and how progress is rewarded.

## ADDED Requirements

### Requirement: Polish interface
All text the app shows to the child, other than the English words on cards, SHALL be in Polish.

#### Scenario: Buttons in Polish
- **WHEN** the child sees any screen of the app
- **THEN** buttons and messages are in Polish, for example "Start", "Wybierz zestaw", "Sprawdź", "Odwróć", "Dobrze" and "Jeszcze nie"

### Requirement: Start screen
The app SHALL open on a start screen with a single "Start" button that leads to deck selection.

#### Scenario: Starting the app
- **WHEN** the child opens the app and presses "Start"
- **THEN** the deck selection screen is shown

### Requirement: Deck selection
The deck selection screen SHALL list every deck in the app by its name. Choosing a deck SHALL start a new run through that deck.

#### Scenario: Choosing a deck
- **GIVEN** the app contains the deck "Tiger 1, my body"
- **WHEN** the child chooses "Tiger 1, my body"
- **THEN** a run through that deck starts with its first card side

### Requirement: Two sides per card
A run SHALL contain every card of the chosen deck twice: once starting from the Polish side and once starting from the English side. The order of these card sides SHALL be random and SHALL differ between runs.

#### Scenario: Run size
- **GIVEN** a deck with 13 cards
- **WHEN** a run through it starts
- **THEN** the run holds 26 card sides, 13 Polish and 13 English

#### Scenario: New order each run
- **GIVEN** a deck with 13 cards
- **WHEN** the child starts two runs through it
- **THEN** the card sides are very likely to come in a different order

### Requirement: No answer giveaway
The two sides of the same card SHALL NOT be shown one directly after the other, unless they are the only card sides left in the run.

#### Scenario: Sides of one card apart
- **GIVEN** a run where the Polish side of "eyes/oczy" has just been answered
- **WHEN** other card sides are still waiting
- **THEN** the next card side shown is not the English side of "eyes/oczy"

#### Scenario: Only one card left
- **GIVEN** a run where only the two sides of "eyes/oczy" are left
- **WHEN** one of them is answered with "Dobrze"
- **THEN** the other side is shown next

### Requirement: Polish side
The Polish side of a card SHALL show the card's picture, the Polish word in a smaller caption, a sound button and a small Polish flag.

#### Scenario: Polish side layout
- **WHEN** the Polish side of "eyes/oczy" is shown
- **THEN** the picture of eyes is the largest element, "oczy" is written below it in a smaller caption, and a sound button and a small Polish flag are visible

### Requirement: English side
The English side of a card SHALL show the English word in a large caption, a sound button and a small British flag, and no picture.

#### Scenario: English side layout
- **WHEN** the English side of "eyes/oczy" is shown
- **THEN** "eyes" is written in large letters with a sound button and a small British flag, and the picture is not shown

### Requirement: Side audio
When a side of a card comes into view, its word SHALL play once in that side's language. The sound button SHALL play the word again each time it is pressed.

#### Scenario: Audio when a side is shown
- **WHEN** the English side of "eyes/oczy" is shown
- **THEN** the English recording "eyes" plays once

#### Scenario: Replaying the word
- **GIVEN** the Polish side of "eyes/oczy" is shown
- **WHEN** the child presses the sound button
- **THEN** the Polish recording "oczy" plays again

### Requirement: Flipping the card
A new card side SHALL show a "Sprawdź" button that turns the card to its other side. After the first turn the button SHALL read "Odwróć" and turn the card again. The child SHALL be able to turn the card any number of times; each turn plays the audio of the side that comes into view.

#### Scenario: First flip
- **GIVEN** the Polish side of "eyes/oczy" is shown
- **WHEN** the child presses "Sprawdź"
- **THEN** the card turns to the English side, the English recording "eyes" plays, and the button now reads "Odwróć"

#### Scenario: Flipping back
- **GIVEN** the card has been turned to the English side
- **WHEN** the child presses "Odwróć"
- **THEN** the card turns back to the Polish side and the Polish recording "oczy" plays

### Requirement: Answer buttons after a flip
The answer buttons, a green "Dobrze" and a red "Jeszcze nie", SHALL be hidden until the card has been flipped at least once, and SHALL stay visible for that card side after that.

#### Scenario: Before the flip
- **WHEN** a new card side is shown
- **THEN** neither "Dobrze" nor "Jeszcze nie" is visible

#### Scenario: After the flip
- **GIVEN** the child has flipped the card twice and it shows its starting side again
- **WHEN** the child looks at the screen
- **THEN** "Dobrze" and "Jeszcze nie" are visible

### Requirement: Correct answer
When the child presses "Dobrze", the app SHALL play a triumph sound, remove that card side from the run, show the progress reveal described in "Progress reveal after a correct answer", and then show the next card side.

#### Scenario: Pressing Dobrze
- **GIVEN** a run with 26 card sides left, on the Polish side of "eyes/oczy"
- **WHEN** the child presses "Dobrze"
- **THEN** a triumph sound plays, the progress grows by one step, and 25 card sides are left

### Requirement: Not yet answer
When the child presses "Jeszcze nie", the app SHALL play a short wrong sound, then say the starting side's word, the Polish word "oznacza" and the other side's word, and then show the next card side. That card side SHALL stay in the run.

#### Scenario: Missed from the Polish side
- **GIVEN** the run is on the card side that started as Polish "oczy"
- **WHEN** the child presses "Jeszcze nie"
- **THEN** a short wrong sound plays, followed by "oczy", "oznacza", "eyes", and the number of card sides left does not change

#### Scenario: Missed from the English side
- **GIVEN** the run is on the card side that started as English "eyes"
- **WHEN** the child presses "Jeszcze nie"
- **THEN** a short wrong sound plays, followed by "eyes", "oznacza", "oczy"

### Requirement: Missed side returns soon
A card side answered with "Jeszcze nie" SHALL come back after 3 to 5 other card sides, or after all remaining card sides when fewer are left. When it is the only card side left, it SHALL be shown again straight away.

#### Scenario: Retry a few cards later
- **GIVEN** a run with 10 card sides left
- **WHEN** the child answers the current side with "Jeszcze nie"
- **THEN** that side is shown again after 3, 4 or 5 other card sides

#### Scenario: Last side missed
- **GIVEN** a run with one card side left
- **WHEN** the child answers it with "Jeszcze nie"
- **THEN** the same side is shown again

### Requirement: Reward picture progress
Each run SHALL pick one reward picture at random from the reward pool as its progress picture. The picture SHALL start covered and uncover in steps, one per "Dobrze", so that the uncovered part grows with the share of card sides answered and the picture is fully uncovered when the run ends.

#### Scenario: Picture uncovers with progress
- **GIVEN** a run of 26 card sides
- **WHEN** the child has answered 13 of them with "Dobrze"
- **THEN** about half of the reward picture is uncovered

#### Scenario: Random picture
- **GIVEN** a reward pool with several pictures
- **WHEN** the child starts several runs
- **THEN** the reward picture is chosen at random for each run

### Requirement: Progress miniature
During a run the progress picture SHALL be shown as a small miniature beside the card, in its current state. Tapping the miniature SHALL open the progress picture large over the card; tapping the large picture SHALL close it and return to the same card side, unchanged.

#### Scenario: Looking at the progress
- **GIVEN** a run in progress with part of the reward picture uncovered
- **WHEN** the child taps the miniature
- **THEN** the progress picture opens large with the same parts uncovered, and closes back to the same card side when tapped

### Requirement: Progress reveal after a correct answer
After "Dobrze", the app SHALL open the progress picture large and animate the newly uncovered part, then close it on its own and show the next card side.

#### Scenario: Animated reveal
- **GIVEN** a run with 10 of 26 steps uncovered
- **WHEN** the child presses "Dobrze"
- **THEN** the large progress picture opens, the 11th step uncovers with an animation, and the next card side is shown after the picture closes

### Requirement: End of run
When the last card side is answered with "Dobrze", the app SHALL show the whole reward picture with a celebration and a Polish message, and SHALL offer to go back to deck selection.

#### Scenario: Finishing a run
- **WHEN** the last card side is answered with "Dobrze"
- **THEN** the whole reward picture is shown with a celebration, and a button leads back to deck selection

### Requirement: Nothing kept between runs
The app SHALL NOT save answers, progress or results. Leaving or reloading the app during a run SHALL end that run.

#### Scenario: Reloading during a run
- **GIVEN** a run in progress
- **WHEN** the app is reloaded
- **THEN** the start screen is shown and no earlier progress is kept
