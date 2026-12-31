> **Feature plan:** [Step 1](./split_files_step1_solution_assessment.md) · [Step 2](./split_files_step2_feature_description.md) · [Step 3](./split_files_step3_development_plan.md) · [Step 4](./split_files_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-30; revised 2026-12-30 (the web font is removed first); approved 2026-12-30 ("approved step 3")

Step 2 approval: commit `ea9802a`. Two things differ from Step 2 and need a yes with this plan. They are marked **Differs from Step 2** below.

Revised 2026-12-30: Ilya asked for the web font to be removed first, as its own one-shot ([system_font](../system_font/system_font_one_shot.md), PR #40). This plan now starts from `main` with that merged. The lettering of signs no longer depends on chance, so the third difference is gone.

Storage changes: none. The kept layout is written and read by the same lines as today.

Branch: `feat/split_files`, from `main` after PR #40 is merged. Step 4 builds there and opens the pull request from it.

## Tried for this plan

In copies outside the repository, from `main` at `ea9802a`.

| Trial | Result |
| --- | --- |
| 18 files that keep today's order, each strict | Loads with no errors |
| A drawn still after 4 seconds, original, twice | The two pictures are the same file. So stills can be compared exactly |
| The same still, original against the 18 files | 89 points of 1,024,000 differ, all in the lettering of signs and plaques |
| The same again with the web font blocked | The same file |
| The original made strict, and the original taken out of `start`, each alone | The same file as the original |

**What the 89 points are.** Signs and plaques are lettered once, when the page starts, in Archivo. Archivo comes from Google Fonts and often arrives after the signs are lettered. Then they are lettered in the system font, and stay so. Separate files take a little longer to load, so Archivo arrives in time more often. The split changes the odds, not the code. The system_font one-shot removes the web font, and with it this difference.

## The files

**Differs from Step 2:** the files keep today's order, and only neighbouring sections share a file. Step 2 grouped by subject, which moves sections past each other. Scenery takes its places from two fixed sequences in the order the code runs, so moving a section could move trees. That gives 18 files, not about 14. The longest is 440 lines.

In load order:

| File | Holds | Lines |
| --- | --- | --- |
| `layout.js` | the layout as data, the settings, the seed, the first day's settings, keeping the layout between visits | 138 |
| `scene.js` | the picture, lights and camera, the tables, under the tables | 113 |
| `track.js` | track graph, track visuals | 164 |
| `town.js` | scenery, the Thinking Houses | 440 |
| `planting.js` | planting shared by meadows and verges | 79 |
| `trains.js` | the trains | 141 |
| `switcher.js` | the central switcher, its buttons, station stops and spacing | 314 |
| `first_day.js` | the first day | 61 |
| `running.js` | the pickup arm, track wear, signals | 119 |
| `nature.js` | lineside verges, homes for animals | 216 |
| `homes.js` | homes for people | 143 |
| `pickup.js` | the hi-rail pickup | 211 |
| `cabs.js` | cab interiors, smoke | 178 |
| `flowers.js` | wildflowers that spread by themselves | 160 |
| `views.js` | Follow, Watch | 248 |
| `opening.js` | the opening | 194 |
| `controls.js` | the view stepper, the controls, the signal box | 156 |
| `coming_back.js` | keeping and restoring the layout, the loop that steps everything | 134 |

## Completion Contract

- **Normal entry:** `index.html` opened from the folder, from a static server, and as a toy inside v3.
- **Outcome:** the page loads all 18 files and runs as before. A layout kept by the old page opens in the new one.
- **Recovery:** if a file does not arrive, the page shows today's 3D library message and the loading line does not disappear.
- **Verification outside the page:** `tools/hour.py`, the two new tools of Stage 1, `./v3 toys check`, and Ilya's own look on a computer and an iPhone. Runs and stills here are made in Chrome only.
- **Release:** one pull request, merged while no other is open, then Update on the Toys page.

## Key Risks

- **High risk: something changes that no check sees.** Impact: a visitor gets a different town. Early validation: Stage 3 compares exact stills. Mitigation: any differing point stops the work until it is explained.
- **Strict files change a rule the code relied on.** Early validation: Stage 2's short run, then Stage 3's hours. Mitigation: change the one line, and list it.
- **v3 joins the files differently from a browser.** Early validation: Stage 4, before the pull request. Mitigation: stop and ask.
- **Other work collides.** Mitigation: build and merge on one day. Checked again before the pull request: no other is open.

## Concepts touched

Repeatable runs and As a v3 toy pack: file names corrected, Stage 5. New entry: Where the code is, Stage 5.

## Stage 1

- Goal: the proof exists before the page changes.
- Dependencies: none.
- Expected changes: two tools in `tools/`, in the form of the three there. `joined.py` reads the files that `index.html` names, joins them, and compares them with the script of an earlier commit. It prints each line that differs. `stills.py` opens the page at chosen moments of the first hour, from kept layouts, and writes each picture. Given a second folder it compares the pictures point by point. The page is not changed. **Differs from Step 2:** two new tools, not one. The readable job will need the stills again, so they belong in the repository.
- Verification approach: `stills.py` run twice on `main` gives the same pictures, at 1280 by 800 and 390 by 844. `joined.py` on `main` reports no difference. The runs listed in Stage 3 are made on `main` and kept as the "before" files.
- Risks or open questions:
  - Impact: drawing is slow without a graphics card, about a third of a second for each frame. Validation: time one still. Mitigation: start each still from a kept layout and draw only a few frames.
- Canonical components/API contracts touched: `tools/hour.py` (`INIT`, `hourRun`, `--keep`, `--layout`) reused by both tools; `trainProbe` read, not changed.

## Stage 2

- Goal: the code is in the 18 files, and the page runs.
- Dependencies: Stage 1.
- Expected changes: `index.html` loses its script and names the files in `js/` in order. The code leaves `start`. Each file starts with a strict line and one line on what it holds. The line that hides "Laying track…" runs only when the 3D library is there. Each file that fails to load sets today's 3D library message. Nothing else is edited.
- Verification approach: `joined.py` lists only these: the lines of `start` and its call that were removed, one line that takes over `saved`, two leading spaces off each line, the two new lines at the top of each file, and the guarded hide line. No page errors from the folder and from a static server. Three minutes of `tools/hour.py` match `main`. With one file renamed, and with the 3D library renamed, the message shows.
- Risks or open questions:
  - Impact: a name in one file collides with a name the browser already owns. Validation: the page loads with no errors in Chrome, and in Firefox and WebKit if they can be installed here. Mitigation: none is expected; the trial found none.
- Canonical components/API contracts touched: `index.html` (`msg`, the 3D library check, extended); `window.trainProbe`, `window.toyState`, `window.trainSeed`, `window.trainNoDraw`, all kept.

## Stage 3

- Goal: proof that nothing changed.
- Dependencies: Stage 2.
- Expected changes: none in the page. If a check fails, the fix is one listed line in Stage 2's files.
- Verification approach: each of these gives the same file as on `main`. The first hour at 1280 by 800. The first hour at 390 by 844 with uneven frames. The hour after Start over. One hour each with Park all, Stops off and the AI off. Layouts kept by `main` at minutes 1, 12, 28 and 58, opened in the new page and played ten minutes. Then the stills: the opening, those four moments, and each view in the view stepper, at both sizes. Every picture is the same file.
- Risks or open questions:
  - Impact: a still differs for a reason outside the code, as the lettering did. Validation: the same still twice on `main`. Mitigation: explain it in Step 4 and ask before going on.
- Canonical components/API contracts touched: `tools/hour.py`, `tools/stills.py`.

## Stage 4

- Goal: the toy works inside v3.
- Dependencies: Stage 3.
- Expected changes: none expected. `pack.txt` stays as it is.
- Verification approach: on a local v3 with this branch as a pack worked on in place: `./v3 toys check` passes and lists no new site. The toy opens from the Toys page with no page errors. A layout kept by v3 comes back after a reload. The picture button still gives a picture. Three minutes inside v3 give the same fingerprints as from the folder, if the tools can reach the frame; if not, Step 4 says so.
- Risks or open questions:
  - Impact: v3 cannot be run here. Validation: try it first in this stage. Mitigation: say so in the pull request, and Ilya checks on his own v3 before Update.
  - Impact: v3 needs a change. Mitigation: stop and ask; v3 is outside this cycle.
- Canonical components/API contracts touched: v3's toy pack rules in `docs/reference/toy_pack.md` (follows `src`; `toy-state`, `toy-can`, `toy-picture`), used as they are.

## Stage 5

- Goal: anyone can find where things are, and the pull request is open.
- Dependencies: Stage 4.
- Expected changes: `js/README.md`, the map: each file in load order with the line from its top, and how to add a file. `README.md`: Running it, Coming back, Cabs and "When changing the toy" name the new places. `docs/concepts/README.md`: its first lines point at the map, and a new entry, Where the code is. The three tools' comments. `docs/plans/README.md` and the Step 4 summary.
- Verification approach: every file name in the docs exists. Every name the README and the concepts say to search for is found in the file the map gives. The Stage 2 and Stage 3 checks run once more on the last commit. No other pull request is open.
- Risks or open questions:
  - Impact: the map goes stale. Mitigation: its lines are copied from the tops of the files, and it says so.
- Canonical components/API contracts touched: `README.md`, `docs/concepts/README.md`, `docs/plans/README.md`.

## Questions, with the answer I'd assume

1. "Do the two new tools stay in the repository?" Assumed: yes.
2. "Is 18 files in today's order right?" Assumed: yes. Moving sections to group by subject belongs to the true-modules job, with its own proof.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*

*— Revised by Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
