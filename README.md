# Model Train Set

A 3D model railway on three tabletop baseboards: two loops on the main table, a balloon with a three-track depot over a single-track girder bridge, and a line round a lake on a third table over a second bridge. The lake loop is laid like sectional track, from straights and fixed-radius curves; the rest of the track is still freehand for now. The inner loop bends round an ancient stone circle. Three trains share the track:

- **Red**, a steam goods train that keeps to the outer loop, taking the branches to East End and Lakeside every other time round.
- **Green**, an electric passenger train that keeps to the wired inner loop. It runs on batteries only when it goes to the depot.
- **Service**, a yellow diesel works train. It cleans the track it runs over, one job at a time: a lap of the outer loop, a lap of the inner loop, a run round the lake line, or a visit to the depot table, where it works every depot road that needs it (turning back through the Loop switch) before it leaves. It picks each job by wear plus time since its last visit, calls at East End when it passes, and rests in the depot when all the track is in good shape. Every train wears the track it runs over, and all track wears slowly with time; the ballast itself shows it, a stone colour where it was serviced recently and darkening smoothly where trains have worn it. The signal box shows the service train's current and next job.

The page opens in **Park all**, with every train parked on its own road in the three-track depot on the second table and the gate shut. Switch to **Run** to send them out; Green leaves first. While running, the passenger trains keep out of the depot and call at East End on the depot table.

What you can do:

- Leave Auto switching on and a central switcher sets every switch ahead of each train, letting one train at a time onto each single-track branch. Tap a switch to hold it by hand; turning Auto back on hands it back.
- Open the **Signal box** panel for a lit track diagram: where each train is, how each switch is set, what each train is doing, and who has each branch. Tap a lamp there to flip that switch.
- Watch trains stop at Central, Hillside Halt, Pondside, East End and Lakeside. Hillside Halt has a platform on each side, one for each loop, and Red and Green wait there for each other so passengers can change. The Service train runs through stations.
- Watch trains wait for each other. Only one train at a time uses the bridge route, unless the others are parked.
- Ride a train in Follow or Cab view: tap a train, or use the Ride button.
- Drag to look around; right-drag, Shift-drag or two fingers to pan; scroll or pinch to zoom; and set the speed. Above 55 km/h the cars wobble on curves, unless you turn Wobble off.

## Running it

Open `index.html` in a browser. It works straight from the file, or from any static web server. It needs WebGL. The Archivo font loads from Google Fonts when online and falls back to the system font offline.

## As a v3 toy pack

This repository will become a [v3](https://github.com/gulkily/v3) toy pack: a `pack.txt` describing the toy gets added once v3's `toy_packs` cycle settles the format. v3 runs toys in a sandboxed frame and keeps them for offline use.

## Third-party code

`vendor/three.min.js` is [three.js](https://github.com/mrdoob/three.js) r128 (`three@0.128.0`, `build/three.min.js`), MIT licence, in `vendor/three.LICENSE`.

- Size: 603,445 bytes
- SHA-256: `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2`

Later three.js releases dropped this single-file build, so upgrading means changing how the page loads it.
