# Flashcard datasets

Each set of flashcards (a deck) is one YAML file in this folder, named after its id, for example `tig-1.yaml`. Pictures and recordings live in `media/`.

To make a new deck, ask Claude Code to run `/create-dataset` with a list of English words. It translates the words, reuses words from earlier decks, waits for your OK, draws the pictures, records the audio and checks the result.

To check every deck by hand:

```
python tools/check_datasets/check_datasets.py
```

## Deck format

```yaml
# datasets/tig-1.yaml
id: tig-1                 # short id: lowercase letters, digits, hyphens; same as the file name
name: "Tiger 1, unit 1"
date: 2026-12-20          # YYYY-MM-DD
source: szkoła            # known: szkoła, dodatkowe (other values are allowed, the check prints a note)
cards:
  - id: tig-1-1           # deck id, hyphen, number
    key: eraser.gumka     # the EN/PL pair, the same in every deck
    en: "eraser"          # labels always in double quotes
    pl: "gumka"
    image: media/tig-1/images/eraser.gumka.svg
    audio_en: media/tig-1/audio/en/eraser.mp3
    audio_pl: media/tig-1/audio/pl/gumka.mp3
```

All fields are required, and any other field is reported as an error. Save files as UTF-8.

Put `name`, `en` and `pl` in double quotes. Without quotes, YAML reads words like `on`, `off`, `yes` and `no` as true/false and numbers as numbers, and the check reports them.

## Pair key

The key names the English/Polish pair, written as `<english>.<polish>`. The future app tracks what the child knows by this key, so the same pair in two decks counts as one flashcard. Cards that share a key must have the same `en` and `pl` labels. One Polish word can have several pairs, for example `eraser.gumka` and `rubber.gumka`.

Writing rule for keys and file names:

- lowercase
- Polish letters lose their marks: ą→a, ć→c, ę→e, ł→l, ń→n, ó→o, ś→s, ź→z, ż→z
- spaces and other separators become one hyphen
- only `a-z`, `0-9` and `-` remain

Examples: `sheep-dog.owczarek`, `turtle.zolw`.

## Media

Links are relative to this folder and use forward slashes. Files go under `media/<deck-id>/`, for the deck that first needed them:

```
media/
  tig-1/
    images/eraser.gumka.svg      # picture: named after the pair key
    audio/en/eraser.mp3          # recording: named after the English label
    audio/pl/gumka.mp3           # recording: named after the Polish label
```

A later deck that uses the same pair, or the same English or Polish word, links to the existing file under the earlier deck's folder instead of making a copy. A card may link to any file in this folder, for example to share another pair's picture.

Recordings are made with `tools/word_audio/word_audio_batch.py`. If a deck is created without the Google key, its pending recordings are kept in `<deck-id>.audio.csv` (not committed), ready for one batch run.
