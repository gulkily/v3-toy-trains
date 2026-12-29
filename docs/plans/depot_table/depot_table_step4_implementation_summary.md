> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 4 built 2026-12-29 on `feat/depot_table`; PR #36 open for Ilya to merge

Step 3 approval: commit `b255080`.

The repo has no tests. The checks below were run with scripts kept outside the repo, against a copy of the page, in headless Chrome. The baseline is `main` at `b255080`: one simulated hour (1880 events, no errors), every placed object in the scene, draw calls (3088) and frame time.

## Stage 1 - Track from pieces

- Changes:
  - The balloon is a list of pieces: radius 3.5 at the neck and near corners, 4.5 at the far corners, East End on a straight of 9.
  - The turn-back is one straight of 7 across the balloon's neck.
  - The depot is a lead, three roads and the way out, all pieces. The yard's corners are 3.5, 4.5 and 5.5 round one centre. Each road has 13.2 of straight.
  - Track that the three roads share is drawn once. The freehand `balloon`, `lead` and `base` points are gone.
  - East End's platform is on the new straight.
  - The whole yard sits 0.5 further in than the Step 3 sketch, so the shed and the charger stay on the table.
- Verification:
  - No closing warning and no page error.
  - 30 simulated minutes: no errors and no pickup-arm slips. All three trains left the depot. Red stopped at East End 7 times. The works train rested in the depot and left again.
  - Top-down screenshot checked.
- Notes:
  - Each road is still one route from the Depot switch, so the switch, the free-road choice and Park all are unchanged.

## Stage 2 - Every train under the shed

- Changes:
  - The shed is 9.5 long (it was 6.4).
  - Each road's stopping place is near the end the trains leave by, so the longest train is centred under the roof.
  - The charger stands 0.95 from Green's road (it was 1.15), so it stays on the table.
  - The ground kept clear for the shed follows its new shape.
- Verification:
  - At the start, measured car by car: Red is 7.8 long and stands with about 0.85 of roof beyond each end. Green and Service are shorter and stop at the same place. No part of any train is outside the roof.
  - Top-down screenshot of the shed: no train shows, the roof and charger are on the table.
- Notes:
  - The opening measures "out of the depot building" against the shed's size, so it follows the longer shed with no change.

## Stage 3 - Turnout parts

- Changes:
  - A list of the nine east-table turnouts (`LAYOUT.turnouts`): the toe, the way it faces, and the branch.
  - At each one: a tie bar and its machine at the toe, a frog where the inner rails cross, and a check rail inside each outer rail.
  - On the east table, a sleeper that would lie at an angle on another track's bed is left out, and the nearest one is lengthened instead.
- Verification:
  - Close top-down screenshots of the three turnouts by the bridge, the two where the lead leaves and returns, and the back ladder. No page error.
  - Draw calls rose from 3088 to 3215 (4%). Frame time in the test browser did not rise (13.0 ms before, 12.3 ms after).
- Notes:
  - `LAYOUT.turnouts` is the one new equivalent named in Step 3. It repeats four toe positions that the piece lists also fix; a comment says so.
  - The other tables' junctions are not changed.
  - A few sleepers still meet at an angle close to the frogs where a curve joins a straight.

## Stage 4 - Scenery fits the new track

- Changes:
  - Trees: the planting still draws its numbers by a record of what it decided on the east table before (`LAYOUT.eastTreeRecord`), so no tree on the other tables moves. East-table trees that the new track is in the way of are planted again from their own numbers.
  - A comment on `LAYOUT.turnouts` says its toes repeat points the piece lists fix.
  - No change was needed for the heat pipe (its stands already skip the track), the signals, the level crossings, the verges or the views. They place themselves from the track.
- Verification:
  - Every placed object compared with the baseline. Other tables: all trees, signals and homes are where they were, except one new signal on the bridge line at the Middle Board end, because the line's signals are spaced along a route that is now longer. The two ducks differ only because they swim.
  - Before the tree record, 11 trees on the other tables had moved. After it, none.
  - East table: 7 signals, each 0.6 or more from the nearest track.
  - Views compared with the baseline, side by side: Overview, Depot, East End station, East End Store. The Depot and East End views frame the same things as before. The signal box map draws the new track.
- Notes:
  - Signals: 33 now, 27 before. The new ones are on the east table and the bridge line.

## Stage 5 - Behaviour

- Changes:
  - None to the trains' rules. Two comments now say "turn-back" where they said "depot loop".
- Verification:
  - One simulated hour, run twice: the same 60 fingerprints, 204 scenes and 1836 events, no errors, no pickup-arm slips, no train stuck.
  - Against the baseline hour: Red stopped at East End 15 times (16 before), at Central 37 (37), at Lakeside 18 (18). Green stopped at Hillside Halt 88 times (89) and Pondside 87 (89). The works train rested 3 times and left 3 times, as before. The pickup's trips are the same.
  - The works train's visit, from a 45-minute run: round the balloon, then road 3, road 1 and road 2 through the turn-back, then back over the bridge. Three roads in one visit, three visits out of three.
  - Park all pressed and released five times over two runs: every time each train parked on its own road with no car outside the roof.
  - Closest any two trains came: 1.0, side by side in the shed. Nothing nearer on the shared lead.
- Notes:
  - The two Step 3 high risks did not need a fix. The route rules already send the works train round three times, and Park all brings the trains in one behind another.
  - The spacing check covers these runs only. Two trains meeting on the shared lead in some other order is still possible in principle.

## Stage 6 - Written down and checked

- Changes:
  - `TOWN.md`: "The Relaying of the East Board", at second 1798576543.
  - `README.md`: all the track is now laid like sectional track; the depot table's turnouts and shed.
  - `docs/concepts/README.md`: three new entries, "Track laid in pieces", "Turnouts" and "The depot". "Works train jobs" needed no change.
- Verification, against Step 2's success criteria:
  - No freehand curve is left; every track closes with no warning. Met.
  - Nine turnouts, each on straight track. Met. Away from the lead they all use, neighbouring roads share ballast for about 2 at each ladder (8 to 9 before).
  - Every road has 13.2 of straight, and with Park all on no car is outside the shed. Met.
  - The hour: no errors, no train stuck, every train leaves and returns, the works train tends all three roads in one visit, two runs match. Met. A third run on the final page gave the same fingerprints.
  - Park all brings every train to its own road, and release sends them out forward. Met.
  - No track touches a building, a road outside a crossing, a tree or a home. Trees and signals are measured; buildings and roads were checked on the top-down picture, not measured.
  - Screenshots: top-down and close pictures of the junctions at desktop size, and the opening at phone size. Close junction pictures at phone size were not taken. No real phone was used.
  - A layout kept on `main` opens in the new page with no error and every train on its depot road.
- Notes:
  - The plaques by the Store are a short selection of the history and were not changed.

## Differences from the plan

- **A kept layout brings back less than Steps 2 and 3 said.** They said the camera, the flowers and the pickup return as they were. In fact the page's existing rule for a changed track brings back the settings and the camera only. The clock, the flowers and the pickup start again, as they do after any track change. This was found in Stage 6 and not changed, because it is the rule for every kept layout.
- **Stage 5 changed no rules.** Both high risks in Step 3 were checked and needed no fix.
- **The yard is 0.5 further in** than the Step 3 sketch, and the charger is 0.2 nearer its road, so both stay on the table.
- **One new equivalent beyond Step 3:** `LAYOUT.eastTreeRecord`, which keeps the other tables' trees in place.
- **Draw calls rose 4%** (3088 to 3215), from the turnout parts. Frame time did not rise.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
