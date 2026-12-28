# Spec Delta

## MODIFIED Requirements

### Requirement: Skill makes the missing media
After writing the deck file, the skill SHALL create every linked picture or recording that does not exist yet. It SHALL make all missing pictures in one run of the image-generation batch script with the `flashcard` template, as simple pictures of the word without text, and make all missing recordings in one run of the word-audio batch script, using the default English and Polish voices.

#### Scenario: Media for a new pair
- **GIVEN** none of the files for the pair eraser/gumka exist
- **WHEN** the skill finishes creating the deck
- **THEN** a generated picture of an eraser and the recordings of "eraser" in English and "gumka" in Polish exist at the card's links

#### Scenario: Audio key not set
- **GIVEN** `FISZKI_GOOGLE_TTS_API_KEY` is not set
- **WHEN** the skill reaches the audio step
- **THEN** it still writes the deck and pictures, and tells the parent which recordings are missing and how to make them

## ADDED Requirements

### Requirement: Generated pictures link as WebP
For a new pair, the skill SHALL link the picture as `media/<deck-id>/images/<key>.webp`, so generated pictures stay small in the app.

#### Scenario: New pair picture link
- **WHEN** the skill adds the new pair lion/lew to deck `tig-2`
- **THEN** the card's `image` is `media/tig-2/images/lion.lew.webp`

### Requirement: Skill asks before drawing SVG pictures
When picture generation stops because the free daily quota is used up, or cannot start because the Cloudflare variables are missing, the skill SHALL tell the parent which pictures are still missing and ask whether to draw SVG pictures for them now or leave them for a later run. It SHALL draw SVG pictures only after the parent agrees, and then link those cards to `.svg` files.

#### Scenario: Quota used up mid-deck
- **GIVEN** the image batch stops with the quota status after 12 of 20 pictures
- **WHEN** the skill reaches the end of the picture step
- **THEN** it lists the 8 missing pictures and asks the parent whether to draw them as SVG now or generate them later

#### Scenario: Parent chooses later
- **WHEN** the parent answers that the pictures should be generated later
- **THEN** the skill draws no SVG, tells the parent the batch command to rerun, and the dataset check reports the missing picture files

#### Scenario: Parent chooses SVG
- **WHEN** the parent agrees to SVG pictures
- **THEN** the skill draws the 8 pictures as SVG, changes those cards' `image` links to `.svg`, and the dataset check passes
