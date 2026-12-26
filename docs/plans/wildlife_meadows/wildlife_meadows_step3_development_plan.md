> **Feature plan:** [Step 1](./wildlife_meadows_step1_solution_assessment.md) · [Step 2](./wildlife_meadows_step2_feature_description.md) · [Step 3](./wildlife_meadows_step3_development_plan.md) · [Step 4](./wildlife_meadows_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-26; approved 2026-12-26 by Ilya ("approved step 3")

Epic: [town life checklist](../town_life_checklist.md), item 2. Step 2 approval: commit `3b0ab4f`.

Storage changes: none. Nothing is saved between visits.

## Completion Contract

- **Normal entry:** open the page and press Run. Within about five minutes the Service train sows, the signal box says so, and flowers follow. All homes stand from the start.
- **Recovery:** Park all stops the seed, and Run brings sowing back. Pause stops growth. A switch held by hand limits sowing to the track the train covers. A reload starts the verges again.
- **External check:** the live page gets the same change and opens without errors. A real phone check is left to Ilya's review.
- **Release:** a PR to `main` for Ilya to merge. Claude does not merge it.

## Key Risks

- **High risk: too slow on phones.** Validation: Stage 2 measures frame time with every verge in full flower, before anything else is built on it. Mitigation: draw all verge flowers together and lower their number until frame time stays within 10% of today's.
- **High risk: trains behave differently.** Validation: the same 90-minute simulated run gives an identical event log every time (1,268 events, checked twice on 2026-12-26 at `9967069`). Any difference after a stage is a real change. Mitigation: sowing only reads the train's job and position; it never sets them.
- **Scenery shifts.** Trees and other scenery share one seeded random sequence. Validation: compare tree positions before and after. Mitigation: verges and homes use their own seeded sequence. A tree may move only where a home needs its spot.

## Decisions made here

- **When it sows:** every third job. In the simulated run that starts at about 3.5 minutes and reaches the lake line, inner loop, outer loop and depot table in turn. Each line is sown again about every 15–30 minutes.
- **Growth:** sprouts within 30 seconds, full flower at about 3 minutes, thinning until about 30 minutes. Sowing a verge that is still in flower tops it up; it never resets to bare.
- **Checks:** the repo has no tests. The simulation and screenshot scripts stay outside it, and Step 4 records their results.

## Stage 1

- Goal: share item 1's planting code, with nothing visibly changed.
- Dependencies: approved Step 3; a feature branch, `feat/wildlife_meadows`.
- Expected changes: the flower shapes, colours, clearance rule and instanced drawing move out of the meadow block so verges can use them. The meadows call the shared versions.
- Verification approach: save the baseline first: event log, tree positions, flower positions, draw calls and frame time. After the change, all positions and the log are identical.
- Risks or open questions:
  - Impact: item 1's meadows change by accident.
  - Early warning / validation: compare flower positions one by one.
  - Mitigation: keep the order of random calls the same.
- Canonical components/API contracts touched: the meadow builder, `trackDist`, `ROADS`, `PADS`, `obstacles`, `stationViews` (`index.html`).

## Stage 2

- Goal: verges exist, with a few stretches in flower when the page opens.
- Dependencies: Stage 1.
- Expected changes: a list of home positions, so verges can leave room for them. A list of planting spots on both sides of the track, grouped by track stretch. Spots on Step 1's "doesn't sow" list are dropped: bridges, crossing gaps, the depot yard, the lake shore, culvert mouths, the Stones side of the bend, item 1's meadows, the owl's grass strip and the bare patches for bees.
- Verification approach: check every spot against each rule in code. Take close screenshots of each line. Measure frame time with every verge in full flower.
- Risks or open questions:
  - Impact: too many flowers slow the page.
  - Early warning / validation: the full-flower measurement in this stage.
  - Mitigation: lower the count per stretch before going on.
- Canonical components/API contracts touched: the shared planting code; `segs` and `binOf` for stretches; `keepOut`.

## Stage 3

- Goal: a sown stretch sprouts, flowers and thins out.
- Dependencies: Stage 2.
- Expected changes: each stretch remembers when it was sown, on the page's running clock. A few times a second, only stretches that are changing get redrawn. The stretches in flower at the start follow the same rule and begin at different ages.
- Verification approach: sow one stretch by hand in the test copy. Take screenshots at 30 seconds, 3 minutes and 30 minutes. Pause and confirm nothing grows. Measure frame time during growth.
- Risks or open questions:
  - Impact: stutter while many stretches grow at once.
  - Early warning / validation: frame time with a whole line growing.
  - Mitigation: redraw fewer times a second, or a few stretches at a time.
- Canonical components/API contracts touched: the main loop's timed updates (as `paintWear` does today); `clock`.

## Stage 4

- Goal: the Service train sows on every third job, and the signal box says so.
- Dependencies: Stage 3.
- Expected changes: each new job is counted, and every third is a sowing lap. While it lasts, each stretch of that job's own line is sown once the repair car has passed. Park all ends it. The Service row says "sowing lake" in place of "works lake".
- Verification approach: the event log matches the baseline exactly. All four lines are sown in 90 minutes, the first within five minutes. Try Park all during a sowing lap, then Run. Hold a switch by hand and confirm only covered track is sown.
- Risks or open questions:
  - Impact: a change in the job planner alters traffic.
  - Early warning / validation: the exact log comparison.
  - Mitigation: keep the count separate from the job choice.
- Canonical components/API contracts touched: `nextJob`, `stepJob`, `stepWear`, `duty`, `JOB_SHORT`.

## Stage 5

- Goal: you can see the seed being dropped.
- Dependencies: Stage 4.
- Expected changes: a hopper with a spreader on the repair car. On a sowing lap the spreader turns and seed falls to both sides, only where the verge can be sown. A small fixed set of seed grains is reused.
- Verification approach: follow the Service train on a sowing lap and take close screenshots. No seed falls over a bridge, a crossing or a station, or while the train is parked. The hopper doesn't block the view from the cab.
- Risks or open questions:
  - Impact: the hopper hides the beacon or the cab view.
  - Early warning / validation: screenshots from Follow and Cab.
  - Mitigation: a lower hopper, on the deck behind the cabin.
- Canonical components/API contracts touched: `makeCar` (`kind === 'plow'`); the broom's animation in `placeTrain`.

## Stage 6

- Goal: homes by the lake, on buildings and on bridges.
- Dependencies: Stage 2 (positions).
- Expected changes: a duck house near the ducks, a log pile for frogs and newts on the shore, bat boxes on the bridges and the Depot Hall, and nest ledges under the station roofs.
- Verification approach: close screenshots of each home. None touches a train's path, checked by running every train past it. The ducks don't swim through the duck house.
- Risks or open questions:
  - Impact: a train or the pickup passes through a home.
  - Early warning / validation: check each home against the track and road distances.
  - Mitigation: move it, using the same clearance rules as other scenery.
- Canonical components/API contracts touched: `box`, `cyl`, `mat`, `LAYOUT.lake`, `stationViews`, `keepOut`, `obstacles`.

## Stage 7

- Goal: homes on the land.
- Dependencies: Stage 2 (positions).
- Expected changes: an owl box on a post facing its strip of plain grass, small hedgehog culverts under the line, bee hotels beside the meadows with bare patches near them, and a fox den in the woods.
- Verification approach: close screenshots of each home, and of each culvert from both sides. Compare tree positions with the baseline. The event log still matches.
- Risks or open questions:
  - Impact: culverts are too small to see, or look like a hole in the track bed.
  - Early warning / validation: screenshots from the nearest existing view.
  - Mitigation: make the mouths larger than true scale, with a pale stone edge.
- Canonical components/API contracts touched: the track bed drawing; `keepOut`; the tree placement.

## Stage 8

- Goal: write it down, check the whole feature and hand it over.
- Dependencies: Stages 1–7.
- Expected changes: a short passage in `TOWN.md`, a line in `README.md`, and `docs/concepts/` with four entries: works train jobs, track wear, meadows and animal homes. The same change goes to the live page, which keeps its own three.js address. The checklist, index and Step 4 summary are updated, and a PR is opened.
- Verification approach: go through every success criterion in Step 2. Take screenshots at phone size. Read the live page again before editing, then open it afterwards and check for errors.
- Risks or open questions:
  - Impact: the live page loses an edit made since it was last read.
  - Early warning / validation: compare its version with the one last read.
  - Mitigation: merge the edit before publishing.
- Canonical components/API contracts touched: the live page; `TOWN.md`; `README.md`.

## Branch

If PR #2 is merged by then, `feat/wildlife_meadows` starts from `main`. If not, it starts from `docs/town_life_epic`, and its PR also carries PR #2's documents.

## Concepts touched

As in Step 2: works train jobs (changed), track wear (used unchanged), meadows (changed), animal homes (created). Stage 8 writes the entries and checks them against the code.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
