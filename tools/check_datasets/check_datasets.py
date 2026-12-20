"""Check every flashcard deck in the `datasets/` folder against the dataset rules.

Usage:
    python tools/check_datasets/check_datasets.py [--datasets-dir datasets]

Each problem is printed on its own line as `<file>: <card id>: <problem>`
(or `<file>: <problem>` for the deck itself). Notes, such as an unknown
`source` value, start with `note:` and do not fail the check.
Exit status: 0 when no problems were found, 1 otherwise.
"""

from __future__ import annotations

import argparse
import datetime as dt
import os
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path, PurePosixPath
from typing import Any, Sequence

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DATASETS_DIR = REPO_ROOT / "datasets"

KNOWN_SOURCES = ("szkoła", "dodatkowe")
DECK_FIELDS = ("id", "name", "date", "source", "cards")
CARD_FIELDS = ("id", "key", "en", "pl", "image", "audio_en", "audio_pl")
LINK_FIELDS = ("image", "audio_en", "audio_pl")

SLUG = r"[a-z0-9]+(?:-[a-z0-9]+)*"
DECK_ID_RE = re.compile(rf"^{SLUG}$")
KEY_RE = re.compile(rf"^{SLUG}\.{SLUG}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


@dataclass
class Report:
    problems: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    decks: int = 0
    cards: int = 0

    def problem(self, file: str, message: str, card_id: str | None = None) -> None:
        where = f"{file}: {card_id}" if card_id else file
        self.problems.append(f"{where}: {message}")

    def note(self, file: str, message: str) -> None:
        self.notes.append(f"note: {file}: {message}")


@dataclass
class CardRef:
    file: str
    card_id: str
    en: str
    pl: str


def _yaml_text(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    return str(value)


def _is_text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _check_date(value: Any) -> bool:
    if isinstance(value, dt.datetime):
        return False
    if isinstance(value, dt.date):  # YAML turns 2026-12-20 into a date
        return True
    if isinstance(value, str) and DATE_RE.match(value):
        try:
            dt.date.fromisoformat(value)
            return True
        except ValueError:
            return False
    return False


def _check_link(value: Any, datasets_dir: Path) -> str | None:
    """Return a problem description for a media link, or None if it is fine."""
    if not _is_text(value):
        return "must be a path to a file"
    if "\\" in value:
        return f"link '{value}' must use forward slashes (/)"
    posix = PurePosixPath(value)
    if posix.is_absolute() or re.match(r"^[A-Za-z]:", value):
        return f"link '{value}' must be relative to the datasets folder"
    root = datasets_dir.resolve()
    target = (datasets_dir / Path(*posix.parts)).resolve()
    try:
        target.relative_to(root)
    except ValueError:
        return f"link '{value}' must stay inside the datasets folder"
    if not target.is_file():
        return f"file '{value}' does not exist"
    actual = _case_mismatch(datasets_dir, posix.parts)
    if actual:
        return f"link '{value}' differs in upper/lower case from the file on disk '{actual}'"
    return None


def _case_mismatch(datasets_dir: Path, parts: tuple[str, ...]) -> str | None:
    """Return the real path if a link only matches because the file system ignores case."""
    current = datasets_dir
    real: list[str] = []
    for part in parts:
        if part in (".", ""):
            continue
        if part == "..":
            current = current.parent
            real.append(part)
            continue
        try:
            names = os.listdir(current)
        except OSError:
            return None
        if part not in names:
            match = next((n for n in names if n.lower() == part.lower()), None)
            if match is None:
                return None
            real.append(match)
            return "/".join(real + list(parts[len(real):]))
        real.append(part)
        current = current / part
    return None


def check_card(
    card: Any,
    index: int,
    deck_id: str | None,
    file: str,
    datasets_dir: Path,
    report: Report,
    seen_ids: set[str],
    seen_keys: set[str],
    pairs: dict[str, list[CardRef]],
) -> None:
    if not isinstance(card, dict):
        report.problem(file, f"card number {index} must be a set of fields (id, key, en, ...)")
        return

    card_id = card.get("id")
    label = card_id if _is_text(card_id) else f"card number {index}"

    for name in sorted(set(card) - set(CARD_FIELDS), key=str):
        report.problem(file, f"unknown field '{name}'. Allowed fields: {', '.join(CARD_FIELDS)}", label)
    for name in CARD_FIELDS:
        if name not in card or card[name] is None:
            report.problem(file, f"missing field '{name}'", label)

    if _is_text(card_id):
        if deck_id is not None:
            prefix = f"{deck_id}-"
            if not card_id.startswith(prefix):
                report.problem(file, f"card id does not start with the deck id '{deck_id}'", label)
            elif not re.fullmatch(r"[1-9]\d*", card_id[len(prefix):]):
                report.problem(file, f"card id must be '{deck_id}-' followed by a positive number", label)
        if card_id in seen_ids:
            report.problem(file, f"duplicate card id '{card_id}'", label)
        seen_ids.add(card_id)
    elif "id" in card and card_id is not None:
        report.problem(file, "card id must be text, for example tig-1-1", label)

    for name in ("en", "pl"):
        value = card.get(name)
        if isinstance(value, (bool, int, float)):
            report.problem(
                file,
                f"'{name}' was read as {_yaml_text(value)}, not as text (YAML turns unquoted on, off, "
                f'yes, no and numbers into values); put the label in double quotes, for example {name}: "on"',
                label,
            )
        elif name in card and value is not None and not _is_text(value):
            report.problem(file, f"'{name}' must be a non-empty word or phrase", label)

    key = card.get("key")
    if key is not None:
        if not isinstance(key, str) or not KEY_RE.match(key):
            report.problem(
                file,
                f"key '{key}' may use only lowercase ASCII letters, digits, hyphens and one dot "
                "(for example sheep-dog.owczarek)",
                label,
            )
        else:
            if key in seen_keys:
                report.problem(file, f"key '{key}' is used by more than one card in this deck", label)
            seen_keys.add(key)
            if _is_text(card.get("en")) and _is_text(card.get("pl")):
                pairs.setdefault(key, []).append(CardRef(file, label, card["en"], card["pl"]))

    for name in LINK_FIELDS:
        if name in card and card[name] is not None:
            issue = _check_link(card[name], datasets_dir)
            if issue:
                report.problem(file, f"{name}: {issue}", label)


def check_deck(path: Path, datasets_dir: Path, report: Report, pairs: dict[str, list[CardRef]]) -> None:
    file = path.name
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except UnicodeDecodeError:
        report.problem(file, "must be saved as UTF-8")
        return
    except yaml.YAMLError as exc:
        detail = " ".join(str(exc).split())
        report.problem(file, f"is not valid YAML: {detail}")
        return
    except (ValueError, TypeError) as exc:
        # PyYAML builds dates while parsing: `date: 2026-02-30` raises ValueError here.
        report.problem(file, f"is not valid YAML: {exc} (check the date)")
        return
    except OSError as exc:
        report.problem(file, f"could not be read: {exc}")
        return

    if not isinstance(data, dict):
        report.problem(file, f"must contain the deck fields {', '.join(DECK_FIELDS)}")
        return

    report.decks += 1

    for name in sorted(set(data) - set(DECK_FIELDS), key=str):
        report.problem(file, f"unknown field '{name}'. Allowed fields: {', '.join(DECK_FIELDS)}")
    for name in DECK_FIELDS:
        if name not in data or data[name] is None:
            report.problem(file, f"missing field '{name}'")

    deck_id = data.get("id")
    if deck_id is not None:
        if not isinstance(deck_id, str) or not DECK_ID_RE.match(deck_id):
            report.problem(
                file, f"deck id '{deck_id}' may use only lowercase ASCII letters, digits and hyphens"
            )
            deck_id = deck_id if isinstance(deck_id, str) else None
        if deck_id is not None and deck_id != path.stem:
            report.problem(file, f"deck id '{deck_id}' does not match the file name '{path.stem}'")

    name = data.get("name")
    if name is not None and not _is_text(name):
        report.problem(file, "'name' must be non-empty text")

    date = data.get("date")
    if date is not None and not _check_date(date):
        report.problem(file, f"date '{date}' must be a calendar date written YYYY-MM-DD")

    if data.get("source") is not None:
        source = data["source"]
        if not _is_text(source):
            report.problem(file, "source is empty")
        elif source not in KNOWN_SOURCES:
            report.note(file, f"source '{source}' is not one of the known sources ({', '.join(KNOWN_SOURCES)})")

    cards = data.get("cards")
    if cards is not None:
        if not isinstance(cards, list) or not cards:
            report.problem(file, "cards must be a non-empty list")
            return
        seen_ids: set[str] = set()
        seen_keys: set[str] = set()
        for index, card in enumerate(cards, start=1):
            report.cards += 1
            check_card(card, index, deck_id, file, datasets_dir, report, seen_ids, seen_keys, pairs)


def check_pairs(pairs: dict[str, list[CardRef]], report: Report) -> None:
    for key, refs in pairs.items():
        first = refs[0]
        for ref in refs[1:]:
            for lang in ("en", "pl"):
                mine, theirs = getattr(ref, lang), getattr(first, lang)
                if mine != theirs:
                    report.problem(
                        ref.file,
                        f"key '{key}' has {lang} '{mine}' here but '{theirs}' in card "
                        f"{first.card_id} ({first.file}); cards with the same key need the same labels",
                        ref.card_id,
                    )


def check_all(datasets_dir: Path) -> Report:
    report = Report()
    if not datasets_dir.is_dir():
        report.problem(str(datasets_dir), "datasets folder not found")
        return report
    pairs: dict[str, list[CardRef]] = {}
    for path in sorted(p for p in datasets_dir.glob("*.yaml") if p.is_file()):
        check_deck(path, datasets_dir, report, pairs)
    check_pairs(pairs, report)
    return report


def parse_args(argv: Sequence[str] | None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Check every flashcard deck in the datasets folder.")
    parser.add_argument(
        "--datasets-dir",
        type=Path,
        default=DEFAULT_DATASETS_DIR,
        help=f"folder with deck files (default: {DEFAULT_DATASETS_DIR})",
    )
    return parser.parse_args(argv)


def run(argv: Sequence[str] | None = None) -> int:
    args = parse_args(argv)
    report = check_all(args.datasets_dir)
    for line in report.notes:
        print(line)
    for line in report.problems:
        print(line)
    if report.problems:
        print(f"failed: {len(report.problems)} problem(s) in {report.decks} deck(s), {report.cards} card(s)")
        return 1
    print(f"ok: checked {report.decks} deck(s), {report.cards} card(s)")
    return 0


def main() -> None:
    # Never crash on Polish letters in a console that can't show them.
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")
    sys.exit(run())


if __name__ == "__main__":
    main()
