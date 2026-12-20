# Word audio tool

Turns one English or Polish word or short phrase into an MP3 file using Google Cloud Text-to-Speech. You run it on your computer while building a dataset, before the app starts.

```
python tools/word_audio/word_audio.py --voice en-gb-default --text "sheep dog" --out audio/en/sheep_dog.mp3
```

- If the destination file already exists, the tool skips it and makes no request to Google.
- Add `--force` to re-record a word you don't like (the old file is kept if anything fails).
- Missing folders in `--out` are created.
- It prints `created: ...` or `skipped: ...` and exits with 0, or prints `error: ...` and exits with 1.

## One-time setup

### 1. Python

Install Python 3.10 or newer. Then, from the repository folder, create a virtual environment so the tool's packages stay out of your global Python (`.venv` is git-ignored):

```
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r tools/word_audio/requirements.txt
```

Activate it (`.venv\Scripts\Activate.ps1` in PowerShell, `source .venv/bin/activate` on macOS or Linux) in each new terminal before running the commands below, or call `.venv\Scripts\python` directly instead of `python`. To start over, delete the `.venv` folder.

If PowerShell refuses to run `Activate.ps1`, allow local scripts once with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### 2. Google Cloud

Google Cloud has no hard spending cap (budgets only send emails), so the limits below are what keep costs at zero. Expected usage stays well inside the free tier: 1 million characters a month for Chirp 3 HD voices, and a 20-word set is a few hundred characters.

1. Open [console.cloud.google.com](https://console.cloud.google.com) and create a project, for example `fiszki`.
2. **Billing**: add a billing account. Use a virtual card with a low monthly limit (for example 20 PLN from Revolut or your bank's app). The card limit is your real cap.
3. **Budget alert**: Billing → Budgets & alerts → create a budget of 5 PLN with email alerts at 50%, 90% and 100%.
4. **Enable the API**: APIs & Services → Library → "Cloud Text-to-Speech API" → Enable.
5. **Quota**: IAM & Admin → Quotas → filter "Text-to-Speech" → lower requests per minute to something small, such as 60.
6. **API key**: APIs & Services → Credentials → Create credentials → API key. Edit the key and under *API restrictions* choose *Restrict key* → *Cloud Text-to-Speech API* only.

### 3. Store the key in an environment variable (Windows)

In PowerShell:

```
setx FISZKI_GOOGLE_TTS_API_KEY "paste-your-key-here"
```

Close and reopen the terminal, then check it's set (this doesn't print the key):

```
if ($env:FISZKI_GOOGLE_TTS_API_KEY) { 'set' } else { 'missing' }
```

The key is never stored in the repository. If it ever leaks, delete it in the console and create a new one.

## Examples

```
python tools/word_audio/word_audio.py --voice en-gb-default --text "sheep dog" --out audio/en/sheep_dog.mp3
python tools/word_audio/word_audio.py --voice pl-default --text "owczarek" --out audio/pl/owczarek.mp3

# Re-record one word
python tools/word_audio/word_audio.py --voice en-gb-default --text "sheep dog" --out audio/en/sheep_dog.mp3 --force
```

## Many words at once (batch)

`word_audio_batch.py` records every row of a CSV file in one run. The `/create-dataset` skill uses it, and you can use it by hand too, for example with a file saved from Excel as "CSV UTF-8".

```
python tools/word_audio/word_audio_batch.py --csv tools/word_audio/example_batch.csv
```

The file needs the header `phrase,voice,output_file`. Put a phrase that contains a comma in double quotes. Output paths are relative to the folder you run the command from. See [example_batch.csv](example_batch.csv):

```
phrase,voice,output_file
sheep dog,en-gb-default,audio/en/sheep-dog.mp3
owczarek,pl-default,audio/pl/owczarek.mp3
```

Each row works like one run of `word_audio.py`: an existing file is skipped unless you add `--force`, and missing folders are created. One failed row doesn't stop the others. The output has one line per row, in order, then a summary:

```
created: row 1: audio/en/sheep-dog.mp3
skipped: row 2: audio/pl/owczarek.mp3: already exists
summary: created 1, skipped 1, failed 0
```

A failed row reads `failed: row 3: <path>: <reason>`, and the exit status is then 1. A problem with the whole file (file not found, a missing column, the API key not set while something needs recording) prints a single `error: ...` line, and nothing is requested from Google.

## Voices

Each voice is one YAML file in `voices/`, saved as UTF-8 with the extension `.yaml` (`.yml` files are not picked up). The voice name you pass to `--voice` is the file name without `.yaml`. The language comes from the voice file, so to switch language you switch voice.

```yaml
# voices/en-gb-default.yaml
name: en-GB-Chirp3-HD-Aoede   # Google voice name (required)
languageCode: en-GB           # language (required)
speakingRate: 0.9             # 0.25 to 2.0, normal is 1.0
audioEncoding: MP3            # default MP3
```

To add or tune a voice, copy a file, rename it, and change the settings. Settings use Google's own field names, so you can copy values from Google's documentation:

| Setting | What it does |
|---|---|
| `name` | Google voice name, e.g. `en-GB-Chirp3-HD-Kore` (required) |
| `languageCode` | e.g. `en-GB`, `pl-PL` (required) |
| `modelName` | model to use, only needed for some voice types |
| `speakingRate` | speed, 0.25 to 2.0 (1.0 is normal) |
| `pitch` | -20 to 20 semitones (not supported by every voice) |
| `volumeGainDb` | louder or quieter, -96 to 16 dB |
| `sampleRateHertz` | output sample rate; usually leave it out |
| `effectsProfileId` | tune for a device, e.g. `handset-class-device` or `small-bluetooth-speaker-class-device` |
| `audioEncoding` | `MP3` (default; plays in Godot, phones and browsers), `LINEAR16` (WAV), `OGG_OPUS` |

A misspelled setting is reported as an error instead of being silently ignored. To hear voices before choosing, use the demo on the [Text-to-Speech page](https://cloud.google.com/text-to-speech).

## When a word sounds wrong

Google returns the same audio every time for the same text and voice, so re-recording with `--force` alone never changes a recording. Change the text instead.

A very short Polish word can come out sounding English with the Chirp voice (`pl-default`), because the word on its own also looks English. For example, `nos` did. Adding a full stop fixed it:

```
python tools/word_audio/word_audio.py --voice pl-default --text "nos." --out datasets/media/tig-1/audio/pl/nos.mp3 --force
```

Other things to try: a capital letter (`Nos`), or another Polish voice such as `pl-PL-Wavenet-A` in a new voice file. Record a few versions to a temporary folder, listen to each, and keep the best one. Then put a comment on the card in the deck file saying which text was used, so the next re-recording uses it too.

## Tests

```
python -m pytest tools/word_audio
```

The tests don't call Google and don't need a key.
