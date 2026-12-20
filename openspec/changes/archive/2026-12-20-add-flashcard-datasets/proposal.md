# Proposal

## Why

The app needs flashcard content: sets of English/Polish word pairs with a picture and a recording in each language. The parent adds a new set whenever school brings new words, usually by giving a list of English words to an AI assistant. There is no agreed format yet. Without one, the word-audio tool can't be run over a whole set, and the future app has nothing defined to read. The same word often comes back in later sets, and one Polish word can pair with several English ones (gumka: eraser, rubber). The format has to handle both cases without duplicating files or losing track of what the child already knows.

## What Changes

- Add a dataset format. Each set (deck) is one YAML file in a `datasets/` folder. It holds an id (such as `tig-1`), a name, a date, a source (known values `szkoła` and `dodatkowe`; new values are allowed) and its cards.
- Each card has an id made from the deck id and a number (`tig-1-1`), an English label, a Polish label, a pair key and links to a picture, an English recording and a Polish recording.
- The pair key (such as `eraser.gumka`) identifies the EN+PL pair across all decks. It is stored on the card, so the future app can track the child's progress per pair, and a label fix doesn't change it.
- Pictures and recordings live in `datasets/media/<deck-id>/`, under the deck that first needed them. Recordings are named after their own language's word, and pictures after the pair key. Later decks that share a word or pair link to the existing files instead of copying them.
- Add a check script that reads every deck and reports anything that breaks the format, such as a missing link target, a duplicate id, or one pair key used with different labels in two decks.
- Add a batch audio script that reads a CSV file (`phrase`, `voice`, `output_file`) and runs the word-audio generation for every row, skipping files that exist.
- Add a project AI skill, `create-dataset`, that builds a new deck from a list of English words. It translates the words to Polish and reuses pairs that exist in earlier decks. After the parent approves the word list, it draws simple pictures, records all audio with one run of the batch script, and runs the check script.

Out of scope for this change: the app itself, storing or showing the child's progress, image generation through an external service, and changes to the existing single-word audio command.

## Capabilities

### New Capabilities
- `flashcard-datasets`: the format of flashcard decks and cards, how cards are identified across decks, how shared media files are named and linked, checking decks against these rules, and creating a new deck with the AI skill.

### Modified Capabilities
- `word-audio`: adds generating many audio files in one run from a CSV file.

## Impact

- New `datasets/` folder in the repository: deck files plus `media/<deck-id>/` folders with `images/`, `audio/en/` and `audio/pl/`. The media is small (well under 1 MB per deck), so it is kept in git.
- New Python check script under `tools/`, using the same YAML library as the word-audio tool.
- New project skill at `.claude/skills/create-dataset/SKILL.md`. It runs the word-audio tool, so audio still needs the parent's Google key, set up as described in the word-audio README.
- New `tools/word_audio/word_audio_batch.py` next to the existing tool, sharing its code. The single-word command is unchanged.
- The future app will read decks and media from `datasets/` and track progress by pair key.
