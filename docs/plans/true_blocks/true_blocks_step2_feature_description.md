> **Feature plan:** [Step 1](./true_blocks_step1_solution_assessment.md) · [Step 2](./true_blocks_step2_feature_description.md) · Step 3 · Step 4

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/true_blocks; [ledger](../effort_ledger/true_blocks.md)
Extended estimates: enabled

Status: Step 2 written 2026-12-31; approved 2026-12-31 by Ilya on a decision card ("Approve Step 2")

**Cycle estimate: 0.70**

Step 1 approval: commit `234db54`, Option B.

## Problem

A light looks a fixed distance ahead, so it can show yellow or green with a train before the next light. Trains leaving the depot pass one light without looking at it.

## What we learned since Step 1

Step 1 said a light can turn red in a train's face when a switch is set for another train. That was wrong. The three cases in the trials were traced, and no switch had moved. Each time, a second vehicle came up to a join from the other line. Its first or last car came close enough to count as being in the block, too late for the first train to stop.

## User stories

- As a visitor, I want every light to be true so that I can tell what a train will do next.
- As a visitor, I want every train to stop at red so that the railway looks run by someone who cares.
- As Ilya, I want the trains to keep moving so that the town stays lively in Watch.

## Core requirements

1. **True lights.** Red: something is before the next light, on the way the switches are set. Yellow: the next light is red. Green: two blocks are clear.
2. **No train runs a red light.** Its nose never passes a light that was already red. This includes trains leaving the depot, and places where two lines join.
3. **Three more lights** on the inner loop, close to where they were first planned. Nothing else on the tables moves, except verge flowers right beside a new post.
4. **The trains keep moving.** No jam at any speed or setting. Together the trains cover at least 97% of today's distance in the first hour.
5. **The depot works as now.** Trains go in and out, `Park all` brings each one home, and a parked train does not hold the entrance at red.

## Delivery scope

- **Work type:** application change.
- **Files:** `js/signals.js`, `js/running.js`, `js/switcher.js`, `js/pickup.js` and `js/coming_back.js` as needed; `tools/hour.py` and `tools/selfhold.py`; the concepts below; `README.md`; this cycle's plans, ledger and indexes.
- **Not included:** slowing on yellow (Option C), moving points, a new signal box view, and updating the live site.

## Completion boundary

- **Normal entry:** opening the train set, on a first visit or coming back.
- **Outcome:** every light on all three tables follows requirement 1, and every vehicle on the rails obeys it.
- **Recovery:** a layout kept with 33 lights opens with 36. The lights are worked out again and the trains carry on.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Known user and environment

Ilya, on a computer and an iPhone SE. Ilya presses Start over and watches Red leave the depot about 20 seconds in. Red should wait at the light until Green is clear. If a train passes a red light, the clock time and the light's place are enough to replay it. Simulated runs are evidence for the rules, not for how it looks on a real screen.

## Risks

- **A jam.** Three trains and the pickup share short loops, and today's 33 lights did jam. The trial with 36 did not, in one hour at 45 km/h and half an hour each at 70 and 100. Validate first: three hours at each speed, before anything is polished. Mitigation: end a block early where the trains lock.
- **Late reds at joins.** Holding a train at a join may cost distance or cause a new wait. Validate before Step 3 is written, by replaying the three known cases. Mitigation: hold the joining train, not the one on the main line.
- **The first day's plot moves.** In the trial, Service rests twice instead of three times. Mitigation: the plot check in `tools/hour.py` must pass, and Ilya sees the new times in the pull request.
- **More work on a phone.** Each check now walks whole blocks. Mitigation: measure the cost of a check against today's.

## Shared component inventory

All extended, nothing parallel:

- `aheadOf`, `updateSignals`, `showAspect` and `nosePast` (`js/signals.js`) for the lights.
- `blockAhead` (`js/switcher.js`), `drive` and `comingAt` (`js/running.js`) for how trains obey lights and wait at joins.
- `stepRail` (`js/pickup.js`) for the pickup.
- `place` (`js/running.js`) for the posts.
- `trainProbe` and `guards` (`js/coming_back.js`) with `tools/hour.py` for the checks.

## Simple user flow

1. A visitor opens the train set and picks a train to follow.
2. The train comes to a yellow light and passes it.
3. The next light is red. The train stops before it.
4. The train ahead clears the block. The light changes, and the train goes on.

## Concepts touched

Signals and right of way, The depot, and Repeatable runs: changed. The first day: its times are updated.

## Success criteria

- In the first hour, no untrue yellow or green light (85 to 95 today), and no red light passed on any track (3 today).
- Three hours at each of 45, 70 and 100 km/h, and one hour each with `Park all`, `Stops` off and `AI` off: no red light passed, no signal fault, and nobody waits over 10 minutes.
- The three trains cover at least 97% of today's distance in the first hour. The trial reached 99%.
- Two runs of the first hour are identical, and so is the hour after Start over. All turning points of the day still happen.
- A kept 33-light layout opens and runs 10 minutes with no fault.

## Study checkpoint

- Step 2 handoff, 2026-12-31 UTC. Scope v1, reference R1. Projected total **0.70**, up from 0.65: the late reds come from joins, not switches, so the join rules need work too. This is new understanding, not new scope. One rater, Claude, who had seen the earlier score.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
