# Spec Delta

## ADDED Requirements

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
