> **Feature plan:** [Step 1](./wildlife_meadows_step1_solution_assessment.md) · [Step 2](./wildlife_meadows_step2_feature_description.md) · [Step 3](./wildlife_meadows_step3_development_plan.md) · [Step 4](./wildlife_meadows_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 2 written 2026-12-26; approved 2026-12-26 by Ilya ("approved step 2")

Epic: [town life checklist](../town_life_checklist.md), item 2. Step 1 approval: commit `c2e0c2f`.

## Problem

The grass beside the track is plain, and apart from two ducks the town has nowhere for its animals to live. The Service train passes every verge, but nothing grows because of it.

## User stories

- As a visitor, I want to see the Service train sow seed so that the train changes the town as I watch.
- As a visitor, I want the verges to sprout and flower behind it so that I have a reason to stay or come back.
- As a visitor, I want to find the animals' homes so that the town feels lived in.
- As Ilya, I want the trains to run as they do now so that the new scenery breaks nothing.

## Core requirements

1. **Sowing.** Every few jobs, the Service train's lap is also a sowing lap. A hopper on the repair car drops seed on both sides while the train cleans as usual. The first sowing starts within about five minutes of pressing Run.
2. **Growing.** A sown stretch sprouts, then flowers over a few minutes. The flowers thin out over about half an hour, and the train can sow there again. A few stretches are in flower when the page opens.
3. **Places to leave alone.** The train follows the list in Step 1, "Where the train doesn't sow".
4. **Homes.** Each agreed animal has at least one home: a duck house, a frog and newt log pile, bat boxes, swallow and swift ledges, an owl box, hedgehog culverts, bee hotels and a fox den.
5. **Traffic unchanged.** The train's routes, choice of jobs, cleaning, resting and station stops stay as they are. So do the other trains, the pickup and the signals.

## Delivery scope

Application change:

- `index.html`, and the same change on the live page.
- `TOWN.md`: a short passage on the homes and the sowing.
- `README.md`: a line on the sowing and the homes.
- `docs/concepts/`: a first inventory with the entries below.
- This cycle's plans, the index and the checklist.

Not included: moving animals (item 4), bees, roof plants, climbers, new views, tappable homes, human figures, and saving the verges between visits.

## Completion boundary

- **Normal entry:** open the page and press Run. The Service train sows within about five minutes, and flowers follow. The homes are there from the start.
- **Park all during a sowing lap:** the seed stops and the train goes home. What was sown keeps growing. Sowing starts again after Run.
- **Pause:** growth stops with the trains and carries on afterwards.
- **A switch held by hand:** the train sows only the track it actually covers. The rest waits for a later lap.
- **Reload:** the verges start again as on a first visit.
- **Release:** a PR for Ilya to merge, with the live page updated for review.

## Risks

- **Slower on phones.** Verges need many more flowers than the meadows. Check first: draw calls and frame time with every verge in full flower. Mitigation: draw all verge flowers together, as item 1 does, and cap their number.
- **Stutter while growing.** Updating thousands of flowers every frame is costly. Check first: frame time during growth. Mitigation: update only the stretches that are changing, a few times a second.
- **Train behaviour changes by accident.** Check first: compare a 90-minute simulated run before and after. Mitigation: a sowing lap is a normal lap with seed added, so the job planner's choices stay the same.
- **Homes too small to notice.** A hedgehog culvert is tiny at this scale. Check first: close screenshots from the existing views. Mitigation: make homes slightly larger than true scale, and place them near existing views.

## Shared component inventory

All in `index.html`. Nothing here is a new kind of interface.

- Works train jobs (`nextJob`, `stepJob`): extend, to mark some laps as sowing laps.
- Track stretches (`binOf`, `tailBin`): reuse, to know which verge the train has passed.
- Repair car (`kind === 'plow'`): extend with a hopper.
- Meadow builder (flower shapes, colours and the `clear` rule): reuse for the verges. It is local to one block today, so it needs to be shared rather than copied.
- Placement checks (`trackDist`, `ROADS`, `PADS`, `obstacles`, `keepOut`, `stationViews`): reuse for verges and homes.
- Signal box Service row (`duty`, `JOB_SHORT`): extend. On a sowing lap it says "sowing lake" where it now says "works lake".
- Existing ducks: unchanged. The duck house stands near them.

## Concepts touched

No inventory exists yet. This cycle would create these entries in `docs/concepts/`:

- Works train jobs: changed.
- Track wear: used unchanged.
- Meadows: changed, to include verges that are sown, grow and thin out.
- Animal homes: created.

## Simple user flow

1. Open the page and press Run.
2. Notice the homes by the lake, on the bridges and in the woods.
3. See "sowing lake" on the signal box, and tap the Service train to follow it.
4. Watch seed fall on both sides of the repair car.
5. Look back a few minutes later: the verge is in flower.

## Success criteria

- In a 90-minute simulated run, sowing starts within about five minutes and happens on all four jobs: outer loop, inner loop, lake line and depot table.
- No flower stands in any place on the "doesn't sow" list.
- All eight kinds of home are visible in close screenshots.
- Over the same 90 minutes, each train's laps, stops and rests match the run before the change, and there are no page errors.
- With every verge in flower, frame time in the test browser stays within 10% of today's.
- The page is checked at phone size. A real phone check is left to Ilya's review.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
