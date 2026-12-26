Cycle: road_ends; Mode: one-shot; Record/index: [this record](./road_ends_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 13
Debug mode: disabled
Status: built and checked 2026-12-26 on `feat/road-ends`; next: Ilya reviews and merges the PR

## Original request

2026-12-26: at the Hill House "we can make do without a parking space there ... the truck can just like pull all the way up to the entrance and the road will just end there, and then it can back out to get out, and then there can be a little turnaround for it, or it can just turn around on the grass". The Depot Hall's parking lot "a little more like naturally shaped ... it has a lot of sharp corners, maybe at the entrance if it could be more smooth. I guess you can leave everything else as is."

## Authorization

2026-12-26: "Yes, please start on the one-shots" (items 13 and 10). Build, push and open PRs; merging stays with Ilya.

## Outcome

- The dirt road ends at the Hill House door. The pickup pulls up nose first, waits, backs out onto the grass, and drives off. A faint worn patch shows where it turns. The car park across the inner line and its level crossing are gone.
- The Depot Hall's car park has rounded sides and a flared entrance, with the same two bays.
- Trees, signals, other roads and the trains' behaviour stay the same.

## Approach, reuse and risks

- `ROADS.hill` gets a new end; `PADS.hill` becomes a stop at a door, with its own way in and out built from the pickup's existing `path()` moves.
- One new helper, a flat patch with a smooth outline, for the lot, the door's apron and the worn grass.
- Risk: a contact wire mast stands 1.3 from the door. The pickup must clear it, the portal and passing trains. Check: measured clearances along the whole manoeuvre.
- Risk: scenery is placed by chance around roads, so a changed road could move every tree. Mitigation: the old road's ground stays reserved. Check: compare tree and signal positions.
- Risk: a kept layout (PR #6) puts the pickup at a distance along a road that has changed. Mitigation: the kept text names the roads; when they differ, only the pickup starts again, at the Hill House.

## Verification plan

Clearances; trees and signals before and after; a 60-minute run with no errors, no train and pickup contact, and every pickup stop reached; reopening an old and a new kept layout; close screenshots.

Base: `feat/keep-state` (PR #6), on `main` at `80bdeb4`. Planning commit: `fa9f8d1`.

## Built and checked

- The first version brushed the wire mast behind the pickup by under a hundredth of a unit. It now stands turned about 15 degrees away from it, and clears the mast by 0.14, the door by 0.04 and the rails by 0.77.
- All 140 trees and 27 signals are where they were.
- A simulated hour: 41 trips, every stop reached 10 or 11 times, no errors. The closest a train came to the pickup was 1.21, against 1.13 on the old roads; the longest wait was 23 seconds (22 before).
- A layout kept before this change opens with the trains where they were and the pickup at the Hill House. Eight layouts kept after it went on exactly like an unbroken run.
- Close screenshots of both places. Not checked: a real phone.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
