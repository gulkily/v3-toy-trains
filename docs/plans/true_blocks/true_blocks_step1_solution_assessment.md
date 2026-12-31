> **Feature plan:** [Step 1](./true_blocks_step1_solution_assessment.md) · Step 2 · Step 3 · Step 4

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/true_blocks; selected by Ilya 2026-12-31; ledger entry written at approval
Extended estimates: enabled

Status: Step 1 written 2026-12-31; approved 2026-12-31 by Ilya ("approved step 1"), Option B as recommended

**Cycle estimate: 0.65** (recommended Option B)

Epic: the [signal blocks checklist](../signal_blocks_checklist.md). This cycle joins items 2 `block_checks`, 3 `inner_signals` and 4 `true_blocks`. Item 5 `yellow_braking` is Option C below.

## Original Query

2026-12-31: "Did we finish fixing the lights? I just saw a train blow through a couple of red ones."

2026-12-31: "Perhaps it's time for the option B where we build an entire signaling system?"

(Decision card, 2026-12-31:) "Go straight to option B", with the depot lights included.

## Understood Intent

A light should tell the truth about the track up to the next light, and every train should obey it, trains leaving the depot included. "Option B" is the one in [signal_blocks Step 1](../signal_blocks/signal_blocks_step1_solution_assessment.md). The options below are new and have their own letters.

## Problem

Lights look a fixed distance ahead instead of to the next light, and trains leaving the depot do not see the light they pass.

## What the page does today

Played at `2af562a` for 64 minutes at 45 km/h:

- Trains passed a light 1,538 times. In 51 of those the light was yellow or green with another train already before the next light. In 44 it was green when the next light was red. Up to 10 passings may be in both counts.
- Trains left the depot past a red light 3 times. The first is Red, 20 seconds into every first visit. The post stands 0.2 before the depot tracks join the balloon, but only balloon trains look for it.

## Trials for this document

Made in a copy outside the repository, 64 minutes each, at 45 km/h:

| | Today | A | B | C |
| --- | --- | --- | --- | --- |
| Lights | 33 | 33 | 36 | 36 |
| Untrue yellow or green | 85 to 95 | 0 | 0 | 0 |
| Red passed when leaving the depot | 3 | 0 | 0 | 0 |
| Other red lights passed | 0 | 0 | 1 | 0 |
| Distance run by the three trains | 100% | 75% | 99% | 97% |
| Time spent waiting at red, all trains | 1.4 min | 43 min | 3.7 min | 1.9 min |
| Jam | no | **yes** | no | no |

B was also played for 30 minutes at 70 and 100 km/h, with `Stops` off and with the dispatcher off, and for 10 minutes with `Park all` on from the start. No jam. With `Stops` off, trains passed 2 red lights.

## Concepts touched

- **Signals and right of way:** changed in every option.
- **The depot:** changed in every option. Trains leaving it obey the light at the join, and a parked train does not hold the entrance at red.
- **Repeatable runs:** the first hour changes once. Two runs must still match.
- **The first day's plot:** the timing moves. In the trial of B, Service first rests at 19:26 instead of 18:39, and rests twice instead of three times.

## The same in every option

- Red: a train is before the next light. Yellow: the next light is red. Green: two blocks are clear.
- The nose rule, the safe gap and the rules at joins stay.
- A light still turns red as a train's nose passes it, so the rest of that train passes a red light. That is correct.
- `tools/hour.py` counts untrue lights and red lights passed on any track. Today it misses the depot case.
- Its check of the pickup on a crossing must follow the new blocks too. In every trial it reported the light at `east` 21, whose block now ends before that crossing.

## Option A: True blocks with today's lights

**Estimate: 0.50**

Only the rule changes. No post is added.

- Driver: the lamp rule, the depot entrance and exit, and long test runs. Plausible range 0.35 to 0.65.
- Uncertainty: this covers the scope as written. Removing the jam would add work.
- Pro: no new posts.
- Con: it jams. The inner loop has only 4 lights. Green, Service and the pickup each waited at red for the next to move for over 10 minutes, until everyone was called home.

## Option B: True blocks and three more lights

**Estimate: 0.65**

About four stages. Option A, plus the three inner-loop lights that the wire masts knocked out. Each fits within 1 unit of its old place.

- Driver: Option A's work, plus placing three posts and jam tests at every speed and mode. Plausible range 0.50 to 0.85.
- Uncertainty: the light that turns red in a train's face.
- Pro: every light is true, and trains run almost as far as today.
- Con: a light can still turn red in a train's face when a switch is set for another train. The trial had one in 64 minutes. Step 3 must find the cause and remove it.
- Con: three trains and the pickup share short loops, so jams need long test runs at every speed.

## Option C: Option B, and trains slow on yellow

**Estimate: 0.85**

About five stages. After passing a yellow light, a train runs at 60% speed until it passes a green one.

- Driver: Option B's work, plus slowing for the trains and the pickup, and a second look at Watch scenes and meetings. Plausible range 0.65 to 1.10.
- Uncertainty: which slow speed keeps the meetings at Hillside Halt.
- Pro: the lights visibly do something before red. Trains wait at red half as long as in B.
- Con: trains run about 3% less far than today. Slower trains change more Watch scenes and the meetings at Hillside Halt.
- Con: only one slow speed was tried, and the pickup did not slow in the trial.

## Recommendation

Option B. It fixes what was reported and makes every light true. It stands alone as one cycle, and C can follow without redoing any of it. Option A is ruled out by the jam. At 0.65 it fits one cycle, so no split is needed.

## Study checkpoint

- Step 1 handoff, 2026-12-31 UTC. Scope v1, starting revision `2af562a`. Reference R1: 1.0 is the largest slice we would comfortably approve for one cycle, with its tests and documents. Scores are relative size, not hours, and the options don't add up.
- Projected total for Option B: **0.65**. One rater, Claude, who had already read the code and run the trials. There is no intake score from before that.
- Nearest references: composer decluttering 0.60, ordinary startup dependency recovery 1.00.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
