> **Feature plan:** [Step 1](./winter_step1_solution_assessment.md) · [Step 2](./winter_step2_feature_description.md) · [Step 3](./winter_step3_development_plan.md) · [Step 4](./winter_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/winter; [ledger](../effort_ledger/winter.md)
Extended estimates: enabled

Status: Step 3 written 2026-12-31; approved 2026-12-31 by Ilya ("approved step 3")

**Cycle estimate: 1.15**

Step 2 approval: commit `67bec6d`, scope v2 (no falling snow).

Storage changes: the kept layout gains the visitor's Winter choice, which track and roads are still under snow, and the pickup's place in its winter round. A layout kept before this change opens with track and roads clear.

Branch: `claude/project-thread-ardfra`. Step 4 builds there and opens the pull request from it.

## How it works

1. **One season setting.** Everything asks one place whether it is winter. The calendar answers until the visitor uses the switch.
2. **Snow on track and roads is its own layer**, in short pieces. The plough removes the pieces of track, and the pickup the pieces of road. Under it, track wear works as today.
3. **One rule for waiting.** Red and Green stay in the depot, and the pickup stays off the rails, until all the main track is clear.
4. **The evening uses the day that exists.** It darkens when everyone is called home. Fireworks fill the minute when the town stands still.

The order is look, New Year's Eve, then snow clearing. Stages 1 and 2 make a complete winter look. Stages 3 and 4 complete New Year's Eve. If the work has to stop early, what is done can be merged with Stage 8.

## Tried for this plan

In a throwaway copy:

- **Fireworks in the last scene.** Four bursts over the dark town were in the picture at computer size and at phone size.
- **Drawing time.** A winter frame took no longer than a summer one, with or without the bursts (about 250 to 275 ms, and 200 ms at phone size). This was without a graphics card, so it says little about a real phone.
- **The whole hour**, at 45 and 80 km/h, as told in Step 2.

Three things to handle came out of it:

- The snow also covered the floor of the room. It must stay on the tables.
- With only the light turned down, the town looks dull. The evening needs lit windows and lamps.
- Red and Green stand on their own depot roads, so the plough can't clear those before they leave. **The depot roads start clear.**

## Completion Contract

- **Normal entry:** opening the train set in winter, or turning Winter on.
- **Outcome:** a first visit runs from buried track, through ploughing, to fireworks and morning, with nobody touching anything.
- **Recovery:** a kept layout comes back with its snow. Winter turned on in the middle of a visit gives the look only. Winter turned off lets waiting trains out. After 15 minutes the trains are let out whatever is still buried.
- **Verification outside the page:** `tools/hour.py` and `tools/stills.py`, each with a winter setting from Stage 1. Ilya's own look on a computer and an iPhone SE.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Key Risks

- **High risk: a visitor's kept layout is damaged.** Early validation: layouts kept by `main` are opened in Stages 1, 5 and 6. Mitigation: new fields are optional, and `ROAD_KEY` stays as it is.
- **Summer changes by accident.** Early validation: the first hour and the pictures against `main`, at the end of every stage. Mitigation: every change asks the season setting first.
- **A jam while the snow is cleared.** Early validation: one winter hour at the end of Stages 5 and 6, before the long runs in Stage 7. Mitigation: one simple rule, and the 15-minute limit.
- **Slow on a phone.** Early validation: Ilya can try the look after Stage 2, before the rest is built on it. Mitigation: glowing surfaces, no added lamps.

## Concepts touched

Seasons (new, Stage 1), Meadows (Stage 2), The first day and Watch (Stages 3, 4 and 7), Track wear, Works train jobs and The depot (Stage 5), Roads and level crossings (Stage 6), Repeatable runs (Stage 1). All are written in Stage 8.

## Stage 1

**Estimate: 0.10**

- Goal: the town knows whether it is winter.
- Dependencies: none.
- Expected changes: a new `js/winter.js`, named in `index.html`. A Winter checkbox beside Wobble, also under "more" on a phone. On from December through February unless the visitor has chosen. The choice is kept, and Start over leaves it alone. Both tools take `--winter`.
- Verification approach: summer's hour and pictures are identical to `main`. A layout kept by `main` opens. The switch works by keyboard and at 390 by 844.
- Estimate details: driver: a setting that is kept and testable; uncertainty: room in the bar on small screens.
- Risks or open questions:
  - Impact: tests change with the date. Validation: the tools fix the date already. Mitigation: `--winter` is explicit.
- Canonical components/API contracts touched: the Wobble checkbox, `SETTINGS`, `snapshot`, `restore`, `tools/hour.py`, `tools/stills.py`.

## Stage 2

**Estimate: 0.22**

- Goal: the winter look, complete enough to merge alone.
- Dependencies: Stage 1.
- Expected changes: snow on every surface on the tables that faces up, softer daylight and a frozen lake and pond. All flowers and falling seed are hidden, but still counted. A decorated tree by the East End Store, and strings of lights on the stations. Vehicles stay clean. The switch changes it at once, both ways.
- Verification approach: pictures of every view in winter, looked at one by one. Station names and lamps stay readable. Summer's pictures are identical after switching there and back. Drawing time is within a quarter of summer's.
- Estimate details: driver: over 200 materials seen from every view; uncertainty: surfaces that take snow badly, such as the hill's steep side.
- Risks or open questions:
  - Impact: white hides the platforms' edges. Validation: station pictures. Mitigation: thinner snow there.
  - Impact: the ducks sit on ice. Mitigation: a small patch of open water.
- Canonical components/API contracts touched: `mat`, `sun`, `PARTS`, the meadows, `obstacles`. New: the snow layer, because nothing today changes a material's look by season.

## Stage 3

**Estimate: 0.12**

- Goal: the evening gets dark.
- Dependencies: Stage 2.
- Expected changes: from the call home at 57 minutes, the light fades over about a minute. Windows, station lamps, the tree and the strings of lights glow. It gets light again as the trains set out. Ending the day by hand brings the light back.
- Verification approach: every view in the dark, on both screen sizes. An evening ended with each control. A layout kept in the evening opens in daylight.
- Estimate details: driver: lit windows on buildings made in several files; uncertainty: how dark still reads well.
- Risks or open questions:
  - Impact: signals or trains are hard to see. Validation: pictures of each train coming home. Mitigation: a lighter dusk.
- Canonical components/API contracts touched: `stepDay`, `evening`, `endDay`, `sun`.

## Stage 4

**Estimate: 0.10**

- Goal: fireworks over the still town.
- Dependencies: Stage 3.
- Expected changes: soft bursts above the tables from the moment everyone is home, ending before the trains set out. They follow the layout's clock and its seeded choices, but take none from the trains. Never more than three bursts a second. With reduced motion there are none.
- Verification approach: a short video of the last four minutes, at both sizes. The vehicles' hour is the same with and without fireworks. Pausing stops them.
- Estimate details: driver: bursts that look good and stay in the picture; uncertainty: taste.
- Risks or open questions:
  - Impact: a visitor who moves the camera misses them. Mitigation: they are high and wide enough for most views.
- Canonical components/API contracts touched: `stepAll`, `toStill`, `chance` (a separate sequence).

## Stage 5

**Estimate: 0.20**

- Goal: the works train ploughs, and the others wait.
- Dependencies: Stage 2.
- Expected changes: a first visit and Start over in winter begin with all track buried, except the depot roads. Buried track counts as fully worn, so the works train picks its jobs as today. The snow goes as the plough passes. Red and Green show "waiting for the snowplough" and leave as they do now once the main track is clear. The pickup's first lap of the inner loop is left out.
- Verification approach: one winter hour at 45 and 80 km/h. No passenger train or pickup lap on buried track. Clear within 8 minutes at 45 km/h. The 15-minute limit, with a switch held against the plough. `Park all` and Run during the clearing. A layout kept half cleared.
- Estimate details: driver: the snow pieces where routes share track; uncertainty: visitors who change switches early.
- Risks or open questions:
  - Impact: a piece no train passes stays white. Validation: list what is left after an hour. Mitigation: shared stretches clear together, as with wear.
- Canonical components/API contracts touched: `bins`, `shared`, `cleanBin`, `togglePark`, `drive`, `begin`, `snapshot`, `restore`.

## Stage 6

**Estimate: 0.17**

- Goal: the pickup clears every road.
- Dependencies: Stage 5.
- Expected changes: roads begin buried, car parks included. In the first winter round the pickup also calls at the Apartments and at the Ranger's Cabin, turning on the open ground at each. Snow goes as it passes, in the road's full width. Later rounds are as today.
- Verification approach: all roads are clear within 25 minutes. The pickup crosses the line from the bridge under the same rule as elsewhere. Pictures of both turns. A layout kept on each new trip. Summer's trips are identical.
- Estimate details: driver: two new trips with a turn at the end; uncertainty: whether both turning places are large enough.
- Risks or open questions:
  - Impact: the pickup has to back over a level crossing, where it does not look for trains. Validation: plan both turns on paper first. Mitigation: it always leaves forward.
- Canonical components/API contracts touched: `ROUTE`, `planTrip`, `path`, `ROAD_KEY`, `T.save`, `T.load`.

## Stage 7

**Estimate: 0.16**

- Goal: the opening in winter, and Step 2's success criteria.
- Dependencies: Stages 4 and 6.
- Expected changes: in winter the opening flies to the works train instead of Red. Watch stays mostly with the plough and the pickup until the others leave. Otherwise fixes only.
- Verification approach: every success criterion in Step 2. Three winter hours at each of 45, 70 and 100 km/h. The hour twice, and after Start over. The turning points of the day. A video of the first eight minutes.
- Estimate details: driver: the long runs, which this stage owns; uncertainty: what they find.
- Risks or open questions:
  - Impact: seven minutes with two vehicles is dull. Validation: watch it. Mitigation: let Red out once the outer loop and its way there are clear. That would need its own long runs.
- Canonical components/API contracts touched: `opening`, `toRed`, `stories`, `moment`.

## Stage 8

**Estimate: 0.08**

- Goal: the documents and the pull request.
- Dependencies: the last finished stage.
- Expected changes: `docs/concepts/README.md`, `README.md`, `TOWN.md`, `js/README.md`, the town life checklist, the Step 4 summary, the ledger and the indexes. Videos of the start and of the evening for the pull request.
- Verification approach: links, `./v3 toys check`, and a last read of the whole diff.
- Estimate details: driver: many concepts changed a little; uncertainty: low.
- Risks or open questions: none.
- Canonical components/API contracts touched: documents only.

## Study checkpoint

- Step 3 handoff, 2026-12-31 UTC. Scope v2, reference R1. Projected total **1.15**, unchanged. The fireworks trial went better than expected, and the pickup's two turns are more work than expected. Over 1.0: Ilya chose one cycle, and the stage order limits the risk. Stage estimates are judged separately and don't add up to the total. One rater, Claude, who had seen the earlier scores.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
