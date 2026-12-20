---
name: create-dataset
description: Create a new flashcard deck (dataset, set, zestaw) in datasets/ from a list of English words. Translates to Polish, reuses words from earlier decks, waits for the parent's approval, draws SVG pictures, records audio with the batch script, and runs the dataset check. Use when the parent asks to add, create or build a new flashcard set or deck.
---

# Create a flashcard deck

You are building a deck of English/Polish flashcards for a 7-year-old beginner reader. The parent manages the cards. The format and rules are in `datasets/README.md`. Read it first. The requirements are in `openspec/specs/flashcard-datasets/spec.md`.

Run every command from the repository root. For Python, use the repository's virtual environment if it exists (`.venv\Scripts\python` on Windows, `.venv/bin/python` elsewhere); otherwise use `python`. Do not commit or push unless the parent asks.

## 1. Collect input

You need:

- **English words or short phrases**, in the order the parent gives them.
- **Deck id**: short, lowercase letters, digits and hyphens, for example `tig-2` or `lion-3`.
- **Name**, for example "Tiger 2, unit 1".
- **Source**: offer the known values `szkoła` and `dodatkowe`. Any other non-empty value is allowed (the check only prints a note).
- **Date**: `YYYY-MM-DD`. Use today's date unless the parent gives one.

Ask for anything missing in one short message. If `datasets/<id>.yaml` already exists, stop. Don't change any file, and ask for another id.

## 2. Look up existing cards

List every card in every existing deck:

```
python -c "import yaml,pathlib; [print(p.name, c.get('id'), c.get('key'), c.get('en'), c.get('pl'), c.get('image'), c.get('audio_en'), c.get('audio_pl'), sep=' | ') for p in sorted(pathlib.Path('datasets').glob('*.yaml')) for c in (yaml.load(p.read_text(encoding='utf-8'), Loader=yaml.BaseLoader) or {}).get('cards') or []]"
```

For each English word, compare it with the `en` labels (ignore case and surrounding spaces):

- **One pair found** (one distinct key): reuse it. Copy `key`, `en`, `pl`, `image`, `audio_en` and `audio_pl` exactly from the existing card. Nothing new is made for it.
- **Several pairs found**, such as rubber/gumka and rubber/kauczuk: list them in the proposal and ask the parent to choose one, or to ask for a new pair.
- **Not found**: it is a new pair (step 3).

If the same word appears twice in the parent's list, keep it once and say so. A deck can't hold the same key twice.

## 3. Translate and propose (no files yet)

For each new pair:

- Choose the Polish word a young child would use at school or at home (a common noun in the nominative singular, or the matching short phrase).
- Write the **key** as `<english>.<polish>` using the writing rule below.
- **Recording links:**
  - `audio_en`: if any existing card has the same `en` label, reuse its `audio_en`. Otherwise use `media/<new-deck-id>/audio/en/<english-slug>.mp3`.
  - `audio_pl`: if any existing card has the same `pl` label, reuse its `audio_pl`. Otherwise use `media/<new-deck-id>/audio/pl/<polish-slug>.mp3`. Two new cards in this deck with the same Polish word share the same path.
- **Picture link:** `media/<new-deck-id>/images/<key>.svg`.

Card ids are `<deck-id>-1`, `<deck-id>-2`, … in the parent's order.

Show the parent one table and wait for their answer. Don't write anything before they approve.

| id | English | Polish | key | status |
|---|---|---|---|---|
| tig-2-1 | lion | lew | lion.lew | reused from tig-1-1 |
| tig-2-2 | rubber | gumka | rubber.gumka | new (Polish recording reused from tig-1) |
| tig-2-3 | ruler | linijka | ruler.linijka | new |

Apply any corrections, recompute keys and links, and show the changed rows again if the changes were more than trivial. Continue only after a clear yes.

### Writing rule for keys and file names

- lowercase
- Polish letters lose their marks: ą→a, ć→c, ę→e, ł→l, ń→n, ó→o, ś→s, ź→z, ż→z
- spaces and any other separators become one hyphen; no hyphen at the start or end
- only `a-z`, `0-9` and `-` remain
- key = `<english-slug>.<polish-slug>`, for example `sheep-dog.owczarek` or `turtle.zolw`

