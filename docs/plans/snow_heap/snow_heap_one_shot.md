Cycle: snow_heap; Mode: one-shot; Record/index: [this record](./snow_heap_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md)

Debug mode: disabled

**Cycle estimate: 0.05**

**Cycle retrospective: 0.05**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01: "when the work train is pulling out of the depot at the very beginning, new snow appears in front if its plow that it then clears away, i don't think that looks right"

## Authorization

The request above, and the same day: "rather than adding to the original winter plan, we should be making one-shots for all of these." Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

When the works train leaves the shed, no snow is in front of its plough until the blades are in the snow. The heap they push along starts from nothing and grows as they go. Where the snow ends, the heap is soon gone.

## Cause

The heap has one fixed shape and rises in a fifth of a second when snow is near. Near the shed that is before the blades reach any.

## Approach, reuse and risks

- The heap (`heapOn` in `js/winter.js`) is worked out point by point along the blade. Each point has the height of the snow it is cutting, and adds to it with the distance ploughed.
- At the shed's roof the snow slopes down to the ground, where it stopped as a thick edge.
- The pickup's heap and the snow in front of Red and Green use the same code, so they change in the same way.
- Risk: the trains drive differently. Nothing on the layout reads the heap. Check: fingerprints.

Concepts touched: Seasons (changed). Storage changes: none.

## Verification plan

- Pictures of the plough leaving the shed, a few a second, from the side and from above.
- The pickup's first snow, and Red leaving the depot.
- Winter and summer runs give the same fingerprints as before.

## History

- 2027-01-01: most of the code was written before this plan, when the fix was still meant for the winter summary. It was set aside, and goes in after this plan is committed.
- Planning commit: `a4cf169`.

## Outcome and verification

Delivered as planned.

- Passed: pictures from 1.8 to 4.5 seconds after the start. No snow is in front of the plough until the blades reach the snow at the shed's roof. The heap is there after about a length of the plough.
- Passed: pictures of the pickup's first snow at the Hill House.
- Passed: 12 winter minutes and 10 summer minutes give the same fingerprints as before. All 20 summer views are identical.
- Not checked: a real screen.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
