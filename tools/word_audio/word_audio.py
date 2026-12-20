"""Turn one word or short phrase into an audio file with Google Cloud Text-to-Speech.

Usage:
    python tools/word_audio/word_audio.py --voice en-gb-default --text "sheep dog" --out audio/en/sheep_dog.mp3 [--force]

Voices are YAML files in the repository's `voices/` folder, one file per voice.
The API key is read from the FISZKI_GOOGLE_TTS_API_KEY environment variable.
"""

from __future__ import annotations

import argparse
import base64
import os
import sys
import tempfile
from pathlib import Path
from typing import Any, Callable, Mapping, Sequence

import requests
import yaml

API_URL = "https://texttospeech.googleapis.com/v1/text:synthesize"
API_KEY_ENV = "FISZKI_GOOGLE_TTS_API_KEY"
REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_VOICES_DIR = REPO_ROOT / "voices"
REQUEST_TIMEOUT_SECONDS = 30

REQUIRED_VOICE_KEYS = ("name", "languageCode")
VOICE_KEYS = {"name", "languageCode", "modelName"}
AUDIO_CONFIG_KEYS = {
    "audioEncoding",
    "speakingRate",
    "pitch",
    "volumeGainDb",
    "sampleRateHertz",
    "effectsProfileId",
}
ALLOWED_KEYS = VOICE_KEYS | AUDIO_CONFIG_KEYS
DEFAULT_AUDIO_ENCODING = "MP3"


class ToolError(Exception):
    """An error to show the parent as one line, followed by a failure exit."""


# ---------------------------------------------------------------- voices


def available_voices(voices_dir: Path) -> list[str]:
    if not voices_dir.is_dir():
        return []
    return sorted(p.stem for p in voices_dir.glob("*.yaml") if p.is_file())


def load_voice(voices_dir: Path, voice_name: str) -> dict[str, Any]:
    """Load and validate `voices/<voice_name>.yaml`."""
    voices = available_voices(voices_dir)
    is_plain_name = voice_name and Path(voice_name).name == voice_name
    if not is_plain_name or voice_name not in voices:
        listed = ", ".join(voices) if voices else f"none found in {voices_dir}"
        raise ToolError(f"unknown voice '{voice_name}'. Available voices: {listed}")

    path = voices_dir / f"{voice_name}.yaml"
    try:
        content = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        raise ToolError(f"voice file {path} must be saved as UTF-8") from None
    except OSError as exc:
        raise ToolError(f"could not read voice file {path}: {exc}") from None
    try:
        data = yaml.safe_load(content)
    except yaml.YAMLError as exc:
        raise ToolError(f"voice file {path} is not valid YAML: {exc}") from None

    if not isinstance(data, dict):
        raise ToolError(f"voice file {path} must contain key: value settings")

    unknown = sorted(set(data) - ALLOWED_KEYS)
    if unknown:
        allowed = ", ".join(sorted(ALLOWED_KEYS))
        raise ToolError(
            f"voice file {path} has unknown setting '{unknown[0]}'. Allowed settings: {allowed}"
        )

    for key in REQUIRED_VOICE_KEYS:
        value = data.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ToolError(f"voice file {path} is missing required setting '{key}'")

    return data


# ---------------------------------------------------------------- request


def build_request(voice: Mapping[str, Any], text: str) -> dict[str, Any]:
    voice_params = {k: voice[k] for k in ("languageCode", "name", "modelName") if k in voice}
    audio_config: dict[str, Any] = {"audioEncoding": DEFAULT_AUDIO_ENCODING}
    for key in AUDIO_CONFIG_KEYS:
        if key in voice:
            audio_config[key] = voice[key]
    profile = audio_config.get("effectsProfileId")
    if isinstance(profile, str):
        audio_config["effectsProfileId"] = [profile]
    return {"input": {"text": text}, "voice": voice_params, "audioConfig": audio_config}


def _redact(message: str, api_key: str) -> str:
    return message.replace(api_key, "***") if api_key else message


def synthesize(
    body: Mapping[str, Any],
    api_key: str,
    post: Callable[..., Any] = requests.post,
) -> bytes:
    """Send the request to Google and return the decoded audio bytes."""
    try:
        response = post(
            API_URL,
            json=body,
            headers={"X-Goog-Api-Key": api_key},
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
    except requests.RequestException as exc:
        raise ToolError(_redact(f"could not reach Google Text-to-Speech: {exc}", api_key)) from None

    if response.status_code != 200:
        try:
            detail = response.json()["error"]["message"]
        except (ValueError, KeyError, TypeError):
            detail = (response.text or "").strip()[:300] or "no details"
        raise ToolError(
            _redact(f"Google Text-to-Speech error {response.status_code}: {detail}", api_key)
        )

    try:
        audio = base64.b64decode(response.json()["audioContent"])
    except (ValueError, KeyError, TypeError):
        raise ToolError("Google Text-to-Speech returned no audio") from None
    if not audio:
        raise ToolError("Google Text-to-Speech returned empty audio")
    return audio


# ---------------------------------------------------------------- files


def write_atomic(path: Path, data: bytes) -> None:
    """Write via a temp file in the same folder, then rename over the target."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as tmp:
            tmp.write(data)
        os.chmod(tmp_name, 0o644)  # mkstemp creates 0600; audio should be readable by others
        os.replace(tmp_name, path)
    except BaseException:
        if os.path.exists(tmp_name):
            os.remove(tmp_name)
        raise


# ---------------------------------------------------------------- CLI


def parse_args(argv: Sequence[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate pronunciation audio for one word or phrase with Google Text-to-Speech.",
    )
    parser.add_argument("--voice", required=True, help="voice name: a file in the voices folder, without .yaml")
    parser.add_argument("--text", required=True, help='word or short phrase, e.g. "sheep dog"')
    parser.add_argument("--out", required=True, type=Path, help="destination audio file, e.g. audio/en/sheep_dog.mp3")
    parser.add_argument("--force", action="store_true", help="replace the destination file if it already exists")
    parser.add_argument(
        "--voices-dir",
        type=Path,
        default=DEFAULT_VOICES_DIR,
        help=f"folder with voice files (default: {DEFAULT_VOICES_DIR})",
    )
    return parser.parse_args(argv)


def run(
    argv: Sequence[str] | None = None,
    env: Mapping[str, str] | None = None,
    post: Callable[..., Any] = requests.post,
) -> int:
    args = parse_args(argv)
    env = os.environ if env is None else env
    api_key = env.get(API_KEY_ENV, "").strip()

    try:
        text = args.text.strip()
        if not text:
            raise ToolError("text is empty")

        voice = load_voice(args.voices_dir, args.voice)

        if args.out.exists() and not args.force:
            print(f"skipped: {args.out} (already exists, use --force to replace)")
            return 0

        if not api_key:
            raise ToolError(f"environment variable {API_KEY_ENV} is not set")

        audio = synthesize(build_request(voice, text), api_key, post=post)
        write_atomic(args.out, audio)
    except ToolError as exc:
        print(f"error: {_redact(str(exc), api_key)}", file=sys.stderr)
        return 1
    except OSError as exc:
        print(f"error: could not write {args.out}: {exc}", file=sys.stderr)
        return 1

    print(f"created: {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(run())
