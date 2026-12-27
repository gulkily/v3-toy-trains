Cycle: gentle_start; Mode: one-shot; Record/index: [this record](./gentle_start_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 20
Debug mode: disabled
Status: built and checked 2026-12-27; next: Ilya reviews and merges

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

Base: `main` at `ee1cd5e`. Planning commit: `d2a09fe`.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*

## Built and checked

Built in `2073831` as planned.

- The opening, in seconds: Green leaves at 1, Red and the pickup at 6, Service at 11; the fox comes out at 25; Green reaches the main table at 29 and Red at 31; both make their first station stop by 44.
- The trains and switches are exactly as after pressing Park all and then Run.
- Eight simulated hours from this start: no jam. The longest standstill outside the depot rest was 49 seconds (Service).
- Start over goes back to the same opening. A layout kept on the older page opens where it was left.
- Looked at on a desktop and at an upright phone size over the first minute. No page errors.

Limits: at 1280 pixels wide the signal box covers part of the depot, so the first departure shows a few seconds late. With reduced motion the page opens paused, with the trains in the depot and the fox in its den. Not tried on a real phone.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
