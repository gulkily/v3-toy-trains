> **Feature plan:** [Step 1](./signal_blocks_step1_solution_assessment.md) · [Step 2](./signal_blocks_step2_feature_description.md) · [Step 3](./signal_blocks_step3_development_plan.md) · [Step 4](./signal_blocks_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-29; approved 2026-12-29 by Ilya ("approved step 2")

Step 1 approval: commit `613f5fe`, Option A with the review revisions. The three questions keep their assumed answers.

## Problem

A signal turns green while the pickup is still on the rails at a level crossing, and trains stand with their nose past a red post. The pickup's beacon also keeps flashing after its first lap.

## User stories

- As a visitor, I want the signal behind the pickup to stay red until the pickup is off the crossing so that the signals look honest.
- As a visitor, I want a train to stop with its nose before a red post so that a red signal reads as obeyed.
- As a visitor, I want a signal to turn red when a train's nose passes it so that the lamp matches what I see.
- As a visitor, I want the pickup's beacon to flash only on the rails so that it means something.
- As Ilya, I want the trains to keep running as they do now so that the fix causes no jam.

## Core requirements

1. **The pickup holds its signal.** From the moment the pickup's body is on a crossing until its rear bumper is off the planks, the signal that protects the crossing stays red. This holds when the pickup leaves a lap and when it only drives across.
2. **Nose before the post.** A train, and the pickup on a lap, stops for a red signal with a gap of about 0.3 between its nose and the post.
3. **One point for every signal rule.** Stopping, "has passed the signal" and each vehicle's own search for red signals all measure from the nose. A vehicle never obeys a signal that its own nose has passed.
4. **Lamps change at once on two events.** A lamp check runs when a nose passes a post and when the pickup joins or leaves the rails. The check that runs a few times a second stays for everything else. No check runs on every step.
5. **The beacon tells the truth.** The pickup counts as "on the rails" only during a rail move. The beacon, the dashboard rail lamp, the Pickup row's colour and the steering follow that.

Block lengths, the number of signals (33), `SAFE_GAP`, the join rules, the lamps' look and all trees stay as they are.

## Delivery scope

Application change:

- `index.html`.
- `docs/concepts/README.md`: the entries below.
- This cycle's plans and the index.

Not included: signal-to-signal blocks, the three missing inner-loop signals, braking on yellow (Step 1, Options B and C), and updating the live page.

## Completion boundary

- **Normal entry:** open the page and watch the pickup finish a lap of the inner loop at its crossing. The signal behind it stays red until the pickup is on the road.
- **Coming back to a kept layout:** the layout opens as it was left. A train kept with its nose past a red post moves on, because that signal is behind its nose. A pickup kept as "on the rails" while on a road corrects itself on the first step. The 33 kept lamps still fit.
- **Start over:** works as today.
- **Release:** a PR for Ilya to merge. Ilya then runs `git pull` on the server.

## Known user and environment

Ilya saw the fault on his Windows computer, in six screenshots of the inner-loop crossing. He checks the fix there: open the page, wait for the pickup to finish a lap, and watch the signal. If it still turns green early, he sends a screenshot. The headless runs below are evidence for the rules, not for his screen.

## Risks

- **A train holds itself.** Impact: a train that stands with its nose past a post waits for good, and the line jams. Check first: a test that stops a train in that position at a station, a join and an arm stop. Mitigation: requirement 3, tested by name before any other change.
- **Trains stand about 0.5 further back.** Impact: a waiting train may foul a join or a switch behind it. Check first: list every signal with a join or switch within one train length behind it. Mitigation: move the stop point, not the post; if a place still fouls, name it in Step 3.
- **The first hour changes.** Impact: the old fingerprints from `tools/hour.py` no longer match. Check first: two runs of the new page match each other. Mitigation: record the new hour.
- **Extra lamp checks cost time on phones.** Impact: slower frames. Check first: count the checks in a simulated hour. Mitigation: events only, as in requirement 4.

## Shared component inventory

All in `index.html`.

- Lamp check (`trainAhead`, its `coming` test, `updateSignals`, `sigT`): extend. No second lamp check is added.
- A train's search for red signals (`blockAhead`, `tr.red`, `RED_STOP`, `tooLate`, `drive`): extend to the nose.
- The pickup's search for red signals (`stepRail`): extend to the nose.
- The pickup on a crossing (`step`, `path` zones, `T.onTrack`, `railTruck`, `railUsers`): extend. The zone list already knows a path that starts on the rails.
- The pickup's rail flag (`T.onRail`, read by `stepTruck`, the dashboard and the status rows): correct in place.
- Kept layout (`T.save`, `T.load`, `snapshot`, `restore`): reuse unchanged.
- The first hour (`tools/hour.py`, `trainProbe`): reuse. The new checks read positions through `trainProbe`, extended if needed.

## Concepts touched

- Signals and right of way: changed. Its line "a vehicle counts only once its nose is past the signal" becomes true, and the stop point and the event checks are added.
- Roads and level crossings: changed, for when the pickup counts as on a crossing.
- Repeatable runs: unchanged in how it works; the recorded hour is new.

## Simple user flow

1. Open the page. The pickup drives to the inner-loop crossing and starts its lap.
2. The lap ends. The pickup lifts its guide wheels and drives off. The signal behind it stays red, then clears once the pickup is on the road.
3. A train comes up to a red signal and stops with its nose before the post.
4. The signal clears, the train starts, and the lamp turns red as the nose passes.
5. The pickup drives on with its beacon dark.

## Success criteria

Over three simulated hours at each of 45, 70 and 100 km/h, and with `Park all`, `Stops` off and `AI` off:

- No protecting lamp leaves red while any part of the pickup is within a train's width of a rail.
- No train stands with its nose past a red post.
- No vehicle stands for more than 60 seconds at a signal its nose has passed, and no train is stuck.
- The pickup counts as "on the rails" only during a rail move.
- No page errors. Two runs of the first hour give the same fingerprints.
- Lamp checks number no more than twice today's count.
- A kept layout from before the change opens and runs.
- Ilya's own look at the inner-loop crossing on his computer.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
