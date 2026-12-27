Cycle: fox; Mode: one-shot; Record/index: [this record](./fox_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 19
Debug mode: disabled
Status: plan written 2026-12-27; next: build

## Original request

2026-12-27: "can we please add one animal(s) before ranger_truck"

## Authorization

The request above, read the way the church request was: choose the animal, build it, push and open a PR. Merging stays with Ilya. The choice of a fox is Claude's.

## Outcome

A fox lives in the den in the Lake Board woods. Every couple of minutes it comes out, trots round the clearing, stops here and there, watches the trains on the lake line, and goes home. A view of its own makes it easy to find.

## Why the fox

- Its den is already there, and nobody has seen it.
- It is out by day, so it needs neither day and night (item 3) nor anything else.
- It lives beside the ranger's cabin, where item 14 starts.

Also considered: swallows (seen from further off, but they need three nest sites to look right), the hedgehog and the owl (out at night), more ducks (there are two already).

## Approach, reuse and risks

- The fox's place and pose come only from the layout's clock. So it stops with Pause and comes back where it was after a reload, and nothing new is stored.
- Its walk is one closed curve that starts and ends in the den, on the lake line's near side. It never crosses the track or a road.
- When the clock is at zero it sits outside the den, so someone who has motion switched off sees it too.
- Reuses the den (`HOMES_AT.fox`), `homeAt`, `put`, `box`, `mat` and `spotView`. The ducks swim by the wall clock, which doesn't pause; that pattern is not copied.
- Risk: it walks through a tree, the cabin or the track. Check: measure the whole walk against all of them.
- Risk: the trains drive differently. Check: the kept layout after a simulated run, against `main`.
- Risk: its feet slide. Check: legs move with the distance walked, not with time.

Concepts touched: animal homes (changed: the fox now uses its den).

Storage changes: none.

## Verification plan

The checks above; close screenshots of each stop, the den and the walk; the new view at desktop and phone size; Pause, reload and Start over; every view reached with the arrows; frame time.

Not included: other animals, reacting to the pickup or the ranger, crossing the line, sound, night habits, tapping the fox.

Base: `main` at `c76e4c9`. Planning commit: pending.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
