# Proposal

## Why

The app is getting a superhero look, and the Red Lion hero has to appear in many pictures that look alike: a base picture, a character reference sheet, and later flashcard pictures drawn in the same style. Today the hero concepts came from a quick script (PR 16) with prompts hard-coded in YAML, and flashcard pictures are hand-drawn SVGs that do not match the comic style. A proper, documented image tool lets the parent and an AI agent make these pictures repeatably, for free, with one shared style.

## What Changes

- New tool `tools/image_gen/` that generates pictures with FLUX.2 [klein] on Cloudflare Workers AI (free daily allowance), with optional reference images, and saves them:
  - `image_gen.py` makes one picture (or several variants) from a prompt template.
  - `image_gen_batch.py` makes many pictures from a CSV file, like the word-audio batch tool. It stops the whole batch when the daily free quota is used up, and a rerun carries on where it stopped.
- Prompt templates are Markdown files. Each template has a settings header (size, model, style, expected reference images), a prompt body with placeholders, and a "How to customise" section. Style guides are separate Markdown files that templates include by placeholder, never by copied text. Three templates ship with the tool:
  - `hero-base`: a first picture of a hero from the team emblem plus a details prompt.
  - `hero-sheet`: the views of a character reference sheet (turnaround and expressions) from the hero's base picture, combined into one sheet image while the parts are kept.
  - `flashcard`: a flashcard picture from a word description, with optional reference images (for example a hero sheet or an emblem).
- Output is written for an AI agent to read: one line per item (`created`, `skipped`, `failed` with details, `stopped`) and a summary line. `--dry-run` prints the final prompts without calling Cloudflare.
- The `/create-dataset` skill makes flashcard pictures with the image tool by default. When the free quota runs out, it asks the parent whether to draw SVG pictures for the rest.
- PR 16's quick script (`tools/hero_art/`) is replaced by this tool and closed.

## Capabilities

### New Capabilities
- `image-generation`: the image tool, its prompt templates and style guides, single and batch runs, quota handling and output.

### Modified Capabilities
- `flashcard-datasets`: the create-deck skill makes missing pictures with the image tool by default, and falls back to SVG only when the parent agrees after the quota runs out.

## Impact

- New: `tools/image_gen/` (scripts, `requirements.txt`, tests, README), `tools/image_gen/prompts/` (templates and style guides).
- Changed: `.claude/skills/create-dataset/SKILL.md`, `datasets/README.md` (pictures may be PNG or WebP).
- Credentials: environment variables `FISZKI_CF_ACCOUNT_ID` and `FISZKI_CF_AI_TOKEN` (a Cloudflare API token with Workers AI permission). No secrets in the repository.
- Dependencies: `requests`, `PyYAML` (already used), `Pillow` (format conversion, resizing, combining sheet parts).
- Cost: free within Cloudflare's 10,000 Neurons a day; one 1024 px picture with one reference costs roughly 110 to 130 Neurons.
- The hero figure in the app theme and the Red Lion reference sheet are a separate follow-up change that uses this tool.
