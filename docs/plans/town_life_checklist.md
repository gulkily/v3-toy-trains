# Town life checklist

Coordination record for bringing Ringhallow to life: plants, animals, the town's people (their spaces, not figures yet), deliveries, weather and gentler motion. It is not a Railspike artifact and approves no implementation. Each item is its own Railspike cycle. Requested by Ilya on 2026-12-26. Approver: Ilya; no delegation.

## Resume here

Next: Ilya reviews and merges item 29 `hour_plot` ([Step 4](./hour_plot/hour_plot_step4_implementation_summary.md)). Also: Ilya reviews and merges item 27 `flower_growth` ([record](./flower_growth/flower_growth_one_shot.md)). Then item 14 `ranger_truck` (staged): write its Step 1. Items 1, 2, 7, 10, 11, 13, 15 to 26 are merged, and so are PR #22 (the pickup parks smoothly), PR #23 (Hillside Halt's outer platform), the phone panels (PR #12) and opening in Run (PR #13). Work from `main`. After each merge, the live toy needs `./v3 toys add` on the server (see `README.md`). Last session: 2026-12-28.

Not checked on a real phone: how smoothly it runs, and two-finger gestures under the tables.

## Proposed order (2026-12-26, awaiting Ilya)

Ilya found the list "very hefty", added items 10 to 12 and asked how to prioritize. Items keep their numbers; this is the order to build them in.