If the key already exists with different labels (a word with two meanings, such as bat the animal and bat in sport), make the English part distinct, for example `bat-animal.nietoperz`, and keep the labels as they are.

## 4. Write the deck file

Write `datasets/<id>.yaml` as UTF-8, using exactly these fields (any other field is an error). Always put `name`, `en` and `pl` in double quotes: unquoted, YAML turns words like `on`, `off`, `yes` and `no`, and numbers, into true/false or a number, and the check then fails.

```yaml
id: tig-2
name: "Tiger 2, unit 1"
date: 2026-12-20
source: szkoła
cards:
  - id: tig-2-1
    key: lion.lew
    en: "lion"
    pl: "lew"
    image: media/tig-1/images/lion.lew.svg
    audio_en: media/tig-1/audio/en/lion.mp3
    audio_pl: media/tig-1/audio/pl/lew.mp3
```

Links are relative to `datasets/` and use forward slashes.

## 5. Draw the missing pictures

For every `image` link whose file doesn't exist yet, draw an SVG and save it at `datasets/<link>`:

- `viewBox="0 0 256 256"`, no fixed `width` or `height`, and a plain white or light background
- a simple, flat, colourful drawing of the one object, centred, made of basic shapes with a dark outline. It should be easy for a 7-year-old to recognise.
- **no text, letters or numbers** in the picture, because the child should recall the word, not read it
- self-contained: no external images, fonts or scripts
- for an action or an idea, draw a typical scene that shows it

Never overwrite an existing picture, because a reused picture belongs to an earlier deck.

## 6. Record the missing audio (one batch run)

Write `datasets/<id>.audio.csv` (git-ignored) with the header `phrase,voice,output_file`. Add one row for each distinct `audio_en` and `audio_pl` path of this deck whose file does not exist:

- English: `phrase` = the `en` label, `voice` = `en-gb-default`
- Polish: `phrase` = the `pl` label, `voice` = `pl-default`
- `output_file` = `datasets/` + the link, for example `datasets/media/tig-2/audio/pl/linijka.mp3`
- put a phrase that contains a comma in double quotes
- if the Polish word is very short (about 3 letters) and could also be read as English, write it with a full stop (`nos.`). On its own, `nos` came out sounding English with `pl-default`. Add a comment on that card in the deck YAML saying which text was used, e.g. `# Recorded from the text "nos." (with a full stop): plain "nos" came out sounding English.`

Then run:

```
python tools/word_audio/word_audio_batch.py --csv datasets/<id>.audio.csv
```

Read the output. There is one `created`, `skipped` or `failed` line per row, then `summary: created N, skipped N, failed N`.

- If everything was created or skipped, delete `datasets/<id>.audio.csv`.
- If the parent says a recording sounds wrong (e.g. a Polish word sounds English), re-recording the same text changes nothing: Google returns identical audio. Follow "When a word sounds wrong" in `tools/word_audio/README.md`.
- If rows failed, keep the CSV. Tell the parent which phrases failed and the reason from each line. Fix what you can (for example, a wrong voice name) and run the command again; finished files are skipped.
- If the output is `error: environment variable FISZKI_GOOGLE_TTS_API_KEY is not set ...`, nothing was recorded. Keep the CSV and finish the other steps. In the summary, list the recordings still missing and give the parent the exact command above to run once the key is set (see `tools/word_audio/README.md`).

## 7. Check and report

Run:

```
python tools/check_datasets/check_datasets.py
```

- Fix every problem in the deck you created and run the check again.
- Missing recordings that you already reported in step 6 are expected. Every other problem must be gone.
- Don't change other decks to make the check pass. If an older deck has a problem, tell the parent instead.

Finish with a short summary for the parent:

- the deck file and the number of cards
- how many cards are new and how many were reused (and from which decks)
- the pictures drawn and the recordings created, skipped or still missing
- the check result, and for anything missing, the one command that finishes it
