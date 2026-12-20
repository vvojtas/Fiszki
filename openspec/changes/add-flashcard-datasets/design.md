# Design

## Context

The repository has the word-audio tool (`tools/word_audio/`, spec `word-audio`) and voice files in `voices/`, but no flashcard content and no app yet. The app might run on a phone, as a local website, or in Godot; that isn't decided. Content is prepared ahead of time on the parent's Windows computer and kept in git. Requirements are in `specs/flashcard-datasets/spec.md`.

## Goals / Non-Goals

**Goals:**
- A format the parent can read and fix in a text editor, and an AI assistant can write reliably.
- Recognise the same EN/PL pair in every deck, without a separate central word list.
- Make each picture and recording once, then share it.
- Catch mistakes with one command before the app ever sees the data.

**Non-Goals:**
- A format optimised for the app at runtime. If the app later prefers JSON or a single bundle, a build step can convert the YAML files.
- Progress storage. This change only defines the key that progress will be stored under.
- A coded dataset builder. Creating decks is the job of an AI skill that follows written instructions and calls the existing scripts.

## Decisions

### Layout: one YAML file per deck plus a shared media folder

```
datasets/
  tig-1.yaml
  lion-2.yaml
  media/
    images/eraser.gumka.png
    audio/en/eraser.mp3
    audio/pl/gumka.mp3
```

```yaml
# datasets/tig-1.yaml
id: tig-1
name: Tiger 1, unit 1
date: 2026-12-20
source: szkoła        # szkoła | dodatkowe
cards:
  - id: tig-1-1
    key: eraser.gumka
    en: eraser
    pl: gumka
    image: media/images/eraser.gumka.png
    audio_en: media/audio/en/eraser.mp3
    audio_pl: media/audio/pl/gumka.mp3
```

- Why YAML: it matches `voices/*.yaml`, it's easy to read and edit by hand, and diffs are clear in git. Polish text stays readable (UTF-8).
- Why one file per deck rather than a folder per deck: media is shared, so a deck folder would only ever hold one file.
- File name = deck id, like voice name = file name.
- Alternatives considered: CSV or a spreadsheet (easy to edit in Excel, but it can't hold the deck header and cards cleanly and Excel tends to break Polish characters when it saves CSV); a folder per deck with its own media (duplicates files across decks); SQLite (needs a tool to edit, and the binary file makes for poor git diffs).

### Identity: a stored pair key, not a word key and not a central word list

A card has two identifiers: `id` says where the card sits (`tig-1-1`), and `key` says what the card is (`eraser.gumka`).
- Why a pair rather than a word: one Polish word can pair with several English words (gumka: eraser, rubber), and the reverse can happen too. Only the pair is unambiguous.
- Why stored rather than derived from the labels: fixing a typo in a label must not reset the child's progress. The check script enforces that cards sharing a key share their labels. So after a label fix, every deck that uses the pair is updated together.
- Alternative: a central `words.yaml` that decks refer to by key. This removes even the label repetition, but decks would stop being readable on their own, and it adds a second file to edit for every new word. That isn't worth it at around 20 words a deck.
- Homographs (bat the animal vs. bat in sport) produce the same key only if both labels match. If they do, the English part can be made distinct by hand (`bat-animal.nietoperz`). Labels and media links are unaffected.

### Writing rule for keys and default file names

Lowercase. Polish letters are replaced (ą→a, ć→c, ę→e, ł→l, ń→n, ó→o, ś→s, ź→z, ż→z). Spaces and other separators become a single hyphen. Only `a-z`, `0-9` and `-` remain. The key is `<english>.<polish>`.
- Why ASCII: file names stay safe on Windows, in git, in URLs and in Godot's resource paths. This closes the filename risk noted in the word-audio design.

### Media sharing by default names

Recordings are named per language label (`audio/en/eraser.mp3`, `audio/pl/gumka.mp3`), so "gumka" is recorded once for both of its pairs. Pictures are named per pair key, because eraser and rubber may want different drawings. Links are explicit on each card, so any card can deviate.
- Why explicit links even though the names are predictable: the parent asked for links on the card, and they allow deliberate sharing or overrides without special rules.
- Audio is MP3, as in the word-audio design. The skill makes `.svg` pictures. Any image format fits the rule.

### Creating a new deck: the `create-dataset` skill

A project skill at `.claude/skills/create-dataset/SKILL.md`, so any Claude Code session in the repository can run it (`/create-dataset`). It is a plain directory, not one of the OpenSpec-managed symlinks, so it works on Windows without Developer Mode. Steps:

1. **Collect input.** English words, deck id, name, source and date (date defaults to today). Ask for anything missing. Stop if `datasets/<id>.yaml` already exists.
2. **Look up existing pairs.** Search all decks for each English label. If one pair exists, reuse its key, Polish label and media links. If several exist (rubber/gumka, rubber/kauczuk), list them and let the parent choose or add a new one.
3. **Translate and propose.** For new words, give a Polish translation suited to a young child and write the key. Show the whole list (card id, en, pl, key, reused or new), then wait for the parent's approval or corrections. No files are written before approval.
4. **Write the deck file** with default media links.
5. **Pictures.** For each link whose file is missing, draw a simple, flat, colourful SVG of the object (no text in the picture) and save it to the linked path.
6. **Audio.** For each card, run the word-audio tool for `audio_en` with `en-gb-default` and for `audio_pl` with `pl-default`. Existing files are skipped by the tool. If the API key is missing, finish the rest and tell the parent which recordings still need to be made.
7. **Check.** Run the check script and fix any problems it reports. Finish with a summary of new and reused cards and any recordings that are still missing.

- Why a skill rather than a script: translation, choosing among existing pairs, and drawing pictures need judgement. The skill uses the AI for those parts and delegates the mechanical parts (audio, checking) to tested scripts.
- Why approval before any files are written: a wrong translation is cheap to fix as a list but costly once pictures and recordings exist.
- Why SVG drawn by the AI: it needs no extra account, key or cost, the files are small and diff-friendly, and simple clip-art suits a 7-year-old. Alternative: an image-generation API (better-looking pictures, but needs another key and budget). Because cards link to files, PNGs from any source can replace SVGs later without changing the format.

### Check script

`tools/check_datasets/check_datasets.py` is a Python script that uses PyYAML (already a dependency of word-audio). It collects all violations across all decks before printing them, one line each: `<file>: <card id>: <problem>`. It exits 0 when clean and 1 otherwise. It has no network access and needs no API key. Tests use small fixture decks in a temporary folder.

## Risks / Trade-offs

- [The same pair is created with different keys in two decks, so progress isn't shared] → the AI looks up existing cards by English label before creating a key. The check script could later warn when two keys share both labels.
- [A label fix has to be repeated in every deck that uses the pair] → the check script reports every place where labels differ, so nothing is missed. Decks are small.
- [YAML is not natively readable by Godot or browsers] → a conversion step can be added together with the app. The YAML stays the source the parent edits.
- [Unused media piles up after cards are removed] → acceptable for now. The check script could list orphaned files later.
- [AI-drawn SVGs may look crude or unclear] → the parent reviews them and can ask the skill to redraw one, or drop in a PNG from elsewhere and change the link.

## Open Questions

- The exact meaning of the deck `date` (the day the words were given at school, or the day the deck was created). It is stored the same way in both cases.
