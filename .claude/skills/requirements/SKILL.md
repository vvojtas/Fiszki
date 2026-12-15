---
name: requirements
description: "Use when adding, changing, listing, reviewing or tracing the project's requirements in docs/requirements/. Triggers: 'add a requirement', 'new feature idea', 'change/drop requirement REQ-…', 'what are the requirements', 'which requirements are done', 'review requirements', or planning work against requirements."
---

# Requirements

Keep the project's requirements as plain Markdown in the repository, one file per requirement, with an index. The human owns the requirements; you organize, format and check them, but never decide them.

## Layout

```
docs/requirements/
  README.md               # index: one row per requirement
  REQ-001-short-slug.md   # one file per requirement
  REQ-002-...
```

If `docs/requirements/` does not exist, create it with `README.md` from the index template below on the first "add".

## Requirement file

File name: `REQ-NNN-kebab-slug.md`. NNN is the next free number, zero-padded to 3 digits. Numbers are never reused, even for dropped requirements. The slug is short (max 5 words).

```markdown
# REQ-NNN: <Title>

- **Status:** proposed | accepted | in-progress | done | dropped
- **Priority:** must | should | could
- **Area:** <e.g. cards, learning, audio, ui, parents, data>
- **Depends on:** REQ-…, REQ-… (or "none")

## Need
<Who needs what and why, 1-3 sentences. E.g. "A 7-year-old who can't read well yet needs to hear each English word so they can learn pronunciation.">

## Acceptance criteria
- [ ] <Observable, testable statement>
- [ ] <…>

## Notes
<Open questions, ideas, links. Optional.>

## History
- YYYY-MM-DD: created (proposed)
```

Write the requirement in the language the user used. Keep "Need" about the user's problem, not the implementation. Each acceptance criterion must be checkable by a person or a test; rewrite vague ones ("easy to use") into something observable and show the user the rewrite.

## Index (`docs/requirements/README.md`)

```markdown
# Requirements

Statuses: proposed → accepted → in-progress → done (or dropped).

| ID | Title | Status | Priority | Area |
|----|-------|--------|----------|------|
| [REQ-001](REQ-001-slug.md) | <Title> | proposed | must | cards |
```

Rows are sorted by ID. Keep the index in sync on every change.

## Operations

### Add
1. Read the index to check for an existing requirement covering the same need. If one exists, propose updating it instead.
2. If the request bundles several needs, split it into one requirement per need.
3. Create the file(s) with status `proposed`, add index rows, and add a History line.
4. Show the user the new requirement(s) and list anything you had to guess (priority, criteria) so they can correct it.

### Change
- Edit the file, add a dated History line saying what changed, and update the index.
- Changing the meaning of an `accepted`, `in-progress` or `done` requirement needs the user's explicit confirmation in the current conversation. Wording/format fixes do not.
- Status changes only on the user's word, except: you may move a requirement to `done` when its acceptance criteria are all ticked and the user agreed the work is finished.
- Never delete a requirement file. Dropping = status `dropped` + a History line with the reason.

### List / status
Answer from the index (filter by status, priority or area as asked). Do not write files.

### Review
Read all requirement files and report, without fixing silently:
- index rows that don't match files (missing, extra, different status/title)
- requirements with no acceptance criteria, or vague criteria
- duplicates or overlapping requirements
- contradictions between requirements
- broken `Depends on` references, or dependencies on dropped requirements
- `done` requirements with unticked criteria
You may fix index mismatches directly; ask before changing anything else.

### Trace (link work to requirements)
- When implementing, name the requirement ID in commit messages and PR titles/descriptions (e.g. `REQ-004: add audio playback`).
- In tests, mention the ID in the test name or a comment when a test checks an acceptance criterion.
- Before starting a feature, read the related requirement(s) and their acceptance criteria; if code would go beyond or against them, tell the user instead of silently changing the requirement.
- When a criterion is met by merged work, tick it and add a History line.

## Rules
- The user decides what the requirements are; you never invent new requirements or raise priority on your own. You may suggest them.
- One need per file. No nested folders.
- Use today's date in History lines.
