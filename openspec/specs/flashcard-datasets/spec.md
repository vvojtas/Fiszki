# flashcard-datasets Specification

## Purpose

Defines how flashcard content is stored: decks of English/Polish word pairs with pictures and recordings. It also covers how the same pair is recognised across decks, how decks share media files, how decks are checked against these rules, and how a new deck is created with an AI skill.

## Requirements

### Requirement: One file per deck
Each deck SHALL be stored as one UTF-8 YAML file directly in the `datasets/` folder. The file name, without the `.yaml` extension, SHALL equal the deck's id.

#### Scenario: Deck found by file name
- **GIVEN** a file `datasets/tig-1.yaml` whose id is `tig-1`
- **WHEN** the decks are checked
- **THEN** the deck `tig-1` is read from that file and no error is reported for it

#### Scenario: File name and id differ
- **GIVEN** a file `datasets/tig-1.yaml` whose id is `tig-2`
- **WHEN** the decks are checked
- **THEN** an error names the file and says that its id does not match the file name

### Requirement: Deck fields
A deck SHALL have an `id`, a `name`, a `date`, a `source` and a non-empty list of `cards`. The `id` SHALL be short and use only lowercase ASCII letters, digits and hyphens (for example `tig-1` or `lion-2`). The `date` SHALL be a calendar date written `YYYY-MM-DD`. The `source` SHALL be a non-empty text. `szkoła` and `dodatkowe` are the known sources; other values SHALL be accepted, so that new sources can be added without changing the check.

#### Scenario: Valid deck header
- **GIVEN** a deck with id `tig-1`, name "Tiger 1, unit 1", date `2026-12-20`, source `szkoła` and one valid card
- **WHEN** the decks are checked
- **THEN** no error is reported for the deck

#### Scenario: New source value
- **GIVEN** a deck whose source is `wakacje`
- **WHEN** the decks are checked
- **THEN** no error is reported for the source, and the check prints a note naming the deck and the value that is not one of the known sources `szkoła` and `dodatkowe`, without changing the exit status

#### Scenario: Empty source
- **GIVEN** a deck whose source is empty
- **WHEN** the decks are checked
- **THEN** an error names the deck and says that the source is empty

#### Scenario: Missing field
- **GIVEN** a deck with no `date`
- **WHEN** the decks are checked
- **THEN** an error names the deck and the missing field

### Requirement: Card fields
Each card SHALL have an `id`, an `en` label, a `pl` label, a pair `key`, and the links `image`, `audio_en` and `audio_pl`. Labels SHALL be non-empty and may be a word or a short phrase.

#### Scenario: Complete card
- **GIVEN** a card with id `tig-1-1`, en "eraser", pl "gumka", key `eraser.gumka` and links to existing image, English audio and Polish audio files
- **WHEN** the decks are checked
- **THEN** no error is reported for the card

#### Scenario: Missing recording link
- **GIVEN** a card with no `audio_pl`
- **WHEN** the decks are checked
- **THEN** an error names the deck, the card id and the missing field

### Requirement: Unknown fields are rejected
A deck or card SHALL contain only the fields defined in this spec. Any other field SHALL be reported as an error, so that a misspelled field name is caught instead of silently ignored.

#### Scenario: Misspelled card field
- **GIVEN** a card with a field `audio_eng` instead of `audio_en`
- **WHEN** the decks are checked
- **THEN** an error names the deck, the card id and the unknown field `audio_eng`

### Requirement: Card ids come from the deck id
Each card id SHALL be the deck id, a hyphen and a positive whole number (for example `tig-1-1`, `tig-1-2`). Card ids SHALL be unique within their deck.

#### Scenario: Card id from another deck
- **GIVEN** the deck `tig-1` contains a card with id `tig-2-1`
- **WHEN** the decks are checked
- **THEN** an error says that the card id does not start with the deck id `tig-1`

#### Scenario: Duplicate card id
- **GIVEN** the deck `tig-1` contains two cards with id `tig-1-3`
- **WHEN** the decks are checked
- **THEN** an error names the deck and the duplicated id

