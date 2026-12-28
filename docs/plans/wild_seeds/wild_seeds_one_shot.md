Cycle: wild_seeds; Mode: one-shot; Record/index: [this record](./wild_seeds_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 26
Debug mode: disabled
Status: built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "the wildflower seeds look too much like sparks, can we please make them look more like wildflower seeds. also, we need to consider when and how the flowers will grow, please?"

This record covers the seeds. When and how the flowers grow is a plan of its own, [flower_growth](../flower_growth/flower_growth_one_shot.md).

## Authorization

The request above: build, push and open a PR. Merging stays with Ilya.

## Outcome and approach

The seeds were bright yellow cubes that tumbled down in half a second and vanished. They are now a mix: small dull seeds in five browns that drop and lie on the soil for 10 to 16 seconds, then sink in as the first shoots come up; and about one in seven with a tuft of fine pale hairs, which drifts down over two or three seconds. There are fewer at a time, 30 a second instead of 70. They still fall only where a plant will grow.

`castSeed` was rewritten; two grouped meshes, `seedMesh` and `tuftMesh`, replace `grainMesh`. Storage changes: none. Seeds in the air aren't kept between visits, as before.

## Checked

Close pictures before and after, beside and behind the train. An hour of driving is identical to `main`. No page errors. The plan was written after the build for this one; the look was settled by pictures.

Not tried on a real phone.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
