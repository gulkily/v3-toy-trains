> **Feature plan:** [Step 1](./wildlife_meadows_step1_solution_assessment.md) · [Step 2](./wildlife_meadows_step2_feature_description.md) · [Step 3](./wildlife_meadows_step3_development_plan.md) · [Step 4](./wildlife_meadows_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 complete 2026-12-26; awaiting merge. Built on `feat/wildlife_meadows`, branched from `docs/town_life_epic` at `f7838c5` (Step 3 approval) because PR #2 was still open.

Storage changes: none.

## How the checks work

The scripts stay outside the repo. They open a copy of the page in a test browser and step its clock by hand.

- **Event log:** 90 simulated minutes of every train's line, job, stop and rest, plus the pickup's status. The baseline at `f7838c5` has 1,698 events. (Step 3 counted 1,268 without the pickup.)
- **Object list:** the exact position of every object, and of every flower inside the grouped ones. The baseline has 1,599 objects.
- **Frame time:** the test browser draws without a graphics card, so only the comparison counts. The baseline is about 310–330 ms a frame, 1,316 draw calls and 300,079 triangles.

## Stage 1 - Share the planting code

- Changes: the flower colours, clearance rule, plant shapes and grouped drawing moved out of the meadow block in `index.html`. The meadows now call the shared versions. Meadow patches are listed, so the verges can leave them alone.
- Verification:
  - Object list identical to the baseline: 1,599 objects, none moved, none new. Passed.
  - Event log identical: 1,698 events. Passed.
  - Frame time 312 ms, draw calls unchanged, no page errors. Passed.
- Notes: the crossing code keeps its own, slightly wider car-park check, as before.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 2 - Lineside verges

- Changes: verges on both sides of the outer loop, inner loop, lake line and depot table line, in 1-unit stretches. Nine short runs are in flower when the page opens. The home positions are listed, so the verges leave room for them.
- Verification:
  - Every plant was checked against Step 1's "doesn't sow" list with a separate script. None breaks a rule. Passed.
  - Object list: nothing existing moved; three new grouped objects hold all the verges. Passed.
  - Frame time with every verge in full flower was 15% over the baseline at first, above the 10% limit. Removing hidden end caps from stems and tufts, and trimming each patch from 20 plants to 17, brought it under. Passed; see Stage 8 for the final figure.
- Notes: verges are placed after the trees and signals, with their own random numbers. The end caps were also removed from item 1's meadow stems; they look the same.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 3 - Growth

- Changes: each plant keeps the time it was sown and the time it withers, on the page's clock. Four times a second the page redraws only verges with something changing. The runs in flower at the start are sown "a while ago" by the same rule.
- Verification:
  - Outer loop sown by hand in the test copy: sprouts at 30 seconds, full flower at 3 minutes, thinning from 10 minutes, bare at about 30 minutes. Passed.
  - Paused for a minute: nothing grew. Passed.
  - Sown again while in flower: stays in full flower. Passed.
  - Redrawing every verge at once takes about 1 ms. Passed.
  - Event log identical. Passed.
- Notes: withered stems first left tiny flat specks; fixed in this stage. Correction to Stage 2: eight runs are in flower at the start, not nine.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 4 - Sowing laps

- Changes: every third finished job is followed by a sowing lap of the next job's own line. The verge beside the back of the repair car is sown as it passes. The signal box says "sowing lake" instead of "works lake".
- Verification:
  - Event log identical: 1,698 events in 90 minutes. Passed.
  - First sowing at 244 seconds. Lake line, inner loop, outer loop and depot table are all sown within 20 minutes. Passed.
  - Park all during a sowing lap: no more seed, and the train parks. After Run, its next job sows the lake line again. Passed.
  - Lake switch held straight by hand: nothing on the lake line is sown. Passed.
- Notes: Step 3 said sowing starts at about 3.5 minutes. That is when the lap starts; the first seed falls once the train reaches the lake line, about half a minute later. A lap cut short doesn't count as finished, which is why sowing resumes at once. The depot table is sown only where the train runs on its main line, about 62 of 89 stretches.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 5 - Hopper and seed

- Changes: a green seed hopper with two spreaders at the back of the repair car. On a sowing lap the spreaders turn and grains fall. A fixed set of 80 grains is reused.
- Verification:
  - Each grain is thrown to a plant's own spot, so none can fall on a bridge, crossing or platform. Close screenshots agree. Passed.
  - No seed while the train stands or the page is paused. Passed by the code's own condition; standing trains were also seen in the 90-minute run.
  - Screenshots from Cab and Follow: the hopper sits below the cabin roof and blocks nothing. Passed.
  - Event log identical, no page errors. Passed.
- Notes: the deck had no room behind the repair cabin, so the cabin is about a third shorter and sits slightly further forward.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 6 - Homes by the lake, on buildings and on bridges

- Changes: a duck house on a moored raft, a log pile on the lake shore, bat boxes on both rail bridges and the Depot Hall, and mud nests on ledges at both ends of all five station buildings.
- Verification:
  - Close screenshots of each kind of home. Passed.
  - Clearance: the bat boxes hang outside the bridge girders and the nests are on the end walls, away from the track. The ducks stay about 1.3 units from their house. Passed.
  - Event log identical, no page errors. Passed.
- Notes: the Depot Hall's bat box first overlapped a louvre and moved to the end wall.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 7 - Homes on the land

- Changes: a barn owl box over its strip of plain grass, four hedgehog culverts (outer loop, inner loop, lake line, depot table line), three bee hotels with bare patches of soil, and a fox den in the woods on the Lake Board. The bat boxes are now a lighter wood, so they show up.
- Verification:
  - Close screenshots of every home, and of each culvert's near and far mouths. Passed.
  - Measured gaps from each home to trees, rails, roads, posts, signals and meadows: nothing overlaps. Culvert mouths stand 0.6 units from the middle of the track, clear of every train and the pickup. Passed.
  - Trees: all in their old places. Event log identical, no page errors. Passed.
  - With every verge in full flower and all homes in place, frame time is 8% above the baseline. Passed.
- Notes: homes were placed in gaps, so no tree had to move. The fox den's mouth was first hidden inside its mound; fixed. The homes add 72 draw calls here and 85 in Stage 6.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 8 - Documents, full check and handover

- Changes: a passage in `TOWN.md`, two in `README.md`, and `docs/concepts/README.md` with four entries. The live page has the same script as the repo's page, with its own header and three.js address. Its search description now mentions the verges and homes.
- Verification, against Step 2's success criteria:
  - Sowing starts within about five minutes (244 seconds) and reaches all four lines. Passed.
  - No plant stands anywhere on the "doesn't sow" list: all 4,599 checked. Passed.
  - All eight kinds of home show in close screenshots. Passed.
  - 90-minute event log identical to the baseline: 1,698 events, pickup included; no page errors. Passed.
  - Frame time with every verge in flower: 8% over the baseline. Passed, limit 10%.
  - The live page's exact file, with only the three.js address swapped for the local copy, ran for 7.5 minutes at phone size (390 × 844) without errors. Passed.
  - The updated live page opened on claude.ai: pending Ilya's look. The stored file matches the one tested, by checksum.
  - A real phone: pending. This matters most for speed, since the test browser has no graphics card.
- Final review: the diff touches `index.html`, `TOWN.md`, `README.md`, `docs/concepts/` and this cycle's records. Verges and meadows share one set of planting code. The concept entries match the names in the code.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
