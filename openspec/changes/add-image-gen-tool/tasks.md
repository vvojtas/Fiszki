# Tasks

## 1. Templates and style guide

- [ ] 1.1 Write `tools/image_gen/prompts/styles/comic.md` (short comic style guide, about 80 words, plus its "How to customise" section)
- [ ] 1.2 Write `prompts/hero-base.md` (emblem as first reference, `{{prompt}}` for hero details, size 1024x1024)
- [ ] 1.3 Write `prompts/hero-sheet.md` with parts `turnaround` and `expressions` (1536x768 each, base picture as first reference)
- [ ] 1.4 Write `prompts/flashcard.md` (needs `subject`, plain white background, wordless, `max_side: 512`, optional references)

## 2. Core modules

- [ ] 2.1 `templates.py`: parse front matter and sections, include the style guide, fill `{{...}}` placeholders, report missing values and unknown styles/templates, list templates
- [ ] 2.2 `cf_client.py`: multipart request with up to 4 references, map 4006 to quota, 3030 to content block, other errors with code and message, redact the token everywhere
- [ ] 2.3 `pictures.py`: load and shrink references to 448 px, save by extension with optional largest side, atomic write, prompt record `.txt`, combine parts top to bottom, plain-background removal
- [ ] 2.4 Credentials check (`FISZKI_CF_ACCOUNT_ID`, `FISZKI_CF_AI_TOKEN`) only when a picture actually needs to be made

## 3. Scripts

- [ ] 3.1 `image_gen.py`: `--template`, `--out`, `--prompt`, `--var name=value`, `--ref` (repeatable), `--count`, `--seed`, `--model`, `--size`, `--style`, `--max-side`, `--remove-background`, `--force`, `--dry-run`, `--list-templates`; variants and multi-part handling
- [ ] 3.2 `image_gen_batch.py`: CSV `key,description,input_files,output_file` (BOM accepted, `;`-separated references), `--template` default `flashcard`, header and credentials checks before any request, continue past failed rows, stop on quota with exit 3 and the count left
- [ ] 3.3 Result lines `created`/`skipped`/`failed`/`stopped` with item, path and reason, and the summary line; exit codes 0, 1, 3
- [ ] 3.4 `requirements.txt` (requests, PyYAML, Pillow, numpy) and `example_batch.csv`

## 4. Tests (HTTP mocked)

- [ ] 4.1 Template tests: style included by placeholder, customisation section not sent, missing value and unknown style errors, command-line overrides
- [ ] 4.2 Single-run tests: create, skip, force keeps old file on error, variants naming, multi-part files and combined picture, format/size by extension, unsupported extension, prompt record, dry run without credentials, missing reference, more than 4 references
- [ ] 4.3 Batch tests: two rows with and without references, BOM CSV, missing column, quota stop at row N (no later requests, exit 3, left count), rerun skips done rows, content-filter row fails and batch continues, mixed-results output lines and summary
- [ ] 4.4 Token never appears in output, records or errors
- [ ] 4.5 Add the tool's tests to the CI "Tools and datasets" job

## 5. Docs and skill

- [ ] 5.1 `tools/image_gen/README.md`: Cloudflare setup (Account ID, Workers AI token, `setx` on Windows), free allowance and cost per picture, examples for hero base, hero sheet and flashcard batch, editing templates and style guides
- [ ] 5.2 Update `.claude/skills/create-dataset/SKILL.md`: generate missing pictures with the image batch (`datasets/<deck>.images.csv`), `.webp` links for new pairs, ask the parent about SVG when quota runs out or variables are missing
- [ ] 5.3 Git-ignore `datasets/*.images.csv`; note in `datasets/README.md` that pictures may be WebP, PNG or SVG
- [ ] 5.4 Update `CLAUDE.md` with the image tool commands and its variables

## 6. Check on the parent's PC

- [ ] 6.1 Run `hero-base` with the Red Lion emblem (4 variants) and a 3-row flashcard batch with real credentials; confirm pictures, records and output lines
- [ ] 6.2 Run `python tools/check_datasets/check_datasets.py` and the full test suite

## Workflow follow-up

- Review thread runs `/openspec-verify-change` and posts its report on the PR
- Archive the change on the PR branch before merge; close PR 16
- Follow-up change: hero figure in the app theme and the Red Lion reference sheet, made with this tool
