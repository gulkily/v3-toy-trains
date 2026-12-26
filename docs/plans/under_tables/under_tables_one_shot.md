Cycle: under_tables; Mode: one-shot; Record/index: [this record](./under_tables_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 10
Debug mode: disabled
Status: plan written 2026-12-26; next: build on `feat/under-tables`

## Original request

2026-12-26: "we would also need to be able to see under the tables. also some easter eggs under the tabletops, like gum?"

## Authorization

2026-12-26: "Yes, please start on the one-shots" (items 13 and 10). Build, push and open PRs; merging stays with Ilya.

## Outcome

- "Under the tables" is one of the views the arrows step through. You can also get there by dragging: tilt down to the tabletop and keep dragging, and the camera goes round the edge and underneath. The same the other way brings you back.
- Down there you can look around, pan and zoom, without going through the floor or the tabletop.
- The undersides are plain boards with beams and wiring. To find: gum, a child's drawing of a train, a pencilled note, a lost tree and wagon on the floor, something watching from the dark, and an old boarded-up mine entrance.
- Nothing above the tables changes.

## Approach, reuse and risks

- The overview camera, with a second range of tilt. The spot under the tables is an ordinary scenic view (`spotView`). Flights use `blend`, with a way round the front edge when they change sides.
- Everything new is static, with a little light of its own, so no lamp is added to the scene. The eyes blink by the clock on the wall and are not part of the kept state.
- Risk: slower on phones. Check: draw calls and frame time before and after, from above.
- Risk: taps reach trains and switches through the tabletop. Taps do nothing from below.
- The mine is Ilya's joke, taken up as a wordless hint for item 12. It is a group of its own, so it is easy to remove.

## Verification plan

Camera height stays between the floor and the tabletop over many drags and zooms; flights from every view and back never pass through a table; a kept layout reopens underneath; screenshots; draw calls and frame time; trains unaffected.

Base: `feat/road-ends`. Planning commit: pending.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
