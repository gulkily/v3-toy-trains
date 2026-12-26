# Concepts

What the parts of the train set do and why. Entries are added as Railspike cycles touch them, so this list is not complete. All the code is in `index.html`; the names in brackets are what to search for.

## Works train jobs

- Purpose: keep all the track in good shape, one job at a time.
- How it works: the Service train picks the line that is most worn or longest unvisited (outer loop, inner loop, lake line or depot table), cleans it, then picks again. When everything is in good shape it rests in the depot. Every third finished job is followed by a sowing lap, which seeds the verges of that job's own line. Sowing never changes which job comes next. A sowing lap cut short by Park all is taken up again after Run.
- Source: `JOBS`, `jobScore`, `nextJob`, `stepJob`, `endJob`, `sowing`, `vergeAt`, `sowAsYouGo`; the signal box text is in `duty`.

## Track wear

- Purpose: give the Service train a reason to work, and show where trains have been.
- How it works: each half-unit of track gets dirtier with time and with every train. The Service train cleans what it runs over. The ballast is dark where worn and light where clean.
- Source: `WEAR_BIN`, `wearOf`, `binOf`, `stepWear`, `paintWear`.

## Meadows

- Purpose: wild pollinator plants, in places the town leaves alone and beside the railway.
- How it works: five meadows stand unchanged (the Stones, the road wye, the hill, the lake shore and the Grove Pods). Lineside verges are different: they grow only where seed has been sown. A sown verge sprouts within half a minute, is in full flower at three minutes, and thins out between ten minutes and half an hour. Sowing it again fills the gaps. A few verges are in flower when the page opens. Nothing is saved between visits.
- Never sown: the track bed, crossings and a gap beside them, roads, car parks, bridges, platforms, the depot yard, the lake shore, culvert mouths, the Stones' side of the bend, the five meadows, the owl's grass, and the ground round the bee hotels.
- Source: `PLANTS`, `plantMesh`, `plantable`, `PLACES`; `verges`, `sowable`, `sowVerge`, `growVerges`, `FLOWERING`; falling seed is `castSeed`.

## Animal homes

- Purpose: somewhere for the town's animals to live.
- How it works: each home stands still and is there from the start. No animals use them yet, apart from the two ducks on the lake.
- Homes: a duck house, a log pile for frogs and newts, bat boxes, nest ledges for swallows and swifts, an owl box, hedgehog culverts, bee hotels and a fox den.
- Source: `HOMES_AT` for places; the "homes for the town's animals" section for the models.
