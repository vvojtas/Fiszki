"""Generate many audio files in one run from a CSV file.

Usage:
    python tools/word_audio/word_audio_batch.py --csv words.csv [--force]

The CSV file is UTF-8 (a byte-order mark, as Excel writes it, is fine) with
the header columns `phrase`, `voice` and `output_file`:

    phrase,voice,output_file
    lion,en-gb-default,datasets/media/tig-1/audio/en/lion.mp3
    lew,pl-default,datasets/media/tig-1/audio/pl/lew.mp3

Each row works like one run of word_audio.py. Output, one line per row, in order:

    created: row 1: <output_file>
    skipped: row 2: <output_file>: already exists
    failed: row 3: <output_file>: <reason>
    summary: created 1, skipped 1, failed 1

A problem with the whole file (not found, missing column, missing API key)
prints a single `error: ...` line. Exit status: 0 when no row failed, 1 otherwise.
"""

from __future__ import annotations

import argparse
import csv
import os
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Mapping, Sequence

import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
from word_audio import (  # noqa: E402
    API_KEY_ENV,
    DEFAULT_VOICES_DIR,
    ToolError,
    _redact,
    build_request,
    load_voice,
    synthesize,
    write_atomic,
)

COLUMNS = ("phrase", "voice", "output_file")


@dataclass
class Row:
    number: int
    phrase: str
    voice: str
    output_file: str


def read_rows(csv_path: Path) -> list[Row]:
    if not csv_path.is_file():
        raise ToolError(f"CSV file {csv_path} not found")
    try:
        with csv_path.open(encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            header = [(name or "").strip() for name in (reader.fieldnames or [])]
            missing = [c for c in COLUMNS if c not in header]
            if missing:
                raise ToolError(
                    f"CSV file {csv_path} is missing column(s): {', '.join(missing)}. "
                    f"The header must be: {','.join(COLUMNS)}"
                )
            reader.fieldnames = header
            rows = []
            for number, record in enumerate(reader, start=1):
                values = {c: (record.get(c) or "").strip() for c in COLUMNS}
                rows.append(Row(number, values["phrase"], values["voice"], values["output_file"]))
            return rows
    except UnicodeDecodeError:
        raise ToolError(f"CSV file {csv_path} must be saved as UTF-8") from None
    except csv.Error as exc:
        raise ToolError(f"CSV file {csv_path} could not be read: {exc}") from None
    except OSError as exc:
        raise ToolError(f"could not read CSV file {csv_path}: {exc}") from None


def needs_new_file(row: Row, force: bool) -> bool:
    return bool(row.phrase and row.output_file) and (force or not Path(row.output_file).exists())


def parse_args(argv: Sequence[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate pronunciation audio for every row of a CSV file (phrase,voice,output_file).",
    )
    parser.add_argument("--csv", required=True, type=Path, help="CSV file with columns phrase,voice,output_file")
    parser.add_argument("--force", action="store_true", help="replace destination files that already exist")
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
        rows = read_rows(args.csv)
        if not api_key and any(needs_new_file(r, args.force) for r in rows):
            raise ToolError(f"environment variable {API_KEY_ENV} is not set; no audio was requested")
    except ToolError as exc:
        print(f"error: {_redact(str(exc), api_key)}", flush=True)
        return 1

    voices: dict[str, dict[str, Any] | ToolError] = {}
    counts = {"created": 0, "skipped": 0, "failed": 0}

    def report(status: str, row: Row, reason: str = "") -> None:
        counts[status] += 1
        path = row.output_file or "(no output_file)"
        line = f"{status}: row {row.number}: {path}"
        if reason:
            line += f": {_redact(reason, api_key)}"
        print(line, flush=True)

    for row in rows:
        if not row.output_file:
            report("failed", row, "output_file is empty")
            continue
        if not row.phrase:
            report("failed", row, "phrase is empty")
            continue

        if row.voice not in voices:
            try:
                voices[row.voice] = load_voice(args.voices_dir, row.voice)
            except ToolError as exc:
                voices[row.voice] = exc
        voice = voices[row.voice]
        if isinstance(voice, ToolError):
            report("failed", row, str(voice))
            continue

        out = Path(row.output_file)
        if out.exists() and not args.force:
            report("skipped", row, "already exists")
            continue

        try:
            audio = synthesize(build_request(voice, row.phrase), api_key, post=post)
            write_atomic(out, audio)
        except ToolError as exc:
            report("failed", row, str(exc))
            continue
        except OSError as exc:
            report("failed", row, f"could not write the file: {exc}")
            continue
        report("created", row)

    print(
        f"summary: created {counts['created']}, skipped {counts['skipped']}, failed {counts['failed']}",
        flush=True,
    )
    return 1 if counts["failed"] else 0


def main() -> None:
    # Never crash on Polish letters in a console that can't show them.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")
    sys.exit(run())


if __name__ == "__main__":
    main()
