> **Feature plan:** [Step 1](./highlights_tour_step1_solution_assessment.md) · [Step 2](./highlights_tour_step2_feature_description.md) · [Step 3](./highlights_tour_step3_development_plan.md) · [Step 4](./highlights_tour_step4_implementation_summary.md)

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/highlights_tour; [ledger](../effort_ledger/highlights_tour.md)
Extended estimates: enabled

Status: Step 1 written 2027-01-01; approved 2027-01-01 by Ilya on a decision card, Option B

**Cycle estimate: 0.55** (chosen Option B)

Follows the [winter](../winter/winter_step4_implementation_summary.md) cycle.

## Original query

2027-01-01: "Please let us also brainstorm how someone with a limited attention span could see all the stuff without waiting (how long is it to wait for fireworks?)"

2027-01-01: "please add lamps coming on one by one, and the highlights tour, skip the fireworks button."

## Problem

The best moments of the winter hour are far apart. Someone who stays three minutes sees the ploughing start and nothing of the evening.

| Moment | How long after the start |
| --- | --- |
| The works train leaves the depot and ploughs | 0:02 |
| Red sets out through the snow | about 2:00 |
| It starts to get dark, and the lamps come on | 57:00 |
| Fireworks | just before 59:00 |

## Trials for this document

Made with the current code, at 45 km/h.

- **Jumping works.** The whole layout can be set aside, another moment put in its place, and the first one brought back. One jump took 20 to 45 ms on the test computer.
- **The visitor's own hour survives.** At minute 10 a visitor's layout was set aside for three jumps and then brought back. Over the next two minutes every train did the same as in a layout that was never touched.
- **The evening doesn't come along yet.** A layout put back in the evening forgets that it was evening, so nightfall and fireworks need a small addition.
- **Playing the hour fast is too slow.** An hour takes about 75 seconds of pure calculation on the test computer, and a phone needs longer.

## Concepts touched

- **Watch** and **The opening:** the tour uses their camera, flights and changes of scene.
- **Seasons** and **The first day:** the tour shows their moments.
- **Repeatable runs:** the visitor's hour must go on as if nothing had happened.
- **New concept, the highlights tour.**

## The same in every option

- A Highlights button beside Watch. It plays once, takes two to three minutes, and can be stopped at any time.
- Afterwards the trains go on in the visitor's own hour.
- It uses the slow flights and the changes of scene that Watch already has. With reduced motion there are plain cuts.

## Option A: A tour of the town as it is

**Estimate: 0.35**

No jumps. The camera visits what there is: a train, the pickup, the cabin and its snowman. Then night falls early, the lamps come on, fireworks go off over the trains wherever they are, and it gets light again.

- Driver: a fixed list of camera stops, and a night that can come at any time. Plausible range 0.25 to 0.45.
- Pro: simplest, and nothing of the visitor's hour is set aside.
- Con: after about 10 minutes all the snow is cleared. From then on the tour can't show ploughing or Red in deep snow, which are the best of it.

## Option B: Staged moments

**Estimate: 0.55**

The visitor's hour is set aside, and the tour plays short scenes of its own. Each is set up from the layout every visit starts with:

| Scene | About |
| --- | --- |
| The town under fresh snow; the works train comes out and ploughs | 35 s |
| The pickup clears a road | 20 s |
| Red pushes through deep snow | 20 s |
| The cabin, with its smoke and the snowman | 15 s |
| Night falls quickly, and the lamps come on one by one | 20 s |
| Fireworks over the still town | 30 s |

Then the visitor's own hour comes back where it was.

- Driver: setting up each scene, moving between them without a visible jump, and putting everything back from any point. Plausible range 0.45 to 0.75.
- Uncertainty: every way out of the tour (another view, Start over, Winter off, closing the page) has to bring the visitor's hour back, and the kept layout must never be one from the tour.
- Pro: always the same full tour, whenever it is pressed.
- Pro: no recordings. The scenes start from what the page already has, so a later change to the track doesn't spoil them.
- Con: the moments are set up, not taken from the real hour. For example, Red sets out at once and doesn't wait for the plough.

## Option C: Recorded moments from the real hour

**Estimate: 0.70**

Like B, but each scene is a layout recorded from the real winter hour and shipped with the page.

- Driver: B's work, plus a tool that records the moments and a check that they still fit. Plausible range 0.55 to 0.90.
- Pro: any moment of the hour can be shown, exactly as it happens.
- Con: the recordings weigh 27 to 98 KB each, or 7 to 29 KB compressed.
- Con: they have to be recorded again after every change to the track or the trains. When that is forgotten, the tour breaks.

## Recommendation

**Option B.** It has all the moments, costs the page almost nothing to load, and can't go stale. If a moment is wanted later that can't be set up, one recording can still be added.

Main risk: the tour leaves something behind in the visitor's hour. Step 3 should make setting aside and bringing back its own stage, tested from every point of the tour.

## Decision

2027-01-01, Ilya: Option B. The questions below weren't answered, so their assumed answers go into Step 2.

## Questions, with the answer I'd assume

1. "Does it start by itself on a first visit?" Assumed: no. The opening stays as it is, and the button is there for whoever wants it.
2. "Is there a tour in summer?" Assumed: not yet. The button shows only in winter.
3. "What does a tap on the picture do?" Assumed: you can look around, and the tour goes on with the next scene. Choosing another view ends it.
4. "Are there fireworks with reduced motion?" Assumed: no, as now. The tour then ends with the lamps.

## Study checkpoint

- Step 1 handoff, 2027-01-01 UTC. Scope v1, starting revision `a6c9233`. Reference R1: 1.0 is the largest slice we would comfortably approve for one cycle, with its tests and documents. Scores are relative size, not hours, and the options don't add up.
- Projected total for Option B: **0.55**. One rater, Claude, who had already read the code and run the trials. There is no intake score from before that.
- Nearest references: composer decluttering 0.60, toolbar identity status 0.35.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
