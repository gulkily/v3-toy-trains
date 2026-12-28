Cycle: flower_growth; Mode: one-shot with approval; Record/index: [this record](./flower_growth_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 27
Debug mode: disabled
Status: plan written 2026-12-28; awaiting approval

## Original request

2026-12-28: "we need to consider when and how the flowers will grow, please?"

## How it works today

- **When:** the moment the Service train passes, a whole meter of verge starts growing at once. Shoots show within 25 seconds, everything is in full flower at 3 minutes, and it thins out between 10 and 30 minutes.
- **How:** each plant swells from nothing to full size, stem and flower together. Every kind grows the same way at the same pace.

So a verge looks switched on, not grown.

## Proposal: when

1. **Each plant starts when its own seed lands**, so growth follows the train along the line in a slow wave.
2. **Kinds take turns.** Red ones flower first, at about 3 minutes; white and purple at about 5; pink at about 6; yellow goldenrod last, at about 8, when the first are fading. A verge changes color as you watch, as a real one does through a summer.
3. **Flowers seed themselves once.** Some of the seed heads leave a seedling beside them, so a verge fades unevenly and a few flowers stay on until the train sows again.
4. **It still pauses with the trains**, and still carries on where you left it. Nothing grows while the page is closed.

## Proposal: how

Each plant goes through stages:

| Stage | What you see | About when |
| --- | --- | --- |
| Seed | A brown seed on the soil | first 15 s |
| Seedling | Two small round leaves | 15 to 60 s |
| Leaves | A low clump of leaves, then a stem rising | 1 to 2½ min |
| Bud | A small green bud on the stem | about a minute before it opens |
| Flower | The bud opens over 20 seconds; the head nods a little when a train passes | several minutes |
| Seed head | The petals go, and a tan or fluffy head stays | 1 to 2 min |
| Withered | Stem browns, leans and sinks | 30 s |

The flowers also get petals: today each is a small colored ball. Up close it would be a ring of petals round a center, and the goldenrod a plume.

## Alternatives considered

- **Seasons:** the whole town moves through spring, summer and fall over about an hour. Lovely, but it touches the trees, the light and the meadows, so it is a separate, bigger piece. This plan would fit inside it.
- **Real time:** flowers take days and keep growing while the page is closed. Most visitors would never see anything change.

## Approach, reuse and risks

- Reuses the verges, the grouped plant meshes (`PLANTS`, `posePlant`), and the seed from `wild_seeds`. New grouped shapes: seedling leaves, bud, petals, seed head.
- Risk: slow phones. Check: draw calls and frame time with every verge in flower, within 10% of today.
- Risk: a layout kept by today's page. It stores when each plant was sown, so it carries on with the new stages.
- The meadows that are always in flower get the new petals but don't go through the stages.

Storage changes: a landing time for each plant in the kept layout, in the field already there.

## Verification plan

Pictures of one verge every 30 seconds for 12 minutes, close and far; an hour of driving identical to `main`; frame time; a kept layout from the current page; pause, Park all and Start over.

Not included: seasons, bees, wind, new places to sow.

## Question

"Flowers open 3 to 8 minutes after sowing." Slow enough to feel real, quick enough to see in one sitting. Faster or slower?

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
