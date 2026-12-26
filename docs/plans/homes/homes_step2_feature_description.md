> **Feature plan:** [Step 1](./homes_step1_solution_assessment.md) · [Step 2](./homes_step2_feature_description.md) · [Step 3](./homes_step3_development_plan.md) · [Step 4](./homes_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-26; approved 2026-12-26 by Ilya ("approved step 2")

Epic: [town life checklist](../town_life_checklist.md), item 11. Step 1 approval: commit `12b2654`, Option A.

## Problem

Ringhallow has stations, a shop and datacenters, but nowhere for anyone to live, no base for the ranger, and nowhere to sit outside.

## Added with the Step 1 approval

"Perhaps add some picnic tables around the store?" (Ilya, 2026-12-26). They are in this cycle. The open grass between the Store and East End station has room for three or four without moving a tree.

## User stories

- As a visitor, I want to find where people live, work and eat lunch so that the town feels lived in.
- As a visitor, I want to come across the ranger's cabin in the woods so that exploring the Lake Board pays off.
- As Ilya, I want the ranger's truck and the thermal network to have buildings and roads to start from.
- As Ilya, I want the trains to run as they do now so that the new buildings break nothing.

## Core requirements

1. **Apartments and Emergency Office.** An apartment building of about four floors with balconies, and one low office beside it with two garage doors, at the front of the East Board. A paved road joins them to the road by the Depot Hall, with a proper level crossing.
2. **The Ranger's Cabin.** One cabin in the Lake Board woods, on a short dirt drive with room for a truck, away from the fox den.
3. **Picnic tables.** Three or four tables with benches on the grass by the Store. They leave the Store's walls free for the standup table (item 5).
4. **Signs of life, no figures.** A bench, bicycles, washing on a line, a woodpile.
5. **Everything else stays.** Trees, signals, trains and the pickup's trips are as before.

`TOWN.md` gains a chapter on the homes and the item 7 facts: drones bring most necessities, the town exports very little, most of its income comes from the secure datacenters, and 80% of the adults work on its infrastructure.

## Delivery scope

Application change:

- `index.html`.
- `TOWN.md` and `README.md`.
- `docs/concepts/`: the entries below.
- This cycle's plans, the index and the checklist.

Not included: the ranger's truck (item 14), the thermal network (item 12), the standup table (item 5), lights at night (item 3), more cabins, figures, tappable buildings, the population estimate, and updating the live page.

## Completion boundary

- **Normal entry:** open the page. The buildings are there from the start, and the view arrows step to the Apartments and to the Ranger's Cabin.
- **Coming back to a kept layout:** trains, track and camera return as they were. The pickup starts again from the Hill House, once, because the roads have changed.
- **Start over:** works as today.
- **Release:** a PR for Ilya to merge.

## Risks

- **The forest moves.** Trees and flowers are placed by chance, so one new road could shift them all. Check first: compare every tree, signal and flower before and after. Mitigation: add the new things after the trees, and clear flowers only where the new crossing goes.
- **Slower on phones.** Windows and balconies add many small parts. Check first: draw calls and frame time before and after. Mitigation: draw repeated parts as one group.
- **The new crossing disturbs trains.** Check first: an hour's simulated run before and after. Mitigation: it is scenery only, and nothing drives over it yet.
- **The building blocks a view.** Check first: screenshots from every existing view. Mitigation: move or lower the building.

## Shared component inventory

All in `index.html`.

- Roads, surfaces and automatic level crossings (`ROADS`, `ribbon`, `patch`, `crossRuns`): extend with the new road and the drive.
- Building pieces (`box`, `cyl`, `mat`), as used for the Store and the stations: reuse.
- Name boards (`sign`): reuse for the Emergency Office.
- Grouped drawing (instanced meshes, as in `plantMesh`): reuse the approach for windows and balconies.
- Placement checks (`trackDist`, `plantable`, `sowable`, `HOMES_AT`): reuse, so verges and new things keep apart.
- Views (`VIEWS`, `spotView`): extend with two.
- Kept layout (`snapshot`, `restore`, `ROAD_KEY`): used unchanged.

## Concepts touched

- Homes for people: created.
- Roads and level crossings: created, covering what exists and what is added.
- Meadows: changed, with a gap at the new crossing.
- Animal homes: unchanged.

## Simple user flow

1. Open the page and step through the views to the Apartments.
2. Follow the new road back past the crossing to the Store, and find the picnic tables.
3. Step on to the Ranger's Cabin in the woods.

## Success criteria

- All 140 trees and 27 signals stand where they do now. Flowers change only beside the new crossing.
- Over a simulated hour, each train's laps, stops and jobs match the run before the change. The pickup makes the same trips. There are no page errors.
- No new thing touches a track, a road, a tree or an animal's home.
- A layout kept before the change opens as described above. One kept after it goes on like an unbroken run.
- Frame time in the test browser stays within 10% of today's.
- Close screenshots of each new place, at desktop and phone size. A real phone check is left to Ilya's review.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
