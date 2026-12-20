# Proposal

## Why

The app needs flashcard content: sets of English/Polish word pairs with a picture and a recording in each language. The parent adds a new set whenever school brings new words, usually by giving a list of English words to an AI assistant. There is no agreed format yet. Without one, the word-audio tool can't be run over a whole set, and the future app has nothing defined to read. The same word often comes back in later sets, and one Polish word can pair with several English ones (gumka: eraser, rubber). The format has to handle both cases without duplicating files or losing track of what the child already knows.

## What Changes

- Add a dataset format. Each set (deck) is one YAML file in a `datasets/` folder. It holds an id (such as `tig-1`), a name, a date, a source (`szkoła` or `dodatkowe`) and its cards.
- Each card has an id made from the deck id and a number (`tig-1-1`), an English label, a Polish label, a pair key and links to a picture, an English recording and a Polish recording.
- The pair key (such as `eraser.gumka`) identifies the EN+PL pair across all decks. It is stored on the card, so the future app can track the child's progress per pair, and a label fix doesn't change it.
- Pictures and recordings live in one shared `datasets/media/` folder. They have default names: recordings are named after their own language's word, and pictures after the pair key. Decks that share a word or pair link to the same files instead of copying them.
- Add a check script that reads every deck and reports anything that breaks the format, such as a missing link target, a duplicate id, or one pair key used with different labels in two decks.
- Add a project AI skill, `create-dataset`, that builds a new deck from a list of English words. It translates the words to Polish and reuses pairs that exist in earlier decks. After the parent approves the word list, it draws simple pictures, records audio with the word-audio tool, and runs the check script.

Out of scope for this change: the app itself, storing or showing the child's progress, image generation through an external service, and changing the word-audio tool.

## Capabilities

### New Capabilities
- `flashcard-datasets`: the format of flashcard decks and cards, how cards are identified across decks, how shared media files are named and linked, checking decks against these rules, and creating a new deck with the AI skill.

### Modified Capabilities
<!-- none: word-audio is used as-is to make the recordings -->

## Impact

- New `datasets/` folder in the repository: deck files plus a shared `media/` folder with `images/`, `audio/en/` and `audio/pl/`.
- New Python check script under `tools/`, using the same YAML library as the word-audio tool.
- New project skill at `.claude/skills/create-dataset/SKILL.md`. It runs the word-audio tool, so audio still needs the parent's Google key, set up as described in the word-audio README.
- The word-audio tool is unchanged. Recordings are made with it, one call per card and language, and existing files are skipped.
- The future app will read decks and media from `datasets/` and track progress by pair key.
