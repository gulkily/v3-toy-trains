Cycle: follow_view_fixes; Mode: one-shot; Record/index: [this record](./follow_view_fixes_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 15
Debug mode: disabled
Status: planned 2026-12-26; next: build

## Original request

2026-12-26, found while testing: "the follow mode for vehicles is very jerky, please calm it down" and "when i switched to follow the truck by clicking on it, the selector in the panel didn't change".

## Authorization

2026-12-26: Claude asked "Want me to start item 15 as a one-shot, with the README fix included, and open a PR?" Ilya: "yes, please update the readme as one-shot." Claude read the "yes" as covering item 15 too, and keeps it in its own PR in case only the README was meant. Merging stays with Ilya.

## Outcome

- The Follow camera turns smoothly behind every vehicle, without sudden starts and stops.
- Tapping a vehicle, and tapping it again to ride in its cab, updates the view selector.
- The cab views, the other views and everything the vehicles do stay the same.

## What is wrong

- **Jerk.** The camera hangs well behind the vehicle and swings to match its direction. It eases towards that direction in one step, so a sudden turn starts the swing at full speed at once. Measured at 60 frames a second: the camera's turning speed jumped by up to 152 degrees a second between two frames with the pickup, and 2.5 with the trains.
- **Selector.** `rideOn` refreshes the selector before it changes the mode, and doesn't refresh it at all on the second tap.

## Approach, reuse and risks

- Ease the direction in two steps, each slower than today's one (`lerpAngle`, used as now). The camera then speeds up and slows down gradually.
- Refresh the selector after the mode changes, with the existing `syncRide`.
- Risk: the camera falls too far behind on long bends. Check: measure how far, at normal and top speed.
- Risk: the vehicle leaves the picture. The camera's aim is not changed. Check: the vehicle's place on screen.

Concepts touched: none.

## Verification plan

The camera's turning speed and its jumps, before and after, for all four vehicles, at even and uneven frame rates; the lag; taps on a train and on the pickup; stepping views with the arrows; a kept Follow view reopened; an hour's events identical to `main`. A real phone is left to Ilya.

Base: `docs/readme-install`, on `main` at `df77330`. Planning commit: pending.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
