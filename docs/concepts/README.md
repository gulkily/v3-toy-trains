# Concepts

What the parts of the train set do and why. Entries are added as Railspike cycles touch them, so this list is not complete. The code is in the `js/` folder, and [js/README.md](../../js/README.md) says which file holds what; the names in brackets are what to search for there.

## Repeatable runs

- Purpose: a first visit, and Start over, play the same hour every time, so the hour can be studied, filmed and compared before and after a change.
- How it works: the layout moves in steps of exactly 1/60 second (`stepAll`); the screen only decides how many steps run before each drawing. Every choice left to chance comes from one seeded generator (`chance`), never from `Math.random()`. A first visit and Start over both go through `begin`: set the seed, bring back the starting layout, play the opening.
- Holds for: the same window shape with nobody touching the picture or the controls. Watch picks scenes by what fits in the picture, so a phone and a computer see different scenes; the trains and the pickup do the same on both. A kept layout opens where it was left, but what follows is not promised to repeat, because Watch's own state is not kept.
- Not on the layout's clock: the charger's blinking lamp and the eyes under the tables. Nothing depends on them.
- Checking it: `python3 tools/hour.py out.json` plays the hour without drawing and writes the scenes, each vehicle's changes of status and one fingerprint a minute. `--compare` says where two runs part; `--uneven` gives frame times like a real screen's; `--start-over` plays again after Start over. It also lists faults (signal rules broken, read from where things are) and the turning points of the first day, turns parts of the day off with `--off`, takes `--winter`, `--speed`, `--park`, `--no-stops` and `--no-auto`, and opens or writes a kept layout with `--layout` and `--keep`.
- When adding to the page: use `chance()`, and put anything that moves the layout or chooses a scene inside `stepAll`. `rnd` and `vrnd` are older fixed sequences that only place the scenery.
- Source: `SEED`, `reseed`, `chance`; `STEP`, `loop`, `stepAll`; `begin`; for tests `window.trainProbe`, `window.trainSeed`, `window.trainNoDraw`; `tools/hour.py`.

## The first day

- Purpose: a plot for the first hour. The works train mends a worn town and goes to rest, the inner loop wears out behind its back, Green crawls round it until the works train comes, and in the evening everyone goes home.
- How it works: most of it comes by itself from track wear and the works train's jobs. A day (`day`) begins on a first visit and with Start over. At 57:00 everyone is called home as Park all does it, and the pickup stays where it next parks. When all are in, the town stands still for a minute; then the trains set out and the day is over. In winter the evening is New Year's Eve; see Seasons. It is not repeated.
- A visitor who changes how the trains run (speed, stops, switches, the dispatcher, Park all or Run) ends the day at once, and in the evening that also lets the trains out. Changing only the view doesn't end it. A kept layout has no day; one kept in the evening opens with the trains let out.
- Its parts have a constant each, in `DAY`: `slow`, `lesson` (needs `slow`), `evening` and `scenes`. With all four off, the hour is the one from before there was a day. They are read in few places, so that a switch could take over from them later.
- The times hold for the speed the page opens with. Anything that changes how the trains run can move or remove the trouble: run `python3 tools/hour.py out.json --minutes 64 --day`, which prints the turning points and fails if one is missing.
- Source: `DAY`, `ROUGH`, `EVENING`; `day`, `startDay`, `stepDay`, `endDay`, `evening`; `moment`, `tell`, `due`, `toStill`, `LAST` for Watch; for tests `window.trainDay`.

## Seasons

