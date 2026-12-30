> **Feature plan:** [Step 1](./hour_plot_step1_solution_assessment.md) · [Step 2](./hour_plot_step2_feature_description.md) · [Step 3](./hour_plot_step3_development_plan.md) · [Step 4](./hour_plot_step4_implementation_summary.md)

Debug mode: disabled

Status: being built on `claude/project-thread-sg3zjh`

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
