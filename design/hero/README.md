# Hero character art

Pictures of the Red Lion superhero are generated with FLUX.2 [klein] on Cloudflare
Workers AI by `tools/hero_art/gen_hero.py`. The prompts are in `prompts.yaml`; the
reference images the model sees are in `refs/`.

## Setup

1. In the Cloudflare dashboard copy the Account ID and create an API token from the
   "Workers AI" template.
2. Set them as `FISZKI_CF_ACCOUNT_ID` and `FISZKI_CF_AI_TOKEN` (the Wizard Duel names
   `CF_ACCOUNT_ID` and `CF_WIZ_TOKEN` also work).
3. `pip install requests pyyaml` (already needed by the audio tools).

## Steps

1. Concepts: `python tools/hero_art/gen_hero.py --set concepts` (4 costume ideas x 3).
   Try another style with `--style comic`.
2. Pick one, shrink it to under 512 px, save it in `refs/` (the chosen hero is
   `refs/red-lion-hero.png`), and list it first under
   `turnaround` and `expressions` in `prompts.yaml`.
3. `--set turnaround` and `--set expressions` give the reference sheet.
4. The chosen sheet is committed here and used as the reference for every later picture.

Output goes to `out/` (ignored by git); only chosen pictures are committed.

Cost: the free plan includes 10,000 Neurons a day; one 1024 px picture with one reference
costs about 110, so the 12 concepts use about 1,300.