| Order | Item | Size | Why here |
| --- | --- | --- | --- |
| 1 | 13 `road_ends` | small | Visual fixes to what is there now |
| 2 | 10 `under_tables` | small | Quick and funny, and the thermal network needs the view |
| 3 | 11 `homes` | medium | Gives the network buildings to serve and the ranger a base; takes in item 7 `town_ways` |
| 4 | 19 `fox` | small | Ilya, 2026-12-27: one animal before the ranger's truck |
| 5 | 21 `watch` | small to medium | Ilya, 2026-12-27: before the ranger's truck, for the hour-long video |
| 6 | 14 `ranger_truck` | medium to large | Starts from the ranger's cabin built in item 11 |
| 7 | 12 `thermal_network` | large | The centerpiece |
| 8 | 9 `reduced_motion` | small | The toy is public now, so this shouldn't wait behind the large items |
| 9 | 3 `day_night` | large | Windows, lamps and night animals depend on it |
| Later | 5 `weekly_standup` with 6 `drone_deliveries`, 4 `moving_animals`, 8 `snow` | large each | Nothing above waits on them |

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
- [x] **2. `wildlife_meadows`** (staged) — the Service train sometimes sows the lineside verges, which then grow and flower; homes for the animals agreed on 2026-12-26. [Step 1](./wildlife_meadows/wildlife_meadows_step1_solution_assessment.md)
  - Status: Steps 1 to 3 approved 2026-12-26 · built 2026-12-26 · PR [#3](https://github.com/gulkily/v3-toy-trains/pull/3) · merged 2026-12-26 · live page updated 2026-12-26 · checked — · accepted —
- [ ] **3. `day_night`** (staged) — day and night on the layout, so the station lamps, cab lamps and night animals have a time to shine.
- [ ] **4. `moving_animals`** (staged) — bats round the bridges, swallows over the stations, a hedgehog through a culvert, the owl hunting the verges, ducks and moorhens at their house. Waits on items 2 and 3.
- [ ] **5. `weekly_standup`** (staged) — once a town "week", at lunchtime, the dispatcher calls Park all. The pickup parks at the Depot Hall, and the crews meet over lunch at the East End Store. Build the space only: a long table and benches against the Store's warm wall. No figures.
- [ ] **6. `drone_deliveries`** (staged) — a drone pad on the Store's roof, and drones bringing the town's necessities, including the standup lunch.
- [x] **7. `town_ways`** (built within item 11, 2026-12-26) — add to `TOWN.md` what Ilya said about the town: drones deliver most necessities, it exports very little, its income comes from the secure datacenters, and most adults work on its infrastructure.
- [x] **8. `snow`** (staged) — snow lies on everything, and the plough on the repair car clears the track. Built 2026-12-31 as [winter](./winter/winter_step4_implementation_summary.md), with a New Year's Eve ending. No snow falls: Ilya left that out.
- [ ] **9. `reduced_motion`** (staged; documentation first) — a study of what to do for people who prefer no animation, from `todo.txt`.
- [x] **10. `under_tables`** (one-shot, merged 2026-12-26) — the camera can go below the tabletops, with a view of its own, and there are things to find there, such as gum.
- [x] **11. `homes`** (staged; merged 2026-12-26, PR #9; live on ZenMemes 2026-12-26) — an apartment building with one office beside it for all the emergency services, and one cabin in the less populated area to start with, the ranger's (item 14); more cabins can follow. No figures. Record the town facts of item 7 in `TOWN.md` in the same cycle. Picnic tables by the Store were added with the Step 1 approval. [Step 1](./homes/homes_step1_solution_assessment.md)
- [ ] **12. `thermal_network`** (staged) — a thermal energy network that serves the whole town: a pipe loop and a connection to each building, hidden under the tables until you look down there. The Depot Hall already warms the Store (Charter, Article 9); the network extends that. Geothermal is not in the first version (see Decisions). Waits on items 10 and 11.
- [x] **13. `road_ends`** (one-shot, merged 2026-12-26) — two changes; everything else on the roads stays as it is.
  - The Hill House loses its car park. The road goes right up to the entrance and ends there. The pickup pulls up to the door, then backs out and turns round, on a small turnaround or just on the grass. Today its car park (`PADS.hill`) is across the inner line from the door, so this also removes that level crossing.
  - The Depot Hall's car park (`PADS.hall`) gets a more natural shape, with smooth curves instead of sharp corners, above all at its entrance.
  - The pickup's kept place (`snapshot()`, PR #6) goes by distance along its road, so the changed roads must make an old one start fresh.
- [ ] **14. `ranger_truck`** (staged) — a second truck, a ranger's more than a police car, that looks after the whole town: it patrols everywhere and goes off-road a little. The pickup's code is written for one vehicle, so this needs: two vehicles on one-lane roads giving way to each other, off-road routes clear of trees, the Stones and the animals' homes, level crossings, its own Follow and Cab views, and a place in `snapshot()`. Its base is the ranger's cabin from item 11.
- [x] **15. `follow_view_fixes`** (one-shot; merged 2026-12-26, PR #11) — two problems Ilya found while testing.
  - "The follow mode for vehicles is very jerky, please calm it down." Not yet explained. In a first test the pickup's heading jumped by up to 14 degrees in one frame, and the Follow camera swings with the heading. Also to check: uneven frame rates on a real device, and the trains.
  - "When I switched to follow the truck by clicking on it, the selector in the panel didn't change." Reproduced on `main`: the camera follows the pickup but the selector still says "Overview". `rideOn` updates the selector before it changes the mode, and a second tap, into the cab, doesn't update it at all. The same code handles taps on trains.
- [x] **16. `honest_signals`** (one-shot; merged 2026-12-26, PR #15) — "i'm seeing trains go past red signals all the time, how to fix?"
  - Then: "trains should wait for red signals". Trains and the pickup now obey the signals; see the [record](./honest_signals/honest_signals_one_shot.md).
  - Cause, measured on `main` over an hour at 45 km/h: all 1,193 signals were red when a train reached them. `trainAhead` looks for a train within about a unit of the signal, so it finds the arriving train and turns the signal red just before its nose gets there.
  - Tried in a throwaway copy: counting a train only once its nose is past the signal leaves 44 reds. Those are real: trains keep 4 apart, but a signal is red up to 7 ahead. Turning red only within the distance trains keep (`BLOCK` just under `SAFE_GAP`) leaves none. The trains' driving is unchanged.
  - Also: on the shared bridge lines and nearby tracks, trains pass the backs of other signals, about 125 of them red in the hour. A hood that shows the lamp only to the trains it is for would hide those.
- [x] **17. `follow_scenes`** (one-shot; merged 2026-12-27, PR #19) — Follow as still scenes of about 5 to 15 seconds with a transition between them, because the moving camera is disorienting. [Record](./follow_scenes/follow_scenes_one_shot.md)
- [x] **18. `church`** (one-shot; merged 2026-12-26, PR #16) — "this town oughta have a church, can you please find a good place for it and add it." See the [record](./church/church_one_shot.md).
- [x] **19. `fox`** (one-shot; merged 2026-12-27, PR #17) — "can we please add one animal(s) before ranger_truck" (2026-12-27). The fox comes out of its den in the woods by the ranger's cabin. The other animals stay in item 4. See the [record](./fox/fox_one_shot.md). It now goes further, over the rails too, and the ducks use the whole lake: see [wider_range](./wider_range/wider_range_step4_implementation_summary.md).
- [x] **20. `gentle_start`** (one-shot; merged 2026-12-27, PR #18) — "start as if we had just run park all and just switched it to run. let the map come to life gradually." See the [record](./gentle_start/gentle_start_one_shot.md).
- [x] **21. `watch`** (one-shot; merged 2026-12-27, PR #20) — a view that wanders the town by itself, with the controls hidden, for watching and for recording the hour-long video. [Record](./watch/watch_one_shot.md)
- [x] **22. `watch_ball`** (one-shot; merged 2026-12-28, PR #24) — "where the ball is": Watch follows the most interesting thing on the layout, with highs and lows. [Record](./watch_ball/watch_ball_one_shot.md)
- [x] **23. `church_center`** (one-shot; merged 2026-12-28, PR #25) — the church moves to the depot table and gets a look for everyone, still plainly a church. [Record](./church_center/church_center_one_shot.md)
- [x] **24. `opening`** (one-shot; merged 2026-12-28, PR #26) — a first visit opens on the Overview and flies down to Red, then Watch; every Watch scene has something moving, and transitions don't pause it. [Record](./opening/opening_one_shot.md)
- [x] **25. `clear_signs`** (one-shot; merged 2026-12-28, with PR #28) — the camera keeps station names clear, and scenes last up to a minute where there is something to follow. [Record](./clear_signs/clear_signs_one_shot.md)
- [x] **26. `wild_seeds`** (one-shot; merged 2026-12-28, PR #28) — the sown seeds look like wildflower seed, not sparks. [Record](./wild_seeds/wild_seeds_one_shot.md)
- [x] **27. `flower_growth`** (one-shot with approval; built 2026-12-28, awaiting merge) — flowers that grow quickly, drop several seeds each and spread over the open ground. [Plan](./flower_growth/flower_growth_one_shot.md)
- [x] **28. `repeatable_run`** (one-shot with approval; merged 2026-12-29, PR #33) — a first visit, and Start over, play the same hour every time, with a script that checks it. Asked for by Ilya on 2026-12-28, ahead of looking at whether the first hour has a plot. [Plan](./repeatable_run/repeatable_run_one_shot.md)
- [ ] **29. `hour_plot`** (staged) — the first hour gets a plot: a beginning, trouble and an end. Step 1 approved 2026-12-30 (Option B), Steps 2 and 3 approved, built 2026-12-30. [Step 1](./hour_plot/hour_plot_step1_solution_assessment.md)
- MVP line: items 1–2. Items 3–16 are candidates, not commitments.

## Decisions so far

- No human figures yet, "just the space for them" (2026-12-26).
- The Service train sows the verges: "can we use the service train to sometimes seed the pollinators?" (2026-12-26).
- The Stones meadow, "the meadow nobody mows": "agree". All the other suggested places and animals: "agree on all your other suggestions" (2026-12-26).
- Start with "a most basic just putting some pollinator plants in the best places and nothing else", as a one-shot (2026-12-26). That became item 1.
- The town: "80% of the adult population works on the town's infrastructure"; "most of the town's necessities are delivered by drones. the town exports very little, most of its income is from the secure datacenters" (2026-12-25).
- The standup: "once a 'week', the truck driver has to meet with the maintenance train driver and all the other drivers for a standup, and they need to do it over lunch" (2026-12-25).
- More for the town: "an apartment building and some cabins in the less populated area. coupled with the apartment building, one office for all emergency services. and ... a thermal energy network to power everything, that sort of hides under the tables until you look down there (we would also need to be able to see under the tables. also some easter eggs under the tabletops, like gum?" and "(thermal energy network with geothermal)" (2026-12-26).
- Geothermal may be reconsidered later, perhaps as "an additional floor-level installation", "but maybe not for now. maybe a coal mine? lol" (2026-12-26). The mine is an idea, not a decision. After seeing the boarded-up entrance built in item 10: "i love the little coal mine!!!!!!" (2026-12-26), so it stays.
- For later: "the 'geothermal' could be just a wall radiator that is hot?" (2026-12-26). The heat source would be the radiator in the room the tables stand in (item 12).
- Roads and vehicles: at the Hill House, "we can make do without a parking space there ... the truck can just like pull all the way up to the entrance and the road will just end there, and then it can back out to get out, and then there can be a little turnaround for it, or it can just turn around on the grass"; "a second truck that is like a security and police truck, and it should just patrol the entire town, and that means it will have to go off-road a little bit"; the Depot Hall's car park "a little more like naturally shaped ... it has a lot of sharp corners, maybe at the entrance if it could be more smooth"; "leave everything else as is" (2026-12-26). Then, about the second truck: "Maybe it's more like a ranger than police", and about basing the ranger in a cabin in the woods: "I love the cabin idea. We can start with just one cabin" (2026-12-26).
- Item 17: "yes, replace the moving follow camera" (2026-12-27).
- Items 13 and 10: "Yes, please start on the one-shots" (2026-12-26).
- Item 2 sows on working laps (Option D), and leaves alone the places listed in its Step 1: "yes, please add, and approved step 1" (2026-12-26).

## Open questions

1. How long is a town "week", in town seconds? (item 5)
2. Should the population estimate (about 70: some 56 adults and 15 children) go into `TOWN.md`? (item 7) Not for now: assumed in the approved Step 1.
3. Does night dim the whole layout, or only light the lamps? (item 3)
4. Does snow come and go on its own, or does someone turn it on? (item 8)
5. Is the "less populated area" for the cabins the woods on the Lake Board? (item 11) Yes: assumed in the approved Step 1.
6. A thermal network carries heat and cold, not electricity. Does it only heat and cool the town, or does something make the electricity too? (item 12)
7. Is there an old, flooded coal mine at floor level, whose warm water feeds the network later? (item 12; Claude's suggestion, from Ilya's joke) Or is the heat source a hot radiator on the wall of the room (Ilya's later idea)?

## Later, not planned

- Run still looks lit while the layout is paused, so a paused page looks broken. Ilya met this on an iPhone, 2026-12-27: "the trains never actually run, even though it's run mode", then "It was the pause button". With Reduce Motion on, the page opens paused. Fits item 9 `reduced_motion`.
- Finish the cab insides of all four vehicles, then switch the Cab views back on (`CABS`). Off since item 17, at Ilya's request.
- Bees drifting between the flowers.
- Sedum on the Store's roof, and climbers up the heat-pipe stands.
- Folk names for the Thinking Houses.
- Signals at merge points, so a train joining from a crossover cannot slip in close ahead of another.
