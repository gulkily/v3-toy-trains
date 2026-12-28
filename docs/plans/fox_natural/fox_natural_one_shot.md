Cycle: fox_natural; Mode: one-shot; Record/index: [this record](./fox_natural_one_shot.md) · [plans index](../README.md) · [checklist](../town_life_checklist.md) item 28
Debug mode: disabled
Status: built and checked 2026-12-28; awaiting merge

## Original request

2026-12-28: "please work on making the fox's movement and appearance look more natural while still fitting the general look of the rest of the model."

## Authorization

The request above: refine the fox's model and animation on a feature branch, verify visually and programmatically, and commit the work. Merging stays with the user.

## What looks unnatural today

Checked in close-up screenshots of `main` (`c195db8`) across walking, sitting, sniffing, pouncing and emerging from the den:

- **Body and silhouette:** three visibly overlapping ellipsoids (sausage torso, separate rump ball with a hard crease, bulbous white chest ball), with no neck joining shoulders to head.
- **Head and ears:** round ball with a sharp cone muzzle, protruding bead eyes, and rigid cone ears without pale inner ears.
- **Legs:** single straight dark cylinders from hip/shoulder to ground, with no upper leg, joint or paw. In the pounce crouch, the tops of the forelegs poke up above the shoulders; when sitting, the forelegs stretch vertically like stilts and the hind legs lie as stubby horizontal sticks.
- **Tail:** one straight ellipsoid plus a white egg tip; when sitting it sticks straight out behind rather than curling around the haunches.
- **Den emergence:** `fox.scale` and `head.scale.y` shrink to avoid clipping the den roof, making the fox look squashed rather than crouching.
- **Movement:** pendulum legs sweep rigidly without knee/hock flexion; no lateral spine bend on curves; turning in place pivots like a statue with frozen legs; sniffing tilts only the head rigidly; pouncing jumps straight up and down in place without a listen-tilt, coiled launch or forward strike.

## Outcome

A red fox that still belongs unmistakably to Ringhallow's clean, low-poly model-railway aesthetic (same warm russet/cream/dark-stocking palette and matte `MeshStandardMaterial` primitives), with cohesive anatomy and lifelike, readable motion from both `"The Fox"` view and close-up inspection.

## Approach, reuse and risks

- **Appearance (same toy-model style, cohesive anatomy):**
  - Sculpted continuous torso (`LatheGeometry` profile from tapered shoulders through slender waist to rounded haunches, plus a tucked cream chest/belly ruff and articulated neck) — reusing the clean low-segment `LatheGeometry` + `SphereGeometry`/`CylinderGeometry` style already used elsewhere in `index.html`.
  - Expressive fox head: broader cheek mask with cream cheeks/jaw, tapered muzzle with dark nose, flush dark eyes, and flattened triangular ears (russet back, dark tips, pale inner ear) pivoted individually so they perk and swivel.
  - Two-joint legs (russet upper shoulder/thigh + slender dark lower stocking + neat dark paw), built in clean parent-child groups so upper/lower limbs never detach or poke through the torso.
  - Three-segment articulated bushy tail (russet base, fuller mid-brush, tapered cream tip) that waves gently in motion, balances leaps, and curls smoothly around the flank when sitting.
- **Movement (still purely driven by `clock` except eased head/ear tracking):**
  - Diagonal trot synced strictly to distance `s` along `walk` so paws plant without sliding: stance leg extends and pushes back while swing leg folds at elbow/knee and lifts cleanly off the felt; subtle double-beat vertical spring, spine pitch, and curve-driven lateral spine bend into turns.
  - Natural turning in place: head leads the turn and paws take small shifting steps proportional to angular velocity instead of sliding on a turntable.
  - Natural den crouch: lowers chest, folds legs and tucks head/tail at true scale (no scaling squash) to clear the den roof and root cleanly.
  - Lifelike stops:
    - **Sit:** folded hind legs tucked under haunches, planted forelegs, upright chest, tail curled around the side, gentle breathing, unhurried asymmetric glances and smooth head+ear tracking of passing trains.
    - **Sniff:** shoulders lowered, neck extended toward the felt, braced asymmetric stance, quick curious nose-bobs and side sweeps.
    - **Pounce:** alert listen with sideways head tilt and perked ears -> coiled low crouch with twitching tail -> forward-advancing arched leap along `walk` -> forepaws-first nose-dive and brief grass rummage -> recovery shake.
