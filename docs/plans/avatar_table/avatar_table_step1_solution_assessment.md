> **Feature plan:** [Step 1](./avatar_table_step1_solution_assessment.md) · [Step 2](./avatar_table_step2_feature_description.md) · [Step 3](./avatar_table_step3_development_plan.md) · [Step 4](./avatar_table_step4_implementation_summary.md)

Debug mode: disabled

Status: Step 1 written 2026-12-30; revised 2026-12-30 after Ilya's feedback (inhabit existing objects); awaiting approval

## Original Query

From the ZenMemes thread [thread-20261228210126-04a8f198](https://zenmemes.com/threads/thread-20261228210126-04a8f198), by ilyag.

(2026-12-28) As a user of the model train set, I would like to be able to place an avatar of myself at various places around the model train set.

(2026-12-30, after the reply about the town having no human figures yet.) I would like to incarnate into this train set as a picnic table. Can I please get either a Step 1 or an epic plan?

(2026-12-30, after the first Step 1.) Maybe inhabiting existing objects would be preferable?

## Revised direction (2026-12-30)

Ilya's reply to the first version: "maybe inhabiting existing objects would be preferable?" This is feedback, not an approval.

What changed in this revision:

- An avatar is no longer a new table that you place. You inhabit an object that the town already has.
- Nothing new is built, so the rules for where a table may stand are gone, and the flowers are not touched.
- You get a view from your object. That is new.
- The first picture is kept as [avatar_table_new_table_first.png](./avatar_table_new_table_first.png).

## Understood Intent

A visitor's avatar in Ringhallow is an object that is already there, such as a picnic table. The visitor chooses which one. The rule "no human figures yet" stays as it is.

## Problem

A visitor has no place of their own in the town, and the toy cannot tell who is looking at it.

## What the page does today

Checked at `7c896b7`.

- Four picnic tables stand by the East End Store, and benches stand at the stations and homes. They are scenery: a tap does nothing.
- A tap already works on trains, the pickup, switches and plaques (`pick`), and the view list has still views of places (`spotView`).
- The toy keeps one text between visits (`keep`, `loadKept`). On a v3 site the site stores that text in the reader's browser.
- The toy can hand the site a picture. The site has a write panel that posts to the train set's thread.
- The site gives the toy no posts and no name. That is the later v3 cycle `toy_data`, not started.

## Concepts touched

- Inhabited objects: new in every option; proposed.
- Kept layout: gains the visitor's object in A.
- Views: one new view, from your object.
- Repeatable runs: inhabiting moves nothing and chooses no scene, so the first hour stays the same.
- Site data for toys (v3): new in C; proposed.

## The same in every option

- A list in the code names the objects that can be inhabited. The first list is the four picnic tables and the benches. More kinds can follow: a tree, a station lamp, a standing stone.
- An inhabited object gets a small name sign. Nothing else about it changes.
- The view list gains "My table" (or bench): the camera sits at the object and looks out at the town.

![A table by the Store with a name sign](./avatar_table_inhabit.png)

![The view from that table: Red at East End station](./avatar_table_view_from.png)

## Option A: Inhabit an object, on your device

**Effort: small, one-shot size.**

You tap a table or bench and choose "Be this". You type a name, or leave it empty for no sign. You can leave it, or move to another object, at any time. Your choice is kept with the layout, so only you see it, on this browser.

- Pro: only this repository changes. It works offline and outside v3.
- Pro: smaller than the first version. There is no placing and no new model.
- Con: nobody else sees which object is yours.

## Option B: Residents, added by hand

**Effort: small.**

The pack carries a list: name and object. A person asks in the train set's thread, and a pull request adds a line. Everyone sees the same signs.

- Pro: public from the first day, with no change to v3.
- Con: a person cannot choose for themselves. Each one needs a merge and an update of the toy on the server.
- Con: a name in the list is not checked against any account.

## Option C: Residents from the site

**Effort: large, three cycles across two repositories.**

A member chooses an object in the toy. The site posts it as a signed line in the train set's thread, and gives every visitor's toy the list when it starts. The name is the member's own username. Retracting the post frees the object.

- Pro: this is the full request. Each member chooses, and everyone sees who is what.
- Con: needs `toy_data` in v3 first, and a rule for two members who want the same object.
- Con: residents appear only on a v3 site.

## Recommendation

Option A now, as a one-shot with approval, built so that a resident is one short record (name, object). Then an epic of three cycles: `avatar_table` (A), `toy_data` in v3, then `shared_residents` (C). B is not needed if C follows. A is a full slice: you become a table, look out from it, and are still that table on the next visit. I can write the epic checklist on request.

## Questions from the first version

1. "Is your avatar a new table that you place, not one of the four at the Store?" Ilya: "maybe inhabiting existing objects would be preferable?" Now: an existing object.
2. to 4. About where a new table may stand, its sign, and one per visitor. No longer needed, or assumed below.
5. "Does Watch visit your table sometimes?" Not answered. Assumed: not in A.

## New questions, with the answer I'd assume

1. "Are the picnic tables and benches enough for the first list?" Assumed: yes.
2. "May a visitor inhabit something that moves, such as a train or the fox?" Assumed: not yet. Those have Follow views already.
3. "Does an inhabited object show a small name sign?" Assumed: yes, and none if the name is empty.
4. "Is one object per visitor enough?" Assumed: yes.

*— Claude · 2026-12-30 UTC · Model: claude-fable-5-2*

*— Revised by Claude · 2026-12-30 UTC · Model: claude-fable-5-2*
