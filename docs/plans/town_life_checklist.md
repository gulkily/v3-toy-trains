# Town life checklist

Coordination record for bringing Ringhallow to life: plants, animals, the town's people (their spaces, not figures yet), deliveries, weather and gentler motion. It is not a Railspike artifact and approves no implementation. Each item is its own Railspike cycle. Requested by Ilya on 2026-12-26. Approver: Ilya; no delegation.

## Resume here

Next: item 2 `wildlife_meadows` (staged), [Step 3](./wildlife_meadows/wildlife_meadows_step3_development_plan.md), written 2026-12-26; waiting for "Approved Step 3". Steps 1 and 2 are approved: Option D (sow on a working lap), with a list of places the train doesn't sow. PR #1 (item 1) is merged. PR #2 (this checklist, and item 2's Steps 1 to 3) is open; until it merges, work from `docs/town_life_epic`, then from `main`. Last session: 2026-12-26.

## Reuse inventory

Read at `06e2a43` (main) and `cc4c20b` (`feat/pollinator_plants`). Each item re-checks its own part before planning. All code is in `index.html`.

- Track wear and the works train's jobs: `JOBS`, `jobScore`, `nextJob`, `needsWork`, `stepJob`, and the wear bins (`wearOf`, `binOf`). A sowing job fits here.
- The repair and clearing car (`kind === 'plow'`), with its broom and beacon. A seed hopper fits here.
- The meadow builder (item 1): flowers as instanced meshes, with a `clear` rule for where plants may stand.
- Clearance helpers: `trackDist`, `ROADS`, `PADS`, `obstacles`, `keepOut`, `hillY`, `stationViews`.
- The pickup (`truck`): trips between car parks, and its route table `ROUTE`.
- Views (`VIEWS`, `spotView`) and camera flights (`blend` in `placeCamera`). New places can become scenic views.
- Cab interiors (`cabs`, `updateCab`), with each crew's belongings.
- The signal box rows and map (`drawDiagram`).
- `TOWN.md`: the charter and the folk history.
- `todo.txt`: the reduced-motion study.

## Items

- [x] **1. `pollinator_plants`** (one-shot) — static wildflower meadows round the Stones, in the road wye, on the hill, by the lake at Lakeside, and between the Grove Pods. [Record](./pollinator_plants/pollinator_plants_one_shot.md)
  - Status: built 2026-12-26 · PR [#1](https://github.com/gulkily/v3-toy-trains/pull/1) · merged 2026-12-26 · live page updated 2026-12-26 · checked — · accepted —
- [ ] **2. `wildlife_meadows`** (staged) — the Service train sometimes sows the lineside verges, which then grow and flower; homes for the animals agreed on 2026-12-26. [Step 1](./wildlife_meadows/wildlife_meadows_step1_solution_assessment.md)
  - Status: Step 1 approved 2026-12-26 · Step 2 approved 2026-12-26 · Step 3 written 2026-12-26; awaiting approval
- [ ] **3. `day_night`** (staged) — day and night on the layout, so the station lamps, cab lamps and night animals have a time to shine.
- [ ] **4. `moving_animals`** (staged) — bats round the bridges, swallows over the stations, a hedgehog through a culvert, the owl hunting the verges, ducks and moorhens at their house. Waits on items 2 and 3.
- [ ] **5. `weekly_standup`** (staged) — once a town "week", at lunchtime, the dispatcher calls Park all. The pickup parks at the Depot Hall, and the crews meet over lunch at the East End Store. Build the space only: a long table and benches against the Store's warm wall. No figures.
- [ ] **6. `drone_deliveries`** (staged) — a drone pad on the Store's roof, and drones bringing the town's necessities, including the standup lunch.
- [ ] **7. `town_ways`** (one-shot) — add to `TOWN.md` what Ilya said about the town: drones deliver most necessities, it exports very little, its income comes from the secure datacenters, and most adults work on its infrastructure.
- [ ] **8. `snow`** (staged) — snow falls and settles; the plough on the repair car clears the track.
- [ ] **9. `reduced_motion`** (staged; documentation first) — a study of what to do for people who prefer no animation, from `todo.txt`.
- MVP line: items 1–2. Items 3–9 are candidates, not commitments.

## Decisions so far

- No human figures yet, "just the space for them" (2026-12-26).
- The Service train sows the verges: "can we use the service train to sometimes seed the pollinators?" (2026-12-26).
- The Stones meadow, "the meadow nobody mows": "agree". All the other suggested places and animals: "agree on all your other suggestions" (2026-12-26).
- Start with "a most basic just putting some pollinator plants in the best places and nothing else", as a one-shot (2026-12-26). That became item 1.
- The town: "80% of the adult population works on the town's infrastructure"; "most of the town's necessities are delivered by drones. the town exports very little, most of its income is from the secure datacenters" (2026-12-25).
- The standup: "once a 'week', the truck driver has to meet with the maintenance train driver and all the other drivers for a standup, and they need to do it over lunch" (2026-12-25).
- Item 2 sows on working laps (Option D), and leaves alone the places listed in its Step 1: "yes, please add, and approved step 1" (2026-12-26).

## Open questions

1. How long is a town "week", in town seconds? (item 5)
2. Should the population estimate (about 70: some 56 adults and 15 children) go into `TOWN.md`? (item 7)
3. Does night dim the whole layout, or only light the lamps? (item 3)
4. Does snow come and go on its own, or does someone turn it on? (item 8)

## Later, not planned

- Bees drifting between the flowers.
- Sedum on the Store's roof, and climbers up the heat-pipe stands.
- Folk names for the Thinking Houses.
- Signals at merge points, so a train joining from a crossover cannot slip in close ahead of another.
