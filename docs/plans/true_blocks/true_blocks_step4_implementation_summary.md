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

## Stage 3 - Reserving the track, joins and the depot exit

**Original estimate: 0.20**

**Retrospective stage work: 0.25**

- Changes:
  - `js/signals.js`: `reserve` gives a vehicle the block behind its next light just before it would have to brake. Other lights into the same track turn red. `facing` says how far on a vehicle must be able to stop. `nosePast` moves a vehicle from the block it held into it.
  - `js/signals.js`: four lights stand where two lines run over the same rails, so they are for both lines (`also`): `outer` 21 and 57, `east` 26.05 and 66.19. A fifth, `inner` 30, stands just past the Front switch and is for both ways out of it.
  - Five lights have a waiting place clear of the join (`back`), 0.7 to 2.4 before the post, worked out from the shape of the track.
  - `js/switcher.js` and `js/pickup.js`: trains and the pickup obey through `facing`. A train standing at a station gives its reservation up.
  - `tools/hour.py`: knows lights that are by two lines, and ignores a light the train itself turned red one step earlier. `tools/selfhold.py`: picks a light on the train's own line.
- Verification:
  - Passed: three hours each at 45 and 70 km/h. No red light passed, no untrue light, no jam, no other fault.
  - Passed: one hour each with `Park all`, `Stops` off and `AI` off. The same.
  - Three hours at 100 km/h: no jam, no untrue light, 2 red lights passed (6,475 s and 9,999 s). Both are the pickup at a crossing, which is Stage 4.
  - Passed: Red waits at the depot light at 20 s, clear of the join, until Green has gone. Looked at in a picture.
  - Passed: the self-hold test. Red leaves after 2 s.
  - Not shown: pictures of the waiting places at `outer` 21, `outer` 39 and `east` 26.05. No train had to wait there in the first 57 minutes. The two that were used look right.
- Notes:
  - The trial missed one thing. Trains from the lake and off the Front line pass `outer` 21 and 57 on their way in, and those lights were red for them. The new count found it: 33 in an hour. That is why lights can now be for two lines.
  - The plan expected waits of up to 3.5 units before the post. The shape of the track needs 2.4, plus the usual 0.3.
  - Retrospective above the estimate because of the lights by two lines.

## Stage 4 - The pickup at level crossings

**Original estimate: 0.12**

**Retrospective stage work: 0.08**

- Changes:
  - `js/pickup.js`: from the moment the pickup decides to go, it has the right to the crossing, and the light before it turns red. It waits at the road while a train holds that track (`heldOver`).
  - `js/signals.js`: a crossing the pickup has the right to counts as something in the block. `blockAround` gives the pickup its block when it starts a lap.
- Verification:
  - Passed: three hours each at 45, 70 and 100 km/h, and one hour each with `Park all`, `Stops` off and `AI` off. No red light passed, no untrue light, no jam, no other fault.
  - Passed: the pickup makes 40 trips in the first hour, against 39 today.
- Notes:
  - The late pass at the Front switch was traced in Stage 3. No route had changed. The light stands just past the switch, so trains taking the switch pass it too, and nothing had told them. Lights for two lines fixed it. So trains do not need to keep their route, and `route` and `claim` are unchanged.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