- Purpose: a winter town for the new year, with its own first hour. Summer stays exactly as it was.
- Whether it is winter (`winterOn`): from December through February by the visitor's calendar, until they use the Winter switch. Their choice is kept, also through Start over. It is looked up when the page opens, at Start over and at the switch, and nowhere else, so it never changes by itself in the middle of a visit. Everything that differs in winter asks `winterOn`.
- The look: whatever faces up on the tables takes snow in its material (`dress`), only while it is winter. The track, vehicles and moving animals are left out. Flowers are hidden and go on growing. Things that exist only in winter hang in `winterThings`, which Watch and the planting leave out.
- Snow on the track and the roads: a first visit and Start over in winter begin with everything buried, the depot's roads too, except under the shed's roof. The snow lies in short pieces (`lying`), and each goes when the works train's nose or the pickup passes over it. A passenger train has no plough: it pushes the snow down to the top of the rails (`pressPiece`, `low`), and the works train clears the rest when it comes. In the yards, the pickup's driver clears the rest while it is parked. Turning Winter on in the middle of a visit gives the look only; turning it off takes the snow away.
- Where the snow is cut: the rules count a piece as cleared as soon as a front comes near it. What is seen goes by the front itself: `cut` marks the pieces a front is going through, the snow's shader takes them away behind its edge (`cutters`), and the piece goes once the front has passed (`stepCuts`). Every corner of the snow keeps how near a front has come to it (`leftAt`, `runAt`, `ramp`), so beside ploughed track, such as on the other branch of a turnout, the snow is cut along it and slopes down to it. The works train's edge is its plough's V, with a heap of snow along it (`heapOn`). The heap starts from nothing and grows with the snow it meets, point by point. A passenger train's front cuts the snow straight across, down to what it leaves behind (`snowUnder`), and pushes a little along.
- Showers: after the first day it snows now and then (`SHOWER`, `shower`, `stepShower`). There is none in the first day, so that hour stays as it is. The first comes 15 minutes after the day ends, or after a kept layout without one opens, or after Winter is turned on; then one every 30 minutes, each 2 minutes long. While one falls, everything that was cleared fills up again evenly (`fillTo` raises `leftAt` and `runAt`), and the banks go under. Trains keep running and sweep their own track for a moment. When it stops, the track, the roads and the yards are buried as after a fresh snowfall (`burySnow`, which `freshSnow` also uses), except under whatever stands on them (`sheltered`). Nothing else is new: the works train, the waiting and the slow running go by the rules above, and the pickup does its winter round again, from wherever its trip ends (`goRound`). The flakes (`flakes`, `drawFlakes`) follow from the layout's clock and a sequence of their own, so they stop with Pause; there are none with reduced motion, though the snow still comes back. The sky is greyer while it snows (`setLight`). Only when the next shower starts is kept with the layout; how far one has got follows from the clock. The highlights tour sets a shower aside with the snow and never shows one. The Snow button (`showerBtn`, `syncShower`), there in winter, starts one at once: it ends the first day, as other controls do, and the later showers keep their half hours from it. It is off while one is falling and during the highlights tour. `SHOWER.every` set to 0 means no showers and no button.
- Banks: what the ploughs clear stays beside the track and the roads as low ridges (`banks`, `BANK`). Each shows behind the blade once its piece is gone and gets lower towards snow that is still there (`showBank`, `bankTo`). There is none on other rails, roads, yards or bridges (`room`). They stay all winter, and nothing on the layout reads them.
- The pickup's plough: a slanted blade on the front all winter (`blade`). It is down where there is snow ahead, and carried higher and close to the bumper otherwise.
- Trains in the snow: a passenger train goes at 35% of its speed through fresh snow and at 60% where a train has been before it (`snowPace`, `DRIFT.deep`, `DRIFT.packed`). Snow, not wear, is the reason it gives for going slowly until all the track is clear.
- Waiting: Red and Green each stand in the depot until their own loop is clear, or for 15 minutes at most (`waits`, `snowbound`, `DRIFT.patience`). Then they set out, through whatever snow is left on their depot road and the branches. Red leaves out a branch that the works train is about to plough (`leaveToPlough`), because it would creep along in front of it and hold everyone up. Buried track counts as fully worn, so the works train picks its jobs as ever. At 45 km/h Red sets out at about 2 minutes and Green at 3 and a half; the last snow is gone in about 10.
- New Year's Eve: the evening of the first day gets dark (`dusk`), and windows and lamps glow by themselves; no light is added to the scene. Fireworks fill the minute when the town stands still: every rocket rises from one spot by the lake (`SHOW.at`) and bursts high above it (`stepFireworks`). Watch's evening scene and the tour's last scene look that way (`seeShow`). They follow the layout's clock and a sequence of their own, so the trains never notice them. There are none with reduced motion. The highlights tour shows them without the wait.
- Lamps at dusk: they come on one after the other, from the depot to the furthest station, and go off the other way round (`lightLamps`, `LAMPS`). Which are on follows from how dark it is.
- The cabin's fireplace: smoke rises from the Ranger's Cabin's chimney all winter (`stepHearth`, `cabinFlue`), from the clock alone. There is none in summer.
- The snowman stands by the cabin all winter. It is only to look at.
- Windows in the dark: all glow together (`windows`, `setDusk`), except at the Apartments. There each window comes on at its own moment, about half are lit at a time, in different shades, and now and then one goes on or off (`stepFlats`). That follows from the clock alone.
- The snow that is left is part of the kept layout. Once it is all cleared, only the fact that it was ploughed is kept, for the banks. One kept without either opens with everything clear and no banks.
- Checking it: `tools/hour.py` and `tools/stills.py` play summer whatever the date, and winter with `--winter`. After any change here, summer's fingerprint must stay the same.
- Source: `js/winter.js`; `window.trainWinter` for tests; `lying` counts and the shower (`shower`, `fill`, `falling`) are under `snow` in `trainProbe`.

