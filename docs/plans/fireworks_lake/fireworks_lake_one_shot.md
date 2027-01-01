Cycle: fireworks_lake; Mode: one-shot; Record/index: [this record](./fireworks_lake_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md) and [highlights_tour](../highlights_tour/highlights_tour_step4_implementation_summary.md)

Debug mode: disabled

**Cycle estimate: 0.06**

**Cycle retrospective: An estimate of 0.06 was about right. The launch spot and the climb took one pass; the view took three, measured by how far the sparks reach to the edges of the picture.**

Status: built and checked 2027-01-01; awaiting merge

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

## Outcome and verification

Planning commit: `cb19ae1`.

All rockets rise from one spot on the open ground east of the lake and burst 11 to 16.5 units above it, up to 6.5 to the side. Watch's winter evening and the tour's last scene share one view (`seeShow`).

- The launch spot and every spark stay inside the picture for the whole show: in the tour at 1000x625 and 375x667, in Watch's evening at 667x375 and 320x568.
- 64 winter minutes and 64 summer minutes: trains and Watch's choices exactly as before.
- Watch's evening keeps the whole layout in summer and with reduced motion.
- The tour gives the town back after Stop and after its end, also when taken during a snow shower. One difference shows at once and is older than this change: Watch's box and the vehicle buttons are out of date while Watch follows a vehicle, and the tour's end puts them right.
- Not checked: a real screen.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
