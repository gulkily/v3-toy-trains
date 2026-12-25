# Model Train Set

A 3D model railway on two tabletop baseboards joined by a single-track girder bridge. Three trains share the track:

- **Red**, a steam goods train that keeps to the outer loop.
- **Green**, an electric passenger train that keeps to the wired inner loop. It runs on batteries only when it goes to the depot.
- **Service**, a yellow diesel works train. It runs a maintenance round over every stretch of track, slowly on track that needs servicing and quickly on track it serviced recently. On each trip to the second table it services all three depot roads, turning back through the Loop switch after each, before it leaves. The ballast shows which stretches are clean and which are grimy; a stretch fades back to grimy over 10 minutes.

The page opens in **Park all**, with every train parked on its own road in the three-track depot on the second table and the gate shut. Switch to **Run** to send them out; Green leaves first. While running, the passenger trains keep out of the depot and only call at East End on the second table.

What you can do:

- Flip the Back, Front, Bridge, Loop and Depot switches, or leave Auto switching on.
- Watch trains stop at Central, Hillside Halt, Pondside and East End. Hillside Halt has a platform on each side, one for each loop, and Red and Green wait there for each other so passengers can change. The Service train runs through stations.
- Watch trains wait for each other. Only one train at a time uses the bridge route, unless the others are parked.
- Ride a train in Follow or Cab view: tap a train, or use the Ride button.
- Drag to look around, scroll or pinch to zoom, and set the speed. Above 55 km/h the cars wobble on curves, unless you turn Wobble off.

## Running it

Open `index.html` in a browser. It works straight from the file, or from any static web server. It needs WebGL. The Archivo font loads from Google Fonts when online and falls back to the system font offline.

## As a v3 toy pack

This repository will become a [v3](https://github.com/gulkily/v3) toy pack: a `pack.txt` describing the toy gets added once v3's `toy_packs` cycle settles the format. v3 runs toys in a sandboxed frame and keeps them for offline use.

## Third-party code

`vendor/three.min.js` is [three.js](https://github.com/mrdoob/three.js) r128 (`three@0.128.0`, `build/three.min.js`), MIT licence, in `vendor/three.LICENSE`.

- Size: 603,445 bytes
- SHA-256: `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2`

Later three.js releases dropped this single-file build, so upgrading means changing how the page loads it.
