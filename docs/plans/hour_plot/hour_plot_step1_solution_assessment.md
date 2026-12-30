> **Feature plan:** [Step 1](./hour_plot_step1_solution_assessment.md) · [Step 2](./hour_plot_step2_feature_description.md) · Step 3 · [Step 4](./hour_plot_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-30; approved 2026-12-30 by Ilya on a decision card ("The works train's day"), Option B

Follows: [repeatable_run](../repeatable_run/repeatable_run_one_shot.md), item 28 of the [checklist](../town_life_checklist.md). This is item 29.

## Original Query

2026-12-28: "basically I want to make sure that we have a repeatable sequence and then I would like to run an hour-long simulation of the first hour of the sequence, and assess what's happening in the frame and see if it makes some kind of plot".

2026-12-30, asked whether to start on giving that first hour some kind of plot: "yes, let us begin please."

## Understood Intent

Someone who opens the train set and leaves Watch running for an hour should see something that begins, gets into trouble, and ends. What the plot should be has not been discussed before this document.

## What happens in the hour today

Played at `5e332fc` (`main`, with the new depot table and signal blocks), 60 minutes, at 1280 by 800 and 390 by 844. No signal faults and no page errors. The trains do the same at both sizes; the scenes differ.

**Seen from outside, there is no plot.** Each ten minutes looks like the last:

| Minutes | 0–10 | 10–20 | 20–30 | 30–40 | 40–50 | 50–60 |
| --- | --- | --- | --- | --- | --- | --- |
| Station stops, all trains | 51 | 47 | 48 | 49 | 48 | 46 |
| High moments filmed, computer | 2 | 4 | 7 | 6 | 5 | 6 |
| High moments filmed, phone | 3 | 3 | 5 | 4 | 5 | 5 |

Nothing any vehicle does after minute 30 is something it hasn't done before, and the hour doesn't end: at 60:00 everyone is in the middle of a lap.

**Underneath, half a plot is already there, and it belongs to the works train (Service).** Watch doesn't know about it, so nobody sees it.

| When | What happens | Told today? |
| --- | --- | --- |
| 0:00 | The track is half worn everywhere. The verges are nearly bare: 1,166 plants after the first minute | No |
| 0 to 18 min | Service works round all four lines. The flowers spread to about 5,300 | Only as one train among four |
| 18:39 | All the track is in good shape. Service goes to the depot and rests for the first time | No |
| 19 to 28 min | While it rests, and then tends the lake and the depot table first, the inner loop wears out. At minutes 27 and 28 it is as worn as track can be | No, and it has no effect on any train |
| 28 to 30 min | Service reaches the inner loop and puts it right | No |
| 30 to 60 min | The same again, twice, a little milder | No |

`TOWN.md` tells the same story: when the works train first rested, the old ones counted it "as the day Ringhallow first felt finished, though it was not."

**A smaller thread:** Red and Green hold for each other at Hillside Halt 17 times in the hour. Green waits 12 times, Red 5.

## Two trials for this document

Made in a copy outside the repository:

- **Starting the track at 95% worn instead of 50%:** the hour keeps its shape. Service first rests at 19:22 instead of 18:39.
- **Pressing Park all at 24:00:** Red is in the depot after 34 seconds, Service after 1:01, Green after 1:33. So a homecoming fits in the last few minutes. It was tried from that one moment only.

## Concepts touched

- **Watch:** changed in every option. It learns what part of the hour it is.
- **Repeatable runs:** used by every option. The plot plays on a first visit and after Start over. A kept layout carries on as it does today.
- **Track wear**, **Works train jobs**, **The depot:** changed in B, and in C where needed.

## The same in every option

- No human figures, as decided on 2026-12-26.
- Nothing is faked: whatever the picture shows is really happening on the layout.
- Touching the controls leaves the plot, and the town runs as it does today.
- Someone who watches for only three minutes still sees a good three minutes.

## Option A: Film the plot that is there

**Size: small to medium.** The trains drive exactly as now. Watch is told the turning points in the table and goes to them: the worn track at the start, the first flowers, the first rest at 18:39, the inner loop going dark while Service sleeps, and its return.

- Pro: least risk. An hour of driving stays identical, which `tools/hour.py` can prove.
- Con: the trouble has no consequence, so it is a change of color in the ballast and little more.
- Con: there is no ending. The second half repeats the first.

## Option B: The works train's day

**Size: medium.** Option A, plus stakes and an ending:

1. **Morning, 0 to 18 min.** The town wakes worn and bare. Service sets out and works round it, and flowers follow.
2. **Good repair, about 19 min.** Service goes home to rest. The town looks finished.
3. **Trouble, about 25 to 30 min.** The inner loop wears out while nobody tends it. New: trains slow down on badly worn track, so Red and Green run late and miss each other at Hillside Halt. Service has to come back.
4. **Afternoon, 30 to 55 min.** The connections come right again. This is the busiest stretch, with the trains meeting and passing in a town in flower.
5. **Evening, the last few minutes.** Everyone comes home one at a time. The last scene is the whole town, still, with all three trains under one roof. After a minute they set out again, and the town runs as it does today.

- Pro: a beginning, a turn and an end, made almost entirely of things the town already does.
- Pro: track wear starts to matter, which makes the works train matter for good, not only in this hour.
- Con: slowing on worn track changes the driving, always. It needs many simulated hours to show that it causes no jams.
- Con: the times above will move once trains slow down, so they have to be tuned.

## Option C: Red and Green, the missed connection

**Size: medium to large.** The plot is about two trains that wait for each other at Hillside Halt. One day they start missing each other, by more each time, and the hour is about whether they meet again.

- Pro: the easiest story to care about, and it needs no knowledge of track wear.
- Con: today they meet reliably, so the drift would have to be arranged by hand. That comes close to faking it.
- Con: it plays out at one station, so an hour of it could get repetitive.

## Recommendation

**Option B**, with C's missed connection used as the trouble in its middle. It has the only real ending of the three, and most of it is already happening. If B turns out too large, A is its first stage and can be merged alone.

Main risk: trains that slow down on worn track could bunch up and jam. Step 3 should make that its own stage, checked over many hours at several speeds with the signal faults that `tools/hour.py` already lists, before any filming is built on it.

## Questions, with the answer I'd assume

1. "Should the screen say anything, such as a chapter title?" Assumed: no words. The pictures carry it.
2. "Should every first visit play the same day?" Assumed: yes, one day. Other days could come later from other seeds.
3. "Does the evening get darker?" Assumed: no. Day and night is item 3 on the checklist, and this ending would gain from it later.

*— Claude · 2026-12-30 UTC · Model: claude-opus-5-6*
