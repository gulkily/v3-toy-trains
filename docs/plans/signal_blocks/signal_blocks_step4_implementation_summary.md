> **Feature plan:** [Step 1](./signal_blocks_step1_solution_assessment.md) · [Step 2](./signal_blocks_step2_feature_description.md) · [Step 3](./signal_blocks_step3_development_plan.md) · [Step 4](./signal_blocks_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 in progress on `fix/signal-blocks`

Step 3 approval: commit `0c7d120`. Planning history checked: Steps 1, 2 and 3 each have a commit that records the approval in the `Status:` line (`613f5fe`, `00d77f3`, `0c7d120`). The branch is the cycle's own; it also holds the plans.

Runs use `python3 tools/hour.py <file> --minutes 30 --chrome /usr/bin/google-chrome`, headless, at the page's own 45 km/h unless a stage says otherwise.

## Stage 1 - Checks first

- Changes:
  - `index.html`: `trainAhead` now walks the track through a shared `aheadOf`, so the probe can ask which signals guard a spot. `updateSignals` counts its runs. `trainProbe` also gives the posts, the tracks, the lamps, the count, each vehicle's track place, and for the pickup its two flags, its kind of move and the signals that guard it while it is within 0.67 of a rail.
  - `tools/hour.py`: a `faults` list beside `slips`, five kinds, each written down when it begins. Options `--speed`, `--park`, `--no-stops` and `--no-auto`, set through the page's own controls. It prints the faults by kind and the lamp check count, and exits with an error when there is a fault.
- Verification:
  - Passed: 30 minutes on the unchanged rules give the same fingerprints, scenes and events as `7c896b7`. Two runs match.
  - Baseline failures on record, as expected: lamp not red with the pickup on the rails, 16 times, first at 63.85 s at `inner` 48; standing at a red signal with the nose past the post, 12 times, first at 29.75 s; rail flag on while off the rails, 5 times, first at 63.73 s; nose past a post whose lamp is not red, 745 times.
  - Lamp checks in 30 minutes: 10801.
- Notes:
  - The plan named four kinds of fault. A fifth, "nose past a post whose lamp is not red", was added so Stage 4 can be measured. A sixth, "waiting over 300 s", catches a jam of any cause.
  - The first kind also fires when the pickup drives onto a crossing: the lamp waits for the next timed check, up to 0.15 s. Stage 2 therefore takes the "pickup joins or leaves the rails" event from Stage 4, or it could not pass its own check.

## Stage 2 - The pickup holds its signal

- Changes (`index.html`):
  - `step` clears `T.onTrack`, `T.onRail` and a new `T.holdAt` at the top. `stepRail` sets `T.onRail` only during a rail move, and drops it with the last step of the lift.
  - On a path, the pickup is on a crossing from the first step when the path starts on the rails, and until its rear bumper is 0.5 past the zone (`OFF_PLANKS`).
  - While it is on a crossing, `trainAhead` counts the pickup at the crossing's own track point (`railTruck.at`), not at its body. `blockAhead` and `railBlock` still use the body.
  - `stepTruck` sets `sigT` to zero when `railTruck.on` changes, so the lamps are worked out in that step. This is the event moved here from Stage 4.
- Verification:
  - Passed: 30 minutes, no "lamp not red with the pickup on the rails" (16 before) and no "rail flag on while off the rails" (5 before). No train stuck. Two runs match.
  - Still failing, as planned until Stage 3: standing with the nose past a red post, 12 times; nose past a post whose lamp is not red, 745 times.
  - Trains wait as often as before: the same 69 waits by kind as Stage 1, a few hundredths of a second apart. Lamp checks: 10843 (10801 before).
- Notes:
  - A kept layout with `onRail` saved as true is corrected by the clear at the top of `step`; Stage 5 loads one.

## Stage 3 - The nose rule

- Changes:
  - `index.html`: one function, `noseHalf`, gives the distance from a vehicle's place on its track to its nose. `trainAhead` (`past`, `coming`), `blockAhead` (`tr.red`) and the signal loop in `stepRail` all use it. A signal the nose has passed is skipped by the vehicle's own search. `RED_STOP` is now the gap between nose and post, 0.3. In `trainAhead`, a nose up to one vehicle length past a post takes the block in that step.
  - `tools/selfhold.py` (new): plays until a train stands at a red signal, keeps the layout, moves that train on until its nose is 0.3 past the post, opens the page with it and requires the train to leave within 120 s. It is separate from `hour.py` because it opens the page twice; it reuses `hour.py`'s page setup.
  - `tools/hour.py`: `--layout` opens with a kept layout and `--keep` writes one, for this test and Stage 5. It also counts red signals passed.
- Verification:
  - Passed: the self-hold test was written first. It fails ("still there after 120 s") with `coming` alone at the nose, and again with the train's own search put back to the middle of the car. It passes with the full change: Red, at `east` 84, leaves after 2 s.
  - Passed: 30 minutes, no train standing with its nose past a red post (12 before), none held or stuck. Red signals passed: 0 (13 before). Two runs match.
  - Passed: no wait over 60 s. The longest waits are as in Stage 2 (39.9 s, the Service train behind Red).
  - Still failing, as planned until Stage 4: nose past a post whose lamp is not red, 667 times.
- Notes:
  - The test stages the plain-line case. The station case arises by itself: in 30 minutes Red and Green stop at Central with their nose past the post at `outer` 66, and leave each time. No train stood that way at a join hold or an arm stop, so those cases are covered only by the "held over 60 s" fault in every run. (Corrected in the Stage 4 commit; the first wording said no station case exists.)
  - Stage 3's plan named the five tails near joins. None caused a new wait: waits by kind match Stage 2, except three more short waits of Green behind the Service train.

## Stage 4 - Lamp checks on events

- Changes (`index.html`): `nosePast` notes each vehicle's nose after every step. When a nose has passed a post on its track, it sets `sigT` to zero, so `updateSignals` runs in that same step. `stepAll` calls it for the three trains and for the pickup on a lap. The pickup's own event (joining or leaving the rails) came in Stage 2. The timed check stays at 0.15 s; at most one check runs in a step.
- Verification:
  - Passed: 30 minutes with no fault of any kind. "Nose past a post whose lamp is not red" went from 667 to 0, so a lamp is red in the step in which a nose passes it.
  - Passed: lamp checks 11178, against 10801 on the unchanged rules: 3.5% more, well inside the limit of twice.
  - Passed: two runs match. The self-hold test passes.
  - Not run here: opening a kept layout. Stage 5 does that.
- Notes:
  - `noseAt` is not kept with the layout. It is set on the first step after opening, so a reopened layout makes no false event.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
