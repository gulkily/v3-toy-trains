Cycle: clear_signs; Mode: one-shot; Record/index: [this record](./clear_signs_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 25
Debug mode: disabled
Status: plan written 2026-12-28; next: build

## Original request

2026-12-28: "whenever we are choosing a scene with a station sign with writing, we should try to to position it so that the sign is not partially obstructed by another object."

## Authorization

The request above: build, push and open a PR. Merging stays with Ilya.

## What was found

In half an hour of Watch at 1280 by 800, 88 scenes showed a station name large enough to read, and something fixed covered part of it in 73. Mostly it is the station's own roof: the name hangs under the eaves, so any camera above it loses the top third, the station portraits included. Trees, poles and buildings do the rest.

## Outcome and approach

- **The signs move** from the wall to the edge of the roof, front and back, where nothing of the station's own can cover them.
- **The camera avoids the rest.** When Follow and Watch compare camera places, one where a readable station name is partly covered, or cut by the edge of the picture, scores much lower. A name that is fully hidden or too small to read doesn't count.
- The fixed views that show a station name are checked one by one.
- A passing train may still cross in front of a name for a moment. That is the action.

Risks: no good place exists for some scenes (it then takes the best there is); choosing takes longer. Storage changes: none.

## Verification plan

The measurement above, before and after, at both sizes; pictures of every station; time per choice; an hour of driving identical to `main`.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
