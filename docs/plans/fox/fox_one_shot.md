Cycle: fox; Mode: one-shot; Record/index: [this record](./fox_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 19
Debug mode: disabled
Status: built and checked 2026-12-27; merged 2026-12-27 in PR #17. Its start outside the den was changed by [gentle_start](../gentle_start/gentle_start_one_shot.md)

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

Base: `main` at `c76e4c9`. Planning commit: `b84dc89`.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*

## Built and checked

Built in `23f2b34` as planned. One round takes about two minutes, 35 seconds of it in the den. The stops: outside the den, by the lake line, a sniff, a leap on something in the grass, and a look at the ranger's cabin.

- The walk keeps 1.0 from the track, 4.1 from any road, 1.8 from the middle of the cabin and .46 from the nearest tree's branches.
- After a simulated hour the trains, pickup, signals, track and flowers are exactly as on `main`. The only difference is the random sway of the cars, which also differs between two runs of `main`.
- Every other object is where it was.
- Pause stops the fox, a reload brings it back in place, and Start over puts it outside the den. A layout kept on `main` opens normally.
- The arrows reach all 25 views. "The Fox" was looked at on a desktop and at an upright phone size.
- Frame time is the same as `main` within the spread of the test (two runs each, software drawing); 19 more draw calls on 1,672.
- Close screenshots of each stop, the leap and the den. No page errors.

Corrected along the way: its head came through the roof of the den, so it now ducks at the entrance; and the first camera angle hid it behind a tree and the signal box.

Limits: on an upright phone the view shows the den and the lake line, but not the far side of the walk. Not tried on a real phone. `./v3 toys check` was not run.

*— Claude · 2026-12-27 UTC · Model: claude-opus-5-6*
