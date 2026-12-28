Cycle: church_center; Mode: one-shot; Record/index: [this record](./church_center_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 23
Debug mode: disabled
Status: built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "let's move the church near the center of town and give it a more interfaith look with recognizable christian influence"

## Authorization

The request above: choose the exact place and the design, build, push and open a PR. Merging stays with Ilya.

## Changes while it was being built

All from Ilya, 2026-12-28:

- "don't put any existing symbols on the church, please"
- "and please remove the sign that says "the church""
- "what i meant about it being central is that it should be on the same table as the apartments and the store." It had first been placed by the pond on the main table.

## Outcome

The Church stands on the depot table, on the lawn by the East End Store. It is still plainly a church, and plainly a place for everyone.

## The place

The open end of the lawn inside the station loop, south of the picnic tables, with the Store and East End station close by. Nothing has to move. The door faces southwest, and a footpath runs from it to the picnic tables without crossing a line. The old site on the Lake Board goes back to grass, and its footpath and crossing boards go.

## The design

- **Christian:** the shape. A white bell tower with an open belfry, a bell and a steeple; arched windows; a gabled porch with a rose window.
- **For everyone:** the hall is eight-sided, so nobody sits at the head, under a green copper dome. Each side has its own color of glass.
- **No symbols and no sign.** The steeple and the dome end in plain gold balls. The first design had a cross and the symbols of seven faiths; they were taken out as asked.

## Approach, reuse and risks

- Reuses `homeAt`, `put`, `many`, `slab`, `bench`, `ribbon`, the arched windows, and the bell.
- No shared random numbers, so no tree or flower elsewhere moves.
- Risk: the tower hides trains or East End. Check: the Overview.

Concepts touched: homes for people. Storage changes: none.

## Verification plan

Clearances to track, trees and posts; everything else where it was; an hour of driving identical to `main`; close pictures from all sides; the Overview and the view at computer and phone size; a kept layout reopened.

Not included: services, bell ringing, a road, a new name.

## Built and checked

- Nearest rail 1.3 units from the walls; nearest tree branch .33.
- Every tree, signal and post is where it was. A few verge flowers at the site and along the path are left out.
- An hour of driving is identical to `main`: trains, pickup, wear and stops. Only the count of sown flowers differs, for the reason above.
- A layout kept by `main` opens with every train in its place.
- An hour of Watch on a computer and a phone size ran without errors.
- In the Overview the tower hides no station. "The Church" view was looked at on a computer and at a phone size. Not tried on a real phone.
- About 24 more draw calls than `main`, with no measurable change in frame time.

*— Claude · 2026-12-28 UTC · Model: claude-opus-5-6*
