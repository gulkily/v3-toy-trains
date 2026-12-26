Cycle: pollinator_plants; Mode: one-shot; Record/index: [this record](./pollinator_plants_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: plan written 2026-12-26; implementing; next permitted action: implement on `feat/pollinator_plants`

## Original request

Let us start with a most basic just putting some pollinator plants in the best places and nothing else, can we one-shot that, please?

## Authorization

The user asked for this one-shot on 2026-12-26 (19:08 America/New_York, 2026-12-26 00:08 UTC). Scope: static wild pollinator plants in the best places agreed in chat. Exclusions: "nothing else", so no animals, animal homes, bees, seeding by the Service train, roofs or climbers. This narrows the staged cycle [wildlife_meadows](../wildlife_meadows/wildlife_meadows_step1_solution_assessment.md), which stays open at Step 1 for the rest.

## Outcome and work type

Application change to `index.html` only (the page itself), plus this record and the plans index. When the page opens, small clusters of wildflowers stand in five places. They never change.

The five places:

- Around the Stones, outside the rope, up to the inner loop's rails.
- Inside the triangle formed by the road wye near the lake road bridge.
- On the hill over the Hill House, between the dressed-up vents.
- Along the lake shore on the Lakeside side, clear of the jetty.
- Between and behind the Grove Pods.

A few patches along the lineside verges are left out. The Service train's sowing will fill those later.

## Approach and risks

- Each place is a list of candidate spots scattered at load with the page's seeded random, so the layout looks the same every time.
- A spot is kept only if it is on a table and clear of rails, roads, car parks, buildings, masts and stands.
- Each flower is a short stem with a small coloured head in one of six colours: clover white, bee balm red, aster violet, coneflower pink, goldenrod yellow and milkweed mauve. Low green tufts sit between them.
- Risk: hundreds of small meshes slow the page. Impact: lower frame rate on phones. Mitigation: draw all heads, stems and tufts as three instanced meshes. Early check: count draw calls and frame time before and after.
- Risk: flowers poke through rails, roads or the hill. Mitigation: reuse the existing clearance checks. On the hill, set each flower's height from the hill's shape. Early check: close screenshots of each place.
- Risk: flowers change where later scenery lands. Trees are placed after other scenery and avoid listed areas. Mitigation: add each meadow to the list of areas trees avoid, so no tree stands in a meadow. Early check: compare tree counts before and after.

## Reuse decisions

- Clearance from rails: `trackDist` (added with the roads; grid of track samples).
- Clearance from roads and car parks: `ROADS` curves and `PADS` frames, the same checks the crossbucks use (`inPad`).
- Masts and pipe stands: the `obstacles` list. Buildings: the house positions already used (`LAYOUT.monument`, the Grove Pods' pod positions, the Hill House vents).
- Hill height: the existing `hillY` function.
- Lake shape: `LAYOUT.lake`, the same ellipse the reeds use.
- Seeded random: `rnd`. Trees avoid meadows through `keepOut`.
- New code: one small "meadow" builder. Nothing existing draws ground plants other than reeds, which are single meshes per reed and too heavy to reuse at this count.

## Completion conditions

- Normal entry: open the page. All five places show flowers in the overview, and up close in the existing scenic views (The Stones, The Lake, The Grove Pods) and by flying the camera.
- No flower stands on a rail, road, car park, platform, building, mast or stand.
- Frame time and draw calls stay close to before.
- Trains, the pickup, signals and views behave as before; no console errors.
- Handoff: committed on `feat/pollinator_plants` with a PR; the live page is updated for review.

## Concepts touched

- Meadows: created (proposed inventory entry; `docs/concepts/` does not exist yet, so this record holds the description). Purpose: wild pollinator plants in places the town leaves alone. Scenario: the town keeps a few undisturbed places, and wildflowers grow there.

## Verification and recovery plan

- The page's own check (load, three.js present, no errors).
- A 25-minute simulated run: trains, the pickup and signals unchanged.
- Close screenshots of each of the five places, plus the overview.
- Draw calls and frame time compared before and after.
- Recovery: if the page is slow, reduce flower counts per place; the instanced drawing keeps the cost to three draw calls.

## Starting revisions and branch

- Base: `main` at `06e2a43` ("wildlife_meadows Step 1 solution assessment (draft, not approved)").
- Branch: `feat/pollinator_plants`.
- Planning commit: pending.

## Dated execution history

- 2026-12-26: plan written.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-5*
