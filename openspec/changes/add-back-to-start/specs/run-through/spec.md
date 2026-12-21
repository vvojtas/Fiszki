# Spec Delta

## MODIFIED Requirements

### Requirement: Icons on buttons
Every button SHALL show an icon next to or instead of its text, so that a child who reads slowly can recognise it: a play sign on "Start", an eye on "Sprawdź", turning arrows on "Odwróć", a tick on "Dobrze", a cross on "Jeszcze nie", a grid of cards on "Wybierz zestaw", a speaker on sound buttons, a cross on the button that ends a run and a house on "Wróć na start".

#### Scenario: Answer buttons with icons
- **WHEN** "Dobrze" and "Jeszcze nie" are shown
- **THEN** "Dobrze" shows a tick and "Jeszcze nie" shows a cross, each next to its word

#### Scenario: Back to start with a house
- **WHEN** a "Wróć na start" button is shown
- **THEN** it shows a house next to its words

### Requirement: Deck selection
The deck selection screen SHALL list every deck in the app by its name and number of cards, newest deck (by its date) first. Choosing a deck SHALL start a new run through that deck. The screen SHALL also show a "Wróć na start" button that leads back to the start screen.

#### Scenario: Choosing a deck
- **GIVEN** the app contains the deck "Tiger 1, my body"
- **WHEN** the child chooses "Tiger 1, my body"
- **THEN** a run through that deck starts with its first card side

#### Scenario: Newest deck first
- **GIVEN** decks dated 2026-12-20 and 2027-01-10
- **WHEN** the deck selection screen is shown
- **THEN** the deck dated 2027-01-10 is at the top

#### Scenario: Back to the start screen
- **GIVEN** the deck selection screen is shown
- **WHEN** the child presses "Wróć na start"
- **THEN** the start screen is shown, and pressing "Start" there opens deck selection again

#### Scenario: Back button with many decks
- **GIVEN** more decks than fit on the screen
- **WHEN** the deck selection screen is shown
- **THEN** the "Wróć na start" button is visible without scrolling

### Requirement: End of run
When the last card side is answered with "Dobrze", the app SHALL show the whole reward picture with a celebration and a Polish message, and SHALL offer a "Wróć na start" button that leads to the start screen.

#### Scenario: Finishing a run
- **WHEN** the last card side is answered with "Dobrze"
- **THEN** the whole reward picture is shown with a celebration, and a "Wróć na start" button is shown

#### Scenario: Leaving the end screen
- **GIVEN** the end screen of a finished run is shown
- **WHEN** the child presses "Wróć na start"
- **THEN** the start screen is shown and any sound still playing stops
