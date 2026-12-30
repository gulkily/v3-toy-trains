> **Feature plan:** [Step 1](./hour_plot_step1_solution_assessment.md) · [Step 2](./hour_plot_step2_feature_description.md) · [Step 3](./hour_plot_step3_development_plan.md) · [Step 4](./hour_plot_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 3 written 2026-12-30; revised 2026-12-30 (constants, below); approved 2026-12-30 by Ilya ("approved step 3")

Step 2 approval: commit `57fa7d2`. One addition since, asked for by Ilya: the constants below.

Storage changes: the kept layout gains two small fields (the works train's lesson, Stage 2; an evening under way, Stage 3). A layout kept before this change opens as it does now.

Branch: `claude/project-thread-sg3zjh`, which already holds this cycle's plans. Step 4 builds there and opens the pull request from it.

## Constants, one for each part

Ilya, 2026-12-30: "leave room for switches later as constants, please". Taken to mean constants in the code, with nothing new for visitors to see or press.

They stand together near `SEED` in `index.html`, all on. With one off, that part behaves as it does on `main` today.

| Constant | Turns off | Stage |
| --- | --- | --- |
| `DAY.slow` | trains slowing on worn track | 1 |
| `DAY.lesson` | the works train's lesson; it needs `slow` | 2 |
| `DAY.evening` | the homecoming, the still minute and the setting out | 3 |
| `DAY.scenes` | Watch's turning points and evening scenes | 4, 5 |

Each is read in as few places as possible, so a real switch could replace it later. The stages check their own constant, and Stage 6 checks them all off together. Mixed settings are only checked for faults, not for whether they still tell a story.

## Completion Contract

- **Normal entry:** a first visit, or Start over, left in Watch.
- **Outcome:** morning, good repair, trouble, afternoon and evening happen in that order, and Watch shows each turning point. After the evening the town runs on as today.
- **Recovery:** a visitor who changes how the trains run ends the day. A page closed during the evening opens again with the trains released, not parked for good.
- **Verification outside the page:** `tools/hour.py`, extended in Stage 1, and a set of pictures of the turning points that Ilya looks at before the pull request is merged. Ilya's own look on a computer and an iPhone SE, which simulated hours don't replace.
- **Release:** a pull request for Ilya to merge, then the usual update on the server.

## Tried for this plan

In a copy, at 1280 by 800, one simulated hour each. No signal faults in any run.

| Trial | Result |
| --- | --- |
| Half speed over 85% wear, at 70 and at 100 km/h | No jam. The longest wait of any vehicle is 33 s at 70 and 27 s at 100 |
| The works train gives the inner loop more weight once a train has been slowed there | The trouble at minutes 25 to 29 is unchanged, and it doesn't come back before the evening |
| Called home at 57:00, released at 60:00 | All home after 2 min 11 s. All three are moving again within 12 s |
| The pickup in the evening | It keeps driving. So "the whole town, still" needs it held too (Stage 3) |

## Key Risks

- **High risk: trains stay parked.** Impact: a visitor finds a dead town. Early validation: Stage 3 reloads the page at three moments in the evening. Mitigation: the kept layout knows that an evening was under way, and releases the trains.
- **Slow trains jam the line.** Early validation: Stage 1, over many hours, before anything else is built. Mitigation: a milder slowdown.
- **The story isn't clear without words.** Early validation: pictures at the end of Stage 4. Mitigation: change which scenes are shown, not the trains.
- **The day drifts** when the trains change later. Mitigation: `tools/hour.py` prints when each turning point happened, and fails if one is missing.

## Concepts touched

Track wear (Stage 1), Works train jobs (Stage 2), The depot (Stage 3), Watch (Stages 4 and 5), Repeatable runs (Stage 1). New entry: The first day. All are written in Stage 6.

## Stage 1

- Goal: badly worn track slows passenger trains, everywhere and always.
- Dependencies: none.
- Expected changes: in `drive`, a passenger train on track more than 85% worn runs at half its set speed, and its status says so. Not while Park all is on. The works train and the pickup are left alone. `trainProbe` also reports each line's wear, the works train's job and which trains are slowed. `tools/hour.py` prints the turning points and their times.
- Verification approach: with `DAY.slow` off, the hour is identical to `main`. With it on, three hours each at 45, 70 and 100 km/h, and one hour each with Park all, Stops off and AI off. No faults, nobody stuck. Two runs match.
- Risks or open questions:
  - Impact: a train changes speed at every short worn patch. Validation: count the changes. Mitigation: different limits for slowing down and for speeding up, as the works train already has.
- Canonical components/API contracts touched: `drive`, `wearOf`, `binOf`, `trainProbe`, `tools/hour.py`.

## Stage 2

- Goal: the trouble comes once.
- Dependencies: Stage 1.
- Expected changes: once a train has been slowed on a line, the works train gives that line's wear double weight when it chooses its next job. It has learned. The lesson is kept between visits, and Start over forgets it.
- Verification approach: with `DAY.lesson` off, the hour is identical to Stage 1's. With it on, in the first hour, Green is slowed in one stretch only. All four lines still get their turns over three hours. A layout kept before this change opens.
- Risks or open questions:
  - Impact: another line is neglected instead. Validation: the highest wear on each line over three hours. Mitigation: a smaller weight.
- Canonical components/API contracts touched: `jobScore`, `bestJob`, `snapshot`, `restore`, `begin`.

## Stage 3

- Goal: the day has an evening, and a visitor's hand ends the day.
- Dependencies: Stage 2.
- Expected changes: `begin` starts the day. At 57:00 everyone is called home with what Park all already does, and the pickup stays where it next parks. When all are in, the town is still for a minute. Then the trains are released and the day is over. Changing speed, stops, switches or Park all ends the day at once; pressing Run in the evening releases the trains. A kept layout never starts a day, and one kept in the evening opens released.
- Verification approach: with `DAY.evening` off, the hour is identical to Stage 2's. With it on, the evening's times. Each control, pressed in the afternoon and in the evening. Reloads at 57:30, 59:30 and 60:30. Start over in the evening. Pause and Play.
- Risks or open questions:
  - Impact: the pickup is on a long trip at 57:00 and is still driving at the end. Validation: when it stops. In the trial it parked at 59:49. Mitigation: call it home earlier than the trains.
- Canonical components/API contracts touched: `togglePark`, `syncPark`, `begin`, `snapshot`, `restore`, the pickup's `planTrip`.

## Stage 4

- Goal: Watch shows the good repair, the trouble and the mending.
- Dependencies: Stage 3.
- Expected changes: during the day, `stories` also offers the turning points, with an impact above everything else: the works train going in to rest, the dark inner loop, Green crawling, and the works train cleaning it. The dark track comes before the slow train. Each is shown once or twice. All other choices stay as they are.
- Verification approach: with `DAY.scenes` off, the scenes are identical to Stage 3's. With it on, every turning point is filmed at both sizes. Pictures of each, looked at one by one and kept for Ilya. An hour of driving is identical to Stage 3's.
- Risks or open questions:
  - Impact: dark track is hard to see from far off. Validation: the pictures. Mitigation: a closer scene.
- Canonical components/API contracts touched: `stories`, `nextUp`, `chooseScene`, `VIEWS`.

## Stage 5

- Goal: Watch shows the evening and the last scene.
- Dependencies: Stage 4.
- Expected changes: in the evening Watch stays with each train as it comes in. Then one slow flight, the opening's in reverse, up to the whole town, held until the trains set out. The rule that ends a scene when nothing moves doesn't apply to it.
- Verification approach: with `DAY.scenes` off, the scenes are identical to Stage 3's. With it on, the evening at both sizes, with pictures. Reduced motion: a cut, no flight. An hour of driving identical to Stage 3's.
- Risks or open questions:
  - Impact: a still picture looks like a fault. Validation: the pictures. Mitigation: shorten the minute; the ducks and the fox still move.
- Canonical components/API contracts touched: `opening`, `toRed`, `watchPlace`, `lull`.

## Stage 6

- Goal: Step 2's success criteria, the documents and the pull request.
- Dependencies: Stage 5.
- Expected changes: `docs/concepts/README.md`, `README.md`, a short chapter in `TOWN.md`, the Step 4 summary and the indexes. No change to `index.html` unless a check fails.
- Verification approach: every success criterion in Step 2, an hour with all four constants off that is identical to `main` in trains and scenes, the run after Start over, a layout kept before this change, `./v3 toys check`, and a last read of the whole diff.
- Canonical components/API contracts touched: documents only.

*— Claude · 2026-12-30 UTC · Model: claude-opus-5-6*
