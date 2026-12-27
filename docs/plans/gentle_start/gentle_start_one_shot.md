Cycle: gentle_start; Mode: one-shot; Record/index: [this record](./gentle_start_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 20
Debug mode: disabled
Status: plan written 2026-12-27; next: build

## Original request

2026-12-27: "the time=0 starting point, can you please make it start as if we had just run park all and just switched it to run. let the map come to life gradually."

## Authorization

The request above: build, push and open a PR. Merging stays with Ilya.

## Outcome

A first visit, and Start over, open with every train on its own depot road and Run just pressed. The gates open, Green leaves, the others follow one at a time, and the rest of the town wakes up after them. This replaces the trains already being out on the line (PR #13); the page still opens in Run, so nobody has to find the button.

## Approach, reuse and risks

- The page sets itself up in Park all, with the code that is already there, and then calls `togglePark`, the same function the Run button uses. No second way to release trains.
- The fox starts in its den and comes out after the trains have left, instead of sitting outside at the start.
- A kept layout is untouched: it still opens where it was left.
- Risk: trains released together from the depot block each other. Check: many simulated hours from this start.
- Risk: the opening looks empty for too long. Check: when each thing first moves, and pictures of the first two minutes.
- Risk: someone with motion switched off sees a still depot, and no fox. Accepted: they press Play, as before.

Concepts touched: animal homes (the fox's first outing). Storage changes: none.

## Verification plan

The checks above; the start compared with really parking and pressing Run; Start over; a kept layout; desktop and phone pictures.

Not included: changes to Park all, Run or the timetable.

Base: `main` at `ee1cd5e`. Planning commit: pending.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
