Cycle: clear_signs; Mode: one-shot; Record/index: [this record](./clear_signs_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 25
Debug mode: disabled
Status: built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "whenever we are choosing a scene with a station sign with writing, we should try to to position it so that the sign is not partially obstructed by another object."

Added while it was being built, 2026-12-28: "can we please make the scenes longer, where there is an opportunity? for example, if there is a scene of the green train going around the bend, stopping at a station, then starting again and going out of the scene, that scene could last the whole time, even if it's 1 minute"

## Authorization

The requests above: build, push and open a PR. Merging stays with Ilya.

## What was found

In half an hour of Watch at 1280 by 800, 88 scenes showed a station name large enough to read, and something fixed covered part of it in 73. Mostly it is the station's own roof: the name hangs under the eaves, so any camera above it loses the top third, the station portraits included. Trees, poles and buildings do the rest.

## Outcome and approach

- **The signs move** from the wall to the edge of the roof, front and back, where nothing of the station's own can cover them.
- **The camera avoids the rest.** When Follow and Watch compare camera places, one where a readable station name is partly covered, or cut by the edge of the picture, scores much lower. A name that is fully hidden or too small to read doesn't count.
- The fixed views that show a station name are checked one by one.
- A passing train may still cross in front of a name for a moment. That is the action.

- **Longer scenes.** A scene ends when its vehicle leaves the picture, not on a timer, up to a minute. Places where the vehicle stays in the picture longer score higher, and framings that hold 25 or 45 seconds of its way are tried where that way stays compact. A stop at a station no longer ends a scene; the train setting off again is part of it. After 20 seconds on one vehicle, Watch goes to something else next.

Risks: no good place exists for some scenes (it then takes the best there is); choosing takes longer. Storage changes: none.

## Verification plan

The measurement above, before and after, at both sizes; pictures of every station; time per choice; an hour of driving identical to `main`.

## Built and checked

| Half an hour of Watch | Computer, before | Computer, now | Phone, before | Phone, now |
| --- | --- | --- | --- | --- |
| Scenes with a readable station name | 88 | 46 | 65 | 47 |
| Partly covered by something fixed | 73 | 4 | 49 | 2 |

| An hour of Watch | Before | Computer, now | Phone, now |
| --- | --- | --- | --- |
| Scenes | about 350 | 208 | 206 |
| Longest scene | 15 s | 60 s | 60 s |
| Scenes over 20 s / over 40 s | 0 / 0 | 39 / 12 | 42 / 15 |
| Something moving, outside peaceful scenes | 96% | 92% | 93% |

- The "now" figures count thin wires more strictly than the "before" ones.
- The pauses that remain are mostly station stops, which are now part of the scene.
- Each station portrait picks the first of a few angles where its name is clear. All five were looked at, at both sizes. East End is seen from the other side: the Depot's roof filled half of the old picture.
- Choosing a scene takes about 2 milliseconds, and 10 to 50 at worst.
- An hour of driving is identical to `main`. The opening, Start over, a kept layout and reduced motion still work.

Limits: with fewer, longer scenes, Watch films fewer high moments: 28 an hour on a computer (36 before) and 21 on a phone (39 before). A passing train still crosses a name now and then. Not tried on a real phone.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
