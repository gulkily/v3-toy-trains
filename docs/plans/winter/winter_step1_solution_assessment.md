> **Feature plan:** Step 1 · [Step 2](./winter_step2_feature_description.md) · Step 3 · Step 4

Debug mode: disabled
Effort study: railspike-effort / v3-toy-trains/winter; [ledger](../effort_ledger/winter.md)
Extended estimates: enabled

Status: Step 1 written 2026-12-31; approved 2026-12-31 by Ilya ("let's try to make option c in one cycle, please", then "approved step 1"), Option C in one cycle instead of the recommended B

**Cycle estimate: 1.30** (chosen Option C; the recommended Option B was 0.95)

Takes in item 8 `snow` of the [town life checklist](../town_life_checklist.md). Option C also takes part of item 3 `day_night`.

## Original Query

2026-12-31: "We want to now add a winter / New Year's theme. Please write Step 1 for it."

2026-12-31: "One idea: start with a fresh snowfall and trains avoid running on uncleared tracks, while the service train clears them. The pickup truck clears all the roads."

## Understood Intent

Ringhallow gets a winter that visitors can see, with something of New Year's in it. The snow should matter to the vehicles, not only cover the ground.

## Problem

The town has only one season, and the works train's snow plough has never had any snow to clear.

## Trials for this document

Made in a throwaway copy of `e6d4fb5`, at 45 km/h.

**The look.** Snow was put on every surface that faces up, by one small change to 232 materials. Nothing was modeled. Roofs, trees, platforms and the frozen lake all took it. The daylight was too bright on white and needs lowering. The five fixed meadows still flowered in the snow, so they need hiding too.

**The clearing.** All track was marked as needing work. Red and Green were held in the depot while the works train chose its own jobs, as it does today:

| Cleared | At |
| --- | --- |
| Outer loop | 2:16 |
| Inner loop | 3:38 |
| Lake line | 5:34 |
| Depot table, up to the depot roads | 7:13 |
| Every road the pickup uses | about 15 minutes |

Red and Green were then let out at 7:07. The trial ran on to 20 minutes with no jam and no signal fault.

- The pickup never drives the road to the Apartments, or the last stretch to the Ranger's Cabin. Clearing **all** the roads needs new trips.
- Its first trip includes a lap of the inner loop, on rails that may still be under snow.

## Concepts touched

- **Meadows:** every option. Flowers are hidden under the snow.
- **Repeatable runs:** every option. Winter must play the same hour every time, and the summer hour must stay as it is.
- **Track wear, Works train jobs, Roads and level crossings, The first day, Watch:** B and C.
- **The depot:** B and C. Trains wait there for a clear line.
- **New concept, Seasons:** which one is on, and who chose it.

## The same in every option

- A Winter switch. It starts on from December through February by the visitor's own calendar, and the visitor's choice is kept.
- Snow on the ground, roofs and trees, light snowfall, a frozen lake and softer light.
- For New Year's: a decorated tree by the East End Store and strings of lights on the stations. No religious symbols, as with the Church.
- With Winter off, nothing changes. `tools/hour.py` and `tools/stills.py` can prove it.

## Option A: Winter look

**Estimate: 0.45**

The town is dressed for winter, and everything runs as it does today. Track and roads are already clear.

- Driver: one look that works on every surface, by day, from every view. Plausible range 0.35 to 0.60.
- Uncertainty: how smoothly falling snow runs on a phone. Not measured.
- Pro: least risk, because no vehicle behaves differently.
- Pro: it can go live alone, while it is still New Year's.
- Con: the snow is only scenery. The plough still has nothing to do.

## Option B: Fresh snowfall

**Estimate: 0.95**

Your idea, on top of Option A. A visit opens after a night of snow, with track and roads buried. The works train sets out alone and ploughs. Red and Green wait in the depot until their way is clear. The pickup clears every road.

- Driver: Option A's work, plus snow on track and roads, trains that wait for it, and new pickup trips. Plausible range 0.75 to 1.20.
- Uncertainty: trains waiting for snow, for signals and for each other at once. The last signals cycle was estimated at 0.65 to 0.80 and ended at 0.95 because of gaps like these.
- Pro: it gives the first minutes a story, and you can see the progress in the snow.
- Pro: most of it exists: the plough, the wear of each stretch of track, and the works train's choice of jobs.
- Con: for up to 7 minutes only two vehicles move. Letting each train follow the cleared track should shorten that. This was not tried.
- Con: the first day's plot needs new timing in winter, and the opening can no longer fly to Red.

## Option C: Fresh snowfall and New Year's Eve

**Estimate: 1.30**

Option B, plus an ending. The first day already ends at 57 minutes with everyone coming home and the town standing still for a minute. In winter that evening gets dark, the lamps and windows light up, and fireworks go off over the still town.

- Driver: Option B's work, plus a change from day to night, lit windows and fireworks. Plausible range 1.00 to 1.60.
- Uncertainty: how dark the layout can get before it is hard to read, and the cost of more lights on a phone.
- Pro: it is the only option that is really about New Year's.
- Pro: the evening's dark and lamps are a start on `day_night`.
- Con: over 1.0, so too large for one cycle.
- Con: few visitors stay 57 minutes, so the fireworks may need a button as well.

## Recommendation

**Option B**, with Option A as its first stage, merged on its own. The winter look could then be live soon, and the snow clearing would follow without redoing it. Option C's New Year's Eve should be its own cycle after that, because C is over 1.0.

Main risk: trains that wait for snow could block the works train that clears it. Step 3 should make that its own stage, with long runs at several speeds.

## Decision

2026-12-31, Ilya: Option C, as one cycle. Its estimate stays at 1.30. That is over 1.0, so Step 2 names what could be trimmed.

## Questions, with the answer I'd assume

1. "Does it snow again after everything is clear?" Assumed: no. It snows once, before a first visit and after Start over.
2. "What if someone turns Winter on in the middle of a visit?" Assumed: the look changes at once, with track and roads already clear.
3. "Should fireworks wait for New Year's Eve in the town, or play at the visitor's real midnight?" Assumed: the town's own evening, so every run is the same. This matters only for C.
4. "Is the Great Round Number a second New Year?" The Charter has the town mark second 1800000000, which is 15 January 2027. C's fireworks could serve for both. Assumed: not in this cycle.

## Study checkpoint

- Step 1 handoff, 2026-12-31 UTC. Scope v1, starting revision `e6d4fb5`. Reference R1: 1.0 is the largest slice we would comfortably approve for one cycle, with its tests and documents. Scores are relative size, not hours, and the options don't add up.
- Projected total for Option B: **0.95**. One rater, Claude, who had already read the code and run the trials. There is no intake score from before that.
- Nearest references: composer decluttering 0.60, ordinary startup dependency recovery 1.00.

*— Claude · 2026-12-31 UTC · Model: claude-opus-5-6*
