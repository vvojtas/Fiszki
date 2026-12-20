# Tasks

## 1. Dataset folder and example deck

- [ ] 1.1 Create `datasets/` with `media/images/`, `media/audio/en/` and `media/audio/pl/` (keep empty folders with `.gitkeep`) and add `datasets/README.md` describing the deck format, the key and file-name writing rule, and the shared media layout from design.md; verify the README's example deck matches every field in `specs/flashcard-datasets/spec.md`

## 2. Check script

- [ ] 2.1 Create `tools/check_datasets/` with `check_datasets.py`, a `requirements.txt` (`PyYAML`, `pytest`) and a `tests/` folder; verify `python tools/check_datasets/check_datasets.py --help` runs and shows a `--datasets-dir` option (default: the repository's `datasets/`)
- [ ] 2.2 Implement per-deck checks: valid YAML, file name equals id, deck id format, required deck fields, `date` as `YYYY-MM-DD`, `source` in `szkoła`/`dodatkowe`, non-empty `cards`, and unknown deck fields; verify with pytest fixture decks for each deck scenario in the spec, including that an unparseable file is reported and other decks are still checked
- [ ] 2.3 Implement per-card checks: required card fields, non-empty labels, unknown card fields, card id = deck id + `-` + positive number, unique card ids, key format, and unique keys within a deck; verify with pytest cases for each card scenario in the spec
- [ ] 2.4 Implement cross-deck and media checks: cards sharing a key have identical `en` and `pl` labels (the error names both cards), and links are relative, use forward slashes, stay inside `datasets/` and point to existing files; verify with pytest cases for drifted labels, a missing file and a `../` link
- [ ] 2.5 Implement reporting: collect all problems, print one line each as `<file>: <card id>: <problem>`, print a deck and card count when clean, exit 0 when clean and 1 otherwise; verify with a pytest case that has two problems in two decks and a clean case, and document usage in `tools/check_datasets/README.md`

## 3. create-dataset skill

- [ ] 3.1 Write `.claude/skills/create-dataset/SKILL.md` (a plain directory, not a symlink) with a description that triggers on requests to create a new flashcard set or deck, and the seven steps from design.md: collect input, look up existing pairs, translate and propose, wait for approval, write the deck, draw missing SVG pictures, record missing audio with `tools/word_audio/word_audio.py` and the default voices, run the check script, and report a summary; verify every requirement in the spec starting with "Create a deck", "Skill reuses", "Parent approves", "Skill makes" and "Skill ends" maps to a step in the skill
- [ ] 3.2 Include in the skill the key and file-name writing rule (Polish letter replacements, hyphens, ASCII only), the rule to stop when the deck id exists, and the behaviour when `FISZKI_GOOGLE_TTS_API_KEY` is missing; verify by reading the skill against design.md
- [ ] 3.3 Mention the skill and the check script in `CLAUDE.md` and `datasets/README.md`; verify both files point to `/create-dataset` and to the check command

## 4. Integration check

- [ ] 4.1 In a cloud or local session without the Google key, run `/create-dataset` for a small deck (for example id `test-1`, words "lion, eraser, rubber"), approve the list, and confirm that the deck file and SVG pictures are written, missing recordings are reported, and the check script reports only the missing audio; delete the test deck and its media afterwards
- [ ] 4.2 On the parent's Windows PC (needs their Google key): create a real first deck with `/create-dataset`, then create a second deck that repeats one word; done when the check script exits 0, the repeated word reused its key and files, and the parent is happy with the pictures and audio

## Workflow follow-up

- After development is done, start a separate review thread that runs `/openspec-verify-change` on this change.
- Archive the change once the parent is happy with the first real decks.
