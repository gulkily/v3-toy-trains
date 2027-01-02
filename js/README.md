# Where the code is

The train set's code, in 23 plain script files. `index.html` holds the page and the styles, and loads these files in the order below. Each line in the middle column is the first line of its file; change them together.

| File | Holds | Some names to search for |
| --- | --- | --- |
| `layout.js` | The layout as data, the settings, the seed, the first day's settings, and keeping the layout between visits. | `chance`, `loadKept`, `keep`, `givePicture` |
| `scene.js` | The picture, lights and camera, the tables, and what is under the tables. | `girderBridge` |
| `track.js` | The track graph, and the track as it looks. | `layPieces`, `layTo` |
| `town.js` | Scenery and the Thinking Houses. | `ribbon`, `patch`, `trackDist`, `sign`, `nameBoard`, `makeStation`, `storeSign`, `plaqueTexture` |
| `planting.js` | Planting shared by the meadows and the lineside verges. | `posePlant`, `plantMesh` |
| `trains.js` | The trains. | `addPanto`, `makeCar`, `setPanto`, `makeTrain`, `posAt`, `occupies` |
| `switcher.js` | The central switcher and its buttons. | `needsWork`, `sowAsYouGo`, `nextJob`, `stepJob`, `serviceWant`, `want`, `follow`, `claim` … |
| `running.js` | How the trains run: station stops, the first day, the pickup arm, driving, track wear and signal posts. | `endDay`, `stepDay`, `nextStop`, `connection`, `depart`, `comingAt`, `setArm`, `armPlan` … |
| `nature.js` | Lineside verges and homes for the town's animals. | `castSeed`, `flySeeds` |
| `animals.js` | The town's animals that move: the fox and the ducks. Their homes are in nature.js. | `stepFox`, `stepDucks` |
| `homes.js` | Homes for the town's people. |  |
| `signals.js` | What the signals show: the block of each light, who holds it, and the lamps. | `blockOf`, `blocks`, `taken`, `reserve`, `facing`, `updateSignals`, `showAspect`, `nosePast` |
| `pickup.js` | The hi-rail pickup. | `stepTruck` |
| `cabs.js` | Cab interiors and smoke. | `updateCab` |
| `flowers.js` | Wildflowers that spread by themselves. | `spotsNear`, `showPart`, `dropPart`, `plantOn`, `pullUp`, `drawFlower`, `dropSeeds`, `tendFlowers` … |
| `winter.js` | Winter: the season, the snow, and what the town puts up for New Year's. | `syncSeason`, `snowbound`, `freshSnow`, `burySnow`, `stepSnow`, `plough`, `stepShower`, `setDusk`, `stepFireworks` |
| `views.js` | The views and their camera settings, the pointer, Follow and Watch. | `tilt`, `findSolids`, `hidden`, `findBoards`, `signTrouble`, `chooseScene`, `drawLeaving`, `change` … |
| `opening.js` | The opening. | `opening`, `toRed`, `watchPlace` |
| `tour.js` | The highlights tour: the best moments of the winter hour in under three minutes. | `SCENES`, `setStage`, `startTour`, `endTour`, `stepTour` |
| `cards.js` | The greeting cards: the list, each card's scenes in the town, and the dawn of Fresh Tracks. | `CARDS`, `playCard`, `cardPage`, `stillMorning`, `redOut`, `setDawn`, `endDawn` |
| `camera.js` | Placing the camera, changing the view, and the pointer: Watch's quiet controls, plaques, panning, pinching, flicks and the wheel. | `tickWatch`, `placeCamera`, `setMode`, `enterMode`, `frame`, `readPlaque`, `rideOn`, `panBy` |
| `controls.js` | The vehicle buttons and Watch, the controls and the signal box. | `sizeDiagram`, `drawDiagram` |
| `coming_back.js` | Keeping and restoring the layout, and the loop that steps everything. | `snapshot`, `restore`, `setAside`, `bringBack`, `loop`, `stepAll` |

## How the files work together

- **They share their names.** A name declared at the top level of one file can be used in every file loaded after it, and inside any function. There is no `import`.
- **The order matters.** A file runs when it loads, so it can only use, while loading, what earlier files have made. The order is the list of `<script>` lines at the end of `index.html`.
- **Scenery depends on the order too.** Trees and plants take their places from fixed sequences (`rnd`, `vrnd`) in the order the code runs. Moving a block that places scenery moves the scenery.
- **Each file is strict** (`'use strict'` on its second line).

## Changing the code

- **Adding a file:** name it in `index.html` with a `<script src>` line like the others. v3 hands a toy only the files `index.html` names.
- **State that should survive a visit** belongs in `snapshot` and `restore` in `coming_back.js`. Anything else that decides what happens next belongs in `setAside` and `bringBack` beside them, or the highlights tour changes the visitor's hour.
- **Checking a change that should not change the town:**
  - `python3 tools/hour.py out.json` plays the first hour; `--compare` says where two runs part.
  - `python3 tools/tour.py` leaves the highlights tour in every way there is, and says whether the visitor's town came back untouched.
  - `python3 tools/tour.py --card fresh-tracks` does the same for a greeting card, in winter or with `--summer`.
  - `python3 tools/fox.py` watches the fox for an hour, and says whether he was ever too near a train or the truck.
  - `python3 tools/stills.py out/` takes pictures at fixed moments; `--compare` says which differ.
  - `python3 tools/joined.py <commit>` lists every line that differs from that commit, wherever the line now is.

## How it got here

Until 2026-12-30 all of this was one script in `index.html`, most of it inside one function, `start`. The split moved the lines and changed nothing else; see [the plan](../docs/plans/split_files/split_files_step4_implementation_summary.md). The sections inside the files (`// ---------- name ----------`) are the old script's own.
