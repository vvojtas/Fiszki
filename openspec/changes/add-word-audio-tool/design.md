# Design

## Context

The repository has no application code yet; only OpenSpec planning exists. The parent works on Windows. The future app should run on a phone and as a local website, possibly built in Godot (not decided). Audio files are produced ahead of time by the parent, so the tool runs on the parent's computer only, never inside the app. Requirements are in `specs/word-audio/spec.md`.

## Goals / Non-Goals

**Goals:**
- A single small script that is easy to run on Windows and easy to read.
- Voice settings live in data files the parent can edit and experiment with, without touching code.
- Output that the future app can play without conversion.

**Non-Goals:**
- Listing or browsing Google's voice catalogue from the tool.
- Caching, retries, concurrency or rate limiting beyond what one request needs.
- Gemini TTS voices (style prompts) in this iteration. The voice file format should not block adding them later.

## Decisions

### Python script, run from the repo
A single script at `tools/word_audio/word_audio.py` with a `requirements.txt`, run as `python tools/word_audio/word_audio.py --voice <name> --text "<text>" --out <path> [--force]`.
- Why: the parent chose Python; it runs the same on Windows, macOS and Linux and needs no build step.
- Alternative: Node/TypeScript, which would share a toolchain with a web app, but the app stack is not decided and Godot would not use Node anyway.

### Call the REST endpoint with an API key
POST to `https://texttospeech.googleapis.com/v1/text:synthesize` with `requests`, key in the `X-Goog-Api-Key` header,, and base64-decode `audioContent`.
- Why: the parent uses a restricted API key in an environment variable. The official `google-cloud-texttospeech` client is built around service-account / application-default credentials, which is heavier to set up and grants broader access.
- The key is sent as the `X-Goog-Api-Key` header, not in the URL, so it does not appear in error messages or logs that echo the URL.

### Voice files map directly onto the API request
Each `voices/<name>.yaml` is a flat mapping. Recognised keys are passed straight into the request:

| YAML key | API field |
|---|---|
| `name`, `languageCode` (required) | `voice.name`, `voice.languageCode` |
| `modelName` | `voice.modelName` |
| `audioEncoding` (default `MP3`) | `audioConfig.audioEncoding` |
| `speakingRate`, `pitch`, `volumeGainDb`, `sampleRateHertz`, `effectsProfileId` | same names in `audioConfig` |

Unknown keys are an error naming the key and file, so a typo like `speakingrate` doesn't fail silently. Optional comments in the file are free text for the parent.
- Why: field names match Google's documentation, so the parent can copy settings straight from the docs and experiment freely.
- Alternative: our own friendlier names (`speed`, `language`). Rejected: one more mapping to learn and maintain.
- Later, a `prompt` key can map to `input.prompt` for Gemini TTS without changing existing files.

### Voices folder location
`voices/` at the repository root, next to future datasets. The script finds it relative to the repository, with an optional `--voices-dir` override for experiments.

### Default voices
`voices/en-gb-default.yaml` (`en-GB-Chirp3-HD-Aoede`) and `voices/pl-default.yaml` (`pl-PL-Chirp3-HD-Aoede`), both `speakingRate: 0.9`, `audioEncoding: MP3`.
- Why Chirp 3 HD: most natural Google voices that are inside the free tier (1M characters a month).
- Why the same persona in both languages: switching language should not feel like a different person to the child.
- These are a starting point; the parent will confirm them by ear.

### MP3 output
- Why: Godot imports MP3 and Ogg Vorbis but not Opus; MP3 also plays in all phone and desktop browsers.

### Safe writes
Audio is written to a temporary file in the destination folder and then atomically renamed over the destination (`os.replace`). A failed request never touches the destination.

### Exit status and output
Exit 0 for "created" and "skipped" so a batch script can re-run over a whole dataset. Exit non-zero for any error, with one clear line on stderr.

## Risks / Trade-offs

- [Chirp 3 HD may ignore some settings, such as `pitch`] → the API returns an error for unsupported fields; the tool shows it, and the parent removes the setting from that voice file.
- [Default voice names could be renamed or unavailable for a locale] → the tool surfaces Google's error; the parent picks another voice in the Text-to-Speech demo and edits one YAML file.
- [Costs if something loops] → handled outside the tool: restricted key, low API quota, budget alert and a limited virtual card, as discussed with the parent.
- [Filenames for phrases (spaces, Polish characters)] → the parent chooses `--out`; the tool does not invent filenames in this iteration.

## Open Questions

- Which voice names the parent prefers after listening (only YAML edits needed).
- How a future batch mode reads datasets (separate change, once a dataset format exists).
