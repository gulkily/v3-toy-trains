Cycle: town_life_epic; Mode: one-shot (documentation only); Record/index: [this record](./town_life_epic_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: plan written 2026-12-26; checklist written 2026-12-26; awaiting merge; next permitted action: review and merge the PR

## Original request

Ok, the rest sounds like an epic checklist, and then I think I should probably start a new chat?

## Authorization

The user asked for an epic checklist on 2026-12-26 (19:56 America/New_York, 00:56 UTC), right after the `pollinator_plants` one-shot. "The rest" means the remaining ideas from this session: the Service train sowing the verges, animal homes and moving animals, the weekly standup space, drones, snow, and the reduced-motion study. Railspike writes an epic checklist as a documentation-only one-shot.

## Outcome and work type

Documentation only. Allowed files:

- `docs/plans/town_life_checklist.md` (new).
- This record.
- `docs/plans/README.md` (index entries).
- A back-link line in the `wildlife_meadows` Step 1 and `pollinator_plants` records. These are link repairs, not substantive changes.

A reader in a new chat opens the checklist, reads Resume here, and knows the next item, its step and what it waits on. No application files change.

## Approach and risks

- Follow Railspike's epic checklist template. Number the items once and never renumber.
- Risk: the checklist reads as approval. Mitigation: say plainly that it approves nothing, and give each item only a mode lean.
- Risk: the user's own decisions get lost between chats. Mitigation: record them, with the user's words, under Decisions so far.

## Reuse decisions

Reuse Railspike's epic checklist template (`docs/railspike/docs/workflow/epic_checklist.md`). Reuse the existing plans index. No other documents describe these ideas yet.

## Completion conditions

- The checklist exists, with Resume here first, and items, decisions and open questions from this session.
- Links between the checklist, the plans index and the two existing cycles work in both directions.
- `git diff --check` is clean, and only the allowed files change.
- Handoff: the branch is pushed with a PR, and the user gets a handoff prompt for the new chat.

## Concepts touched

None. Each item names its own concepts when it starts.

## Verification and recovery plan

Check the links, the file scope and `git diff --check`. Runtime checks are not applicable, since no application file changes.

## Starting revisions and branch

- Base: `main` at `06e2a43`.
- Branch: `docs/town_life_epic`.
- Planning commit: `f5068c4` ("town_life_epic one-shot plan"), confirmed before the checklist was written.

## Dated execution history

- 2026-12-26: plan written and committed (`f5068c4`).
- 2026-12-26: wrote `docs/plans/town_life_checklist.md` with nine items, the user's decisions in their own words, four open questions and a reuse inventory.
- 2026-12-26: added the checklist link to the `wildlife_meadows` Step 1 (a link line only).
- 2026-12-26: the `pollinator_plants` record lives on `feat/pollinator_plants` (PR #1), not on this branch, so its back-link waits for that merge. The checklist links to it already.

## Outcome

The checklist exists. Resume here names item 2, `wildlife_meadows`: its Step 1 needs a revision to drop the meadows item 1 built, then "Approved Step 1".

## Verification

- Links: the checklist's links to the index, the `wildlife_meadows` Step 1 and PR #1 resolve. The link to the `pollinator_plants` record resolves once PR #1 merges. Passed, with that one pending.
- File scope: only the allowed documentation files changed. Passed.
- `git diff --check`: clean. Passed.
- Runtime checks: not applicable; no application file changed.

## Final review

The diff holds the checklist, this record, the index entry and one link line in the `wildlife_meadows` Step 1. The index on this branch lacks the `pollinator_plants` entry from PR #1, so merging the second PR may need a one-line conflict fix in `docs/plans/README.md`.

## Commit, merge and publication status

- Completion commit: pending at the time of writing; see the PR.
- Merge: awaiting the user's review.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*
