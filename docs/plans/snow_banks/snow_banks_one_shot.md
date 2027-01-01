Cycle: snow_banks; Mode: one-shot; Record/index: [this record](./snow_banks_one_shot.md) · [plans index](../README.md) · follows [winter](../winter/winter_step4_implementation_summary.md) and [snow_junctions](../snow_junctions/snow_junctions_one_shot.md)

Debug mode: disabled

**Cycle estimate: 0.12**

**Cycle retrospective: 0.12**

Status: built and checked 2027-01-01; awaiting merge

## Original request

Ilya, 2027-01-01: "also, the snow that clears around its plow just seems to melt away immediately, it should probably gather around the rails?"

## Authorization

The request above, and the same day: "rather than adding to the original winter plan, we should be making one-shots for all of these." Build it, push and open a pull request. Merging stays with Ilya.

## Outcome

The snow a plough takes off the track stays beside it, as a low, uneven bank along each side. The pickup leaves smaller banks along the roads. They appear behind the blade as it passes, and stay for as long as it is winter.

## Approach, reuse and risks

- A third mesh, with a ridge along each side of every piece of snow. It is shown where the piece has been cleared, and uses the shader that cuts the snow at the blade.
- There is no bank where it would be in the way: on another track's rails or between close tracks, on a road at a level crossing, in the yards, and past the edge of a table or a bridge. It gets lower towards such a place, and towards snow that hasn't been cleared yet.
- Red and Green have no plough and leave no banks.
- After a reload the banks are where pieces are missing. Once all is clear, the kept layout says only that snow has fallen. One without that opens without banks, as now.
- Turning winter off takes the banks away with the snow.
- Nothing on the layout reads the banks, so the trains drive as before.
- Risk: banks stick into platforms, signs, or the pickup. Check: pictures along the lines and roads.

Concepts touched: Seasons (changed). Storage changes: one optional flag in the layout kept in the browser.

## Verification plan

- Pictures of the plough and the pickup making banks, a turnout before and after its other branch is ploughed, a level crossing, lines side by side, a station, a bridge and a yard.
- A reload halfway and after all is clear. Start over. Winter off and on.
- Winter and summer fingerprints; summer views; time to work out a frame.

## History

- Planning commit: `a71baba`.

## Outcome and verification

Delivered as planned. Two limits to know about: a bridge has no banks, and a cleared yard has none round its edge.

- Passed: pictures of the plough and the pickup at work, turnouts, level crossings on the East Board and at the dome, the three roads beside each other at the depot, both kinds of bridge, a station's track, the yards, the Apartments and the cabin.
- Passed: a reload after 2 minutes and after 12, when all is clear. The banks are there. Start over takes them away and they come back with the ploughing. Winter off takes them away for good.
- Passed: 64 winter minutes and 10 summer minutes give the same fingerprints as before, and Start over gives the same hour again. All 20 summer views are identical.
- The time to work out a frame is unchanged (0.3 to 0.4 ms), and so is the time to load the page.
- Not checked: a real screen or phone.

*— Claude · 2027-01-01 UTC · Model: claude-opus-5-6*
