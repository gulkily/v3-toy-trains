> **Feature plan:** [Step 1](./winter_step1_solution_assessment.md) · [Step 2](./winter_step2_feature_description.md) · Step 3 · Step 4

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/winter; [ledger](../effort_ledger/winter.md)
Extended estimates: enabled

Status: Step 2 written 2026-12-31; approved 2026-12-31 by Ilya, asked on a decision card whether to approve it and with which trims ("just no falling snow, please", then "approved step 2"): trim 1 only

**Cycle estimate: 1.15** (trim 1, no falling snow; 1.20 with nothing trimmed)

Step 1 approval: commit `431bb20`, Option C in one cycle.

## Problem

The town has one season. The works train's plough has no snow to clear, and the first day's quiet evening has nothing to celebrate.

## What we learned since Step 1

A whole winter hour was played in a throwaway copy, at 45 and at 80 km/h. The rule was the simplest one: Red and Green stay in the depot until all the main track is clear.

| | 45 km/h | 80 km/h |
| --- | --- | --- |
| Red and Green set out | 7:15 | 6:27 |
| Works train first rests | 12:34 | 9:22 |
| Green slowed by worn track, first time after that | 18:50 | 32:13 |
| Everyone home | 59:04 | 58:09 |
| Everyone sets out again | 60:06 | 59:42 |
| Jams and signal faults | 0 | 0 |

So the plot survives the snow, and the simple rule is enough. That removes some of the risk in Step 1's 1.30. One problem showed up: the pickup drives onto the inner loop at 0:23, before it is ploughed.

## User stories

- As a visitor, I want to open the town on a snowy morning so that it feels like the season.
- As a visitor, I want to see the plough and the pickup clear the snow so that their work matters.
- As someone who leaves Watch running, I want the day to end with fireworks so that the hour has a real finish.
- As Ilya, I want summer to stay exactly as it is so that nothing already built is lost.

## Core requirements

1. **Winter look.** Snow lies on the ground, roofs and trees, and the lake is frozen. Flowers are hidden. The snow fell overnight, so none is falling. A decorated tree stands by the East End Store, and strings of lights hang on the stations. No religious symbols.
2. **Ploughing.** A first visit and Start over open with snow on all the track. The works train goes first and leaves clear track behind it. Red, Green and the pickup's rail laps wait until the main track is clear.
3. **Roads.** The pickup clears every road, including those to the Apartments and the Ranger's Cabin.
4. **New Year's Eve.** When everyone is called home at 57 minutes, it gets dark, and lamps and windows light up. Fireworks play while the town stands still. Then it gets light, and the trains set out.
5. **A choice.** Winter is on from December through February by the visitor's calendar. A switch turns it on or off, and the choice is kept. With Winter off, the town is as it is today.

## What could be trimmed

Each estimate is for the whole cycle with that trim. They don't add up.

| Trim | Estimate | What is lost |
| --- | --- | --- |
| Nothing | 1.20 | |
| 1. No falling snow; it fell overnight | 1.15 | Some atmosphere. Also removes the largest unknown on phones |
| 2. Lights on the tree only, not on the stations | 1.15 | Some decoration |
| 3. The Apartments and cabin roads start clear | 1.10 | Part of your idea: the pickup would not clear every road |
| 1 and 2 | **1.10** | Recommended |
| 1, 2 and 3 | 1.00 | Fits one cycle by our own measure |

I recommend 1 and 2, because 3 cuts something you asked for. Even at 1.10 the cycle would be slightly over the comfortable size.

**Decision, 2026-12-31, Ilya:** trim 1 only. The station lights stay, and the pickup clears every road.

**What an oversized cycle risks:** a larger pull request to check, and more late surprises. The last signals cycle was estimated at 0.80 and ended at 0.95. To limit this, Step 3 will order the work as look, New Year's Eve, then snow clearing. Each part will work without the next, so if time runs out, what is finished can still be merged.

## Delivery scope