## The highlights tour

- Purpose: the best of the winter hour in 2 minutes 20 seconds, for someone who won't wait 57 minutes for the fireworks. The Highlights button starts it, in winter only. It never starts by itself.
- The scenes (`SCENES`): fresh snow with the works train setting out, the pickup clearing a road, Red in deep snow, the cabin, nightfall, the fireworks. Each is set up from the layout every visit starts with (`setStage`), so the tour is the same every time.
- The visitor's own hour stands still meanwhile. `setAside` takes everything that decides what happens next: what a visit keeps, and also the evening, the seeded choices, the order the flowers are tended in, seeds in the air, the snow as it is cut and what Watch is doing. `bringBack` puts it in place again, number for number. New state that decides what happens next belongs there too, if `snapshot` doesn't keep it.
- Leaving: pressing any control ends the tour first, and then does to the visitor's town what it always does. Only Highlights (it says Stop), Pause and the buttons that show or hide panels are left out (`TOUR_KEEPS`). Taps on the picture do nothing, and a view turned by hand stays until the next scene. Meanwhile nothing new is kept, so a reload opens the visitor's town. A scene that fails gives it back too.
- With reduced motion there are only plain cuts, and the tour ends with the lamps.
- Checking it: `python3 tools/tour.py` leaves the tour by every control it finds on the page, by Stop, the end and a reload, and compares with a page that never took it. Use `--secs` to leave during a later scene.
- Source: `js/tour.js`; `setAside`, `bringBack` in `js/coming_back.js`; `snowAside`, `snowBack` in `js/winter.js`.

## Greeting cards

- Purpose: short animated cards to play for someone, in the manner of an e-card: a front, a click to begin, 30 to 45 seconds in the town, a greeting. The Cards button opens the list, at any time of year.
- How it works: a card is a list of scenes for the highlights tour's player (`startTour`), so the visitor's own town is set aside and brought back in the same way. Two things are new in the player: a scene with `wait` lasts until `nextPart`, and one with `on` goes on from the picture before it. The front and the greeting are such scenes.
- The paper mount round the picture carries the words (`cardPage`). During a card the controls and the picture are out of reach; the card has its own buttons, and Escape closes it.
- Fresh Tracks: New Year's morning, with nobody out. Red runs, not the works train: with no plough it presses the snow down to the rails, and those are the two lines. `setDawn` makes the light, the sky, the haze and the color of the floor, and `endDawn` puts them back. The card turns winter on for itself.
- Adding a card: an entry in `CARDS` in `js/cards.js`, and a button with its id and picture in `#cardList` in `index.html`. The picture has to be named there, because v3 hands a toy only the files the page names. Whatever a card changes besides the layout goes back in its `done`.
- Checking it: `python3 tools/tour.py --card fresh-tracks`, also with `--summer`.
- Source: `js/cards.js`, `js/tour.js`, `cards/`.

## Works train jobs

