> **Feature plan:** [Step 1](./homes_step1_solution_assessment.md) · [Step 2](./homes_step2_feature_description.md) · [Step 3](./homes_step3_development_plan.md) · [Step 4](./homes_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-26; approved 2026-12-26 by Ilya ("approved step 3")

Epic: [town life checklist](../town_life_checklist.md), item 11. Step 2 approval: commit `4a7c1aa`.

Storage changes: none. The kept layout keeps its format. Its existing check on the roads makes the pickup start again once.

## Completion Contract

- **Normal entry:** open the page. The Apartments, the Emergency Office, the Ranger's Cabin and the picnic tables are there, and the view arrows reach the Apartments and the Cabin.
- **Recovery:** a layout kept before this change opens with trains, track and camera as they were, and the pickup at the Hill House. Start over works as today.
- **External check:** none. The live page is not updated in this cycle. A real phone check is left to Ilya's review.
- **Release:** a PR from `feat/homes` to `main` for Ilya to merge. Claude does not merge it.

## Tried before planning

A throwaway copy of the page, outside the repo, had both new roads and plain blocks for the buildings.

- Added the ordinary way, the new roads removed one of the 27 signals and changed 51 of the 331 verge stretches.
- With the new roads kept out of the shared placement rules, all 140 trees and 27 signals stayed put. Only the two verge stretches at the new crossing changed.
- The crossing's panels and signs appeared by themselves. The road clears the nearest tree by 0.85 and the nearest signal by 0.79, measured from its middle; the road is 0.56 wide.
- A block 2.1 high for the Apartments hid no track, station or train in the Overview.

## Key Risks

- **High risk: trees, signals or flowers move.** Validation: compare every position with the baseline after each stage. Mitigation: the method tried above. New things use no shared random numbers.
- **High risk: slower on phones.** Validation: draw calls and frame time after Stages 2 and 3. Mitigation: windows, balconies and railings draw as groups; fewer small parts if frame time rises more than 10%.
- **Trains behave differently.** Validation: the event log of a simulated hour matches the baseline. Mitigation: nothing new touches the trains' code.

## Decisions made here

- **Layout:** the road runs between the two buildings to a small paved forecourt in front. The Apartments are on the left. The Emergency Office is on the right, with its garage doors facing the viewer, so you can see them from the usual side.
- **Sizes:** the Apartments are about 3 wide, 1.7 deep and 2.1 high, twice as high as the Store. The Office is about 2 wide and 0.75 high.
- **The Emergency Office's sign** says "Emergency".
- **Checks:** the repo has no tests. The scripts stay outside it, and Step 4 records their results.

## Stage 1

- Goal: the two new roads and the level crossing, with everything else unmoved.
- Dependencies: approved Step 3; branch `feat/homes` from `main`.
- Expected changes: a paved road from the spur by the Depot Hall, across the line from the bridge, to a forecourt. A dirt drive from the dirt road into the Lake Board woods, with room for a truck. Both are marked as added later, so placement of trees, signals and verges ignores them. Flowers standing at the new crossing are then removed.
- Verification approach: save the baseline first: positions, an hour's event log, draw calls and frame time. Then compare. Open a layout kept on `main`. Take a close screenshot of the crossing.
- Risks or open questions:
  - Impact: a shifted forest, or a lost signal.
  - Early warning / validation: the position comparison.
  - Mitigation: the method tried above.
- Canonical components/API contracts touched: `ROADS`, `ribbon`, `patch`, `keepOut`, `nearRoad`, `verges`, `ROAD_KEY` (`index.html`).

## Stage 2

- Goal: the Apartments and the Emergency Office.
- Dependencies: Stage 1.
- Expected changes: a four-floor building with windows, balconies, a front door and a flat roof; a low office with two garage doors, a door, a name board and a small siren mast. Signs of life: a bench, bicycles by the door, washing on a balcony or line.
- Verification approach: close screenshots from the front and back. Screenshots from every existing view. Distances to track, roads and trees. Draw calls and frame time.
- Risks or open questions:
  - Impact: many small parts slow the page, or the building looks like a plain block.
  - Early warning / validation: frame time and close screenshots.
  - Mitigation: grouped drawing; detail on the sides people see most.
- Canonical components/API contracts touched: `box`, `cyl`, `mat`, `sign`, `homeAt`, `put`; instanced meshes as in the bee hotels.

## Stage 3

- Goal: the Ranger's Cabin.
- Dependencies: Stage 1.
- Expected changes: a small log cabin with a pitched roof, a stone chimney and a porch, at the end of the drive. Signs of life: a woodpile and a bench on the porch.
- Verification approach: close screenshots. Distances to trees, the fibre line's markers and the fox den. Positions still match the baseline.
- Risks or open questions:
  - Impact: trees hide the cabin.
  - Early warning / validation: a screenshot from its planned view.
  - Mitigation: turn the porch towards the clearing, or shift the cabin within it.
- Canonical components/API contracts touched: `homeAt`, `put`, `woodM`, `darkWoodM`, `stoneM`; the fox den's place in `HOMES_AT`.

## Stage 4

- Goal: picnic tables by the Store.
- Dependencies: none beyond Stage 1's baseline.
- Expected changes: three or four wooden tables with benches, at slightly different angles, on the grass between the Store and East End station. The ground along the Store's walls stays free for item 5.
- Verification approach: distances to trees, track, the platform and the Store. Close screenshots, including from the East End and Store views.
- Risks or open questions:
  - Impact: tables too small to recognise.
  - Early warning / validation: the East End Store view.
  - Mitigation: slightly larger than true scale, as the animals' homes are.
- Canonical components/API contracts touched: `homeAt`, `put`, `woodM`.

## Stage 5

- Goal: reach the new places with the view arrows.
- Dependencies: Stages 2 and 3.
- Expected changes: two more views, "The Apartments" and "The Ranger's Cabin", among the scenic views.
- Verification approach: step through every view both ways. Keep a layout in each new view and reopen it. Fly to and from "Under the tables". Screenshots at desktop and phone size.
- Risks or open questions:
  - Impact: a flight passes through the building.
  - Early warning / validation: check the camera's path in flights to and from the new views.
  - Mitigation: change the view's angle or distance.
- Canonical components/API contracts touched: `VIEWS`, `spotView`, `stepView`.

## Stage 6

- Goal: write it down, check the whole feature and hand it over.
- Dependencies: Stages 1–5.
- Expected changes: a `TOWN.md` chapter with the homes and the item 7 facts, stamped with the true second of the Record; a line in `README.md`; entries in `docs/concepts/`; the checklist (items 7 and 11), index and Step 4 summary; the PR.
- Verification approach: go through every success criterion in Step 2. Check each town fact against Ilya's words in the checklist. Review the whole diff.
- Risks or open questions:
  - Impact: the chapter invents facts about the town.
  - Early warning / validation: the comparison with Ilya's words.
  - Mitigation: leave out anything he didn't say, including the population estimate.
- Canonical components/API contracts touched: `TOWN.md`, `README.md`, `docs/concepts/README.md`.

## Concepts touched

As in Step 2: homes for people (created), roads and level crossings (created), meadows (changed), animal homes (unchanged). Stage 6 writes the entries and checks them against the code.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
