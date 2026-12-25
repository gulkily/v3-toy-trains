# Model Train Set

A 3D model railway on two tabletop baseboards joined by a single-track girder bridge. Three trains share the track: the Red steam goods train, the Green steam passenger train, and a yellow Service diesel works train. The inner loop has an overhead electric wire, and the Service diesel raises its pantograph and runs electric under it.

What you can do:

- Flip the Back, Front, Bridge and Depot switches, or leave Auto switching on.
- Watch trains stop at Central, Hillside Halt and East End, and at the three-track depot on the second table. The Service train runs through stations but stops at the depot.
- Watch trains wait for each other. Only one train uses the bridge route at a time.
- Ride a train in Follow or Cab view: tap a train, or use the Ride button.
- Drag to look around, scroll or pinch to zoom, and set the speed. Above 55 km/h the cars wobble on curves.

## Running it

Open `index.html` in a browser. It works straight from the file, or from any static web server. It needs WebGL. The Archivo font loads from Google Fonts when online and falls back to the system font offline.

## As a v3 toy pack

This repository will become a [v3](https://github.com/gulkily/v3) toy pack: a `pack.txt` describing the toy gets added once v3's `toy_packs` cycle settles the format. v3 runs toys in a sandboxed frame and keeps them for offline use.

## Third-party code

`vendor/three.min.js` is [three.js](https://github.com/mrdoob/three.js) r128 (`three@0.128.0`, `build/three.min.js`), MIT licence, in `vendor/three.LICENSE`.

- Size: 603,445 bytes
- SHA-256: `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2`

Later three.js releases dropped this single-file build, so upgrading means changing how the page loads it.