- Purpose: keep all the track in good shape, one job at a time.
- How it works: the Service train picks the line that is most worn or longest unvisited (outer loop, inner loop, lake line or depot table), cleans it, then picks again. When everything is in good shape it rests in the depot. Every third finished job is followed by a sowing lap, which seeds the verges of that job's own line. Sowing never changes which job comes next. Once a passenger train has had to slow down on a line, that line's wear counts twice in the choice, for good (`learned`); Start over forgets it. In winter it also ploughs, wherever it goes; see Seasons. A sowing lap cut short by Park all is taken up again after Run.
- Source: `JOBS`, `jobScore`, `nextJob`, `learn`, `stepJob`, `endJob`, `sowing`, `vergeAt`, `sowAsYouGo`; the signal box text is in `duty`.

## Track wear

- Purpose: give the Service train a reason to work, slow the passenger trains where it hasn't been, and show where trains have been.
- How it works: each half-unit of track gets dirtier with time and with every train. The Service train cleans what it runs over. The ballast is dark where worn and light where clean. A passenger train drops to half speed on track more than 90% worn, until it is better than 70% (`ROUGH`); not while everyone is heading home, and never the works train or the pickup.
- Source: `WEAR_BIN`, `wearOf`, `binOf`, `stepWear`, `paintWear`; `tr.rough`, `paceOf` in `drive`.

## Meadows

- Purpose: wild pollinator plants, in places the town leaves alone and beside the railway.
- How it works: five meadows stand unchanged (the Stones, the road wye, the hill, the lake shore and the Grove Pods). The other wildflowers spread by themselves. The Service train sows the verges; each plant is in flower after about 75 seconds, drops four seeds at two to three minutes, and is gone after five to seven. A seed grows on open grass if few enough plants stand round it, into the same kind as its parent. The more plants in town, the less crowding a seed bears, so they spread out and level off at about 5,600. They grow only while the layout runs, and are kept between visits.
- Never grown on: the track bed, crossings and a gap beside them, roads, car parks, bridges, platforms, the depot yard, the lake shore, culvert mouths, the Stones' side of the bend, the five meadows, the owl's grass, and the ground round the bee hotels.
- Source: `PLANTS`, `plantMesh`, `plantable`, `PLACES`; `verges`, `sowable`, `sowVerge`, `FLOWERING` for sowing; `GROW` (all the timings and limits), `plantOn`, `drawFlower`, `dropSeeds`, `tendFlowers`, `keepFlowers` for growth; seed in the air is `castSeed`, `throwSeed`, `flySeeds`.

## Animal homes

- Purpose: somewhere for the town's animals to live.
- How it works: each home stands still and is there from the start. Only the two ducks on the lake and the fox are out so far. None of them takes a number from `chance`, and the trains and the pickup never notice them, so they change nothing else in the hour. Auto camera does look for the fox.
- The fox goes on six outings in turn (`OUTINGS`), with a rest in his den between them: round the clearing, to the Grove Pods, to the lake shore, to the Stones, behind the lake, and to the hill and the pond. Three of them lead over rails. At 45 km/h he has made all six within about 18 minutes.
- He keeps 1.5 units from every rail, and off the roads, except at a crossing (`CROSSINGS`). There he sits down and waits until he is sure (`clearToCross`): every train is taken to run at top speed from that moment, by any switch, even one that stands at a platform, and so is the pickup. Then he looks both ways, asks again and trots over without stopping. After 90 seconds he turns back and tries that outing again next time; on the way home he keeps waiting.
- A new outing needs a path in `OUTINGS` and perhaps a place in `CROSSINGS`. Nothing checks the path by itself: run `python3 tools/fox.py`, which fails if he comes too near a rail or a road outside a crossing, or if anything on wheels comes within 3 units of him on one.
- The ducks swim a lap of five minutes round the whole lake. In winter they swim in the patch of water they keep open (`PATCH`) and waddle over the ice. Where they are follows from the clock alone. Where the fox is, is kept with the layout.
- Homes: a duck house, a log pile for frogs and newts, bat boxes, nest ledges for swallows and swifts, an owl box, hedgehog culverts, bee hotels and a fox den.
- Source: `HOMES_AT` for places; the "homes for the town's animals" section for the models; `js/animals.js` for the fox (`stepFox`) and the ducks (`stepDucks`).

## Homes for people

