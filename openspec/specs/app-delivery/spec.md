# app-delivery Specification

## Purpose

Defines how the flashcard app gets its decks and pictures, where it runs, and how it is installed on a phone so that it works without the parent's PC or an internet connection.

## Requirements

### Requirement: Phone and PC browsers
The app SHALL run in current Chrome on Android and in current Chrome, Edge and Firefox on a PC. Its screens SHALL fit a phone held upright and a PC window without scrolling during a run.

#### Scenario: Phone held upright
- **WHEN** a card side is shown on a phone held upright
- **THEN** the card, the flip button, the answer buttons and the progress miniature all fit on the screen

#### Scenario: PC window
- **WHEN** a card side is shown in a PC browser window
- **THEN** the card is centred and sized for the window, without scrolling

### Requirement: Decks come from the datasets folder
Each published version of the app SHALL contain every deck in `datasets/` at the time it was built, with its pictures and recordings, in the format described by the flashcard-datasets spec.

#### Scenario: New deck added
- **GIVEN** a new deck file `datasets/tig-2.yaml` that passes the dataset check
- **WHEN** the app is built and published
- **THEN** the deck appears on the deck selection screen

#### Scenario: Deck with errors
- **GIVEN** a deck that fails the dataset check
- **WHEN** the app is built
- **THEN** the build stops and names the problem instead of publishing a broken deck

### Requirement: Published on a free host
The app SHALL be published as a static website over HTTPS on a free host, with the source repository staying private.

#### Scenario: Opening the published app
- **WHEN** the parent opens the app's address in a phone browser
- **THEN** the start screen is shown over HTTPS

### Requirement: Published only from a release
A new version of the app SHALL be published only when the parent publishes a GitHub release. Pushes and merges to any branch, including `main`, SHALL NOT change the published app. A release marked as a pre-release SHALL be published to a separate preview address and SHALL NOT change the live app.

#### Scenario: Merge without a release
- **GIVEN** the published app was built from release `v1`
- **WHEN** a pull request is merged into `main` and no release is made
- **THEN** the published app is still the `v1` version

#### Scenario: New release
- **WHEN** the parent publishes release `v2` on GitHub
- **THEN** the app is built from the `v2` tag and published, and the build stops without publishing if the dataset check fails

#### Scenario: Pre-release from a feature branch
- **GIVEN** the live app is release `v1`
- **WHEN** the parent publishes pre-release `v2-test` tagged on a feature branch
- **THEN** `v2-test` is available at the preview address and the live address still serves `v1`

### Requirement: Installable on the phone
The app SHALL be installable to the phone's home screen, and once installed SHALL open full screen like an app, with its own name and icon. The app's name SHALL be "Super Fiszki", and its icon SHALL be the superhero logo: a white card with a red "S", flying with a red cape.

#### Scenario: Adding to home screen
- **GIVEN** the app is open in Chrome on an Android phone
- **WHEN** the parent installs it to the home screen
- **THEN** a "Super Fiszki" icon showing the caped card appears, and tapping it opens the app full screen

#### Scenario: Name in the browser and on the start screen
- **WHEN** the app is opened in a browser
- **THEN** the browser tab is titled "Super Fiszki" and the start screen's heading reads "Super Fiszki"

### Requirement: Works offline
After the app has been opened once online, it SHALL work fully offline, including every deck's pictures and recordings, the reward pictures and the game sounds.

#### Scenario: No internet
- **GIVEN** the app was installed and opened once while online
- **WHEN** the phone has no internet connection and the child opens the app
- **THEN** the child can choose any deck and finish a run with all pictures and sounds

### Requirement: Updates reach the phone
When a new version is published, the installed app SHALL switch to it the next time it is opened online, without being reinstalled and without interrupting a run in progress.

#### Scenario: New deck published
- **GIVEN** the phone has an older version installed
- **WHEN** a version with a new deck is published and the app is opened online, then opened again
- **THEN** the new deck is on the deck selection screen

### Requirement: Reward pictures are free to use
Every reward picture SHALL have a licence that allows free use, and its source address, author and licence SHALL be recorded in the repository next to the pictures.

#### Scenario: Checking a picture's origin
- **WHEN** the parent looks up any reward picture in the repository
- **THEN** its source address, author and licence are listed

### Requirement: Version shown on the start screen
The start screen SHALL show, in small, faint text in its lower right corner, which build of the app is running. A build from a commit with a tag SHALL show the tag and the short commit hash in square brackets; a build from a commit without a tag SHALL show only the short commit hash in square brackets. The version SHALL be fixed when the app is built, so it shows offline too.

#### Scenario: Release build
- **GIVEN** the app was built from release `v1.2` at commit `a1b2c3d`
- **WHEN** the start screen is shown
- **THEN** its lower right corner shows `v1.2 [a1b2c3d]`

#### Scenario: Pre-release build
- **GIVEN** the app was built from pre-release `v1.3-test` at commit `b2c3d4e`
- **WHEN** the start screen is shown at the preview address
- **THEN** its lower right corner shows `v1.3-test [b2c3d4e]`

#### Scenario: Local build without a tag
- **GIVEN** the parent built the app on the PC from commit `c3d4e5f`, which has no tag, with no uncommitted changes
- **WHEN** the start screen is shown
- **THEN** its lower right corner shows `[c3d4e5f]`

#### Scenario: Offline
- **GIVEN** the installed app was built from release `v1.2` at commit `a1b2c3d`
- **WHEN** the app is opened with no internet connection
- **THEN** the start screen still shows `v1.2 [a1b2c3d]`

#### Scenario: Only on the start screen
- **WHEN** the deck selection screen or a card side is shown
- **THEN** no version is shown

### Requirement: Uncommitted changes marked in the version
When the app is built from a working copy with uncommitted changes, the short commit hash in the version SHALL be followed by `+`.

#### Scenario: Local build with uncommitted changes
- **GIVEN** the parent changed a file and built the app on the PC from commit `c3d4e5f` without committing
- **WHEN** the start screen is shown
- **THEN** its lower right corner shows `[c3d4e5f+]`

### Requirement: Build works without a version
If the tag and commit cannot be found when the app is built, the build SHALL still succeed and the start screen SHALL show no version.

#### Scenario: No git when building
- **GIVEN** the app is built from a copy of the code that is not a git repository
- **WHEN** the start screen is shown
- **THEN** the build has succeeded and no version is shown
