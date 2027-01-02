> **Feature plan:** [Step 1](./wider_range_step1_solution_assessment.md) · [Step 2](./wider_range_step2_feature_description.md) · [Step 3](./wider_range_step3_development_plan.md) · [Step 4](./wider_range_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/wider_range; [ledger](../effort_ledger/wider_range.md)
Extended estimates: enabled

Status: Step 1 written 2027-01-02; approved 2027-01-02 by Ilya on a decision card, Option C

**Cycle estimate: 0.75** (chosen Option C; Option B, 0.45, was recommended)

## Original query

2027-01-02: "can we first please expand the range of the fox and the ducks?"

2027-01-02: "please railspike this one"

## Understood intent

The same fox and the same two ducks travel further. No new animals. "First" is read as before the other animals of `moving_animals` ([checklist](../town_life_checklist.md) item 4).

## Problem

The fox never goes more than about 4 units from its den, on a board 42 wide, and the ducks swim in a patch 1 unit wide on a lake 16 wide, so most visitors never notice them.

## Trials for this document

![Today's ranges in white, and where they could go](./wider_range_map.jpg)

White is today. Orange, yellow and pink are walks a search found for the fox around trees, buildings and water. Light blue is a lap for the ducks.

- **No rail needs crossing.** The fox can get round the lake board, over the pickup's wooden bridge and along the edge of the middle board without touching the track.
- **The walks are long.** At its present pace, it takes about 1.5 minutes to the Grove Pods and back, 2.4 minutes one way round the lake, and 1.6 minutes one way to the station at the front.
- **The walk round the lake isn't a loop.** The rail bridge closes it off, so the fox comes back the way it went.
- **The pickup uses that bridge.** It crossed 18 times in the first hour, about 6 seconds each time. The fox needs about 12 seconds, so it has to wait for a clear bridge.

## Concepts touched

- **Animal homes:** the fox's and the ducks' movements.
- **Watch:** its Fox scene looks at one fixed place, the clearing.
- **Repeatable runs:** the ducks are not on the layout's clock today.
- **Seasons:** the winter lake is ice, with one small patch of open water.

## The same in every option

- The ducks swim all over the lake, round the jetty and the rowboat, and call at their duck house. They stop with Pause.
- In winter the ducks swim in the open patch and waddle out over the ice.
- The trains and the pickup run exactly as they do now.

## Option A: One longer walk in the same woods

**Estimate: 0.20**

The fox keeps a single walk, but it goes through the woods to the Grove Pods and back (orange) instead of round the clearing.

- Driver: the ducks' new paths and the winter ice. Plausible range 0.15 to 0.30.
- Pro: simplest. The fox still needs no waiting.
- Con: it is the same walk every time, in one corner of one board.

## Option B: Different outings over two boards

**Estimate: 0.45**

The fox takes a different outing each time: the clearing, the Grove Pods, round the lake, or over the wooden bridge to the middle board. It never steps on the rails. It waits at the bridge and at roads until the pickup has passed.

- Driver: waiting for the pickup, and a Fox view that finds the fox wherever it is. Plausible range 0.35 to 0.60.
- Uncertainty: a fox that waits can't be placed by the clock alone, so where it is must be kept between visits.
- Pro: the fox turns up in places where people are already looking, such as the station at the front.
- Con: it is away from its den for up to 5 minutes, and out of sight behind trees for some of that.

## Option C: Anywhere, over the rails too

**Estimate: 0.75**

Like B, but the fox also crosses the track when no train is near, so it can visit the lake shore, the pond, the hill and the Stones.

- Driver: judging when a crossing is safe, at any speed and with every switch setting. Plausible range 0.55 to 1.00.
- Pro: the whole of both boards, including the best places to see it.
- Con: a mistake puts the fox under a train. Checking that it can't happen is most of the work.
- Con: it changes the town's story, in which the fox stays on its own side of the line.

## Recommendation

**Option B.** It gives most of the range without the danger of the track, and it works as one release. Crossing the rails can follow later, on top of it.

Main risk: the pickup and the fox meeting on the bridge. Step 3 should make that its own stage, checked over a whole hour in both seasons.

## Decision

2027-01-02, Ilya: Option C. The questions below weren't answered, so their assumed answers go into Step 2.

## Questions, with the answer I'd assume

1. "How often does each outing come?" Assumed: in turn, starting with the clearing, so the opening stays as it is.
2. "Does the fox go to the depot board too?" Assumed: not yet.
3. "Do the ducks leave the lake?" Assumed: only onto the ice in winter.

## Study checkpoint

- Step 1 handoff, 2027-01-02 UTC. Scope v1, starting revision `0fe2bbd`. Reference R1: 1.0 is the largest slice we would comfortably approve for one cycle, with its tests and documents. Scores are relative size, not hours, and the options don't add up.
- Projected total for Option B: **0.45**. One rater, Claude, who had already read the code and run the trials. There is no intake score from before that.
- At approval the projected total is that of the chosen Option C: **0.75**.
- Nearest references: toolbar identity status 0.35, composer decluttering 0.60. In this project, the highlights tour came out at 0.60.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
