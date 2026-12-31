> **Feature plan:** [Step 1](./true_blocks_step1_solution_assessment.md) · [Step 2](./true_blocks_step2_feature_description.md) · [Step 3](./true_blocks_step3_development_plan.md) · [Step 4](./true_blocks_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/true_blocks; [ledger](../effort_ledger/true_blocks.md)
Extended estimates: enabled

Status: Step 4 complete, 2026-12-31, on `claude/project-thread-s31ko2`; waiting for Ilya's review and merge

**Cycle estimate: 0.80** (Step 3 value, reaffirmed at entry)

**Cycle retrospective: 0.95**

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

## Stage 5 - Kept layouts and the long runs

**Original estimate: 0.13**

**Retrospective stage work: 0.30**

- Changes:
  - `js/coming_back.js`: what each vehicle holds is kept with the lamps and comes back with them. In a layout kept by an older version, each vehicle gets the block it stands in.
  - `js/layout.js`: a passenger train slows on track more than 90% worn, not 85%. This brings back one long trouble for Green in the first hour. With 85%, Green had two short ones and Red one.
  - Stage 4's code passed its long runs, but the new wear setting changed where the trains meet, and the same runs then found 4 red lights passed. The rules had gaps that the first runs had missed by luck. Six fixes, each found by tracing a case:
    - A vehicle close by on another line, or on another stretch of the same line, no longer turns a light red once its block is given (`taken`).
    - A switch turned in a block that a train has makes the train ask again (`reserve`). Trains ask for their switches earlier when they are fast, and ask for a block only when its switches are set (`js/switcher.js`).
    - Where two lines lead up to one light, only one train at a time may run up to it (`crosses`).
    - A train standing for another train gives up the block ahead (`kept`, `js/running.js`). Without this the rule above jammed the trains.
    - A train looks at every light within its braking distance, not only the next one, and asks for as many blocks as it needs (`lights`, `holds`). At 70 km/h and more it could not stop between some lights.
    - The pickup has its switches set straight on during a lap (`js/pickup.js`).
- Verification, all on the final code:
  - Passed: three hours each at 45, 70 and 100 km/h, and one hour each with `Park all`, `Stops` off and `AI` off. No red light passed, no untrue light, no jam, no other fault.
  - Passed: two hours each at 30, 55 and 85 km/h, and at 100 km/h with `Stops` off. None of these was used to find or fix anything. The same result. In all, 20 hours and 43,170 lights passed.
  - Passed: distance in the first hour is 15,592, against 15,708 on `2af562a`: 99.3%, and at least 97% was asked for. Station stops 274 (277), pickup trips 37 (39), meetings at Hillside Halt 17 (16).
  - Passed: the first hour plays the same twice and after Start over.
  - Passed: the first day has every turning point, once. Service rests at 18:49 and goes back to work at 21:56. Green is slow from 25:31 to 29:28 (24:50 to 28:52 before). Everyone is called home at 57:00, all are in at 59:18, and they set out at 60:20. Watch shows each of them on a wide screen and on a phone's.
  - Passed: 14 layouts kept at different moments each ran 10 minutes without a fault. Two were kept with Red waiting at a light by a join. Four were kept by `2af562a`, with its 33 lights.
  - Passed: the self-hold test. Red leaves after 2 s.
  - Passed: a lamp check takes 0.22 ms, against 0.75 ms on `2af562a`, on this machine.
- Notes:
  - A visitor who turns a switch by hand in front of a train can still make it pass a red light. It was not tested.
  - Retrospective well above the estimate: the long runs were expected to confirm, and found six gaps instead.
  - How a train drives does not depend on the seed. One speed and setting is one sequence of meetings, so runs at more speeds are worth more than longer runs at one.

## Stage 6 - Documents and pull request

**Original estimate: 0.08**

**Retrospective stage work: 0.08**

- Changes:
  - `docs/concepts/README.md`: Signals and right of way is rewritten for blocks and reserving. Track wear and The depot follow the code.
  - `README.md`, `js/README.md`, the signal blocks checklist, the ledger and the plans index.
  - `main` as of `44ebb18` is merged in. It brings Watch's slow flights (PR 43) and the track audit plans.
- Verification: after the merge, `./v3 toys check`, one hour at 45 km/h, plan links and a read of the whole diff. Results are in the closing checks.

## Closing checks

- Passed, after the merge: 62 minutes at 45 km/h. No red light passed, no untrue light, and the same times of the day as in Stage 5. Watch shows every turning point.
- Passed, after the merge: the self-hold test.
- Passed: `./v3 toys check` says ok, 1,226 KB.
- Passed: links in the changed documents, `git diff --check`, and no name of a removed function left in `js/`, `tools/` or the concepts.
- Success criteria of Step 2: all five met in simulated runs (Stage 5). The three known late reds at joins, and the reds at the depot, are gone.

## Study closeout

- Cycle retrospective scope: **0.95**, against 0.80 at Step 3. The signal rules needed more parts than the trial showed. Stage 5 carried most of the difference. One rater, Claude, who had seen the earlier scores.
- Maintainer judgment of a comfortable fit: pending.
- Not checked: a real screen or phone, `python3 tools/hour.py` itself (its Python Playwright is not in this environment), and a switch turned by hand in front of a train.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
