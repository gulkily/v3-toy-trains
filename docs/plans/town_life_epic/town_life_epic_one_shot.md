Cycle: town_life_epic; Mode: one-shot (documentation only); Record/index: [this record](./town_life_epic_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: plan written 2026-12-26; writing the checklist; next permitted action: write `docs/plans/town_life_checklist.md`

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
- Planning commit: pending.

## Dated execution history

- 2026-12-26: plan written.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*
