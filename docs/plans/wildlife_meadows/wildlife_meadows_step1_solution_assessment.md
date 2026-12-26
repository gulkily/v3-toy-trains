> **Feature plan:** [Step 1](./wildlife_meadows_step1_solution_assessment.md) · [Step 2](./wildlife_meadows_step2_feature_description.md) · [Step 3](./wildlife_meadows_step3_development_plan.md) · [Step 4](./wildlife_meadows_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-26; awaiting approval

Epic: [town life checklist](../town_life_checklist.md), item 2

## Original Query

What animals would be comfortable living in this town, and how do we make it more comfortable for them? Where will the wild pollinator plants go?

(After a proposal in chat.) Re the quote "The lineside verges. Real railways are some of the best wildflower corridors. The Service train keeps the ballast clean and leaves the verges alone.": can we use the service train to sometimes seed the pollinators? Re the quote "Around the Stones. The bend nobody may move becomes the meadow nobody mows, which fits Article 2.": agree. Agree on all your other suggestions, and I agree that it should be a cycle.

## Understood Intent

Ringhallow gets homes for the animals that suit it and wild pollinator plants in the places agreed in chat. The Service train sometimes sows seed along the lineside verges. Agreed animals: ducks and moorhens, frogs and newts, bats, swallows and swifts, a barn owl, hedgehogs, bees, a fox. Agreed places: lineside verges, the Stones meadow, the triangle inside the road wye, the hill over the Hill House, under and between the Grove Pods, the lake edge by Lakeside, the Store's roof and the heat-pipe stands. No human figures.

## Problem

The town has trains, roads and buildings, but almost nothing alive except two drifting ducks and the trees.

## Concepts touched

- Track wear and the works train's jobs: changed in Options B and C (proposed entry; no inventory exists yet).
- Meadows: created in all options (proposed).
- Animal homes: created in all options (proposed).
- Town history in `TOWN.md`: changed in all options, to record the meadows and the town's ways of keeping animals comfortable.

## Option A: Plant everything at once

The meadows and animal homes appear fully grown when the page opens. Flowers are small clusters of colour in each agreed place. Each animal gets a visible home: a duck house, a frog log pile, bat boxes, swift ledges, an owl box, hedgehog culverts under the line, bee hotels and a fox den. Bees drift between flowers; nothing else moves. The Service train is unchanged.

- Pro: the smallest cycle, with no change to train behaviour.
- Pro: every agreed place and animal is covered.
- Con: the meadows never change, so the seeding idea is lost.
- Con: the lineside verges stay plain grass until something sows them.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*

## Option B: Sown verges that grow, everything else planted

Option A's homes, meadows and bees, except the lineside verges start as plain grass. Now and then, when the track is in good shape, the Service train takes a sowing job instead of resting. A hopper on the repair car scatters seed as it passes. Each stretch of verge then sprouts and flowers over a few minutes. The signal box shows the job, for example "sowing the lake line". Wear and cleaning stay exactly as they are.

- Pro: the seeding idea is delivered.
- Pro: the job planner gets one new job; the wear system is reused.
- Con: the job planner and the track wear checks need careful testing again.
- Con: a larger cycle than Option A.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*

## Option C: Option B plus animals that move

Option B, plus animals that live visibly. Bats circle the bridges, swallows swoop over the stations, a hedgehog crosses through a culvert now and then, and the owl flies between its box and the verges. Ducks and moorhens use the duck house.

- Pro: the liveliest town.
- Con: about double Option B. Each animal needs its own movement and path.
- Con: without day and night, bats and the owl have no right time to appear.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*

## Recommendation

Option B. It delivers everything agreed, including the seeding, in one cycle that fits a day. Bees are the only new movement. Moving animals (Option C) fit better as a follow-up cycle, after day and night exist, so bats and the owl come out at the right time. Option A remains a fallback if testing the job planner again looks too costly.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*
