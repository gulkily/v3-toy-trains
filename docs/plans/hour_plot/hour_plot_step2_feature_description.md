> **Feature plan:** [Step 1](./hour_plot_step1_solution_assessment.md) · [Step 2](./hour_plot_step2_feature_description.md) · Step 3 · [Step 4](./hour_plot_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-30; approved 2026-12-30 by Ilya on a decision card ("Approve Step 2")

Step 1 approval: commit `ab4cd10`, Option B. The three questions keep their assumed answers: no words on screen, one day for every first visit, no darkness.

## Problem

The first hour has no plot that a visitor can see. The works train's story is in it, but it changes nothing for the other trains, Watch doesn't show it, and the hour has no end.

## The day

| Part | When, about | What a visitor sees |
| --- | --- | --- |
| Morning | 0 to 18 min | A half-worn town with bare verges. The works train sets out, and flowers follow. |
| Good repair | 19 min | The works train goes home to rest, in a town that looks finished. |
| Trouble | 25 to 30 min | The inner loop has worn out. Green crawls round it and misses Red at Hillside Halt. The works train comes and mends it. |
| Afternoon | 30 to 57 min | Green is back at full speed. Trains meet and pass, in full flower. |
| Evening | 57 to 60 min | The trains come home one by one. Last, the whole town, still. |

After about a minute the trains set out again, and the town runs on as it does today, with no second evening.

## What a trial showed

Played in a copy, with passenger trains at half speed on track more than 85% worn, and Park all pressed at 57:00. One hour, no signal faults.

- The trouble comes by itself. Green is slow from minute 25 to 29, then the works train clears it.
- **Only Green is slowed.** Red doesn't use the inner loop then, so Red is never late itself.
- **One connection is clearly missed**, at about minute 27. Step 1 expected several.
- The trouble comes back at minutes 51 and 52.
- Everyone is home 2 min 9 s after being called.
- Starting at 95% worn makes both passenger trains crawl for most of the first six minutes. So the morning starts half worn, as today.

## User stories

- As a visitor, I want the hour to build up, go wrong and end so that I have a reason to keep watching.
- As a visitor, I want to see why Green is slow so that the works train's return means something.
- As a visitor, I want to take the controls at any time so that it is still a toy.
- As Ilya, I want the same day every time so that I can film it.

## Core requirements

1. **Worn track slows passenger trains.** This holds always, in kept layouts too. The status says why. The works train and the pickup are not slowed.
2. **Watch shows the turning points.** It is there for the first rest, the worn loop, Green crawling, the works train's return and the homecoming. Between them it chooses as it does now.
3. **The trouble comes once.** The return at minute 51 is removed or made too small to notice.
4. **The day ends.** The trains come home, the last scene holds the whole town still, and then they set out again.
5. **A visitor's hand wins.** Changing how the trains run (speed, stops, switches, Park all) ends the day, and there is no evening. Changing only the view leaves Watch, and the day goes on.

## Delivery scope

Application change: `index.html`, `tools/hour.py`, the concepts below, `README.md`, `TOWN.md` (one short chapter), and this cycle's plans and indexes.

Not included: words on screen, sound, darkness, figures, other days, and updating the live page.

## Completion boundary

- **Normal entry:** a first visit, or Start over, left in Watch for an hour.
- **Coming back to a kept layout:** it opens where it was left and runs as today, without an evening.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Known user and environment

Ilya, on a computer and an iPhone SE. Ilya presses Start over and leaves it in Watch. If a turning point is missed, the time on the clock is enough to replay it. Simulated hours are evidence for the trains and the choice of scenes, not for how it feels on a real screen.

## Risks

- **Slow trains jam the line.** Check first, before any filming is built: many hours at 45, 70 and 100 km/h. Mitigation: a milder slowdown.
- **The trouble moves or disappears** when anything about the trains changes later. Mitigation: `tools/hour.py` reports whether each turning point happened, and when.
- **Nobody understands it without words.** Mitigation: Watch shows the dark track before it shows the slow train. Ilya judges this from a set of pictures before the pull request.
- **The evening traps someone** who is only looking on. Mitigation: requirements 4 and 5.

## Shared component inventory

All in `index.html`, all extended, nothing parallel: `wearOf` and `drive` for the slowdown, `stories` and `nextUp` for Watch, `JOBS` and `nextJob` for the works train, the Park all behavior for the homecoming, `begin` for the start of the day, `trainProbe` for the checks.

## Concepts touched

Track wear, Works train jobs, Watch, The depot and Repeatable runs: changed. New entry: The first day.

## Success criteria

- In the simulated hour, all five parts happen in order, at computer and phone size, and each turning point is in the picture.
- Two runs are identical, and so is the hour after Start over.
- Three hours at each of the three speeds, and with Park all, Stops off and AI off: no signal faults and no train stuck.
- All trains are under the roof by 60:00, and all are out again within three minutes after that.

*— Claude · 2026-12-30 UTC · Model: claude-opus-5-6*
