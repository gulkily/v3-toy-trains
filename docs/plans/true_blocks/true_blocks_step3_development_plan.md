> **Feature plan:** [Step 1](./true_blocks_step1_solution_assessment.md) · [Step 2](./true_blocks_step2_feature_description.md) · [Step 3](./true_blocks_step3_development_plan.md) · Step 4

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/true_blocks; [ledger](../effort_ledger/true_blocks.md)
Extended estimates: enabled

Status: Step 3 written 2026-12-31; approved 2026-12-31 by Ilya ("approved step 3")

**Cycle estimate: 0.80**

Step 2 approval: commit `8dbb7ad`.

Storage changes: the kept layout gains one small field, which block each vehicle holds. A layout kept before this change opens, and the holds are worked out from where the vehicles stand.

Branch: `claude/project-thread-s31ko2`. Step 4 builds there and opens the pull request from it.

## How it works

Three rules, all tried in a copy:

1. **True blocks.** A light looks as far as the next light, on the way the switches are set.
2. **A train reserves its block.** Just before it would have to brake for a light, a train asks for the block behind that light. If the block is free, the train holds it until it has left. Every other light that leads into the same track turns red. So a light never turns red for a train that already has its block.
3. **Room at joins.** Five lights stand so close to a join that a train waiting there blocks the other line. Trains wait up to 3.5 units before those posts, about three car lengths. At all others they stop 0.3 before, as now.

## Tried for this plan

In a copy, with all three rules and the three new lights:

| Trial | Red lights passed | Jam |
| --- | --- | --- |
| 45 km/h, 3 hours | 0 | no |
| 70 km/h, 3 hours | 2 | no |
| 100 km/h, 3 hours | 1 | no |
| `Stops` off 1 hour, `AI` off 1 hour, `Park all` 20 minutes | 0 | no |

- No light was untrue in any run.
- The trains covered 101% of today's distance in the first 40 minutes.
- Checking the lights takes no longer than today: 0.7 ms.
- The last row was played before the waiting distance at joins grew from 3.1 to 3.7 before the join. With 3.1, the runs at 70 and 100 km/h jammed once each. The pickup stood too near a join, and the train there waited for it.
- **Three red lights are left.** Twice the pickup drove onto a level crossing in a block that a train was about to enter. Once Service passed the light just after the Front switch. The cause looks like a late change of route, but it was not traced. Stage 4 is for these.

## Completion Contract

- **Normal entry:** opening the train set, on a first visit or coming back.
- **Outcome:** every light is true, and every vehicle on the rails obeys it, trains leaving the depot included.
- **Recovery:** a layout kept with 33 lights opens with 36 and runs on.
- **Verification outside the page:** `tools/hour.py`, extended in Stage 1, and `tools/selfhold.py`. Ilya's own look on a computer and an iPhone SE, which simulated runs don't replace.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Key Risks

- **High risk: a rare jam.** Impact: the town stands still until someone presses a button. The trial found one only after 55 minutes at 100 km/h. Early validation: three hours at each speed at the end of Stage 3 and again in Stage 5. Mitigation: the waiting distance comes from the shape of the track, not from a fixed number.
- **A train waiting far from its light looks odd.** Early validation: pictures of the five places at the end of Stage 3. Mitigation: move the post later, in a cycle of its own.
- **The first day drifts.** Early validation: `tools/hour.py --day` at every stage from 2 on. Mitigation: adjust the day's settings, not the signal rules.

## Concepts touched

Signals and right of way (Stages 2 to 4), The depot (Stage 3), Roads and level crossings (Stage 4), Repeatable runs (Stage 1). The first day: new times. All are written in Stage 6.

## Stage 1

**Estimate: 0.10**

- Goal: `tools/hour.py` counts what this cycle must bring to zero.
- Dependencies: none.
- Expected changes: `trainProbe` also reports each light's block and the next light. The tool counts untrue yellow and green lights, red lights passed on any track, and the distance each train covers. Its check of the pickup on a crossing follows the blocks.
- Verification approach: the first hour's fingerprints are identical to `main`. The counts match the trial's for today's rules: 3 red lights passed leaving the depot, 85 to 95 untrue lights.
- Estimate details: driver: a check that does not reuse the page's own answer; uncertainty: the depot tracks.
- Risks or open questions:
  - Impact: a tool that repeats the page's mistake proves nothing. Validation: it must fail on today's page. Mitigation: read places, not flags.