- **Reuse:** keeps `HOMES_AT.fox`, `homeAt`, `put`, `mat`, `cyl`, `walk`, `STOPS`, `WAKES`, `stepFox.left()`, `"The Fox"` view, and `Watch` integration unchanged in contract. Uses no shared `rnd()` calls so no tree, flower, or simulation state shifts.
- **Risks & mitigations:**
  - Clipping den roof/root without scale-shrinking -> verify head/ear world Y at den mouth and adjust crouch depth/clearance.
  - Foot slide or ground penetration on walk/sit/crouch -> derive paw ground height directly from leg segment lengths and joint angles; inspect frame-by-frame close-ups.
  - Leaving the cleared walk corridor during forward pounce -> advance along the existing `walk` curve itself (starting the stop slightly earlier and landing at the stop point) so clearances to track, cabin, roads and trees remain guaranteed.
  - Performance/draw calls -> keep mesh count modest (~30 simple low-poly primitives, ~10 more draw calls than today) and measure frame time.

Concepts touched: animal homes (fox appearance and movement refined; den and schedule unchanged).

Storage changes: none.

## Verification plan

- Close-up screenshots before vs. after across walk (multiple stride phases), turn-in-place, sit (front 3/4, side, watching a train), sniff, pounce (listen, crouch, leap, rummage), and den emergence.
- `"The Fox"` view at desktop and portrait phone viewports.
- Programmatic clearance check along the full round (track, roads, cabin, trees, and den mouth/roof clearance) and paw ground-contact check.
- Simulated run verifying trains, pickup, signals, wear and flowers match `main` identically, plus Pause, reload (`snapshot`/`restore`), Start over, and Watch mode with zero console errors.

Not included: new stops or crossing the track, reacting to the pickup, tapping the fox, sound, or other animals.

Base: `main` at `c195db8`. Planning commit: `faaf9bb`.

## Built and checked

Built in `index.html` inside `stepFox` as planned.

- **Appearance:** two-part sculpted `LatheGeometry` spine (`pelvis` -> `chest`), continuous tapered neck, sculpted fox head with cream cheek ruffs, cream lower jaw, brow bridge, flush glossy eyes and pivoted triangular ears with dark tips and pale inner ears; four two-joint legs (russet upper, dark stocking lower, flat paw) solved in fox-space; three-segment articulated brush tail with tapered white tip. Same matte palette and low-poly model-railway style as the rest of the layout.
- **Movement:** diagonal trot synced strictly to distance `s` along `walk` with zero-slide stance and folded knee/elbow swing, double-beat bounce, and curve-driven lateral spine bend; turning in place shuffles paws and leads with the head; den emergence lowers posture and pins ears flat at true 1:1 scale (no scale squash); sitting curls the 3-segment brush tail around the haunches with breathing, unhurried glances and head+ear train tracking; sniffing extends the neck low on braced forepaws; mousing pounce listens with sideways head tilt -> coils low -> leaps forward `0.26` units along `walk` with arching brush tail and reaching forepaws -> rummages nose-first -> shakes off.
- **Clearances & lifecycle:** measured across 400 samples over the full `119.83 s` round (`L = 20.18`): minimum `1.041` from track, `7.5` from roads, `1.856` from cabin center; den mouth passage clears under the root and rim cleanly with no tail or head clipping. Verified Pause freezes the fox, reload (`snapshot`/`restore`) returns it to its exact spot, and `clock = 0` starts inside the den (`WAKES = 25`), matching `main`.
- **Visuals & performance:** inspected before/after close-up screenshots across den emergence, sitting (front 3/4 and side), walking (4 stride phases + front 3/4), sniffing, pounce (listen, crouch, leap, rummage), and `"The Fox"` view at desktop (`960×640`) and portrait phone (`390×844`) sizes. Zero page errors. Software-rendered frame time in `"The Fox"` view: `13.38 ms/frame` (`237` visible draw calls) vs `13.49 ms/frame` (`211` calls) on `main` (`+26` draw calls on `1,709` total scene calls). `stepFox` touches no shared `rnd()`, `Math.random()`, or train/pickup/signal/flower state.

Limits: not tried on a real phone; `./v3 toys check` was not run (v3 server tool is outside this repo).

## Follow-up (`fix/fox-appearance`)

2026-12-28: after reviewing a high-angle sitting close-up, the user asked to restore the original toy-model fox appearance while keeping the movement improvements.

- Restored the original 3-sphere russet/cream torso, rounded head with cream cheeks, conical snout, dark bead eyes, conical dark-tipped ears, smooth 2-part orange-and-white tail, and slim dark legs.
- Kept all articulated movement improvements: two-segment knee/elbow leg solver (zero foot slide on diagonal trot, natural folded swing, paw-shuffling turns in place, zero shoulder poke-through on crouch), true-scale den crouch with pinned-back ears and low tail, sitting tail curl and unhurried train-watching glances, low sniffing stance, and the forward-advancing mousing pounce (listen tilt → coil crouch → forward arched leap → grass-surface rummage → head shake).
- Re-checked close-up screenshots across every pose (including the elevated 3/4 sitting angle), clearances (≥ `1.041` from track, `7.5` from roads, `1.856` from cabin), Pause/reload/`clock = 0`, draw calls (`1,717`, +8 over `main`), and zero page errors.
