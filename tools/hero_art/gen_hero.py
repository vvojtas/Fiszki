"""Generate superhero character pictures with FLUX.2 [klein] on Cloudflare Workers AI.

Prompts live in design/hero/prompts.yaml: a style block, then named sets of subjects.
Each set lists up to 4 reference images (each under 512x512) that the model sees
next to the prompt, so the hero keeps the same look across pictures.

Credentials come from the environment, never from files:
    FISZKI_CF_ACCOUNT_ID  (falls back to CF_ACCOUNT_ID)  32-character Cloudflare Account ID
    FISZKI_CF_AI_TOKEN    (falls back to CF_WIZ_TOKEN)   API token with Workers AI permission

The free Workers plan gives 10,000 Neurons a day; one 1024x1024 klein-4b picture with
one reference costs about 110, so a set of 12 pictures uses well under a fifth of it.

Usage:
    python tools/hero_art/gen_hero.py --set concepts [--style flat2d] [--count 3]
        [--subject helmet] [--model flux-2-klein-4b] [--out design/hero/out] [--force]

Pictures go to <out>/<set>/<style>-<subject>-<n>.png with the prompt saved next to each
as .txt. Existing pictures are skipped unless --force is given.
"""

from __future__ import annotations

import argparse
import base64
import os
import re
import sys
import time
from pathlib import Path

import requests
import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
PROMPTS = REPO_ROOT / "design" / "hero" / "prompts.yaml"
DEFAULT_OUT = REPO_ROOT / "design" / "hero" / "out"
URL = "https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/@cf/black-forest-labs/{model}"
TIMEOUT_SECONDS = 300
PACE_SECONDS = 3
MAX_REFS = 4


class GenError(Exception):
    pass


def credentials() -> tuple[str, str]:
    account = (os.environ.get("FISZKI_CF_ACCOUNT_ID") or os.environ.get("CF_ACCOUNT_ID") or "").strip()
    token = (os.environ.get("FISZKI_CF_AI_TOKEN") or os.environ.get("CF_WIZ_TOKEN") or "").strip()
    if not account or not token:
        raise GenError("Set FISZKI_CF_ACCOUNT_ID and FISZKI_CF_AI_TOKEN (or CF_ACCOUNT_ID and CF_WIZ_TOKEN).")
    if not re.fullmatch(r"[0-9a-fA-F]{32}", account):
        raise GenError("The account id should be the 32-character hex Account ID from the Cloudflare dashboard.")
    return account, token


def redact(text: str, token: str) -> str:
    return text.replace(token, "***") if token else text


def generate(prompt: str, refs: list[Path], model: str, size: tuple[int, int],
             seed: int | None, account: str, token: str) -> bytes:
    """Returns the picture bytes (PNG or JPEG, as the model sends them)."""
    fields: dict[str, tuple] = {
        "prompt": (None, prompt),
        "width": (None, str(size[0])),
        "height": (None, str(size[1])),
    }
    if seed is not None:
        fields["seed"] = (None, str(seed))
    for i, ref in enumerate(refs):
        fields["input_image_%d" % i] = (ref.name, ref.read_bytes(), "image/png")
    try:
        r = requests.post(URL.format(account=account, model=model), files=fields,
                          headers={"Authorization": "Bearer " + token},
                          timeout=TIMEOUT_SECONDS, allow_redirects=False)
    except requests.RequestException as e:
        raise GenError(redact("%s: %s" % (type(e).__name__, e), token)) from None
    try:
        reply = r.json()
    except ValueError:
        raise GenError(redact("HTTP %d: %s" % (r.status_code, r.text[:500]), token)) from None
    if r.status_code != 200 or not reply.get("success", False):
        raise GenError(redact("HTTP %d: %s" % (r.status_code, str(reply.get("errors", reply))[:500]), token))
    image = (reply.get("result") or {}).get("image")
    if not image:
        raise GenError("reply has no result.image")
    return base64.b64decode(image)


def load_prompts(path: Path) -> dict:
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f)


def one_line(text: str) -> str:
    return " ".join(str(text).split())


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--set", required=True, help="a set name from prompts.yaml, e.g. concepts")
    ap.add_argument("--style", default=None, help="style block name (default: the set's style)")
    ap.add_argument("--subject", action="append", help="only these subjects (repeatable)")
    ap.add_argument("--count", type=int, default=None, help="pictures per subject (default: the set's count)")
    ap.add_argument("--model", default="flux-2-klein-4b", help="flux-2-klein-4b or flux-2-klein-9b")
    ap.add_argument("--seed", type=int, default=None, help="first seed; picture n uses seed + n")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--prompts", type=Path, default=PROMPTS)
    ap.add_argument("--force", action="store_true", help="regenerate pictures that already exist")
    args = ap.parse_args(argv)

    data = load_prompts(args.prompts)
    sets = data.get("sets") or {}
    if args.set not in sets:
        print("Unknown set %r. Known: %s" % (args.set, ", ".join(sets)), file=sys.stderr)
        return 2
    spec = sets[args.set]
    style_name = args.style or spec.get("style", "flat2d")
    styles = data.get("styles") or {}
    if style_name not in styles:
        print("Unknown style %r. Known: %s" % (style_name, ", ".join(styles)), file=sys.stderr)
        return 2
    style = one_line(styles[style_name])
    refs = [(args.prompts.parent / p).resolve() for p in spec.get("refs", [])]
    if len(refs) > MAX_REFS:
        print("A set may list at most %d reference images." % MAX_REFS, file=sys.stderr)
        return 2
    for ref in refs:
        if not ref.is_file():
            print("Missing reference image: %s" % ref, file=sys.stderr)
            return 2
    size = tuple(spec.get("size", [1024, 1024]))
    count = args.count or spec.get("count", 3)
    subjects = spec.get("subjects") or {}
    chosen = args.subject or list(subjects)
    unknown = [s for s in chosen if s not in subjects]
    if unknown:
        print("Unknown subject(s): %s" % ", ".join(unknown), file=sys.stderr)
        return 2

    try:
        account, token = credentials()
    except GenError as e:
        print(e, file=sys.stderr)
        return 2

    out_dir = args.out / args.set
    out_dir.mkdir(parents=True, exist_ok=True)
    made, failed = 0, []
    for name in chosen:
        prompt = one_line(subjects[name]) + " " + style
        for n in range(1, count + 1):
            stem = "%s-%s-%d" % (style_name, name, n)
            target = out_dir / (stem + ".png")
            if target.exists() and not args.force:
                print("skip %s (exists)" % target.name)
                continue
            seed = None if args.seed is None else args.seed + n
            try:
                picture = generate(prompt, refs, args.model, size, seed, account, token)
            except GenError as e:
                print("FAILED %s: %s" % (stem, e), file=sys.stderr)
                failed.append(stem)
                continue
            if not picture.startswith(b"\x89PNG"):
                target = target.with_suffix(".jpg")
            target.write_bytes(picture)
            target.with_suffix(".txt").write_text(
                "model: %s\nrefs: %s\nseed: %s\n\n%s\n" % (
                    args.model, ", ".join(r.name for r in refs), seed, prompt), encoding="utf-8")
            made += 1
            shown = target.relative_to(REPO_ROOT) if target.is_relative_to(REPO_ROOT) else target
            print("saved %s" % shown)
            time.sleep(PACE_SECONDS)
    print("done: %d new, %d failed%s" % (made, len(failed), (": " + ", ".join(failed)) if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