- Canonical components/API contracts touched: `trainProbe`, `guards`, `tools/hour.py`.

## Stage 2

**Estimate: 0.15**

- Goal: every light is true, with 36 lights.
- Dependencies: Stage 1.
- Expected changes: `updateSignals` works out each block up to the next light, with one shared walk along the track. A block ends a little way into the depot. The three inner-loop posts are tried a step at a time near their old places until they fit. A vehicle still short of a join is not in the block beyond it.
- Verification approach: no untrue light in the first hour. No existing post, tree or mast moves. Red lights passed are recorded, and allowed until Stages 3 and 4. No jam in one hour.
- Estimate details: driver: the walk through switches and joins; uncertainty: verge flowers near new posts.
- Risks or open questions:
  - Impact: a parked train holds the depot entrance at red. Validation: `Park all` and release. Mitigation: the block's end in the depot.
- Canonical components/API contracts touched: `aheadOf`, `trainAhead`, `updateSignals`, `place`.

## Stage 3

**Estimate: 0.20**

- Goal: trains reserve their block, and joins and the depot exit are safe.
- Dependencies: Stage 2.
- Expected changes: each train, and the pickup on a lap, reserves the block behind its next light. Lights into the same track turn red. A train leaving the depot obeys the light at the join. Trains wait clear of a join, at a distance worked out as `hold` is today. A train standing at a station short of its light gives its reservation up.
- Verification approach: the three traced cases from Step 2 no longer happen. Red waits at the depot light in the opening. Three hours at each of 45, 70 and 100 km/h without a jam. Pictures of the five waiting places. `tools/selfhold.py` passes.
- Estimate details: driver: reservations and long runs; uncertainty: rare jams. This stage owns the first round of long runs.
- Risks or open questions:
  - Impact: two trains hold what the other needs. Validation: long runs. Mitigation: a train reserves one block at a time.
- Canonical components/API contracts touched: `blockAhead`, `drive`, `comingAt`, `nosePast`, `stepRail`.

## Stage 4

**Estimate: 0.12**

- Goal: the last three red lights.
- Dependencies: Stage 3.
- Expected changes: the pickup reserves the track at a crossing before it drives on, and waits at the road if a train has it. The late pass at the Front switch is traced first. If a change of route is the cause, a train keeps its route once it has reserved its block.
- Verification approach: the three known moments replayed: 10,186 s and 5,557 s at 70 km/h, 3,937 s at 100 km/h. If Stages 1 to 3 have moved them, three hours at each speed with none passed. The pickup still makes its trips and laps.
- Estimate details: driver: tracing one rare case; uncertainty: its cause.
- Risks or open questions:
  - Impact: the pickup waits too long at crossings. Validation: its trips per hour against today's. Mitigation: it asks later.
- Canonical components/API contracts touched: `trainNear`, `step` in `js/pickup.js`, `route`, `claim`.

## Stage 5

**Estimate: 0.13**

- Goal: kept layouts, and Step 2's success criteria.
- Dependencies: Stage 4.
- Expected changes: `snapshot` and `restore` keep the reservations. Fixes only, otherwise.
- Verification approach: every success criterion in Step 2, a layout kept by `main` in the middle of a run, a layout kept while a train waits at a join, and the first hour twice and after Start over.
- Estimate details: driver: the second round of long runs, which this stage owns; uncertainty: what they find.
- Risks or open questions:
  - Impact: a reopened layout has two trains in one block. Validation: ten layouts kept at different moments. Mitigation: the safe gap still keeps trains apart.
- Canonical components/API contracts touched: `snapshot`, `restore`.

## Stage 6

**Estimate: 0.08**

- Goal: the documents and the pull request.
- Dependencies: Stage 5.
- Expected changes: `docs/concepts/README.md`, `README.md`, the signal blocks checklist, the Step 4 summary, the ledger and the indexes.
- Verification approach: links, `./v3 toys check`, and a last read of the whole diff.
- Estimate details: driver: new times of the first day in several places; uncertainty: low.
- Risks or open questions: none.
- Canonical components/API contracts touched: documents only.

## Study checkpoint

- Step 3 handoff, 2026-12-31 UTC. Scope v1, reference R1. Projected total **0.80**, up from 0.70: trains need to reserve their block, and the pickup needs it at crossings too. This is new understanding, not new scope. Stage estimates are judged separately and don't add up to the total. One rater, Claude, who had seen the earlier scores.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
