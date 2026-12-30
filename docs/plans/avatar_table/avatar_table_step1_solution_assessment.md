> **Feature plan:** [Step 1](./avatar_table_step1_solution_assessment.md) · [Step 2](./avatar_table_step2_feature_description.md) · [Step 3](./avatar_table_step3_development_plan.md) · [Step 4](./avatar_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-30; awaiting approval

## Original Query

From the ZenMemes thread [thread-20261228210126-04a8f198](https://zenmemes.com/threads/thread-20261228210126-04a8f198), by ilyag.

(2026-12-28) As a user of the model train set, I would like to be able to place an avatar of myself at various places around the model train set.

(2026-12-30, after the reply about the town having no human figures yet.) I would like to incarnate into this train set as a picnic table. Can I please get either a Step 1 or an epic plan?

## Understood Intent

A visitor's avatar in Ringhallow is a picnic table, not a figure. The visitor chooses where it stands. The rule "no human figures yet" stays as it is.

## Problem

A visitor has no place of their own in the town, and the toy cannot tell who is looking at it.

## What the page does today

Checked at `7c896b7`.

- Four picnic tables stand by the East End Store. They are scenery: a tap does nothing.
- The toy keeps one text between visits (`keep`, `loadKept`). On a v3 site the site stores that text for this browser.
- The toy can hand the site a picture. The site has a write panel that posts to the train set's thread.
- The site gives the toy no posts and no name. That is the later v3 cycle `toy_data`, not started.

## Concepts touched

- Avatar tables: new in every option; proposed.
- Kept layout: gains the table's place in A.
- Meadows: flowers must not grow through a table.
- Repeatable runs: a table moves nothing and chooses no scene, so the first hour stays the same.
- Site data for toys (v3): new in C; proposed.

## The same in every option

- An avatar table has the shape of the Store's tables, in a paint color its owner chose, with a small name sign.
- It may stand on open grass only: not on track, roads, car parks, platforms, the strip kept for the standup table, the five meadows or the animals' homes.
- A tap on a table moves the camera to it.

![One painted table with a name sign, near East End station](./avatar_table_mockup.png)

## Option A: Your table, on your device

**Effort: small, one-shot size.**

A "Place my table" control lets you tap a spot on the grass. You pick a color and type a name. You can move the table or put it away at any time. Its place is kept with the layout, so only you see it, on this browser.

- Pro: only this repository changes. It works offline and outside v3.
- Pro: builds the table, the placing and the rules for where it may stand, which B and C need too.
- Con: nobody else sees your table.

## Option B: Residents' tables, added by hand

**Effort: small.**

The pack carries a list of tables: name, color, place. A person asks in the train set's thread, and a pull request adds a line. Everyone sees the same tables.

- Pro: public from the first day, with no change to v3.
- Con: a person cannot place a table themselves. Each one needs a merge and an update of the toy on the server.
- Con: a name in the list is not checked against any account.

## Option C: Tables from the site

**Effort: large, three cycles across two repositories.**

A member places a table in the toy. The site posts it as a signed line in the train set's thread, and gives every visitor's toy the list of tables when it starts. The name is the member's own username. Retracting the post removes the table.

- Pro: this is the full request. Each member places their own table, and everyone sees it.
- Con: needs `toy_data` in v3 first, and limits: one table per member, and what a guest may do.
- Con: tables appear only on a v3 site.

## Recommendation

Option A now, as a one-shot with approval, built so that a table is one short record (name, color, place, turn). Then an epic of three cycles: `avatar_table` (A), `toy_data` in v3, then `shared_tables` (C). B is not needed if C follows. A is a full slice: you place a table and find it there on the next visit. I can write the epic checklist on request.

## Questions, with the answer I'd assume

1. "Is your avatar a new table that you place, not one of the four at the Store?" Assumed: a new one.
2. "May a table stand on any open grass on all three boards?" Assumed: yes.
3. "Does a table show its owner's name on a small sign?" Assumed: yes.
4. "Is one table per visitor enough?" Assumed: yes.
5. "Does Watch visit your table sometimes?" Assumed: not in A.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
