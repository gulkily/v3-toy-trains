Cycle: flower_growth; Mode: one-shot with approval; Record/index: [this record](./flower_growth_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 27
Debug mode: disabled
Status: approved, built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "we need to consider when and how the flowers will grow, please?"

Then, on the first version of this plan, 2026-12-28: "i would like to see the flowers be more self-spreading, over time. let them grow quickly and then spread multiple seeds so that they grow more and spread over growable areas."

## How it works today

- **When:** the moment the Service train passes, a whole meter of verge starts growing at once. Shoots show within 25 seconds, everything is in full flower at 3 minutes, and it thins out between 10 and 30 minutes.
- **How:** each plant swells from nothing to full size, stem and flower together. Every kind grows the same way at the same pace.

So a verge looks switched on, not grown.

## Proposal: they spread by themselves

1. **They grow quickly.** A seed is in flower in about 75 seconds, not 3 minutes.
2. **Each flower sets several seeds.** At 2 to 3 minutes old it drops four. Most land within a step of it, some farther off, and a few fluffy ones drift up to 6 units away and start new patches.
3. **A seed grows if there is room.** It needs good ground and not too many neighbors. The flower itself is gone after 5 to 7 minutes, so patches move, merge and thin out instead of filling in.
4. **Children look like their parent**, so patches of one color form by themselves.
5. **The train starts it.** A sowing lap brings new kinds to new places, and plants along the line start as their own seed lands. If a patch dies out, the train can bring it back.

Simulated on the real map, with a sowing lap every 5 to 7 minutes (see [the map](./flower_spread_map.png)):

| Minutes | Plants |
| --- | --- |
| When the page opens | 300 |
| 5 | 1,450 |
| 10 | 2,900 |
| 20 | 4,500 |
| 60 | 4,700 |

It levels off at about 4,700, close to a fifth of the open ground in flower at a time. That is about as many plants as the verges can hold today, so it shouldn't be heavier to draw.

**Where they can grow:** open grass on all three tables, about 1,500 square units. **Never:** the track bed, roads and crossings, platforms, the depot yard, the lake and pond, paths, the ground round buildings and under trees, the Stones, the owl's grass, bee hotels, and culvert mouths. The five meadows stay as they are.

**When they grow:** only while the trains run. They pause with the trains, and carry on where you left them. Start over goes back to the first few patches.

## Proposal: how each one grows

| Stage | What you see | About when |
| --- | --- | --- |
| Seed | A brown seed on the soil | first 12 s |
| Seedling | Two small round leaves | 12 to 30 s |
| Stem and bud | A stem rises with a small green bud | 30 to 65 s |
| Flower | The bud opens into a ring of petals round a center; goldenrod is a plume | from about 75 s |
| Seeding | A tan or fluffy head; its seeds drop or drift off | at 2 to 3 min |
| Withered | The stem browns and sinks | at 5 to 7 min |

## Alternatives considered

- **Seasons:** the whole town moves through spring, summer and fall over about an hour. Lovely, but it touches the trees, the light and the meadows, so it is a separate, bigger piece. This plan would fit inside it.
- **Real time:** flowers take days and keep growing while the page is closed. Most visitors would never see anything change.

## Approach, reuse and risks

- The growable spots are worked out once, about 26,500 of them, with the page's own rules for where a plant may stand (`plantable`, `sowable`). A plant takes a spot; no two share one.
- Reuses the grouped plant meshes (`PLANTS`, `posePlant`) and the seeds from `wild_seeds`. New grouped shapes: seedling, bud, petals, seed head.
- Risk: it takes over the town. The room rule and a limit on the total hold it level. Check: a simulated eight hours.
- Risk: it dies out, or one color wins. Check: the same eight hours. In the hour above all six kinds stayed between 630 and 920 plants.
- Risk: slow phones. Check: frame time at the peak, within 10% of today with every verge in flower.
- Risk: the kept layout grows too large for v3, which allows 256 KB. Each plant is kept as its spot, kind and age. Estimate: about 50 KB at the peak, from 14 KB today.
- Risk: a layout kept by today's page. Its flowers move to the nearest spots.

Storage changes: the kept layout holds a list of plants in place of `sown`. Older kept layouts still open.

## Verification plan

Pictures of the whole town at the times above, and of one patch every 15 seconds for 7 minutes; eight simulated hours for number and mix; an hour of driving identical to `main`; frame time; a kept layout from the current page; pause, Park all and Start over.

Not included: seasons, bees, wind, new places to sow.

## Question

"About a fifth of the open ground in flower once it settles." Fuller, or sparser?

## Built and checked

An hour, running the page itself:

| Minutes | Plants | Growable ground with flowers open |
| --- | --- | --- |
| When the page opens | about 690 | |
| 5 | 2,900 | 9% |
| 10 | 4,700 | 26% |
| 20 | 5,600 | 38% |
| 60 | 5,550 | 40% |

- Eight simulated hours: the number stays between 5,600 and 5,800, and every kind between 580 and 1,550.
- No plant stands closer to a rail than .6. Pause stops the growth. Start over goes back to the first patches.
- A reload brings back the same plants, down to their height. A layout kept by the page before this one still opens, with flowers where it had sown.
- The kept layout is about 70 KB at the peak; v3 allows 256.
- An hour of driving is identical to `main`. `./v3 toys check` passes.
- Speed, on a machine with no graphics card: the same as `main` when the page opens; at the peak a frame takes 13% longer than `main` with every verge in flower. The aim was 10%. The page opens about 50 to 100 ms later.

Different from the plan:

- **Limit by crowding, not by the total.** With one limit for the whole town, a small patch shrank whenever others did well. Now the more plants there are, the less crowding a new seed bears, so flowers always move on to open ground.
- It fills more ground than a fifth, thinner in each place. `GROW.thin` and `GROW.fill` set how full it gets.
- There are about 50,000 spots, not 26,500, so plants can stand closer together.
- A flower blooms again after it has dropped its seed. Otherwise most of the town would be brown seed heads.
- The first patch by the East End moved, because the Church stands where it was.

Limits: a flower that lands behind a building or under a tree's edge may be hard to see. The five meadows keep their older, rounder flowers. Not tried on a real phone.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