### Requirement: Pair key identifies the pair across decks
Each card SHALL store a pair key that names its English/Polish pair. The key SHALL be the English part, a dot, then the Polish part, written in lowercase ASCII letters, digits and hyphens. Polish letters SHALL be written without diacritics and spaces SHALL become hyphens (for example `sheep-dog.owczarek`, `turtle.zolw`).

#### Scenario: Two English words for one Polish word
- **GIVEN** a deck with the cards eraser/gumka and rubber/gumka
- **WHEN** the decks are checked
- **THEN** their keys are `eraser.gumka` and `rubber.gumka`, and both cards are accepted

#### Scenario: Key with Polish letters
- **GIVEN** a card whose key is `turtle.żółw`
- **WHEN** the decks are checked
- **THEN** an error says that the key may use only lowercase ASCII letters, digits, hyphens and one dot

### Requirement: Pair key is unique within a deck
A deck SHALL NOT contain two cards with the same pair key.

#### Scenario: Same pair twice in one deck
- **GIVEN** the deck `tig-1` contains two cards with key `lion.lew`
- **WHEN** the decks are checked
- **THEN** an error names the deck and the repeated key

### Requirement: Same pair key means the same labels
All cards that share a pair key, in any deck, SHALL have the same English label and the same Polish label. This lets the app treat them as one flashcard when tracking progress.

#### Scenario: Pair reused in a later deck
- **GIVEN** card `tig-1-1` is lion/lew with key `lion.lew` and card `lion-2-4` is lion/lew with key `lion.lew`
- **WHEN** the decks are checked
- **THEN** no error is reported, and both cards count as the same flashcard

#### Scenario: Labels drifted apart
- **GIVEN** card `tig-1-1` has key `lion.lew` and pl "lew" and card `lion-2-4` has key `lion.lew` and pl "lwica"
- **WHEN** the decks are checked
- **THEN** an error names both cards and the label that differs

### Requirement: Media links point to existing files
The `image`, `audio_en` and `audio_pl` links SHALL be paths relative to the `datasets/` folder, written with forward slashes, and SHALL point to files that exist inside `datasets/`.

#### Scenario: Recording not made yet
- **GIVEN** a card whose `audio_en` is `media/tig-1/audio/en/lion.mp3` and that file does not exist
- **WHEN** the decks are checked
- **THEN** an error names the deck, the card id and the missing file

#### Scenario: Link leaves the datasets folder
- **GIVEN** a card whose `image` is `../secret.png`
- **WHEN** the decks are checked
- **THEN** an error says that the link must stay inside the `datasets/` folder

### Requirement: Shared media with default names
Media SHALL be kept in `datasets/media/<deck-id>/`, where the deck id is the deck that first needed the file; later decks link to that file instead of copying it. By default, a recording SHALL be named after its own language's label (`audio/en/<english>.mp3`, `audio/pl/<polish>.mp3`) and a picture after the pair key (`images/<key>.<ext>`), using the key's writing rules. A card MAY link to any file in `datasets/`.

#### Scenario: One Polish recording for two pairs
- **GIVEN** the cards eraser/gumka and rubber/gumka use default names
- **WHEN** their recordings are made
- **AND** both cards are in deck `tig-1`
- **THEN** both cards link to `media/tig-1/audio/pl/gumka.mp3`, which exists once

#### Scenario: Polish word first recorded in an earlier deck
- **GIVEN** `media/tig-1/audio/pl/gumka.mp3` exists for the card eraser/gumka in deck `tig-1`
- **WHEN** deck `tig-3` gets a new card rubber/gumka
- **THEN** its `audio_pl` links to `media/tig-1/audio/pl/gumka.mp3`, while its new picture and English recording go under `media/tig-3/`

#### Scenario: Pair reused in a new deck
- **GIVEN** `media/tig-1/images/lion.lew.svg`, `media/tig-1/audio/en/lion.mp3` and `media/tig-1/audio/pl/lew.mp3` already exist from deck `tig-1`
- **WHEN** a new deck `lion-2` gets a card lion/lew
- **THEN** the card links to those files under `media/tig-1/`, nothing is created under `media/lion-2/` for it, and no new picture or recording is made

#### Scenario: Card with its own picture
- **GIVEN** a card rubber/gumka whose `image` links to `media/tig-1/images/eraser.gumka.svg`
- **WHEN** the decks are checked
- **THEN** no error is reported, because a card may share another pair's picture

