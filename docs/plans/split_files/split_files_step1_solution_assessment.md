> **Feature plan:** [Step 1](./split_files_step1_solution_assessment.md) · [Step 2](./split_files_step2_feature_description.md) · [Step 3](./split_files_step3_development_plan.md) · [Step 4](./split_files_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-30; approved 2026-12-30 ("approved step 1"), Option A, with the assumed answers

## Original Query

2026-12-30: "estimate effort to modularize and make readable the code for trains (multiple files allowed)".

The answer offered three sizes: A, split the code into files and change nothing else; B, also make it readable; C, true modules.

2026-12-30: "please do A by itself first, anticipating B and C later, write Step 1".

## Understood Intent

Split the train set's code into several files now. Nothing that a visitor sees or does changes. Make the split so that the two later jobs start from it and don't have to redo it:

- **Readable (later):** one statement on a line, long lines broken, each file saying what it needs.
- **True modules (later):** each part states what it takes from the others and what it gives them.

Those two jobs are not part of this cycle.

## What is there today

Read at `ba317cf` (`main`, after PR #39). No pull request is open.

- `index.html` has 3,375 lines and 329 KB. Its script is about 3,210 of those lines.
- One function, `start`, holds 3,072 of them. Everything inside it shares its names: about 440 statements declare a name that any other part can use.
- The script already has 30 labelled sections, such as "track graph", "the central switcher" and "Watch".
- `tools/hour.py`, `tools/drag.py` and `tools/selfhold.py` open `index.html` straight from the folder.
- v3 hands a toy only the files that `index.html` names. It follows `src` in the HTML and writes those files into one document. A file that a script asks for later, with `import` or a loader, isn't there ([toy_pack.md](https://github.com/gulkily/v3/blob/main/docs/reference/toy_pack.md)).
- The README says the page works straight from the file.

## A trial for this document

Made in a copy outside the repository:

1. A short script cut `index.html` at its 30 section labels into 31 script files and took the code out of `start`. No line was edited by hand.
2. The first load failed. A helper named `slab` exists in two sections, and outside one function the two collide.
3. With each file marked strict, the page loaded with no errors.
4. `tools/hour.py` then played the copy and the original. Ten minutes at 1280 by 800 gave the same file: 31 scenes, 302 events, fingerprint `3c1a1e4c7eaa`. Three minutes at 390 by 844 with uneven frames also matched: fingerprint `cf05b5f0e211`.

So the split is mostly mechanical, and the repeatable run can prove that the trains drive the same. The trial did not check the picture, v3, or a full hour.

## Concepts touched

- **Repeatable runs:** used, not changed. They are the main proof in every option.
- **As a v3 toy pack:** the pack gets more files. `pack.txt` stays as it is.
- **Coming back:** not changed. A layout kept before the split must open after it.

## The same in every option

- A visitor sees no difference. The first hour gives the same fingerprints before and after, at computer and phone size.
- Lines are moved, not edited. A check joins the files again and compares them with today's script. It lists every line that differs, and that list is short.
- A contact sheet of stills, before and after, covers the picture.
- The split is merged in one pull request, while no other pull request is open.
- A plain-words map lists each file with one line on what it holds.
- The README, `docs/concepts/README.md` and the tools name the new places where they name `index.html` today.

## Option A: Plain script files that share their names

**Size: small to medium.** `index.html` keeps the page and the styles, and names about 14 script files in a `js/` folder, in order. The code leaves `start`, so the files share names as the sections do today. Each file is strict. This is what the trial did, with the 30 sections grouped into fewer files.

- Pro: no build step and nothing new to install. It opens from the file, and the tools work as they are.
- Pro: v3 already follows `src`, so the pack needs no change in v3.
- Pro: for the readable job, each file can be tidied alone and proved with the same run.
- Pro: for true modules, the order of the files in `index.html` is the first list of what needs what. Parts can become modules one at a time.
- Con: the tangle stays. The 440 shared names are now shared by the whole page, not by one function. A toy runs in its own frame, so the site is not touched.
- Con: a file that fails to load leaves a half-built page. The page needs one check that every part arrived, with the message it already has for the 3D library.
- Con: strict files are a small change in the rules the code runs under. The trial found no effect. Step 4 must prove it over a full hour.

## Option B: Source files, joined into one `index.html`

**Size: medium.** The code lives in the same files as in Option A. A small script joins them into the one `index.html` that is used and sent, as today.

- Pro: one file still goes to v3, to a browser and to anyone who copies the page.
- Pro: the code can stay inside `start`, so nothing new is shared by the whole page.
- Con: a build step. Every change needs the join, and a forgotten join sends old code.
- Con: the code is in the repository twice. Someone will edit the joined file by mistake.
- Con: an error in the browser points at a line of the joined file, not at the file to edit.

## Option C: Real modules now

**Size: large.** Each file says what it takes with `import` and gives with `export`.

- Pro: this is where the later work ends up.
- Con: it is the later work. All 440 shared names must be sorted first.
- Con: browsers refuse modules opened from a file, so the README's promise and the three tools change.
- Con: v3 does not follow `import`, so v3 needs a change before the toy works there.

## Recommendation

**Option A.** It is the split by itself, the trial shows it works, and it needs no change in v3 or in the tools. It fits one pull request: the page works whole before and after.

For the later jobs, Option A leaves three things ready: files small enough to tidy one at a time, an order that shows what needs what, and a map.

Main risk: something a visitor sees changes without anyone noticing. The fingerprints cover the driving and the scenes. They do not cover the picture, so the contact sheet is required, on a computer and on a phone, and one look inside v3.

## Questions, with the answer I'd assume

1. "How many files?" Assumed: about 14, grouped by what later becomes a module: data, track, town, trains, switcher and signals, pickup, plants and animals, cabs, views, the first day, controls and signal box, coming back. One file for each of the 30 sections is the other choice.
2. "Do file names carry numbers for the order?" Assumed: no. The order is the list in `index.html`.
3. "Does each file get a header?" Assumed: one line on what it holds. What it needs from other files belongs to the readable job.
4. "Is the copy on claude.ai still kept up?" Assumed: no. The repository is the only source.
5. "Where does the map go?" Assumed: `js/README.md`, with a link from the README.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
