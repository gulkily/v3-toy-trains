> **Feature plan:** [Step 1](./split_files_step1_solution_assessment.md) · [Step 2](./split_files_step2_feature_description.md) · [Step 3](./split_files_step3_development_plan.md) · [Step 4](./split_files_step4_implementation_summary.md)

Debug mode: disabled

Status: built 2026-12-30 on `feat/split_files`; pull request open, awaiting merge

Step 3 approval: commit `50fbd17`. Approved earlier: Step 1 in `2f00e2f`, Step 2 in `ea9802a`.

"Before" is `main` with the web font removed (PR #40, merged as `c965a36`; the same `index.html` as `fc41d79`). All runs and pictures were made in Chrome on a machine without a graphics card.

## What differs from the plan

- **19 files, not 18.** The old script's section labels were not exact: signal code stood under "homes for people", driving under "the pickup arm", the camera under "wildflowers" and "the opening". Files cut at the labels would have had wrong names. So three cuts are at other places, and two small files are joined into `running.js`. The order of the code is still the old order.
- **One comment line moved.** The label `// ---------- views: …` stood above the wildflowers. It now stands above the camera code it describes, in `views.js`.
- **Started before PR #40 was merged.** The branch was made on top of `fix/system_font`. PR #40 was merged while this was built, and `main` is merged in.
- **One tool fix not in the plan.** `tools/hour.py` wrote a fingerprint of `index.html` into each run as "which code this was". It now covers the script files too.

## Stage 1 - The proof exists before the page changes

- Changes: two tools.
  - `tools/joined.py <commit>` joins the script files in load order and compares them with that commit. It prints every line added, removed or edited, and counts lines that only changed their leading spaces.
  - `tools/stills.py <folder>` takes 26 pictures: the first hour at 4 seconds and at minutes 1, 12, 28 and 58, then each of the 21 views after 8 seconds in it. `--compare` says which pictures differ from another folder's, and by how many points.
  - `stills.py` plays the layout without drawing and draws only the frame of each picture. It does this from outside, so the page needs no change for it.
- Verification: on the unsplit page, `joined.py` reports no difference. `stills.py` run twice gives the same 26 files, at 1280 by 800 and at 390 by 844.

## Stage 2 - The code is in files

- Changes:
  - `index.html` keeps the page and the styles, and loads 19 files from `js/` in order. It went from 3,373 lines to 182.
  - The code left `start`. Each file starts with one line on what it holds, then a strict line.
  - A file that does not arrive shows today's 3D library message (`partMissing`), and the loading line stays.
- Verification: `python3 tools/joined.py c965a36` gives **3,151 lines the same; 7 removed, 43 added; 3,020 lines lost two leading spaces.** Every one of the 50:

  | Lines | What |
  | --- | --- |
  | 5 removed | the block and the function that wrapped the script: `{`, `function start(saved) {`, the two closing `}`, and the call `else start(…)` |
  | 1 added | `const saved = …`, which takes over what the call handed in |
  | 1 removed, 1 added | the line that hides "Laying track…", now only when the 3D library and every file arrived |
  | 1 removed, 1 added | the `views` label, moved |
  | 38 added | the two lines at the top of each of the 19 files |
  | 2 added | `partMissing` and its comment, in `index.html` |

  No page errors from the folder or from a static server. With `layout.js`, `track.js`, `coming_back.js` or the 3D library held back, one at a time, the message shows each time.
- Notes:
  - One thing now happens earlier: inside v3 the page says that it can give a picture before it builds the town, not after. Nobody can ask for a picture in between.
  - The first try at the missing-file message failed for `layout.js`: the next file hid the message again. Fixed with `window.trainMissing`.

## Stage 3 - Nothing changed

- Changes: none in the page.
- Verification: every run gives a file equal to "before" in every field, with no signal faults and no page errors.

  | Run | Result |
  | --- | --- |
  | First hour, 1280 by 800 | identical: 60 fingerprints, 205 scenes, 1,832 events |
  | The hour after Start over | identical, and equal to the first hour |
  | First hour, 390 by 844, uneven frames | identical: 226 scenes, 1,797 events |
  | One hour with Park all | identical |
  | One hour with Stops off | identical |
  | One hour with the AI off | identical |
  | Layouts kept by "before" at minutes 1, 12, 28 and 58, opened and played 10 minutes | identical, all four |
  | 26 pictures at 1280 by 800 | the same 26 files |
  | 26 pictures at 390 by 844 | the same 26 files |

## Stage 4 - Inside v3

- Changes: none. `pack.txt` is as it was.
- Verification, on a local v3 (`0007fdd`) with the branch as a pack worked on in place:
  - `./v3 toys check`: ok, no other site listed. Size 1,204 KB, up from 1,107: v3 counts files it writes into the page a third larger, and the code is now in files.
  - `/toys/trains/` opens the toy with all 19 files and no page errors.
  - After a reload the toy gets its kept layout back.
  - Asked for a picture as the site asks, the toy answers with one.
  - The same four checks on "before" give the same answers.
- Not done: fingerprints from inside v3. With the tools' clock in place the toy did not start inside the site's frame, on this branch; I did not look into why. The toy's files are the same ones that passed Stage 3.
- Notes: the browser prints "screen-wake-lock is not allowed in this document" inside v3, before and after. The page already ignores that refusal.

## Stage 5 - The map

- Changes:
  - `js/README.md`: each file in load order with the line from its top and some names to search for, how the files work together, and how to check a change.
  - `README.md`: Running it, Coming back, Cabs and "When changing the toy" name the new places.
  - `docs/concepts/README.md`: its first lines point at the map. New entry: Where the code is.
  - `tools/hour.py`: its help names `js/layout.js` for `DAY`.
- Verification: every file the docs name exists. All 127 names that the concepts list says to search for are found in `js/`. The Stage 2 checks and a three-minute run were made again on the last commit. No other pull request is open.

## Not checked

- Firefox, Safari, Windows and the iPhone. Neither Firefox nor WebKit is installed here.
- zenmemes.com itself.

## For the later jobs

- **Readable:** each file can be reformatted alone. `joined.py` will then list every line, so `hour.py` and `stills.py` are the proof for that job.
- **True modules:** the list of files in `index.html` is the order of what needs what. `layout.js` and `coming_back.js` are the ends: the first is used by all, the last uses nearly all.
- Found, not changed: the section labels inside the files are still the old inexact ones. In the signal box the row name "Lake line" is cut to "Lake lin".

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
