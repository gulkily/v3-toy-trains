> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-29; approved 2026-12-29 by Ilya ("approved step 2"), with the two changes below

Step 1 approval: commit `910d186`, Option B as revised.

## Changed with the Step 2 approval

Ilya, 2026-12-29: "Please extend the length of the yard so that all the trains can fit completely under. Approved step 2." Then: "Please actually use the wider curves version."

- The shed is long enough to cover the longest train completely, and each train stops fully under it.
- Curves may be wider than 3.5. The yard's corners use 3.5, 4.5 and 5.5 round one centre, and the balloon's far corners use 4.5. Turnouts keep 3.5. The picture is [depot_table_trial.png](./depot_table_trial.png).

## Problem

The depot table's track is still freehand curves. Its junctions overlap for a long way, three roads leave from one point, and none of them looks like a turnout.

## User stories

- As a visitor, I want the junctions on the depot table to look like real turnouts so that the railway reads as a railway.
- As a visitor, I want to watch a train run through a proper depot yard so that the depot is worth looking at.
- As Ilya, I want the works train to tend the whole depot area in one visit so that the track stays clean, as it does now.
- As Ilya, I want every train to fit every depot road so that Park all never depends on which road is free.
- As Ilya, I want the trains, the opening and Park all to behave as they do now so that the new track breaks nothing.

## Core requirements

1. **Track from pieces.** All track on the East Board is laid from straights and curves of radius 3.5, 4.5 and 5.5, in the way the other boards are laid. No freehand curve is left on any board.
2. **One standard turnout.** Every junction on the East Board is the same turnout: a straight main route and a branch on radius 3.5 through 30 degrees. Each one stands on straight track, at least 1.5 from the next, and is drawn with points, a frog and long shared sleepers. No three-way junction.
3. **The yard.** The lead runs along the back, right and front edges. A ladder on the back edge opens three straight roads through a rectangular shed in the middle of the right edge, and a ladder on the front edge closes them. The three roads take the corners side by side, round one centre. Every road holds the longest train, and the shed covers it completely. Each train keeps its home road, and Green's keeps the charger.
4. **The turn-back.** A straight track joins the two legs of the balloon. The works train uses it to tend all three roads and the balloon in one visit.
5. **East End.** Its platform stands on straight track, inside the balloon, about where it is now.
6. **No backing.** Trains only run forward. Run, Park all, the opening, the signals and the one-train rule past the bridge work as they do today.

The Store, the Church, the Depot Hall, the homes and the roads stay where they are. Trees, signals, verges, the heat pipe and the animal homes near the new track move to fit it.

`TOWN.md` gains a short chapter on the relaying of the East Board. `README.md` describes the new yard.

## Delivery scope

Application change:

- `index.html`.
- `TOWN.md` and `README.md`.
- `docs/concepts/`: the entries below.
- This cycle's plans and the index.

Not included: trains that reverse, a corner depot, a turntable, turnout parts on the other boards, moving points that show which way a switch is set, new buildings, and updating the live page.

## Completion boundary

- **Normal entry:** open the page. The trains stand in the new shed and leave forward, one by one, as the opening does today.
- **Coming back to a kept layout:** a layout kept before this change puts every train back on its depot road, once, because the track has changed. The camera, the flowers and the pickup return as they were.
- **Start over:** works as today.
- **Release:** a PR for Ilya to merge. Ilya then runs `git pull` on the server.

## Risks

- **The one-point depot is built into the rules.** The switch, the signals, the free-road choice and the works train's route all treat the three roads as one branch. Check first: an hour's simulated run after the track change alone. Mitigation: keep one Depot switch for the visitor, and let it set both ladder turnouts.
- **The scenery moves.** Trees, flowers and signals are placed by chance around the track. Check first: compare every tree and signal before and after. Mitigation: move only what the new track touches, and add new placements after the old ones.
- **The first hour changes.** The fingerprints from `tools/hour.py` will not match the old ones. Check first: two runs of the new page match each other. Mitigation: record the new hour, and look at whether each train's laps, stops and jobs still make sense.
- **A view loses its subject.** Watch scenes and the station views point at the old depot and platform. Check first: screenshots from every view on the East Board. Mitigation: move those views with their subjects.

## Shared component inventory

All in `index.html`.

- Track pieces (`layPieces`, `layTo`, `ArcCurve`), as used for the loops and the lake line: reuse for the balloon, the lead, the roads and the turn-back.
- The layout list (`LAYOUT.links`, `LAYOUT.depot`): extend. The freehand `balloon`, `lead` and `base` points go.
- Depot roads and their switch (`depotRoads`, `dsw`, `freeRoad`, `PARK_SET`): extend to two branch points at each end.
- The turn-back (`loop` link): reuse, with new pieces.
- Sleepers shared at a junction (the track visuals section): extend with points and a frog. This is the only new drawing.
- Shared ballast and wear (`paintWear`, `SPREAD`): reuse.
- Signals (`signals`, with the PR #21 rule that keeps posts clear of track): reuse.
- Stations and the shed (`makeStation`, `D.shed`, `stops`): reuse, at new places.
- Works train jobs (`JOBS`, `stepJob`, the `east` job): extend for the new roads.
- Roads and level crossings (`ROADS`, `crossRuns`): reuse unchanged.
- Placement checks (`trackDist`, `plantable`, `sowable`, `HOMES_AT`): reuse.
- Kept layout (`snapshot`, `restore`, `TRACK`): reuse. The existing check on the track plan already sends every train back to the depot when the track has changed.
- Views (`VIEWS`, `stationViews`) and the first hour (`tools/hour.py`): reuse.

## Concepts touched

- Track laid in pieces: created, covering all three boards.
- Turnouts: created.
- The depot: created, covering the yard, home roads and the turn-back.
- Works train jobs: changed.
- Repeatable runs: unchanged in how it works; the recorded hour is new.
- Meadows and animal homes: changed only where the new track runs.

## Simple user flow

1. Open the page. The trains leave the shed one by one, through the front ladder and round to the bridge.
2. Look at the depot table from above. Every junction is a turnout on straight track.
3. Wait for the works train. It tends each depot road in turn through the turn-back, then leaves over the bridge.
4. Press Park all. Each train runs to its own road and stops in the shed.

## Success criteria

- No freehand curve is left: every East Board track closes from pieces with no warning in the console.
- Nine turnouts on the East Board, each on straight track. No two tracks share ballast for more than 3 outside a turnout.
- Every depot road holds 8.5 or more of straight track. With Park all on, no part of any train is outside the shed.
- Over a simulated hour: no page errors, no train stuck, every train leaves and returns to the depot, and the works train tends all three roads in one visit at least once. Two runs give the same fingerprints.
- Park all brings every train to its own road. Release sends them out forward.
- No track touches a building, a road outside a level crossing, a tree or an animal's home.
- Top-down and close screenshots of each junction, at desktop and phone size. A real phone check is left to Ilya's review.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*

*— Revised by Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
