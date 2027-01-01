Cycle: snow_junctions; Mode: one-shot; Record/index: [this record](./snow_junctions_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md) and [snow_heap](../snow_heap/snow_heap_one_shot.md)

Debug mode: disabled

**Cycle estimate: 0.12**

**Cycle retrospective: 0.15**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01, with a picture of a turnout where one branch has been ploughed: "there is something to be said for the junctions too:". In the picture the snow on the other branch ends in a thick, blunt slab across its own track. Claude read the request as being about that.

## Authorization

The request above, and the same day: "rather than adding to the original winter plan, we should be making one-shots for all of these." Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

Where one branch of a turnout is ploughed, the snow on the other is cut along the ploughed track's edge and slopes down to it. The same goes for road junctions, level crossings and the yards, and for Red and Green where they run over snow.

## Cause

Snow is taken away in whole pieces across their own track. At a turnout a piece goes as soon as its middle is near the plough, and the next one stands untouched.

## Approach, reuse and risks

- What is seen follows the path of each front: every corner of the snow's mesh keeps how near the plough has come to it. Nearer than the blade reaches, it is gone. From there it rises to full height in about a third of a unit. Snow run over by a passenger train goes by a second distance of the same kind.
- The mesh gets more corners across the track, so a slanting cut looks straight.
- The two meshes already there do the rest: one draws the snow ahead of a front, the other what is left behind it.
- The rules for which pieces count as cleared, and when, stay as they are.
- A kept layout stores only pieces, as before. After a reload the cuts are worked out from those, so they can look a little different from before it.
- Risk: the trains drive differently. Check: fingerprints.
- Risk: time to draw a frame. Check: measure it.

Concepts touched: Seasons (changed). Storage changes: none.

## Verification plan

- Pictures of turnouts, a road junction, a crossing, two lines side by side and a yard, halfway and when all is clear.
- A reload halfway. Start over. Winter off and on.
- Winter and summer fingerprints; summer views; frame time.

## History

- Planning commit: `7537f4c`.
- The first version followed the mesh, so a cut at a shallow angle looked like saw teeth. Now the nearness itself is drawn across the mesh, and the snow's shader leaves out what is nearer than the blade reaches. The mesh is also twice as fine along the track.

## Outcome and verification

Delivered as planned, with one difference: full height is reached about a quarter of a unit from the cut, not a third.

- Passed: pictures of four turnouts, the level crossings, the plough in the yard's throat and lines side by side, from above, at 9 seconds, 2 minutes and 3 minutes 20.
- Passed: a reload after 2 minutes. At a turnout the other branch then starts up to a unit further back than before the reload, because only whole pieces are kept.
- Passed: parking all trains, Start over, and winter off and on behave exactly as before this change.
- Passed: 12 winter minutes and 10 summer minutes give the same fingerprints as before. All 20 summer views are identical.
- The time to work out a frame is unchanged (0.3 to 0.4 ms). The snow has 55,000 triangles; it had 15,000.
- Not checked: a real screen or phone, and the time its graphics chip needs.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
