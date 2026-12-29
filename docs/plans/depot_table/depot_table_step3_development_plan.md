> **Feature plan:** [Step 1](./depot_table_step1_solution_assessment.md) · [Step 2](./depot_table_step2_feature_description.md) · [Step 3](./depot_table_step3_development_plan.md) · [Step 4](./depot_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-29; approved 2026-12-29 by Ilya ("approved step 3")

Step 2 approval: commit `ce45aa8`, with wider curves and a shed that covers every train.

Storage changes: none. The kept layout keeps its format. Its existing check on the track plan (`TRACK`) sends every train back to the depot once, because the track has changed.

## Completion Contract

- **Normal entry:** open the page. The trains stand fully under the new shed and leave forward, one by one. Every junction on the East Board is a turnout on straight track.
- **Recovery:** a layout kept before this change opens with every train on its depot road, and with the camera, flowers and pickup as they were. Start over works as today.
- **External check:** none. The live page is not updated in this cycle. A real phone check is left to Ilya's review.
- **Release:** a PR from `feat/depot_table` to `main` for Ilya to merge. Claude does not merge it. Ilya then runs `git pull` on the server.

## Tried before planning

A throwaway copy of the page, outside the repo, had the new balloon, turn-back and three roads laid from pieces, and East End moved.

![The throwaway copy, from above](./depot_table_trial.png)

- Every track closed with no warning, and the page had no errors.
- Over 30 simulated minutes all three trains left the depot, Red called at East End seven times, and the works train rested in the depot and left again. No train was stuck.
- The depot rules needed no change. Each road is still one route from the Depot switch to the place where it rejoins, so the switch, the free-road choice and Park all work as they are. This makes the main risk in Step 2 smaller.
- Level crossings, signals, trees and verges placed themselves round the new track.
- Not right yet: trains stand with their ends outside the shed; the shed roof reaches over the table edge; the heat pipe's stands are on the track; shared track is drawn three times; no turnout has points or a frog.

## Key Risks

- **High risk: two trains on the shared lead.** The three roads share the lead and the ladders, but each is its own route, so two trains there may not see each other. Validation: the smallest distance between any two trains over a simulated hour, with Park all pressed and released several times. Mitigation: a train on any depot road counts as in the way of a train on another where their tracks lie together.
- **High risk: the works train's visit.** It must tend all three roads through the turn-back in one visit. Validation: the event log shows three passes in one visit, and each road's wear falls. Mitigation: adjust the depot table job, not the track.
- **Scenery on the other boards moves.** Trees and flowers are placed by chance, and new track changes the count. Validation: compare every tree, signal and home on the Middle and Lake Boards with the baseline. Mitigation: keep the East Board's placements from using up chance that the other boards depend on.
- **The first hour reads worse.** Validation: compare each train's laps, stops and jobs with the baseline hour. Mitigation: change timings in Stage 5 only if a train does clearly less.

## Decisions made here

- **Pieces.** The balloon runs from the bridge end round by radius 3.5, 3.5, 4.5, 4.5, 3.5, 3.5, with East End on a straight of 9. The lead leaves the balloon straight on at the Store's road and returns the same way at the front. The yard's corners are 3.5, 4.5 and 5.5 round one centre. Each road has 13.2 of straight.
- **Roads.** Road 1 is nearest the balloon and road 3 is at the table edge. Red keeps road 1, Service road 2, and Green road 3 with the charger, as now.
- **One switch.** The visitor still has one Depot switch. The ladder turnouts have no switch of their own.
- **Shed.** About 9.5 long, so Red (8.0) is covered with room at both ends. If the roof cannot stay on the table, the whole yard moves 0.3 inwards; the back straight has the room.
- **Checks.** The repo has no tests. `tools/hour.py` gives the hour; other scripts stay outside the repo, and Step 4 records their results.

## Stage 1

- Goal: all East Board track laid from pieces, and East End on its straight.
- Dependencies: approved Step 3; branch `feat/depot_table` from `main`.
- Expected changes: the balloon, the turn-back and the three roads become piece lists. The freehand points go. Track that several roads share is drawn once. East End's platform moves to the new straight.
- Verification approach: save the baseline first: a simulated hour, every tree, signal and home, draw calls and frame time. Then: no closing warnings, a top-down screenshot, and a 30-minute run with no errors.
- Risks or open questions:
  - Impact: track drawn three times looks dark and costs frame time.
  - Early warning / validation: draw calls against the baseline.
  - Mitigation: the bridge line's way of drawing a shared stretch once.
- Canonical components/API contracts touched: `LAYOUT.links`, `LAYOUT.depot`, `layPieces`, `layTo`, `drawList`, `depotRoads`, `makeStation` (`index.html`).

## Stage 2

- Goal: every train stands fully under the shed.
- Dependencies: Stage 1.
- Expected changes: a longer shed that stays on the table. Each road's stopping place moves so the whole train is under the roof. The charger and the gate move with Green's road.
- Verification approach: with Park all on, measure each car against the shed's ends. Screenshots of the shed from above and from the front. The opening still sees the trains leave.
- Risks or open questions:
  - Impact: the opening waits on "out of the depot building" and may end early or late.
  - Early warning / validation: time the opening against the baseline.
  - Mitigation: it already measures against the shed's size, so only the size changes.
- Canonical components/API contracts touched: `D.shed`, `stops`, `inShed`, `chargeRoad`, `charger`, the depot gate.

## Stage 3

- Goal: nine turnouts that look like turnouts.
- Dependencies: Stage 1.
- Expected changes: at each turnout on the East Board, two point blades, a frog where the inner rails cross, and long sleepers under both routes. This is new drawing. The other boards are not changed.
- Verification approach: a close screenshot of each of the nine, at desktop and phone size. Draw calls and frame time.
- Risks or open questions:
  - Impact: the parts look wrong where a branch leaves on a curve's start.
  - Early warning / validation: the close screenshots, starting with the three by the bridge.
  - Mitigation: build each turnout from its own two routes, so the parts follow the rails.
- Canonical components/API contracts touched: the track visuals section (`sleepers`, `TIE`, `steel`); new `turnouts` list, recorded here as the one new equivalent.

## Stage 4

- Goal: the scenery fits the new track.
- Dependencies: Stages 1 and 2.
- Expected changes: the heat pipe's stands clear the track. Trees, signals, verges and animal homes near the new track are checked and moved where needed. The Depot and East End views, and Watch's scenes there, point at their subjects.
- Verification approach: distances from every track to buildings, roads, trees and homes. Positions on the Middle and Lake Boards against the baseline. Screenshots from every East Board view.
- Risks or open questions:
  - Impact: the other boards' trees move.
  - Early warning / validation: the position comparison.
  - Mitigation: as in Key Risks.
- Canonical components/API contracts touched: `trackDist`, `onTable`, `keepOut`, `HOMES_AT`, `signals`, `verges`, `crossRuns`, `VIEWS`, `stationViews`.

## Stage 5

- Goal: the trains behave as before, and the works train tends the whole depot in one visit.
- Dependencies: Stages 1 and 2.
- Expected changes: the depot table job uses the new turn-back for three passes. Trains keep apart on the shared lead. Other changes only where the hour shows a fault.
- Verification approach: a simulated hour, twice, with matching fingerprints. The smallest distance between trains. Park all and release, three times. Each train's laps, stops and jobs against the baseline.
- Risks or open questions:
  - Impact: a train waits for ever at the depot switch.
  - Early warning / validation: the hour's event log, and its stuck check.
  - Mitigation: as in Key Risks.
- Canonical components/API contracts touched: `stepJob`, `JOBS`, `freeRoad`, `roadFree`, `occupies`, `blockIds`, `PARK_SET`, `tools/hour.py`.

## Stage 6

- Goal: write it down, check the whole feature and hand it over.
- Dependencies: Stages 1–5.
- Expected changes: a `TOWN.md` chapter on the relaying of the East Board, stamped with the true second of the Record; the yard in `README.md`; entries in `docs/concepts/`; the index and Step 4 summary; the PR.
- Verification approach: go through every success criterion in Step 2. Open a layout kept on `main`. Review the whole diff.
- Risks or open questions:
  - Impact: `TOWN.md` still describes the little loop in the balloon's neck.
  - Early warning / validation: read every mention of the depot and the turn-back.
  - Mitigation: keep the old chapters as history and add the new one.
- Canonical components/API contracts touched: `TOWN.md`, `README.md`, `docs/concepts/README.md`.

## Concepts touched

As in Step 2: track laid in pieces (created), turnouts (created), the depot (created), works train jobs (changed), repeatable runs (new recorded hour), meadows and animal homes (changed near the new track). Stage 6 writes the entries and checks them against the code.

*— Claude · 2026-12-29 UTC · Model: claude-fable-5-2*