- **Work type:** application change.
- **Files:** a new `js/winter.js`, named in `index.html`; `js/scene.js`, `js/switcher.js`, `js/running.js`, `js/pickup.js`, `js/flowers.js`, `js/opening.js`, `js/views.js`, `js/controls.js` and `js/coming_back.js` as needed; `tools/hour.py` and `tools/stills.py`; the concepts below; `README.md`, `TOWN.md` and `js/README.md`; this cycle's plans, ledger and indexes.
- **Not included:** falling snow, snow that returns after it is cleared, day and night outside this one evening, a fireworks button, sound, the visitor's real midnight, the Great Round Number, and updating the live site.

## Completion boundary

- **Normal entry:** opening the train set in winter, or turning Winter on.
- **Outcome:** a first visit goes from snow, through ploughing, to fireworks, with nobody touching anything.
- **Recovery:** a kept layout comes back with the snow it had. Turning Winter on in the middle of a visit gives the look, with track and roads already clear. Turning it off lets waiting trains out. If a visitor's own switch settings keep the plough away, the trains are let out after 15 minutes.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Known user and environment

Ilya, on a computer and an iPhone SE. Ilya presses Start over and sees the works train leave first. To see the fireworks, Ilya leaves Watch running for an hour. The pull request will include a short video of the evening, so that checking it does not take an hour. Simulated runs are not evidence for how smoothly it runs on a phone.

## Risks

- **A long wait at the start.** For about 7 minutes only the works train and the pickup move. Validate first, by watching the opening. Mitigation: Watch follows the plough, and Step 3 may let Red out sooner.
- **Smoothness on a phone.** Snow changes over 200 materials, and lights and fireworks add drawing. Validate in the first stage, by comparing frame times with today's. Mitigation: glowing surfaces instead of real lamps.
- **Too dark to read.** The still picture at night was readable, but only one view was looked at. Validate with every view before the fireworks are built.
- **Flashing.** Mitigation: soft bursts, never more than three a second. With reduced motion, only the lamps come on.

## Shared component inventory

Extended:

- `dirt`, `cleanBin` and `paintWear` for snow on the track, `needsWork` and `nextJob` for the plough's jobs.
- `depart`, `togglePark` and the day's parts (`stepDay`, `evening`) for waiting and for the evening.
- `ROUTE` and `planTrip` in `js/pickup.js` for the roads.
- `opening`, `moment` and `toStill` for Watch.
- `snapshot` and `restore` for what is kept, and the Wobble checkbox as the pattern for the switch.

New: `js/winter.js`, for the look, the tree and the fireworks. Nothing today can change the season.

## Simple user flow

1. A visitor opens the train set in January. Everything is white.
2. The works train leaves the depot and ploughs, and the pickup starts on the roads.
3. After about 7 minutes the main track is clear. Green and Red set out.
4. At 57 minutes it gets dark and everyone comes home.
5. Fireworks play over the still town. Morning comes, and the trains set out again.

## Concepts touched

Meadows, Track wear, Works train jobs, Roads and level crossings, The first day, Watch, The depot and Repeatable runs: changed. Seasons: new.

## Success criteria

- With Winter off, `tools/hour.py` gives today's hour exactly, and `tools/stills.py` gives the same pictures.
- With Winter on, two runs of the hour are identical, and so is the hour after Start over.
- No passenger train, and no pickup on a rail lap, enters track that is still under snow.
- All the main track is clear within 8 minutes at 45 km/h, and all roads within 25.
- Three winter hours at each of 45, 70 and 100 km/h: no jam and no signal fault.
- Fireworks play after the last arrival and end before the trains set out.
- Drawing a winter frame takes at most a quarter longer than a summer one, on the same machine.

## Study checkpoint

- Step 2 handoff, 2026-12-31 UTC. Scope v1, reference R1. Projected total **1.20**, down from 1.30: the simplest waiting rule worked for a whole hour at two speeds, and the day's plot needed no new timing. This is new understanding, not less scope. With trims 1 and 2 it would be 1.10, and with all three 1.00. One rater, Claude, who had seen the earlier score.
- At approval, 2026-12-31 UTC. Scope v2: v1 without falling snow. Projected total **1.15**. This is changed scope.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