- Purpose: somewhere for the town's people to live, work and eat lunch. Only the spaces exist; there are no figures.
- How it works: the Apartments and the Emergency Office stand at the front of the East Board, the Ranger's Cabin in the Lake Board woods, and four picnic tables by the East End Store. The Church stands on the same lawn, inside the station loop, and its footpath runs to the picnic tables. It carries no symbols and no sign. Everything stands still and is there from the start. The strip along the Store's walls is kept clear for the weekly standup's table.
- Source: the "homes for the town's people" section for the models; `many` draws repeated parts as one; the views are in `VIEWS`.

## Roads and level crossings

- Purpose: join the town's places by single-lane road.
- How it works: each road is a list of points and a surface (dirt, gravel or paved). Where a road meets the track, crossing panels and signs appear by themselves. A road marked `later` was added after the scenery was settled: trees, signals and verges are placed as if it weren't there, and only the flowers in its way are removed. Its path must therefore be clear of trees and signals already.
- After a fresh snowfall the pickup first makes one winter round of seven trips (`ROUND`, `T.round`) that covers every road. It turns on the open ground at the Apartments and the cabin (`CALLS`), and always leaves forward, because it doesn't look for trains while it backs. It makes no lap on the rails until the line is clear.
- When any road changes, the pickup starts again from the Hill House in a kept layout.
- The pickup uses only the roads in its own list. The roads to the Apartments and the cabin have traffic only in the winter round.
- The pickup is "on a crossing" (`T.onTrack`) while its path is within reach of the rails, and until its rear bumper is `OFF_PLANKS` past them. It is "on the rails" (`T.onRail`, the beacon) only during a rail move.
- Source: `ROADS`, `PADS`, `ribbon`, `patch`, `laterRoadPts`, and the "level crossings" section; the pickup's list is `ROUTE`, and the kept layout's check is `ROAD_KEY`.

## Signals and right of way

- Purpose: trains wait where a signal says so, and two of them never block each other for good.
- How it works: a block runs from one signal to the next, along the route its switches are set for (`blockOf`). Red: something is in the block, or has the right to go there. Yellow: the next signal is red. Green: two blocks are clear. The lamps are worked out a few times a second, and also in the very step a nose passes a post or the pickup joins or leaves the rails.
- Reserving: just before it would have to brake for a signal, a train asks for the block behind it (`reserve`). It gets the block if nothing is in it and nobody else holds track in it, and keeps it until its nose is past the next signal (`holds`, then `inside`). Every other signal into the same track is red for that time. So a signal does not turn red in front of a train that has its block. Some signals stand closer together than a fast train can stop in, so a train looks at every signal within its braking distance (`lights`) and asks for as many blocks as it needs. It asks only when the switches in the block are set its way (`turns`); a switch turned later makes it ask again. A train standing at a station, or for another train, gives its blocks up.
- Two lines can lead up to the same signal. While one train is about to run up to it, another isn't let past it from the other line (`crosses`), because its cars would be over the end of the first one's block.
- Where two lines run over the same rails, one signal is for both (`also`). That is how a train leaving the depot obeys the signal just before the join. By some signals near a join, a train waits a little back from the post (`back`), clear of the other line.
- Every train, and the pickup on a lap, stops with its nose `RED_STOP` before a red signal, or before that waiting place (`facing`).
- Everything is measured from the nose (`noseHalf`): where a vehicle stops, when it counts as past a signal, and which signals it looks for. A vehicle never obeys a signal its own nose has passed; if only one of the three moved, a standing train could hold itself at its own signal for good.
- The pickup has the right to a level crossing from the moment it decides to go until its rear bumper is well past the planks (`T.crossing`). It waits at the road while a train holds that track (`heldOver`).
- If a signal turns red too late to stop for (more than twice the usual braking), that one is passed. In a long run this should never happen; it is there for a visitor who turns a switch in front of a train.
- Where a line joins a loop, the train on the line waits at `hold`, clear of the loop. It goes when nothing on the loop is about to arrive and there is room to get clear of the join.
- Trains also keep `SAFE_GAP` apart whatever the signals show.
- The lamps and what each vehicle holds are part of the kept layout, because the trains obey them. A layout kept before there were blocks to hold gives each vehicle the block it stands in.
- After changing any of this, run many simulated hours: a mistake here shows up as a jam, not as an error. `tools/hour.py` lists signal faults and counts red signals passed and untrue lamps from where things are, and `tools/selfhold.py` checks that no train holds itself.
- What may come next is in `docs/plans/signal_blocks_checklist.md`.
- Source: `blockOf`, `blocks`, `taken`, `reserve`, `facing`, `updateSignals`, `nosePast`, `noseHalf`, `blockAhead` (`tr.red`), `tooLate`, `comingAt`, `drive`, `stepRail`, `railTruck`.

