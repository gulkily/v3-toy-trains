Cycle: under_tables; Mode: one-shot; Record/index: [this record](./under_tables_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 10
Debug mode: disabled
Status: built and checked 2026-12-26 on `feat/under-tables`; next: Ilya reviews and merges the PR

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

Base: `feat/road-ends`. Planning commit: `05cddeb`.

## Built and checked

- Flights from every view to underneath and back never pass through a table. The first version did so for 7 of 20,000 steps of random dragging, and came within a hair of the floor. After the fix: none in 80,000 steps, about 330 changes of side, and never lower than 0.6 above the floor.
- A kept layout reopens underneath with the same camera. Reset view comes back up. A real mouse drag goes under. Taps from below do nothing.
- From above: 1,545 draw calls against 1,462 before; frame time about the same (10 ms) on the test machine's software renderer. Not checked: a real phone, and two-finger gestures.
- After 15 simulated minutes the trains, batteries, jobs and pickup are exactly as without the change.
- The hill mound used to hang through the tabletop, which nobody could see from above. Its lower half is gone.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
