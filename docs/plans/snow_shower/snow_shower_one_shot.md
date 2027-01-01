Cycle: snow_shower; Mode: one-shot with approval; Record/index: [this record](./snow_shower_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md), which left falling snow out

Debug mode: disabled

Effort study: `railspike-effort`, reference R1. The ledger file is added with the completion commit.

**Cycle estimate: 0.32**

Status: approved 2027-01-01 by Ilya ("approve"), with the four assumed answers; next: build on `feat/snow_shower`.

## Original request

Ilya, 2026-12-31: "estimate railspike complexity for adding falling snow to trains"

Then: "the ground would already be covered with snow, but it would cover already uncovered areas such as tracks and roads."

2027-01-01, after the estimate gave a cheaper version (snow showers): "mockup of snow shower please"

Then: "write one-shot, stop for approval"

## Authorization

Written as a plan only, on "write one-shot, stop for approval". Ilya, 2027-01-01, on the plan and its four assumed answers: "approve". So: branch `feat/snow_shower`, build, push and open a pull request. Merging stays with Ilya.

## Outcome

In winter, now and then it snows for two minutes. The track and the roads that were cleared fill up again. Then the works train ploughs and the pickup clears the roads, as after the first snowfall.

![Four moments of the mockup: before, during, after, and the works train clearing again](./snow_shower_mockup.jpg)

The mockup sent in chat on 2027-01-01 shows it on the real town. Its times were short so it could be judged quickly.

### What a visitor sees

1. **It starts to snow.** Flakes fall over the three tables. The light turns a little greyer.
2. **The cleared ground fills up.** For two minutes the snow on the track and the roads rises evenly, and the banks beside them go under. Trains keep running.
3. **It stops.** The track and the roads are buried as after a fresh snowfall. The depot's own roads stay clear, as they do today.
4. **The town clears it.** The works train ploughs, the pickup does its winter round, and Red and Green wait in the depot for their loop, as they do now. A passenger train caught out on the line creeps through the snow and leaves its marks in it.

### When it snows

- Never in the first day. The first hour, its evening and the fireworks stay exactly as they are.
- The first shower comes 15 minutes after the first day ends, then one every 30 minutes.
- Clearing everything takes the town about 10 minutes, so it runs clear for about two thirds of the time.
- Only while the trains run. Pause stops the flakes where they are.
- Turning Winter off ends a shower at once.

### Not included

- Snow that builds up slowly all the time. That is the larger version, estimated at about 0.55.
- Showers in the first day, and a shower in the Highlights tour.
- A scene of its own in Watch. Watch keeps choosing as it does now.
- Deeper snow on roofs, trees and open ground. Wind. Sound.
- A button to start a shower.

## Questions

Each has an assumed answer. The plan is built on these unless you change them.

1. "No shower in the first day." Assumed: yes. A visitor's first shower then comes about 75 minutes in, or on a later visit.
2. "One shower every 30 minutes, 2 minutes long." Assumed: yes.
3. "There is no button to start a shower." Assumed: yes. For review, the pull request gives one line to type in the browser console.
4. "With reduced motion on, no flakes are drawn, but the snow still returns." Assumed: yes. The fireworks are also off with reduced motion.

## Approach, reuse and risks

All of it goes in `js/winter.js`, beside the snow it changes.

- **Burying again** reuses `freshSnow`: the part that lays the snow, marks the track as needing work and sends the pickup on its round becomes one function that both use. No new waiting or ploughing rule.
- **Filling up** raises what `lying.leftAt` and `lying.runAt` hold and redraws the pieces with `settle`, which the plough already uses. The banks sink by the same share. The mockup did it this way.
- **The flakes** are one `THREE.Points` cloud in `winterThings`, as the fireworks are. Where each flake is follows from the layout's clock alone, as for the fireworks and the cabin's smoke. New: a small crisp dot for them, because `softDot` was too faint against snow in the mockup, and a smallest size on screen so they show from the Overview.
- **The grey light** goes through `setLight`, the one place that sets the sun and the sky.
- **Kept layout:** `keepSnow` and `bringSnow` also keep when the next shower starts. A reload in the middle of a shower works the fill out from the clock.
- **Highlights tour:** `snowAside` and `snowBack` also set the shower aside, so the tour never shows one and the town comes back as it was.
- **Turning it off:** one line of settings, `SHOWER`, holds the times and the number of flakes. Setting `every` to 0 means no showers.

Risks:

- **The first hour changes.** It must not. Check: 64 winter minutes and 10 summer minutes give the same fingerprints as before.
- **The town never runs clear**, or a train is stuck. Check: three winter hours with `tools/hour.py`. Every shower is cleared before the next, and no vehicle stands longer than the rules allow.
- **A train or the pickup is caught in a bad place** when the snow is laid: on a turnout, at a crossing, in the middle of the pickup's round. Check: the same three hours, and pictures at the end of each shower.
- **Slow phones.** About 5,000 flakes on a computer and 2,200 on a phone. Check: the time to work out a frame, during a shower and outside one.
- **A layout kept by today's page** has no shower time. It gets its first shower 15 minutes after it opens.
- **Flakes cover a station sign in Watch.** Check: stills of Watch scenes during a shower.

Storage changes: one number in the layout kept in the browser, the time of the next shower. Older kept layouts still open.

Concepts touched: Seasons (changed: showers). Repeatable runs, The first day and The highlights tour are used unchanged.

## Completion conditions

- In winter, after the first day, a shower comes, fills the cleared track and roads, and the town clears them again. It repeats.
- Summer, and the first winter day, play exactly as before.
- A reload, Start over, Pause, Park all, and Winter off and on each leave a sound town, during a shower and after one.
- `README.md`, `js/README.md` and the Seasons concept say what showers do.

## Verification plan

- Fingerprints: 64 winter minutes and 10 summer minutes against `main`. Start over gives the same hour again.
- Three winter hours: showers at the set times, each one cleared before the next, no stuck vehicle.
- Pictures: before, during and after a shower from the Overview and from beside a train; a station, a turnout, a level crossing, a yard and the depot at the end of a shower.
- A reload in the middle of a shower and just after one. Start over during one. Winter off and on during one. Park all during one, then Run.
- The Highlights tour started during a shower, and the town after it ends.
- Reduced motion: no flakes, snow returns.
- Frame time during a shower, computer and phone size.
- Not planned: a real phone. The pull request will say so.

## Study history

- Intake, 2026-12-31: "about 0.30 to 0.35", given in chat for the shower version after reading `js/winter.js`, before the mockup. The larger version was put at 0.55 (0.45 to 0.75), and flakes alone at 0.10.
- Execution entry, 2027-01-01: **0.32**, scope v1. Prior exposure: the mockup was built first, and it showed that the fill and the burying work with the code as it is. Single exposed Claude rater.
- Starting revision: `1e7dee0`. Branch: `feat/snow_shower`, made on approval.
- Planning commit: pending.

*— Claude · 2027-01-01 UTC · Model: claude-fable-5-2*