## Follow scenes

- Purpose: watch one vehicle without a moving camera, which is disorienting.
- How it works: the page works out where the vehicle should be over the next minute, tries camera places on the Overview's side of the layout, and picks one where the vehicle stays in the picture for a good while, close by and not hidden, and that differs from the last scene. The picture changes when the vehicle leaves it, is hidden for a while, or after 15 seconds. It doesn't change while someone is adjusting it, or for 5 seconds after.
- Changes are mostly dissolves, with a wipe, an iris and a fade through dark taking turns. The old picture is a still copy laid over the layout, which keeps running.
- Nothing about a scene is kept between visits.
- The look ahead must never touch the layout: it walks a copy of the train. Check that an hour of driving is unchanged after editing it.
- Source: `trainAheadPath`, `truck.ahead`, `chooseScene`, `watchScene`, `change`, `CHANGES`; `CABS` switches the Cab views.

## Watch

- On the page it is the **Auto camera** box (`#watch`). Watch stays its name in the code and in this inventory.
- Purpose: something to leave running, or to record, with nothing over the picture.
- How it works: one vehicle has "the ball", the most interesting thing going on now or in the next seconds. Watch stays with it for two or three scenes, then takes a calm look at something that hasn't been shown for a while: a place, or a vehicle on its own. Parked trains are left out.
- Highs and lows: a high moment (impact .75 and up) gets a closer, shorter scene with everyone involved in it, at most one every 35 seconds. The longer since the last one, the more a high counts. Calm scenes are wider and longer.
- A vehicle not seen for a few minutes gets its turn, whatever it is doing.
- The controls and the pointer go away after 3 seconds. They stay while paused, while the pointer is on them, or while one has keyboard focus. The picture fills the window all along, so nothing jumps when they come back.
- Every scene needs something moving in it from the start (`action`, `busy`, `setsOff`), and ends soon after everything in it has stopped (`lull`). `PEACEFUL` places, the Lake and the Fox, are exempt. The Fox has no fixed place: `frameFox` picks one from which he is seen longest on the way he is about to go, and the scene ends when he leaves the picture.
- A scene lasts until its vehicle leaves the picture, up to a minute (`SCENE.long`); a stop at a station is part of it (`soon`).
- Station names (`signBoards`) hang on the roof edge. A camera place where one is partly covered or cut off scores lower (`signTrouble`), and each station portrait takes the first of its angles where the name is clear.
- On the first day the turning points go before everything else (`moment`, `tell`), and the evening ends on the whole town (`toStill`). See The first day.
- The opening (`opening`, `toRed`) is Watch's first scene on a first visit and after Start over. It flies down to Red, or to the works train while the others wait for its plough. It is not repeated for a kept layout.
- Flights are kept apart: Watch follows a vehicle for two or three scenes with ordinary changes, and then one slow flight goes to the next (`flies`, `APART`). A place may be slipped in after a vehicle's scenes, with an ordinary change; the flight goes on from there.
- A flight takes as long as its way needs, from 4 to 14 seconds (`FLIGHT`): long distances, deep zooms and big turns take longer, not faster. On a long way the camera draws back, travels and comes in again (`flightPath`). It goes round the point it looks at (`onWay`), and rises only if something stands in the way (`clearLift`). The opening and the last scene of the day fly by the same rule.
- The scene to fly to is chosen for where things will be when the camera lands (`flyToScene`), and its time starts then.
- A new scene has to be another picture: `freshness` measures how far the ground in the old picture has moved in the new one, and `chooseScene` marks down anything under `ALIKE`. Follow uses this too.
- Ordinary changes are a dissolve, a wipe or, on the same vehicle, the iris (a fade through dark for another subject), with both pictures live until the old one has gone (`leaving`). With reduced motion every change is a plain cut. `FLIGHTS` set to false turns the flights off.
- `state.spot` is `Watch` all the while, whatever is in the picture; anything that changes it leaves Watch.
- To change what counts as interesting, change the impacts in `stories`. It must only read the layout: check that an hour of driving stays the same.
- Source: `stories`, `nextUp`, `nextScene`, `flies`, `flyToScene`, `watchPlace`, `tickWatch`, `WATCHED`.

