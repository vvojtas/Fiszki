# Proposal

## Why

Flashcards for a 7-year-old beginner reader need spoken audio for every English word and its Polish translation, because the child cannot rely on reading alone. The parent builds each dataset before the app runs, so we need a repeatable way to turn a word or short phrase into an audio file, with control over how the voice sounds.

## What Changes

- Add a Python command-line script that turns one word or short phrase (for example "sheep dog") into one audio file at a given destination path, using Google Cloud Text-to-Speech.
- The script skips the request when the destination file already exists, and regenerates it only when an override flag (`--force`) is given. This lets the parent re-record a word they don't like.
- Add voice files: one YAML file per voice in a `voices/` folder. Each file holds the Google TTS settings for that voice (voice name, language, speaking rate, audio format and other tunable options). The script call picks a voice by name. Language is a property of the voice, not a separate parameter.
- Ship two default voices: British English and Polish, both Google Chirp 3 HD, slightly slowed down, MP3 output.
- The Google API key is read from the `FISZKI_GOOGLE_TTS_API_KEY` environment variable and is never stored in the repository.

Out of scope for this change: other audio sources (Wikimedia Commons recordings, Piper or other TTS engines), batch generation of a whole dataset, Gemini TTS style prompts, and the flashcard app itself.

## Capabilities

### New Capabilities
- `word-audio`: generating pronunciation audio files for flashcard words and phrases from named voice configurations.

### Modified Capabilities
<!-- none -->

## Impact

- New code: a Python script and its dependencies (HTTP client, YAML parser), plus a `voices/` folder with default voice files.
- New external dependency: Google Cloud Text-to-Speech API (a Google Cloud project with billing and a restricted API key, set up by the parent). Expected usage stays inside the free tier.
- Generated audio is MP3 so the future app (phone and local website, possibly Godot) can play it directly.
