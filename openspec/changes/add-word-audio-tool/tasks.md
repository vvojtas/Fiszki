# Tasks

## 1. Setup

- [x] 1.1 Create `tools/word_audio/` with `word_audio.py`, `requirements.txt` (`requests`, `PyYAML`, `pytest`) and an empty `tests/` folder; verify `pip install -r tools/word_audio/requirements.txt` succeeds and `python tools/word_audio/word_audio.py --help` shows `--voice`, `--text`, `--out`, `--force`, `--voices-dir`
- [x] 1.2 Add a root `.gitignore` covering `.env`, `__pycache__/`, `.venv/` and `.pytest_cache/`; verify `git status` stays clean after creating those paths locally

## 2. Voice files

- [x] 2.1 Implement loading `voices/<name>.yaml`: name from file name, required `name` and `languageCode`, allowed optional keys from design.md, error naming the file and key for missing or unknown keys, and an "unknown voice" error that lists available voices; verify with pytest cases for valid, missing-key, unknown-key and unknown-voice files
- [x] 2.2 Add `voices/en-gb-default.yaml` and `voices/pl-default.yaml` (Chirp 3 HD Aoede, `speakingRate: 0.9`, `audioEncoding: MP3`); verify a pytest case loads both and checks languages `en-GB` and `pl-PL` and MP3 output

## 3. Generating audio

- [x] 3.1 Implement building the synthesize request from a voice (voice fields, audioConfig fields, MP3 default) and sending it with the key from `FISZKI_GOOGLE_TTS_API_KEY` in the `X-Goog-Api-Key` header; verify with pytest using a mocked HTTP call that the request body matches the voice file and the key is only in the header
- [x] 3.2 Implement the run flow: reject empty text, skip an existing file unless `--force` (no request made), fail early if the key variable is missing, create missing folders, write via a temp file and `os.replace`, print "created" or "skipped", exit 0 on success and non-zero with one stderr line on error; verify with pytest cases for each scenario in `specs/word-audio/spec.md`, including that a service error leaves a forced file unchanged and that error output never contains the key
- [x] 3.3 Write `tools/word_audio/README.md` covering Google Cloud setup (project, billing with a limited card, budget alert, quota, enabling the API, restricted API key), setting `FISZKI_GOOGLE_TTS_API_KEY` on Windows with `setx`, usage examples for English and Polish, re-recording with `--force`, and how to add or tune a voice file; verify every command in it runs as written (with a mocked or real key)

## 4. Integration check

- [ ] 4.1 On the parent's Windows PC (needs their Google key and speakers; cannot run in CI or a cloud session): generate "sheep dog" with `en-gb-default` and "owczarek" with `pl-default`, play both files, re-run to see "skipped", and re-run with `--force` to see "created"; done when the parent confirms the audio sounds right

## Workflow follow-up

- Archive the change once the parent is happy with the tool and the default voices.
