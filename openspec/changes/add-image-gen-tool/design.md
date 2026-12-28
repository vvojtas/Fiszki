# Design

## Context

- PR 16 proved the route: FLUX.2 [klein] 4B on Cloudflare Workers AI takes up to 4 reference images (`input_image_0..3`, multipart form, each under 512x512), returns a base64 image, and costs about 110 to 130 Neurons per 1024 px picture, so roughly 80 pictures fit in the free 10,000 Neurons a day. Daily quota errors carry Cloudflare code 4006; content-filter blocks carry 3030.
- The word-audio tool (`tools/word_audio/`) sets the pattern this tool follows: single script + CSV batch script, skip existing unless `--force`, atomic writes, one result line per row and a summary, key from the environment, pytest tests with the HTTP call mocked.
- The tool runs on the parent's Windows PC (that is where the token lives) and in cloud sessions for dry runs and tests.

## Goals / Non-Goals

**Goals:**
- One generation core used by the single and batch scripts, so behaviour (skip, atomic write, record, errors) is identical.
- Templates and style guides that the parent can edit as plain Markdown, with no code change.
- Output and exit codes an agent can act on without guessing.

**Non-Goals:**
- Choosing or committing the Red Lion reference sheet, and the hero figure in the app (follow-up change).
- Animation, video or sprite sheets.
- Paid models or other providers; switching provider later is a code change in one module.
- Automatic retries or waiting for the quota to reset (the batch stops; the parent or agent reruns).

## Decisions

### Layout
```
tools/image_gen/
  image_gen.py            single picture / variants / multi-part
  image_gen_batch.py      CSV batch
  cf_client.py            Cloudflare request, error mapping, token redaction
  templates.py            load template + style guide, fill placeholders
  pictures.py             save by extension, shrink, combine parts, background removal
  prompts/
    styles/comic.md
    hero-base.md  hero-sheet.md  flashcard.md
  requirements.txt  README.md  example_batch.csv  tests/
```
Alternative: one script with sub-commands. Rejected to mirror the audio tool the parent and the `/create-dataset` skill already know.

### Template format
YAML front matter for settings, then Markdown sections:
```
---
description: One clear picture of a flashcard word
size: 1024x1024
max_side: 512
model: flux-2-klein-4b
style: comic
references: "optional: up to 4 (a hero sheet, an emblem)"
needs: [subject]
---
## Prompt
A single {{subject}}, centred ... {{prompt}} {{style}}

## How to customise
- {{subject}}: what the picture shows ...
- {{prompt}}: extra details for this call ...
```
- Placeholders use `{{name}}`. `{{style}}` is replaced by the body of `prompts/styles/<style>.md` (its own "How to customise" section stripped too). `{{prompt}}` is the call-specific text (`--prompt`), empty if not given. Other names come from `--var name=value` (batch: `subject` = the `description` column). Unknown or unfilled names listed in `needs` stop the run before any request.
- Multi-part templates have one `## Part: <name>` section per part instead of `## Prompt`, each optionally followed by a `size:` line. Part files are `<out-stem>-<part><ext>`; the combined picture is the parts stacked top to bottom on white, each scaled to the widest part's width.
- Only `## Prompt` / `## Part:` text is sent; whitespace is collapsed to single spaces. FLUX reads about 256 tokens, so the style guides stay short (about 80 words) and are placed after the subject.

Alternative: Jinja templates. Rejected: an extra dependency and syntax for the parent to learn, for no need beyond plain substitution.

### Reference images and the prompt
References are passed with `--ref <path>` (repeatable, order kept) or the batch `input_files` column. Each is opened with Pillow, converted to RGB on white (SVG is not accepted; render it to PNG first) and shrunk to at most 448 px on the long side in memory. Templates refer to them as "the first reference image", "the second reference image", because the index wording klein expects is not documented clearly.

### Picture handling
- Save via a temp file in the destination folder and `os.replace`, so a failure never leaves a partial file and `--force` keeps the old file until the new one is complete (as in word-audio).
- Format from extension: `.png`, `.webp` (quality 85), `.jpg`/`.jpeg`; anything else fails before the request.
- `--remove-background`: flood-fill near-white from the borders, drop thin speed-line remnants with a morphological opening, keep the largest figure, fill small holes, feather the edge (the method used for the current hero). Needs `numpy`; `scipy` is avoided by using Pillow's `ImageFilter` and a simple flood fill, to keep the install light on Windows.
- Prompt record: `<out-stem>.txt` with template, model, size, seed, references and the final prompt.

### Cloudflare client
`requests.post(..., files=...)` multipart to `https://api.cloudflare.com/client/v4/accounts/{id}/ai/run/@cf/black-forest-labs/{model}`, `allow_redirects=False`, timeout 300 s. Errors map to: `QuotaExceeded` (code 4006 or "daily free allocation" text), `ContentBlocked` (code 3030), `ServiceError` (anything else, with code and message). The token is replaced with `***` in every message before it leaves the module.

### Exit codes and output
`0` all created or skipped; `1` at least one failed, or a usage/config error; `3` stopped on quota. Lines: `created <item> <path>`, `skipped <item> <path> (already exists)`, `failed <item> <path>: <code> <message>`, `stopped <item> <path>: daily free quota used up (Cloudflare 4006)`, then `created N, skipped N, failed N, left N`. `<item>` is `row 7 lion.lew` in batch mode and the variant or part name otherwise. `--list-templates` prints each template's name, description, style and references. No JSON output (decided by the parent).

### `/create-dataset` change
Step 5 of the skill writes `datasets/<deck>.images.csv` (git-ignored like `*.audio.csv`) with one row per missing picture: `key`, a short visual description of the word written by the skill, empty `input_files`, `output_file`. It runs the batch once. On exit 3 or missing variables it lists the missing pictures and asks the parent: SVG now, or later. New-pair image links become `.webp`; reused pairs keep their existing links (SVG or not).

## Risks / Trade-offs

- [klein drifts from the reference or draws text] → templates say "wordless, no letters"; the parent regenerates single rows with `--force`; the prompt record makes good results repeatable.
- [Content filter blocks harmless words, as happened once with a hero picture] → the row fails with the reason and the batch continues; rerun that row with another seed or description.
- [Generated pictures are less precise than drawn SVGs for abstract words] → the skill writes concrete visual descriptions; SVG stays available per card.
- [Free allowance changes or klein leaves the free tier] → the quota stop protects against surprise usage; the model is a template setting.
- [WebP pictures grow the PWA cache] → 512 px WebP at about 30 to 60 KB each, smaller than many SVGs with detail.

## Migration Plan

- Merge this change; close PR 16 and drop `tools/hero_art/` (it never reached main).
- Existing decks keep their SVG pictures; only new pairs get generated pictures.
- The parent sets `FISZKI_CF_ACCOUNT_ID` and `FISZKI_CF_AI_TOKEN` once (README steps, like the TTS key).
