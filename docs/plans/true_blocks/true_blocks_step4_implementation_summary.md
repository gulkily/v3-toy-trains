> **Feature plan:** [Step 1](./true_blocks_step1_solution_assessment.md) · [Step 2](./true_blocks_step2_feature_description.md) · [Step 3](./true_blocks_step3_development_plan.md) · [Step 4](./true_blocks_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/true_blocks; [ledger](../effort_ledger/true_blocks.md)
Extended estimates: enabled

Status: Step 4 under way, 2026-12-31, on `claude/project-thread-s31ko2`

**Cycle estimate: 0.80** (Step 3 value, reaffirmed at entry)

Planning commits checked: `234db54`, `8dbb7ad` and `a0027ac` record the approvals of Steps 1, 2 and 3.

Runs use the page script inside `tools/hour.py`, driven from Node's Playwright, because Python's Playwright is not in this environment. The rules and counts are the tool's own. All runs are headless, at 45 km/h unless a stage says otherwise.

## Stage 1 - Checks first

**Original estimate: 0.10**

**Retrospective stage work: 0.10**

- Changes:
  - `js/coming_back.js`: a new `trainMap` gives a test the track plan. `trainProbe` also gives each car's place, the switches and the distance run.
  - `tools/hour.py`: walks the plan by itself from each light to the next. It counts red lights passed on any line, yellow or green with something before the next light, and green with the next light red. It prints each train's distance.
- Verification:
  - Passed: 30 minutes give the same fingerprints as `2af562a`.
  - Passed: it fails on today's rules, as it should. In 64 minutes: 3 red lights passed, all at the depot (first Red at 20.12 s), 58 lights yellow or green with something before the next light, 39 green with the next light red.
- Notes:
  - The trial for Step 1 counted 51 and 44. The tool also counts trains leaving the depot, and measures blocks from the plan, so the numbers differ a little.
  - Its check of the pickup on a crossing still uses the fixed distance. It moves to true blocks in Stage 2, with the lights.
  - Distance in 64 minutes today: 16,690. In 60 minutes it is the baseline for Step 2's 97%, recorded in Stage 5.

## Stage 2 - True blocks and three more lights

**Original estimate: 0.15**

**Retrospective stage work: 0.12**

- Changes:
  - `js/signals.js`: `blockOf` walks from a light to the next one, the way the switches are set. It replaces `trainAhead`, `aheadOf` and the fixed `BLOCK` distance. A block ends 7 into a depot road. The blocks for each setting of the switches are worked out once and kept. `shortOf` leaves out a vehicle that is still short of a join.
  - `js/running.js`: three inner-loop posts, each within 1 of its first spot: 3.5, 22 and 40.
  - `js/coming_back.js`: `guards` uses the blocks, so the tool's check of the pickup on a crossing follows them.
- Verification:
  - Passed: 36 posts. The first 33 are the same, in the same places. Every other object on the tables is where it was, except the ducks, which swim.
  - Passed: one hour without a jam, and 10 minutes with `Park all` pressed first.
  - Passed with one exception: 1 untrue light in the hour (97 before, in 64 minutes). The pickup passes `inner` 27.2 while Red, past its own light, is about to reach the join beyond. This is two lines meeting, so it belongs to Stage 3.
  - Still failing, as planned until Stage 3: 2 red lights passed when leaving the depot.
- Notes:
  - Service rests once in this hour, not three times. The day's times are looked at when the rules are complete, in Stage 5.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
