## MODIFIED Requirements

### Requirement: Installable on the phone
The app SHALL be installable to the phone's home screen, and once installed SHALL open full screen like an app, with its own name and icon. The app's name SHALL be "Super Fiszki", and its icon SHALL be the superhero logo: a white card with a red "S", flying with a red cape.

#### Scenario: Adding to home screen
- **GIVEN** the app is open in Chrome on an Android phone
- **WHEN** the parent installs it to the home screen
- **THEN** a "Super Fiszki" icon showing the caped card appears, and tapping it opens the app full screen

#### Scenario: Name in the browser and on the start screen
- **WHEN** the app is opened in a browser
- **THEN** the browser tab is titled "Super Fiszki" and the start screen's heading reads "Super Fiszki"