### Requirement: Check all decks
A check script SHALL read every deck in `datasets/` and report every rule violation it finds, each with the file and card it concerns, not only the first. It SHALL exit with a success status when there are no violations and with a failure status otherwise.

#### Scenario: All decks valid
- **GIVEN** every deck follows this spec
- **WHEN** the parent runs the check script
- **THEN** it reports how many decks and cards it checked and exits with a success status

#### Scenario: Several problems at once
- **GIVEN** one deck has a missing recording and another has an empty source
- **WHEN** the parent runs the check script
- **THEN** both problems are reported and the script exits with a failure status

#### Scenario: Deck file is not valid YAML
- **GIVEN** a deck file that cannot be parsed as YAML
- **WHEN** the parent runs the check script
- **THEN** an error names the file, the other decks are still checked, and the script exits with a failure status

### Requirement: Create a deck from a list of English words
A project AI skill SHALL create a new deck from a list of English words given by the parent, together with the deck id, name, source and date. The date SHALL default to today. The skill SHALL ask for anything missing, and SHALL refuse to overwrite a deck id that already exists.

#### Scenario: New deck from words
- **GIVEN** no deck `tig-2` exists
- **WHEN** the parent runs the skill with the words "lion, eraser", id `tig-2`, name "Tiger 2, unit 1" and source `szkoła`
- **THEN** after approval, `datasets/tig-2.yaml` exists with today's date and the cards `tig-2-1` (lion) and `tig-2-2` (eraser), in the order given

#### Scenario: Deck id already taken
- **GIVEN** `datasets/tig-1.yaml` already exists
- **WHEN** the parent runs the skill with id `tig-1`
- **THEN** the skill stops without changing any file and asks for another id

### Requirement: Skill reuses existing pairs
For each English word, the skill SHALL look for cards with the same English label in existing decks. When there is one pair, it SHALL reuse that pair's key, Polish label and media links. When there are several, it SHALL show them and let the parent choose one or ask for a new pair. For a new pair, it SHALL reuse an existing recording of the same English or Polish label.

#### Scenario: Word already in an earlier deck
- **GIVEN** deck `tig-1` has the card lion/lew with key `lion.lew`
- **WHEN** the skill creates a deck that includes "lion"
- **THEN** the new card has key `lion.lew`, pl "lew" and the same media links, and no new picture or recording is made for it

#### Scenario: English word with two existing pairs
- **GIVEN** existing decks have the cards rubber/gumka and rubber/kauczuk
- **WHEN** the skill creates a deck that includes "rubber"
- **THEN** it shows both pairs and uses the one the parent chooses

### Requirement: Parent approves the word list first
Before writing any file, the skill SHALL show the parent every planned card (id, English, Polish, key, and whether it is reused or new) and SHALL wait for approval or corrections.

#### Scenario: Translation corrected
- **WHEN** the skill proposes pl "guma" for "eraser" and the parent replies that it should be "gumka"
- **THEN** the card is written with pl "gumka" and key `eraser.gumka`, and no file was written before the parent approved

### Requirement: Skill makes the missing media
After writing the deck file, the skill SHALL create every linked picture or recording that does not exist yet. It SHALL draw each missing picture as a simple image of the word without text, and make all missing recordings in one run of the word-audio batch script, using the default English and Polish voices.

#### Scenario: Media for a new pair
- **GIVEN** none of the files for the pair eraser/gumka exist
- **WHEN** the skill finishes creating the deck
- **THEN** a picture of an eraser and the recordings of "eraser" in English and "gumka" in Polish exist at the card's links

#### Scenario: Audio key not set
- **GIVEN** `FISZKI_GOOGLE_TTS_API_KEY` is not set
- **WHEN** the skill reaches the audio step
- **THEN** it still writes the deck and pictures, and tells the parent which recordings are missing and how to make them

### Requirement: Skill ends with a clean check
The skill SHALL run the check script on all decks at the end, fix any problem in the deck it created, and report a summary of new cards, reused cards and anything still missing.

#### Scenario: Deck passes the check
- **WHEN** the skill finishes and all media were created
- **THEN** the check script exits with a success status and the skill reports how many cards are new and how many are reused
