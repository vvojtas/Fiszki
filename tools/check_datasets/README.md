# Dataset check

Checks every flashcard deck in `datasets/` against the dataset rules (see `datasets/README.md`) and lists every problem it finds, not just the first one. It needs no network and no API key.

```
python tools/check_datasets/check_datasets.py
```

It uses PyYAML, which the word-audio setup already installs. On its own: `pip install -r tools/check_datasets/requirements.txt`.

Output:

- `ok: checked 3 deck(s), 52 card(s)` and exit status 0 when everything is fine.
- Otherwise one line per problem, then a `failed:` line, and exit status 1:

```
tig-1.yaml: tig-1-2: audio_pl: file 'media/tig-1/audio/pl/gumka.mp3' does not exist
lion-2.yaml: lion-2-4: key 'lion.lew' has pl 'lwica' here but 'lew' in card tig-1-1 (tig-1.yaml); cards with the same key need the same labels
failed: 2 problem(s) in 2 deck(s), 25 card(s)
```

- Lines starting with `note:` are hints, such as a `source` that isn't `szkoła` or `dodatkowe`. They don't fail the check.

Use `--datasets-dir <folder>` to check another folder.

## Tests

```
python -m pytest tools/check_datasets
```
