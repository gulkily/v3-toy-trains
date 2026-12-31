> **Feature plan:** [Step 1](./split_files_step1_solution_assessment.md) · [Step 2](./split_files_step2_feature_description.md) · [Step 3](./split_files_step3_development_plan.md) · [Step 4](./split_files_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-30; approved 2026-12-30 ("approved step 2")

Step 1 approval: commit `2f00e2f`, Option A (plain script files that share their names). The five questions keep their assumed answers: about 14 files, no numbers in the names, a one-line header, the repository as the only source, the map in `js/README.md`.

This is internal maintenance. A visitor gets nothing new.

## Problem

All the train set's code is one script in `index.html`, and 3,072 of its lines are one function. Nobody can open the part they want, and the later jobs (readable code, true modules) have nothing to start from.

## User stories

- As Ilya, I want each part of the train set in a file with a plain name so that I can find it without searching one long file.
- As an agent working on the train set, I want to read only the files a change touches so that I work with less text and make fewer mistakes.
- As a visitor, I want the train set to be exactly as it was so that the change costs me nothing.
- As whoever does the readable job later, I want files that can be tidied and proved one at a time.

## Core requirements

1. **Nothing a visitor sees or does changes.** The first hour is the same run as before, at computer and phone size, and after Start over.
2. **The code is in about 14 script files in `js/`.** `index.html` keeps the page and the styles, and names the files in the order they load.
3. **Lines are moved, not edited.** A check in `tools/` joins the files and compares them with the old script. Every line that differs is listed in Step 4, with its reason.
4. **No build step.** The page opens straight from the folder, and the three tools run as they do today.
5. **A map says where things are.** `js/README.md` lists each file with one line on what it holds, and each file starts with the same line.

## The files

Proposed grouping. Step 3 fixes the names and the order after reading what each part uses while it loads.

| File holds | Today's sections |
| --- | --- |
| Layout data and settings | Layout data, the seed, the first day's settings |
| Start | keeping and loading the layout, the picture for v3, the scene, lights and camera |
| Tables | baseboards, under the tables |
| Track | track graph, track visuals, track wear |
| Town | scenery, the Thinking Houses, homes for people |
| Plants and animals | planting, lineside verges, self-spreading flowers, homes for animals, the fox |
| Trains | train, pickup arm, station stops and spacing, smoke |
| Switcher and signals | the central switcher, switches UI, signals |
| Pickup | the hi-rail pickup |
| Cabs | cab interiors |
| Views | Follow, Watch, the view stepper |
| The first day | the opening, the day's turning points |
| Controls and signal box | controls, the signal box diagram |
| Coming back | `snapshot`, `restore`, the loop that steps everything |

## Delivery scope

Application change: `index.html`, new files in `js/`, one new check in `tools/`, the three tools' comments, `README.md`, `docs/concepts/README.md`, and this cycle's plans and indexes.

Not included: tidying any line, renaming anything, headers that say what a file needs, modules, changes in v3, `pack.txt`, and updating the live page.

## Completion boundary

- **Normal entry:** `index.html` opened from the folder, from a static server, and as a toy inside v3.
- **Outcome:** the page loads every part and runs as before. A layout kept before the split opens after it.
- **Recovery:** if a part does not arrive, the page says so with the message it uses today for the 3D library, and starts nothing.
- **Release:** one pull request for Ilya to merge while no other is open, then the usual Update on the Toys page.

## Known user and environment

Ilya, on a Windows computer and an iPhone, and zenmemes.com. Ilya opens the page from the folder and inside v3, and looks for anything that is off. If something is, the pull request is not merged, or one revert of the merge puts the single file back. Simulated runs and stills are evidence for the driving and the picture in Chrome. They are not evidence for Firefox, Safari or a real phone.

## Risks

- **Something changes that no check sees.** The fingerprints cover the driving and the scenes, not the picture. Earliest check: stills of the same moments before and after, compared point by point, at both sizes. Mitigation: any difference stops the merge.
- **Strict files change a rule the code relied on.** The trial ran ten minutes clean. Earliest check: a full hour, the hour after Start over, and runs with Park all, Stops off and the AI off. Mitigation: fix the line, and list it.
- **v3 writes the files into one document differently from a browser loading them.** Earliest check: `./v3 toys check` and the toy opened on a local v3, before the pull request. Mitigation: if v3 needs a change, stop and ask.
- **Work in flight collides.** Every line moves, so any branch made before the merge conflicts. Mitigation: merge on the day it is built. Later cycles start from the new files.

## Shared component inventory

- `index.html`: the script is moved out; the page, the styles and the `msg` line stay. The check that the 3D library loaded is extended to cover every part. No new message text.
- `tools/hour.py`, `tools/drag.py`, `tools/selfhold.py`: reused as they are. They open `index.html` and read `trainProbe`, and both stay.
- `tools/`: one new check, because nothing there compares files. It follows the tools' form: Python, run by hand, not part of the toy.
- `README.md`: "When changing the toy" already says a new file must be named in `index.html`. It is extended with where code goes.
- `docs/concepts/README.md`: its first lines say all the code is in `index.html`. Corrected to point at the map.

## Concepts touched

Repeatable runs and As a v3 toy pack: used, with their file names corrected. No concept changes what it does. New entry: Where the code is.

## Simple flow

1. Ilya opens `js/README.md` and finds the file for signals.
2. He or an agent changes that file.
3. `python3 tools/hour.py` proves the run, as today.
4. After the merge, Update on the Toys page brings it to the site.

## Success criteria

- The first hour gives the same file before and after, at 1280 by 800 and at 390 by 844 with uneven frames, and again after Start over.
- One more hour each with Park all, Stops off and the AI off: the same file before and after.
- A layout kept by the old page opens in the new one, and ten minutes on from it match.
- Stills of the same moments match, at both sizes.
- The check lists every changed line, and each has a reason.
- No page errors from the folder, from a static server and inside a local v3. `./v3 toys check` passes.
- No file in `js/` is longer than about 600 lines.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
