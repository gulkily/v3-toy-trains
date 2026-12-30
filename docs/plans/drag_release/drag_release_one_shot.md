Cycle: drag_release; Mode: one-shot; Record/index: [this record](./drag_release_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: built 2026-12-30 on `fix/drag_release`; next permitted action: Ilya reviews and merges

## Original request

2026-12-30, Ilya in chat: "i'm having a very frustrating issue with rotating in trains, where when i find the angle and let go of the mouse button, it jolts to the side. please one-shot it right now to a pr, if you can."

## Authorization

The request above. Build, push and open a PR. Merging stays with Ilya.

## Outcome

- **A view that is let go stays where it is.** Drag to an angle, stop or slow the pointer, release: the view does not turn any further.
- **A flick still coasts.** A release while the pointer moves fast turns the view a little further and eases out, as it does today.

Not included: panning, zooming, tilt, the keyboard, the cab view's own look-around, Watch.

## Approach and risks

The cause, read in `index.html` before the plan: every pointer move sets `spin` to that one move's turn. Nothing lowers `spin` while the button is down. On release the frame loop adds `spin` to the angle and multiplies it by .92 each frame, which adds up to about 12 times the last move. A last move of 3 pixels turns the view about 13 degrees. Holding still before the release does not help, because the last move's value is kept.

The fix: the pressed pointer keeps its own speed in pixels per millisecond, from the events' time stamps. `spin` is set only at release, and only when the pointer was still moving in the last 50 ms and faster than 0.3 pixels per millisecond. Otherwise `spin` is 0.

- **Feel of the flick changes.** The coast now comes from speed, not from one event's size, so it no longer depends on how often the mouse reports. Limit it so a hard flick cannot whirl the town.
- **Taps.** A tap already sets `spin` to 0 and must still pick trains, plaques and switches.
- **The repeatable hour.** The hour has no pointer input, so its fingerprints must not change.

## Reuse decisions

`spin`, the decay in the frame loop, the `pts` pointer records and `release()` are used as they are. No new helper. The probe (`window.trainProbe`) gains the view's angle so a test can read it.

## Completion conditions

Open the page, drag the overview round, stop, let go: the angle at release is the angle one second later. Flick and let go: the view coasts and stops. A tap on a train still follows it.

Concepts touched: none recorded in this repo.

## Verification and recovery plan

A Playwright script, `tools/drag.py`, with real mouse events on the drawn page: slow drag and release; drag, hold, release; fast flick; tap. Each compares the angle at release with the angle one second later. The same script on `main` must show the jolt. `tools/hour.py` for 5 minutes, before and after: same last fingerprint. README line on dragging updated if the behavior it describes changes.

Starting revision: `5e332fc` on `main`. Planning commit: `3b86aa7`.

## Dated execution history

2026-12-30:

- **New request, while building.** Ilya in chat: "the rotation is horribly disorienting, and the under-table mode makes it worse, please also get rid of under-table mode for now." Accepted into this cycle on that instruction. It is an addition, not a correction.
- Built the release fix as planned in `index.html`: each pressed pointer keeps `t` and `vx`; the move handler no longer sets `spin`; `release()` sets it only for a flick (`FLICK_MS`, `FLICK_MIN`, `FLICK_MOST`).
- **Change to the plan:** the flick's coast is limited to about half a radian (28 degrees). Before, a fast release turned the view up to 128 degrees. Ilya called the turning disorienting, so the limit is low.
- **Under the tables is off**, behind one switch, `UNDERS = false`, next to `CABS`, which does the same for the cab views. Dragging up stops at the tabletop. "Under the tables" is no longer in the list of views. A visit that was kept under the tables opens above them. Nothing under the tables was deleted, so `UNDERS = true` brings it all back.
- The probe gained `az` and `pol` for the test. The hour's fingerprints do not use them.
- **New tool, `tools/drag.py`.** `tools/hour.py` replaces the page's clock, and this test needs real time between mouse events, so it is its own short script. It draws nothing: this machine draws 3 frames a second, too slow for a flick.
- README: the dragging line and the list of views.

## Outcome

Delivered: a view that is let go stays where it is; a quick flick coasts on a little; no view from under the tables for now.

Not done: the cab view's look-around, panning, zooming and Watch are unchanged. The coast still eases out per frame, so it is shorter on a 120 Hz screen.

## Verification

`python3 tools/drag.py`, real mouse events, the angle at release against the angle one second later:

| Case | `main` | This branch |
| --- | --- | --- |
| slow drag, let go | turns 0.22 rad more (13 degrees) | 0 |
| fast drag, stop for 250 ms, let go | turns 2.23 rad more (128 degrees) | 0 |
| flick | 2.23 rad | 0.50 rad |
| tap | 0 | 0 |
| drag up past the tabletop | goes under the tables | stays above |

- `python3 tools/hour.py --minutes 5`, `main` against this branch: identical, 15 scenes, 150 events, last fingerprint `d3e297ec4ad5`.
- A kept visit edited to be under the tables: opens as "Overview", tilt 1.42, no page errors.
- No page errors in any run.
- Not checked: a real mouse, a trackpad or a phone; the drawn picture (the test draws nothing); v3 hosting (nothing in the pack's contract changed).

## Final review

Diff read: `index.html`, `tools/drag.py`, `README.md`, this record and the index. The second request is recorded above with its authorization. No other change.

Commit status: completion commit `c915f74`; not merged.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
