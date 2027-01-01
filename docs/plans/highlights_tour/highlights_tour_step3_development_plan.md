> **Feature plan:** [Step 1](./highlights_tour_step1_solution_assessment.md) · [Step 2](./highlights_tour_step2_feature_description.md) · [Step 3](./highlights_tour_step3_development_plan.md) · [Step 4](./highlights_tour_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/highlights_tour; [ledger](../effort_ledger/highlights_tour.md)
Extended estimates: enabled

Status: Step 3 written 2027-01-01; approved 2027-01-01 by Ilya ("approved step 3")

**Cycle estimate: 0.55**

Step 2 approval: commit `5570358`, scope v1.

Storage changes: none. The kept layout stays as it is, and the tour is never written to it.

Branch: `claude/project-thread-ardfra`. Step 4 builds there, one stage to a commit, and opens the pull request from it.

## How it works

1. **The visitor's hour is set aside** as the same text that is kept between visits, with four things added that the text leaves out: the evening, how dark it is, the seeded choices, and what Watch was doing.
2. **Each scene starts from the opening layout**, the one a first visit and Start over use. A scene says what to change in it, where the camera goes, and how long it lasts.
3. **One rule for stopping.** Any control except Highlights, Pause and the buttons that only show or hide panels first ends the tour. Then it does its own job on the visitor's own hour. So moving the speed slider during the tour changes the visitor's speed.
4. **The keeper waits.** While the tour plays, the page goes on keeping the visitor's text, not the tour's.

## Completion Contract

- **Normal entry:** pressing Highlights in winter, on a computer or a phone.
- **Outcome:** six scenes in at most 2 minutes 50 seconds, then the visitor's own hour and view.
- **Recovery:** Stop, every other control, and a reload bring back the visitor's hour. An error while a scene is set up does the same.
- **Verification outside the page:** a new `tools/tour.py`, `tools/hour.py`, `tools/stills.py`, and Ilya's own look on a computer and an iPhone SE.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Key Risks

- **High risk: a visitor's hour is changed or lost.** Early validation: Stage 1 already compares the next 10 minutes with an untouched hour. Mitigation: one way to set aside and one way to bring back, used by every exit.
- **The tour shows an empty picture**, because a vehicle is late or behind a tree. Early validation: pictures every 2 seconds at the end of Stages 3 and 4. Mitigation: the scenes are always the same, so a good camera place stays good.
- **Ordinary hours change by accident.** Early validation: fingerprints at the end of every stage. Mitigation: without a tour, the new code does nothing.

## Concepts touched

The highlights tour (new), Watch, The opening, Seasons, The first day, Repeatable runs. All are written in Stage 6.

## Stage 1

**Estimate: 0.18**

- Goal: Highlights plays the first scene and brings the visitor's hour back.
- Dependencies: none.
- Expected changes: a new `js/tour.js`, named in `index.html`; a Highlights button in the bar, in winter only, reading Stop during the tour; `setAside()` and `bringBack(text)` beside `snapshot` and `restore`; the keeper waits. Scene 1: the white town, then a slow flight to the works train as it ploughs. The layout changes under a dissolve.
- Verification approach: take the tour at 0:30, 10:00 and in the evening, with Watch on and with a train followed. Compare trains, snow, switches and Watch over the next 10 minutes with an hour that had no tour. Pictures of the button at 320, 375 and 1280 pixels wide.
- Estimate details: driver: everything that has to come back exactly; uncertainty: 0.14 to 0.26, because Watch's own state has never been kept before.
- Risks or open questions:
  - Impact: a small difference makes the rest of the hour go another way.
  - Early warning / validation: the comparison above.
  - Mitigation: set aside what the comparison shows is missing.
- Canonical components/API contracts touched: `snapshot`, `restore`, `keepNow`, `change`, `flyToScene`, the button style of Start over.

## Stage 2

**Estimate: 0.10**

- Goal: every way out of the tour is safe.
- Dependencies: Stage 1.
- Expected changes: the one rule for stopping, for the bar, the signal box and the keys; taps on switches in the picture do nothing during the tour; Pause holds the tour; an error ends it. `tools/tour.py` plays the tour, leaves it at a given second in a given way, and compares the next minutes.
- Verification approach: that tool, for Stop, another view, speed, Park all, a switch, Start over, Winter off, and a reload, each at two moments.
- Estimate details: driver: the number of controls; uncertainty: 0.07 to 0.15.
- Risks or open questions:
  - Impact: a forgotten control changes the tour's layout, and the change is lost.
  - Early warning / validation: the tool presses every control it finds on the page.
  - Mitigation: the rule names what does not stop the tour, so a new control stops it by default.
- Canonical components/API contracts touched: the controls in `js/controls.js`, `begin`, `syncSeason`.

## Stage 3

**Estimate: 0.10**

- Goal: scenes 2 to 4: the pickup, Red in the snow, and the cabin.
- Dependencies: Stage 1.
- Expected changes: three more entries in the list of scenes. The pickup starts as it does after a snowfall. Red doesn't wait for the plough. The cabin is a still view with its smoke and the snowman.
- Verification approach: a picture every 2 seconds at computer and phone size. In each, the subject is in view and nothing stands in front of it.
- Estimate details: driver: finding camera places; uncertainty: 0.07 to 0.14.
- Risks or open questions:
  - Impact: a scene begins before its vehicle moves.
  - Early warning / validation: the pictures.
  - Mitigation: a scene may run a few seconds ahead, unseen, before it is shown.
- Canonical components/API contracts touched: `fresh`, `freshSnow`, `lying`, the place views.

## Stage 4

**Estimate: 0.10**

- Goal: scenes 5 and 6: nightfall with the lamps, and the fireworks.
- Dependencies: Stage 1.
- Expected changes: the evening is set up with everyone at home, the snow cleared and the banks in place. `stepDusk` gets a pace, so night falls in about 15 seconds. The fireworks start from the scene's own beginning.
- Verification approach: pictures of both scenes, and of the morning after in the visitor's own town, which must be as light as before. Two tours from different hours give the same pictures.
- Estimate details: driver: an evening that starts on demand; uncertainty: 0.07 to 0.15.
- Risks or open questions:
  - Impact: night or fireworks stay on in the visitor's town.
  - Early warning / validation: bring back at full night, by day and in the visitor's own evening.
  - Mitigation: `bringBack` sets how dark it is, every time.
- Canonical components/API contracts touched: `stepDay`, `stepDusk`, `stepFireworks`, `setDusk`.

## Stage 5

**Estimate: 0.05**

- Goal: the tour is good on a phone and with reduced motion.
- Dependencies: Stages 2 to 4.
- Expected changes: camera places for a tall picture where the wide one doesn't work; plain cuts and no fireworks with reduced motion; the button's place under "more" on a phone.
- Verification approach: the whole tour at 375 by 667 and 1280 by 800, and once with reduced motion.
- Estimate details: driver: six scenes in two shapes; uncertainty: 0.03 to 0.09.
- Risks or open questions: a scene too wide for a phone. Validate with the pictures of Stages 3 and 4; mitigate with a second camera place.
- Canonical components/API contracts touched: `portrait`, `calm`.

## Stage 6

**Estimate: 0.06**

- Goal: checked as a whole, and written down.
- Dependencies: all.
- Expected changes: the concepts above, `README.md`, `js/README.md`, the plans index and the ledger; a clip of the tour.
- Verification approach: 64 winter minutes and the summer hour against `main`; the 20 summer views; `tools/tour.py` once more; the time to set up each scene; a review of the whole diff.
- Estimate details: driver: the long runs; uncertainty: 0.04 to 0.08.
- Risks or open questions: none of its own.
- Canonical components/API contracts touched: `tools/hour.py`, `tools/stills.py`, `docs/concepts/README.md`.

## Study checkpoint

- Step 3 handoff and approval, 2027-01-01 UTC. Scope v1, reference R1. Projected total **0.55**, unchanged. Stage estimates 0.18 / 0.10 / 0.10 / 0.10 / 0.05 / 0.06 are judged separately, not summed. One rater, Claude, who had seen the earlier scores.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