## Track laid in pieces

- Purpose: track that looks like a railway, and that can be changed by editing a list.
- How it works: every line is a list of straights and curves of a fixed radius, turned by degrees (+ is to the right of the way it is laid). A loop must end where it began, and a link must end on the track it joins; a list that misses by more than 0.01 writes a warning to the console. Where several routes share track, the shared part is drawn once.
- Radii in use: 2.5 and 3.5 on the Middle Board, 4 round the lake, 3.5, 4.5 and 5.5 on the East Board.
- Source: `LAYOUT.loops`, `LAYOUT.links` (`pieces`, `out`, `back`), `LAYOUT.depot` (`lead`, `own`); `layPieces`, `layTo`, `ArcCurve`, `drawList`.

## Turnouts

- Purpose: junctions on the East Board that look like turnouts.
- How it works: every junction there is the same turnout: one route straight on, the other leaving on radius 3.5, each on straight track. The balloon's own points split both ways. Each has a tie bar and machine at the toe, a frog where the inner rails cross, and a check rail inside each outer rail. Sleepers under two routes are lengthened to carry both, and on the East Board none lies at an angle across another.
- Not yet: the other boards' junctions have no parts, and no points move when a switch is set.
- When changing the East Board's track: `LAYOUT.turnouts` repeats the toe of each turnout, so change it with the piece lists.
- Source: `LAYOUT.turnouts`; the "turnout parts" block and the sleepers loop in the track visuals section.

## The depot

- Purpose: where the trains start, park and rest.
- How it works: the lead leaves the balloon's back leg, a ladder on the back edge opens three roads, they run straight through the shed on the far edge, and a ladder on the front edge closes them before the lead rejoins the front leg. Each road is one route from the Depot switch to the rejoin, so one switch sends a train in and it takes its home road, or the first free one. Red's home is road 1 (nearest the balloon), Service's road 2, Green's road 3 with the charger. Each train stops near the end it leaves by, wholly under the roof. In winter Red and Green leave over roads that nothing has ploughed; the works train clears those once they are out.
- The turn-back: a straight across the balloon's neck. Only the works train takes it by itself. It leads from the front leg to the back leg, so the works train tends the balloon and every depot road in one visit before it goes back over the bridge.
- One train at a time: everything past the bridge is one block for the dispatcher. A parked train does not hold it. For the signals, the block before the Depot switch ends a little way into the depot road (`IN_DEPOT`), so a train standing there does not keep the entrance red.
- Source: `LAYOUT.depot`, `depotRoads`, `dsw`, `freeRoad`, `roadFree`, `blockIds`, `D.shed`, `stops`, `chargeRoad`; the `loop` link; `serviceWant` for the works train's choices.

## Where the code is

- Purpose: each part of the train set can be found and read without the rest.
- How it works: `index.html` holds the page and the styles and loads the files in `js/` in a fixed order. The files share their names, as the sections of the single script did; nothing is imported. A file that does not arrive leaves the loading line on the screen, with the 3D library's message (`partMissing`).
- The order is part of the behavior: a file uses, while it loads, what earlier files made, and scenery takes its places in the order the code runs.
- Not yet: the files do not say what they need from each other, and many lines hold several statements. Both are later work.
- Checking a move: `python3 tools/joined.py <commit>` lists every line that differs from that commit; `python3 tools/stills.py` compares pictures of fixed moments; `python3 tools/hour.py` compares the runs.
- Source: [js/README.md](../../js/README.md), the map; the `<script>` lines at the end of `index.html`.
