# Fiszki

Flashcard app for a 7-year-old learning English.

## Requirements (OpenSpec)

Requirements live in `openspec/specs/` (current truth) and `openspec/changes/` (proposed changes). Use the OpenSpec skills (`/openspec-propose`, `/openspec-apply-change`, `/openspec-archive-change`, `/openspec-explore`) for any new feature or requirement change.

The skills call the `openspec` CLI. If `openspec` is not installed, run it as `npx -y @fission-ai/openspec@2.4.1 <command>`.

## Flashcard datasets

Decks live in `datasets/` (format in `datasets/README.md`). Create a new deck with the `/create-dataset` skill. After any change to `datasets/`, run `python tools/check_datasets/check_datasets.py`; it must report `ok`.

Audio is made with `tools/word_audio/word_audio.py` (one word) or `tools/word_audio/word_audio_batch.py --csv <file>` (many words). Both need `FISZKI_GOOGLE_TTS_API_KEY`.
