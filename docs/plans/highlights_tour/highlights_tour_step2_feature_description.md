> **Feature plan:** [Step 1](./highlights_tour_step1_solution_assessment.md) · [Step 2](./highlights_tour_step2_feature_description.md) · [Step 3](./highlights_tour_step3_development_plan.md) · [Step 4](./highlights_tour_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/highlights_tour; [ledger](../effort_ledger/highlights_tour.md)
Extended estimates: enabled

Status: Step 2 written 2027-01-01; approved 2027-01-01 by Ilya ("approved step 2")

**Cycle estimate: 0.55**

Step 1 approval: commit `6b63d0c`, Option B, staged moments.

## Problem

The best moments of the winter hour are spread over an hour. Someone who stays three minutes misses most of them, and nearly everyone misses the fireworks.

## What we learned since Step 1

Two of the scenes were set up in a trial, from the layout every visit starts with.

- **Red in deep snow works.** Red leaves the depot within 9 seconds and pushes through fresh snow.
- **The evening works**, with every train at home. Night takes its usual minute to fall there, so the tour needs a quicker one.

## User stories

- As someone with little time, I want to see the best of the winter town in under three minutes so that I don't have to wait for it.
- As a visitor in the middle of my own hour, I want it to go on where it was so that the tour costs me nothing.
- As a visitor who has seen enough, I want to stop the tour at any moment.

## The tour

| Scene | About | What you see |
| --- | --- | --- |
| 1. Fresh snow | 35 s | The whole white town, then a flight down to the works train as it comes out and ploughs |
| 2. The pickup | 20 s | The truck clears a road with its plough |
| 3. Red in the snow | 20 s | Red pushes through deep snow |
| 4. The cabin | 15 s | Smoke from the chimney, and the snowman |
| 5. Nightfall | 20 s | It gets dark, and the lamps come on one by one |
| 6. Fireworks | 30 s | Over the still town |

About 2 minutes 20 seconds, and a few seconds more for the ways between.

## Core requirements

1. **A Highlights button** with the other controls, in winter only. It never starts by itself.
2. **The same tour every time**, whenever it is pressed and whatever the visitor's own town looks like.
3. **The visitor's own hour is set aside and comes back exactly**: trains, snow, flowers, switches, settings and view. This holds when the tour ends and when it is stopped.
4. **Easy to stop.** During the tour the button says Stop. Choosing another view or changing how the trains run also ends it. A tap or a drag on the picture doesn't: you look around, and the tour goes on with the next scene.
5. **Reduced motion:** plain cuts instead of flights, and no fireworks, as now. The tour then ends with the lamps.

## Delivery scope

- **Work type:** application change.
- **Files:** a new `js/tour.js`, named in `index.html`; `js/coming_back.js`, `js/winter.js`, `js/running.js`, `js/views.js`, `js/opening.js` and `js/controls.js` as needed; `tools/`; `docs/concepts/README.md`, `README.md` and `js/README.md`; this cycle's plans, ledger and indexes.
- **Not included:** a summer tour, a menu of chapters, a fireworks button, captions, sound, starting by itself, and updating the live site.

## Completion boundary

- **Normal entry:** pressing Highlights in winter.
- **Outcome:** all six scenes play, and then the visitor's hour goes on.
- **Recovery:** the kept layout is always the visitor's own, never one from the tour. So closing or reloading the page during the tour opens the visitor's town. Pause stops the tour too, and Run goes on with it. Start over ends the tour and starts the hour again. If a scene can't be set up, the tour ends and the visitor's hour comes back.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Known user and environment

Ilya, on a computer and an iPhone SE. Ilya presses Highlights, watches to the end, and sees their own trains where they were. If something looks wrong, pressing Stop brings them back. The pull request will include a clip of the tour. How smooth it is on a phone can only be judged there.

## Risks

- **Something of the tour stays behind in the visitor's hour.** Validate first: set aside and bring back from every scene, and compare the next minutes with a layout that was never touched. This is its own stage.
- **The change from one scene to the next looks like a fault**, because the trains are suddenly elsewhere. Mitigation: the picture dissolves while the layout is changed, and the trains are out of view or in the new picture from its first moment.
- **No room for another button on a small phone.** Validate at 320 and 375 pixels wide before building the rest.
- **A hitch when a scene is set up.** A jump took 20 to 45 ms on the test computer. Mitigation: do it under the dissolve.

## Shared component inventory

Reused or extended:

- `snapshot` and `restore` (`js/coming_back.js`) to set aside and bring back, with the evening added.
- `fresh`, `freshSnow`, `laySnow` and the evening's parts (`stepDay`, `stepDusk`, `stepFireworks`) to set up the scenes.
- `flyToScene`, the changes of scene and the place views for the camera; the Start over button as the pattern for the new one.

New: `js/tour.js`, for the list of scenes and for who is in charge. Watch can't do this, because it chooses scenes from what is happening and never changes the layout.

## Simple user flow

1. A visitor presses Highlights.
2. The picture dissolves to the town under fresh snow, and the six scenes play.
3. After the last rocket the picture dissolves back to the visitor's own town, in the view they had.

## Concepts touched

The highlights tour: new. Watch, The opening, Seasons and The first day: used, with small extensions. Repeatable runs: changed, because the tour must not disturb them.

## Success criteria

- After a whole tour, and after stopping in each scene, the next 10 minutes of the visitor's hour are identical to those of a visitor who never took it.
- Two tours show the same thing, one from a fresh start and one from minute 30.
- The tour takes at most 2 minutes 50 seconds, and something worth seeing is in the picture in every scene, on a computer and on a phone.
- Reloading in any scene opens the visitor's own town.
- Winter and summer hours without a tour are as they were.

## Study checkpoint

- Step 2 handoff and approval, 2027-01-01 UTC. Scope v1, reference R1. Projected total **0.55**, unchanged: two scenes worked in a trial, and the ways out of the tour are as many as expected. One rater, Claude, who had seen the earlier score.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
