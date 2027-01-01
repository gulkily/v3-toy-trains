Cycle: fireworks_lake; Mode: one-shot; Record/index: [this record](./fireworks_lake_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md) and [highlights_tour](../highlights_tour/highlights_tour_step4_implementation_summary.md)

Debug mode: disabled

**Cycle estimate: 0.06**

Status: planned 2027-01-01

## Original request

Ilya, 2027-01-01: "the fireworks seem to come from all over the map? does that make sense?" Offered one launch site, by the lake or at the edge of the center table: "by the lake is good"

## Authorization

The request above. Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

Every rocket rises from one spot on the open ground east of the lake, away from the cabin and the Grove Pods, and bursts high above it, each at its own height and a little to one side. Watch's evening scene in winter and the last scene of the highlights tour are aimed so that the show is in the picture.

## Approach, reuse and risks

- `SHOW` in `js/winter.js` gets the launch site, and how high and how far aside the bursts are. The climb goes from there to the burst. Times, colors and number of rockets stay.
- One view for the show, used by Watch's still minute (`toStill`) in winter and by the tour. In summer and with reduced motion, when there are no fireworks, Watch keeps the whole layout.
- Risk: the trains or Watch's later choices change. Check: fingerprints, and the highlights tour still gives the visitor's town back.

Concepts touched: Seasons (changed). Storage changes: none.

## Verification plan

- Pictures through the show at 1000x625, 375x667 and 667x375, in Watch's evening and in the tour.
- Measure that launch and bursts are inside the picture for the whole show at those sizes.
- 64 winter minutes: trains as before. Summer unchanged.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
