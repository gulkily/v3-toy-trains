> **Feature plan:** [Step 1](./wider_range_step1_solution_assessment.md) · [Step 2](./wider_range_step2_feature_description.md) · [Step 3](./wider_range_step3_development_plan.md) · [Step 4](./wider_range_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/wider_range; [ledger](../effort_ledger/wider_range.md)
Extended estimates: enabled

Status: Step 3 written 2027-01-02; approved 2027-01-02 by Ilya ("approved step 3")

**Cycle estimate: 0.80**

Step 2 approval: commit `e282b5e`, scope v2.

Storage changes: the kept layout gets one more entry, for where the fox is and which outing he is on. A layout without it opens with him in his den. The ducks need none.

Branch: `claude/project-thread-lxhc8i`. Step 4 builds there, one stage to a commit, and opens the pull request from it.

## What the trial showed

The rule for being sure was tried for 25 minutes of play at each speed, at six places. It asks: if every train ran at top speed (5.7 units a second), by any way the switches could send it, would it still be too far off to arrive within 4.5 seconds? A trot across takes 3.

| | 45 km/h | 100 km/h |
| --- | --- | --- |
| Lake line: sure this much of the time | 82% | 84 to 85% |
| Outer line | 33 to 45% | 35 to 46% |
| Inner line | 27 to 29% | 29 to 30% |
| Longest wait anywhere | 130 s | 83 s |
| A train came too near after he was sure | never | never |
| The pickup, running on the rails, did | 2 times | 1 time |

So the rule works for trains and leaves him enough chances. The pickup came too near because the trial took it to be slower than it is on rails. In the build it counts as a train.

## How it works

1. **The fox walks by steps, not by the clock.** He has an outing, a place on its path, and something he is doing. He needs no chance numbers, so the rest of the hour is undisturbed.
2. **Each outing is a fixed path** that stays 1.5 units from every rail, with marked crossings. At each there is a waiting place on both sides.
3. **At a crossing he sits, looks both ways, and goes only when sure.** The bridge and the roads work the same way, with the pickup.
4. **An outing he gave up is tried again next time.** So he still makes all six.
5. **The ducks swim fixed laps by the layout's clock.**

## Completion Contract

- **Normal entry:** opening the page, and choosing The Fox or The Lake.
- **Outcome:** six outings with safe crossings, and ducks all over the lake.
- **Recovery:** a reload puts all three back in place. An older layout, an unreadable entry and Start over put the fox in his den.
- **Verification outside the page:** a new `tools/fox.py`, `tools/hour.py`, `tools/stills.py`, and Ilya's own look on a computer and an iPhone SE.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Key Risks

- **High risk: the fox is near the rails when a train comes.** Early validation: the trial above, then Stage 2's tool, before he ever crosses. Mitigation: always assume top speed and every switch setting.
- **He hardly gets anywhere.** Early validation: Stage 5 counts waits and given-up outings. Mitigation: better places to cross.
- **The hour changes for trains.** Early validation: fingerprints at the end of every stage. Mitigation: he only reads where things are.

## Concepts touched

Animal homes, Watch, Repeatable runs, Seasons. All are written in Stage 8.

## Stage 1

**Estimate: 0.10**

- Goal: the ducks use the whole lake in summer, and stop with Pause.
- Dependencies: none.
- Expected changes: a new `js/animals.js`, named in `index.html`. The fox moves there unchanged and the ducks get their laps: two different ones, round the jetty, the rowboat and the reeds, with a call at the duck house.
- Verification approach: the fox's place at 20 moments is the same as before; each duck's distance to everything in the lake over 20 minutes; pictures; fingerprints.
- Estimate details: driver: moving code without changing anything else; uncertainty: 0.07 to 0.14.
- Risks or open questions:
  - Impact: trees and signs shift, because the ducks drew from the numbers that place the scenery.
  - Early warning / validation: every object's position before and after.
  - Mitigation: keep those draws.
- Canonical components/API contracts touched: `ducks`, `stepFox`, `stepAll`.

## Stage 2

**Estimate: 0.14**

- Goal: a tested answer to "is he sure?".
- Dependencies: Stage 1.
- Expected changes: `clearToCross(place)` in `js/animals.js`; `tools/fox.py`, which plays hours and reports every time something came within 3 units after the answer was yes.
- Verification approach: that tool at every planned crossing, at 45, 80 and 100 km/h, in both seasons, and with speed, switches, stops and Park all changed at bad moments.
- Estimate details: driver: branches, loops and the depot; uncertainty: 0.10 to 0.20.
- Risks or open questions:
  - Impact: a wrong yes.
  - Early warning / validation: the tool.
  - Mitigation: when something can't be worked out, the answer is no.
- Canonical components/API contracts touched: `segs`, `links`, each train's place, `truck`. `trainAheadPath` is not used, because it follows only the way the switches are set now.

## Stage 3

**Estimate: 0.13**

- Goal: the outings that cross nothing: the clearing, the Grove Pods, behind the lake.
- Dependencies: Stage 1.
- Expected changes: `stepFox` walks by steps, with its poses kept; the first three paths; his place in `snapshot` and `restore`.
- Verification approach: distance to rails, trees and buildings along each path; a reload at 10 moments and the same next minutes; old and broken layouts; pictures.
- Estimate details: driver: from the clock to steps, and keeping it; uncertainty: 0.09 to 0.18.
- Risks or open questions: he starts or stops with a jerk. Validate with his speed from step to step; mitigate by reusing the easing he has.
- Canonical components/API contracts touched: `stepFox`, `snapshot`, `restore`, `trackDist`, `obstacles`.

## Stage 4

**Estimate: 0.10**

- Goal: The Fox view and Auto camera find him.
- Dependencies: Stage 3.
- Expected changes: a few camera places along each outing; the view moves to the next one as he goes, in the way Follow changes scenes. In his den, it shows the den.
- Verification approach: a picture every 10 seconds of each outing, at computer and phone size: he is in view in at least 9 of 10.
- Estimate details: driver: trees; uncertainty: 0.07 to 0.15.
- Risks or open questions: Auto camera shows him too often, now that he is out more. Validate by counting his scenes in an hour; mitigate with the wait it already has between Fox scenes.
- Canonical components/API contracts touched: `spotView`, `VIEWS`, `stepFox.left`, `flyToScene`.

## Stage 5

**Estimate: 0.10**

- Goal: he crosses the lake line, and drinks at the shore.
- Dependencies: Stages 2 to 4.
- Expected changes: waiting, looking both ways, trotting over, giving up; the lake shore outing.
- Verification approach: `tools/fox.py` now also measures the fox himself, for 3 hours at each speed; a clip of one crossing.
- Estimate details: driver: the first real crossing; uncertainty: 0.07 to 0.15.
- Risks or open questions: he is caught inside the lake line. Validate by counting how long he waits to come home; the longest in the trial was 34 seconds.
- Canonical components/API contracts touched: `clearToCross`, the sitting and looking poses.

## Stage 6

**Estimate: 0.13**

- Goal: over the wooden bridge, to the Stones, the hill and the pond.
- Dependencies: Stage 5.
- Expected changes: two more paths; the bridge and the roads as crossings; camera places for both.
- Verification approach: as in Stage 5, and his distance to the pickup; all six outings inside the first hour at 45 km/h.
- Estimate details: driver: four crossings in a row on the longest outing; uncertainty: 0.09 to 0.20.
- Risks or open questions: waits add up, so that six outings don't fit in the hour. Validate at once; mitigate with a trot on the long stretches.
- Canonical components/API contracts touched: `ROADS.hill`, `truck`, `clearToCross`.

## Stage 7

**Estimate: 0.06**

- Goal: the ducks in winter.
- Dependencies: Stage 1.
- Expected changes: laps in the open patch, and a waddle over the ice to their house and back.
- Verification approach: pictures first, then a minute of film; switching winter on and off while a duck is far out.
- Estimate details: driver: a walk for a bird without feet; uncertainty: 0.04 to 0.10.
- Risks or open questions: it looks odd. Validate with the pictures; mitigate by adding feet.
- Canonical components/API contracts touched: the open water in `js/winter.js`, `syncSeason`.

## Stage 8

**Estimate: 0.07**

- Goal: checked as a whole, and written down.
- Dependencies: all.
- Expected changes: the concepts above, `TOWN.md`, `README.md`, `js/README.md`, the checklist, the plans index and the ledger.
- Verification approach: the success criteria of Step 2, each once; the first hour against `main` in both seasons; the other views; a review of the whole diff.
- Estimate details: driver: the long runs; uncertainty: 0.05 to 0.10.
- Risks or open questions: none of its own.
- Canonical components/API contracts touched: `tools/hour.py`, `tools/stills.py`, `docs/concepts/README.md`.

## Study checkpoint

- Step 3 handoff, 2027-01-02 UTC. Scope v2, reference R1. Projected total **0.80**, unchanged: the trial found no problem that adds work. Stage estimates 0.10 / 0.14 / 0.13 / 0.10 / 0.10 / 0.13 / 0.06 / 0.07 are judged separately, not summed. One rater, Claude, who had seen the earlier scores.

*— Claude · 2027-01-02 UTC · Model: claude-opus-5-6*
