> **Feature plan:** [Step 1](./homes_step1_solution_assessment.md) · [Step 2](./homes_step2_feature_description.md) · [Step 3](./homes_step3_development_plan.md) · [Step 4](./homes_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 complete 2026-12-26; awaiting merge. Built on `feat/homes`, branched from `main` at `966d92d` (Step 3 approval)

Storage changes: none.

## How the checks work

The scripts stay outside the repo. They open a copy of the page in a test browser and step its clock by hand.

- **Baseline:** `main` at `966d92d`. 1,829 objects, 140 trees, 27 signals, 331 verge stretches, and 1,133 events in a simulated hour (each train's line, job, stop and rest, and the pickup's status). Two baseline runs gave the same event log.
- **Object list:** every object's position is compared, apart from the two ducks, which swim by the wall clock.

## Stage 1 - The roads and the level crossing

- Changes: a paved road from the spur, across the line from the bridge, to a forecourt; a dirt drive into the Lake Board woods with room for a truck. Both are marked `later` in `ROADS`, so trees, signals and verges are placed as if they weren't there. Flowers at the new crossing are then removed.
- Verification:
  - Trees and signals identical; nothing existing moved. Only the two verge stretches at the crossing changed. Passed.
  - Event log identical, pickup trips included. Passed.
  - A layout kept on `main` opens with trains, track and views as they were, and the pickup at the Hill House. Passed.
  - Close screenshots of the crossing and the drive; no page errors. Passed.
- Notes: the crossing's panels and signs come from the existing level crossing code.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 2 - The Apartments and the Emergency Office

- Changes: a four-floor brick building with windows on every side, six balconies, a front door, washing on the roof, a bench and two bicycles. Beside it, one low office with two garage doors onto the forecourt, an "Emergency" board and a siren. Repeated parts are drawn as groups by one small helper, `many`, which the bee hotels' code did only for itself.
- Verification:
  - Trees, signals and all existing objects unmoved. Passed.
  - Nearest track 4.6 from the Apartments and 2.9 from the Office. The road's edge clears both walls (0.08 and 0.18), and no tree comes within 1.4. Passed.
  - Draw calls 1,626 against 1,545; frame time about 3% higher at most. Passed.
  - Close screenshots from the front and back; no page errors. Passed.
- Notes: one tall tree stands in front of the pair. It stays, and the view in Stage 5 looks past it.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 3 - The Ranger's Cabin

- Changes: a small log cabin with a pitched green roof, a stone chimney, a porch with a bench, and a woodpile, turned to face the clearing. The drive ends in a patch of dirt big enough for a truck.
- Verification:
  - Trees, signals and all existing objects unmoved. Passed.
  - Distances to trees, roads and the fox den measured: nothing touches, and the den is over 2 units away. Passed.
  - Close screenshots from three sides; no page errors. Passed.
- Notes: the cabin is hard to see from the dirt road, through the trees. From the lake side it stands in the open.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 4 - Picnic tables

- Changes: four wooden tables with benches on the grass between the Store and East End station, round a tree that already stood there.
- Verification:
  - Trees, signals and all existing objects unmoved. Passed.
  - Every table is at least 0.4 from the nearest foliage, 2.2 from the nearest track and 1.6 from the Store's wall, so item 5 keeps its space. Passed.
  - Close screenshots, and the East End Store view, where two of them show; no page errors. Passed.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 5 - Two new views

- Changes: "The Apartments" and "Ranger's Cabin" join the scenic views. The forecourt's edge and the Apartments' path now meet the road cleanly.
- Verification:
  - The arrows step through all 23 views, forwards and back, with the right names. Passed.
  - A layout kept in either new view reopens in it with the same camera. Passed.
  - 6,160 steps of flights between the new views and every other view, "Under the tables" included, never pass through a new building or a tabletop. Passed.
  - Screenshots of the Overview, every station, the depot, the Stones, the Lake, the Bridge and the East End Store: the new buildings hide nothing. Passed.
  - Both new views at desktop and phone size. Passed.
- Notes: Step 3 called the second view "The Ranger's Cabin". The shorter name keeps the controls at their usual height on a phone.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*

## Stage 6 - Written down and checked as a whole

- Changes: two passages in `TOWN.md`, stamped with the true second each part was committed; `README.md`; two entries in `docs/concepts/`; the checklist (items 7 and 11) and the index. `README.md` also said every road ends in a car park, which PR #7 had already changed; corrected.
- Verification, against Step 2's success criteria:
  - All 140 trees and 27 signals where they were. Flowers changed only in the two stretches at the crossing. Passed.
  - Simulated hour: 1,133 events, identical to `main`, pickup trips included; no page errors. Passed.
  - Nothing new touches a track, road, tree or animal's home. Passed; distances are in the stages above.
  - A layout kept on `main` opens as described. One kept on this branch, reopened and run for five minutes, went on exactly like the unbroken run. Start over works. Passed.
  - Frame time in the test browser about 3% above `main` on average, within the 10% limit; 1,683 draw calls against 1,545. Passed.
  - Close screenshots of each place, and both new views at phone size. Passed.
  - Town facts compared with Ilya's words in the checklist; the population estimate is left out. Passed.
- Not checked: a real phone.
- Not included, as agreed in Step 2: the live page.
- Requests during the work: the two Follow view problems Ilya reported are logged as item 15 and not changed here.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
