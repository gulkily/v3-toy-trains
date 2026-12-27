Cycle: church; Mode: one-shot; Record/index: [this record](./church_one_shot.md) · [plans index](../README.md)
Debug mode: disabled
Status: planned 2026-12-26; next: build

## Original request

2026-12-26: "this town oughta have a church, can you please find a good place for it and add it."

## Authorization

The request above: choose the place, build, push and open a PR. Merging stays with Ilya.

## Outcome

A small church stands in Ringhallow, easy to spot in the Overview, with a view of its own among the arrows.

## The place

The front right corner of the Lake Board, among the trees, looking over the lake.

- It is the only roomy corner that is still empty, and it is near the middle of the three boards, so the steeple shows from the usual camera.
- Nothing has to move: no tree, track, signal or road.
- Quiet, but within a walk: a footpath crosses the lake line and follows the shore to the jetty, across the water from Lakeside station.

Also considered: beside Pondside (one tree would go, and flowers beside the line), the woods by the ranger's cabin (hidden, and it would crowd the cabin), and the East Board (busy, and only tight spots are left). The Stones are left alone; the Charter says no house may disturb them.

## Approach, reuse and risks

- White boards, a dark pitched roof, arched windows, and a tower with an open belfry, a bell and a steeple with a small plain cross. A bench and a notice board. No figures.
- Built with the pieces the homes use (`homeAt`, `put`, `many`, `slab`, `bench`), added after the trees, with no shared random numbers. Flowers are removed only under the footpath.
- Risk: something existing moves. Check: compare every position with `main`.
- Risk: the steeple hides a train or station. Check: the Overview and the Lake views.
- Risk: trains drive differently. Check: an hour's events against `main`.

Concepts touched: homes for people (extended).

## Verification plan

The checks above; distances to track, trees and the board's edge; close screenshots from front, back and side; the new view at desktop and phone size; a layout kept on `main` reopened.

Not included: bell ringing, services, a road, lights at night, a graveyard.

Base: `main` at `4c6d139`. Planning commit: pending.

*— Claude · 2026-12-26 UTC · Model: claude-opus-5-6*
