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

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
