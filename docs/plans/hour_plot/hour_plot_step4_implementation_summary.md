> **Feature plan:** [Step 1](./hour_plot_step1_solution_assessment.md) · [Step 2](./hour_plot_step2_feature_description.md) · [Step 3](./hour_plot_step3_development_plan.md) · [Step 4](./hour_plot_step4_implementation_summary.md)

Debug mode: disabled

Status: built 2026-12-30 on `claude/project-thread-sg3zjh`; pull request open, awaiting merge

Step 3 approval: commit `89bb81a`. Approved earlier: Step 1 in `ab4cd10`, Step 2 in `57fa7d2`.

All simulated hours are played with `tools/hour.py`, whose Playwright calls were passed to the container's Node Playwright.

## Stage 1 - Worn track slows the passenger trains

- Changes:
  - `DAY` and `ROUGH` near `SEED`. A passenger train on track over 85% worn runs at half its speed until the track is better than 70%. Its status says "slow over worn track". Not while Park all is on.
  - `paceOf` gives a train's speed with nothing in its way; `drive` and the look ahead (`trainAheadPath`) both use it.
  - `trainProbe` reports each line's wear, the works train's job and which trains are slowed. `tools/hour.py` prints the turning points, fails with `--day` if one is missing, and turns parts off with `--off`.
  - Not in the plan: a test may set `window.trainDay` to turn a part off, as it may set the seed.
- Verification:
  - `slow` off, 60 minutes: the same 1,838 events and 226 scenes as `main`.
  - On: Green is slow from 24:50 to 28:52, at both sizes. Two sizes, same trains.
  - Three hours each at 45, 70 and 100 km/h, and one hour each with Park all, Stops off and AI off: no signal faults, nobody stuck. The longest wait of any vehicle is 52 s, 33 s and 28 s.
- Notes:
  - At 70 and at 100 km/h one red signal was passed in three hours, because it turned red too late to stop for. The rules allow that.

## Stage 2 - The works train learns

- Changes: once a passenger train has been slowed on a line, that line's wear counts twice when the works train picks its next job (`learned`, `learn`, `jobScore`). Kept between visits; Start over forgets it. The crossovers between the loops belong to no line.
- Verification: in the first hour Green is slow in one stretch only, 24:50 to 28:52. Without the lesson it happens again at 49:58. The three-hour run is under Stage 3.

## Stage 3 - The evening, and a visitor's hand

- Changes:
  - `day`, `stepDay`, `startDay`, `endDay` and `EVENING`. At 57:00 everyone is called home as Park all does, and the pickup stays where it next parks. When all are in, the town stands still for a minute, and then the trains set out.
  - Speed, stops, switches, the automatic dispatcher and Park all end the day. In the evening they also let the trains out, except Park all, which leaves them in. Pressing Run while the trains are already running changes nothing, so it doesn't end the day.
  - A layout kept in the evening opens with the trains let out.
  - `tools/hour.py` also writes each line's wear, once a minute.
- Verification:
  - Called home 57:00, all home 59:10, setting out 60:13.
  - `evening` off: identical to Stage 2, 60 fingerprints. `slow`, `lesson` and `evening` all off: the same trains and scenes as `main`.
  - With the evening moved to two minutes in a copy: each of the six controls pressed before the evening, on the way home and in the still minute; a reload on the way home, in the still minute and after it; Start over and Pause in the still minute. The trains were never left parked unless Park all was pressed.
  - Three hours at 45 km/h with the day on: no signal faults.

## Stage 4 - Watch shows the turning points

- Changes: `moment` says which turning point is due and `tell` gives it one or two scenes; `nextUp` asks it first. In order: the works train going in to rest, the finished town, the worn loop from above, Green crawling, the works train mending, Green at speed again. A due moment may end another scene after 15 seconds.
- Verification: every one is filmed at 1280 by 800 and at 390 by 844, in that order, and the dark track comes before the slow train. Pictures looked at one by one. The trains do the same as in Stage 3.
- Notes: on a computer the worn ballast is clearly darker than the clean outer loop when the two are side by side, but it is a quiet difference. Ilya judges whether it is enough.

## Stage 5 - The evening and the last scene

- Changes: in the evening Watch goes to whichever train is nearest the depot. Once all are in, `toStill` flies slowly up to the whole town. That picture is held through the still minute and for 14 seconds after the trains are let out.
- Verification: at both sizes, the three trains are each filmed coming home, and the last scene runs from 59:13 to 60:27.

## Stage 6 - Checks and documents

![Nine turning points of the day](./hour_plot_turning_points.png)

- Changes:
  - Two corrections to the evening: the last flight starts as soon as the last train stands, where before Watch could show another place for a second or two first, and it is a flight at every size.
  - `docs/concepts/README.md` (new entry The first day; Track wear, Works train jobs, Watch and Repeatable runs corrected), `README.md`, a chapter in `TOWN.md`, and the indexes.
- Verification, on the finished page unless noted:

| Check | Result |
| --- | --- |
| 64 minutes at 1280 by 800 and at 390 by 844 | every turning point happens in order and is filmed; no signal faults, no page errors |
| Twice, at both sizes | identical |
| With uneven frame times, and after Start over (before the two corrections) | identical |
| All four constants off, 60 minutes | the same trains and scenes as `main` |
| `scenes` off | the trains do the same |
| Three hours at 45 (Stage 3's page), 70 and 100 km/h | no signal faults, nobody stuck |
| One hour each with Park all, Stops off and AI off (before the two corrections) | no signal faults, nobody stuck |
| Each line's wear over three hours, with and without the lesson | no other line passes 70% on average at any minute, so none is neglected |
| A layout kept by `main` at 400 s | opens and runs on, without a day |
| Reduced motion | opens paused; the last scene is a cut, not a flight |
| Changing the view, and coming back to Watch in the still minute | the day goes on, and Watch shows the whole town |
| `tools/selfhold.py`, `./v3 toys check` | pass |

- Times: rest at 18:38; Green slow from 24:50 to 28:52; called home 57:00; all home 59:10; setting out 60:13, all moving by 60:25.
- Notes:
  - Green misses one connection at Hillside Halt, not several, as Step 2 already says.
  - Not seen on a real screen or phone. Whether the story is clear without words is for Ilya to judge.

## Merged with `main`, 2026-12-30

`main` had gained PR #38 (drag_release). The plans index and the `trainProbe` line conflicted; both sides are kept. On the merged page, 64 minutes at both sizes and the hour with all four constants off are identical to the runs above.

*— Claude · 2026-12-30 UTC · Model: claude-opus-5-6*
