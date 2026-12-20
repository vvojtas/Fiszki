# Proposal

## Why

The decks, pictures and recordings exist, but the child has no way to practise with them yet. A first app should let the child go once through a chosen deck as a "check yourself" game, on the phone or the PC, without the parent's PC needing to run.

## What Changes

- A new web app with a Polish interface: start screen, deck selection, one run through the chosen deck, and an end screen.
- Each card is shown twice in one run, once from the Polish side and once from the English side, in random order.
- The "check yourself" game: the child reads the side, says the other side aloud, presses "Sprawdź" to turn the card (then "Odwróć" to turn it again), and marks the answer with "Dobrze" or "Jeszcze nie".
- "Dobrze" removes that side from the run, plays a triumph sound and uncovers more of a reward picture, shown large with an animation; during the run a miniature of it can be tapped to see it large. "Jeszcze nie" plays a short wrong sound, then "<word> oznacza <word>", and the side comes back a few cards later.
- Reward pictures: a pool of free-licensed pictures; each run picks one at random.
- A new version is published to a free HTTPS host only when a GitHub release is made; the app can be installed from there to the phone's home screen and then works offline.
- One new recording, the Polish word "oznacza", made with the existing Polish voice.
- Nothing is saved between runs. Statistics and smarter practice are left for later changes.
- Out of scope: superhero theme, character animations, statistics, deck editing in the app.

## Capabilities

### New Capabilities
- `run-through`: the flow from start screen to end of a run, the two card sides, the check-yourself game, the order of sides and the progress reward.
- `app-delivery`: how the app is built from the decks, published, installed on a phone and run offline.

### Modified Capabilities
<!-- None: the app reads decks in the existing format without changing it. -->

## Impact

- New `app/` folder with the web app, and a build step that turns `datasets/*.yaml` and their media into the files the app loads.
- New reward pictures with a list of their sources and licences.
- A free static host (Cloudflare, Workers static assets) that the parent sets up once; GitHub Actions publishes to it on each release.
- No change to the deck format, the dataset check or the audio tools, apart from one extra recording.
