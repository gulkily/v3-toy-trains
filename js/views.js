// The views and their camera settings, the pointer, Follow and Watch.
'use strict';

// ---------- views: overview orbits the board, follow shows its vehicle in still scenes, cab rides on it ----------
const CABS = false;   // the cab insides aren't finished, so nothing leads into a cab for now; true brings the Cab views back
const portrait = stage.clientWidth / stage.clientHeight < .9;
const HOMES = {overview: {az: portrait ? Math.PI / 2 : 0, pol: Math.atan2(.78, .72), zoom: 1, px: 0, pz: 0, py: 0}, follow: {az: .45, pol: 1.0, zoom: 1}, cab: {az: 0, pol: -.12, zoom: 1}};
const views = {overview: {...HOMES.overview, ...(saved.views?.overview || {})}, follow: {...HOMES.follow, ...(saved.views?.follow || {})}, cab: {...HOMES.cab}};
state.views = views;
const V = () => views[state.mode];
const cvs = renderer.domElement, pts = new Map();   // pts: the pointers now pressed
let baseR = 40, glide = null, spin = 0;
// the overview has a second range of tilt, below the tabletops: past level, the camera is under them looking up. It never
// sinks into the floor or rises into a table, and looks lower the flatter it lies, so the floor comes into view
const UNDERS = false;   // the view from under the tables is off for now: it made turning the view disorienting. true brings it back, with its place in the views
const UNDER = {name: 'Under the tables', lo: 1.72, hi: 2.95}, isUnder = v => UNDERS && state.mode === 'overview' && v.pol > Math.PI / 2;
const lookY = v => target.y + (isUnder(v) ? -1 - 3.4 * Math.max(0, Math.min(1, (2.2 - v.pol) / .45)) : v.py || 0);
const camY = (v, y) => isUnder(v) ? Math.max(-6.9, Math.min(-1.3, y)) : y;
let past = 0;   // how far the tilt has been pushed beyond its end; far enough, and the camera goes round the edge to the other side
function tilt(v, d) {
  if (state.mode !== 'overview') { v.pol += d; return; }
  const under = isUnder(v), end = under ? UNDER.lo : 1.42, to = v.pol + d;
  past = (under ? to < end : to > end) ? past + Math.abs(d) : 0; v.pol = under ? Math.max(end, to) : Math.min(end, to);
  if (UNDERS && past > .35) { past = 0; if (under) { v.pol = 1.25; v.py = 0; } else { v.pol = 1.95; v.zoom = Math.min(v.zoom, 14 / baseR); } setMode('overview'); state.spot = under ? null : UNDER.name; syncRide(); }
}
const clampView = v => {
  if (state.mode === 'cab') { v.pol = Math.max(-.6, Math.min(.5, v.pol)); v.az = Math.max(-2.4, Math.min(2.4, v.az)); return; }
  if (isUnder(v)) { v.pol = Math.max(UNDER.lo, Math.min(UNDER.hi, v.pol)); v.zoom = Math.max(2.5 / baseR, Math.min(45 / baseR, v.zoom)); return; }
  v.pol = Math.max(.12, Math.min(1.42, v.pol));
  v.zoom = Math.max(state.mode === 'follow' ? .4 : .01, Math.min(state.mode === 'follow' ? 3 : 2, v.zoom));
};
const desP = new THREE.Vector3(), desL = new THREE.Vector3(), curLook = target.clone(), cabEye = new THREE.Vector3(), h1 = new THREE.Vector3(), h2 = new THREE.Vector3();
const fol = {h: 0};
let blend = null;
// the camera can ride any train, or the pickup (last in the Ride order); tap the pickup to follow it, again to ride in its cab (when CABS is on)
const truckRider = {name: 'Pickup', idx: trains.length, cars: [truck.g], isTruck: true};
{ const h = new THREE.Mesh(new THREE.BoxGeometry(1.1, .7, .7), new THREE.MeshBasicMaterial({visible: false})); h.position.y = .3; h.userData.train = truckRider; truck.g.add(h); trainHits.push(h); }
const rider = () => { const i = state.ride % (trains.length + 1); return i < trains.length ? trains[i] : truckRider; };
const locoCar = r => r.cars[r.loco || 0];
const locoHeading = () => { const r = rider(); if (r.isTruck) { const t = -truck.g.rotation.y; return Math.atan2(Math.cos(t), Math.sin(t)); } const o = r.T.odo - (r.loco || 0) * (CAR_LEN + GAP); posAt(r, o + .6, h1); posAt(r, o - .6, h2); return Math.atan2(h1.x - h2.x, h1.z - h2.z); };
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

// ---------- Follow: still scenes. The camera stands where the vehicle will cross the picture in about ten seconds, then the picture
// changes to another place. It looks from the same side as the Overview, so left and right keep their meaning ----------
const SCENE = {min: 5, aim: 10, max: 15, long: 60, side: Math.PI / 3, r: 13};   // seconds; long: a scene may last this long while there is something to see; how far round from the Overview; what zoom 1 is
let shot = null, free = {x0: -1, x1: 1, y0: -1, y1: 1}, solids = null;   // free: the part of the picture no panel covers (set in frame)
const probe = new THREE.PerspectiveCamera(), sight = new THREE.Raycaster(), sp1 = new THREE.Vector3(), sp2 = new THREE.Vector3();
// everything big enough to hide a vehicle: trees, buildings, the hill. Not rails, wires, or anything that moves
function findSolids() {
  const moving = new Set([...trains.flatMap(t => t.cars), truck.g, underThings, winterThings, ...puffs]), list = []; scene.updateMatrixWorld();
  const walk = o => { if (moving.has(o)) return; if (o.isMesh && !o.isInstancedMesh && o.visible && o.material.visible !== false && !(o.material.opacity < .5) && o.geometry.type !== 'TubeGeometry') {
      const b = new THREE.Box3().setFromObject(o), d = b.getSize(sp1), by = [d.x, d.y, d.z].sort((a, c) => a - c); if (b.max.y > .4 && by[1] > .3 && by[0] > .02) list.push({o, b}); }
    o.children.forEach(walk); };
  walk(scene); return list;
}
function hidden(from, p, y = .5) {
  sight.set(from, sp1.set(p.x, y, p.z).sub(from).normalize()); const far = Math.hypot(p.x - from.x, y - from.y, p.z - from.z) - .5; sight.far = far;
  return solids.some(({o, b}) => b.containsPoint(from) || (sight.ray.intersectBox(b, sp2) && sp2.distanceTo(from) < far && sight.intersectObject(o, false).length > 0));
}
// how much is wrong with the station names in this picture: 1 for one partly covered by something that stands still, .5 for one cut by the
// edge. A name turned away, too small to read, or not to be seen at all is no trouble
let boards = null;
function findBoards() {
  const skip = new Set([...trains.flatMap(t => t.cars), truck.g, underThings, winterThings, ...puffs]), all = [], wires = [], v = new THREE.Vector3(); scene.updateMatrixWorld();
  const walk = o => { if (skip.has(o)) return;
    if (o.isMesh && !o.isInstancedMesh && o.visible && o.material.visible !== false && !(o.material.opacity < .5)) { const b = new THREE.Box3().setFromObject(o);
      if (b.max.y > .5 && o.geometry.type === 'TubeGeometry') { const P = o.geometry.attributes.position, n = o.geometry.parameters.radialSegments + 1; for (let k = 0; k < P.count; k += n) wires.push(v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld).clone()); }
      else if (b.max.y > .5) { const c = b.getBoundingSphere(new THREE.Sphere()); all.push({o, b, c: c.center, r: c.radius}); } }
    o.children.forEach(walk); };
  walk(scene);
  return signBoards.map(m => { const {width: w, height: h} = m.geometry.parameters, at = m.getWorldPosition(new THREE.Vector3()), spots = [], out = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld), front = (p, r) => v.subVectors(p, at).dot(out) > -r;
    for (let i = 0; i < 9; i++) for (const y of [-.42, 0, .42]) spots.push(m.localToWorld(new THREE.Vector3((i / 8 - .5) * w * .92, y * h, .01)));
    return {m, w, h, at, spots, out, near: all.filter(q => q.o !== m && q.o.parent !== m && q.b.distanceToPoint(at) < 16 && front(q.c, q.r)), wires: wires.filter(p => p.distanceTo(at) < 10 && front(p, 0))}; });
}
const eye = new THREE.Line3();
function signTrouble(cam) {
  boards = boards || findBoards(); let worst = 0; const from = cam.position;
  for (const {m, w, h, at, spots, out, near, wires} of boards) {
    if (sp1.subVectors(from, at).normalize().dot(out) < .25) continue;
    if (Math.abs(sp1.copy(spots[25]).project(cam).x - sp2.copy(spots[1]).project(cam).x) < .05) continue;
    let inside = 0, covered = 0, open = 0;
    for (const p of spots) { sp1.copy(p).project(cam); if (sp1.z < 1 && sp1.x > free.x0 && sp1.x < free.x1 && sp1.y > free.y0 && sp1.y < free.y1) inside++; }
    if (!inside) continue;
    eye.set(from, at); const way = near.filter(q => eye.closestPointToPoint(q.c, true, sp1).distanceTo(q.c) < q.r + w / 2);
    for (const p of spots) { const far = p.distanceTo(from); sight.set(from, sp1.subVectors(p, from).normalize()); sight.far = far - .02;
      if (way.some(({o, b}) => sight.ray.intersectBox(b, sp2) && sp2.distanceTo(from) < far && sight.intersectObject(o, false).length > 0)) covered++; else open++;
      if (covered && open) return 1; }
    if (!open) continue;
    const deep = sp1.subVectors(at, from).dot(out);   // does a wire cross it?
    if (wires.some(p => { const k = deep / sp1.subVectors(p, from).dot(out); if (!(k > 1)) return false; sp1.multiplyScalar(k).add(from); m.worldToLocal(sp1); return Math.abs(sp1.x) < w / 2 && Math.abs(sp1.y) < h / 2; })) return 1;
    if (inside < spots.length) worst = .5;
  }
  return worst;
}
const inPicture = (cam, p, edge) => { sp1.set(p.x, .5, p.z).project(cam); return sp1.z < 1 && sp1.x > free.x0 + edge && sp1.x < free.x1 - edge && sp1.y > free.y0 + edge && sp1.y < free.y1 - edge; };
// is this nearly the picture that is there now? Five points on the ground in the old one: how far each has moved in the new one, on average, where 2 is
// the whole picture.
const marks = () => { camera.updateMatrixWorld(); return [[0, 0], [-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].map(([x, y]) => { const d = new THREE.Vector3(x, y, .5).unproject(camera).sub(camera.position).normalize(); return d.y < -.02 ? {x, y, p: d.multiplyScalar(-camera.position.y / d.y).add(camera.position)} : null; }).filter(m => m && m.p.distanceTo(camera.position) < 200); };
function freshness(old, cam) {
  if (old.length < 3) return 9; const wide = Math.min(1, cam.aspect);   // on a tall screen a small step sideways is not much of a change
  let sum = 0, mx = 0, my = 0, ox = 0, oy = 0; const n = old.length, now = [];
  for (const {x, y, p} of old) { sp1.copy(p).project(cam); if (sp1.z >= 1) return 9; now.push([sp1.x, sp1.y]); sum += Math.min(3, Math.hypot((sp1.x - x) * wide, sp1.y - y)); mx += sp1.x / n; my += sp1.y / n; ox += x / n; oy += y / n; }
  const size = now.reduce((q, [x, y]) => q + Math.hypot(x - mx, y - my), 0) / old.reduce((q, {x, y}) => q + Math.hypot(x - ox, y - oy), 0);
  return Math.max(sum / n, 1.2 * Math.abs(Math.log(size)));   // much closer or much further is another picture too
}
const ALIKE = 1;
const lookFrom = (cam, at, az, pol, r) => { const sp = Math.sin(pol); cam.position.set(at.x + r * sp * Math.sin(az), at.y + r * Math.cos(pol), at.z + r * sp * Math.cos(az)); cam.lookAt(at); cam.updateMatrixWorld(); };
// look: how long the scene should last, how close it is (`near` counts size, `grow` stands further back), and what else has to be in it
function chooseScene({aim = SCENE.aim, max = SCENE.long, near = 1, grow = [1, 1.6], show = [], lead = 0} = {}) {
  solids = solids || findSolids(); if (camera.fov !== 38) { camera.fov = 38; camera.updateProjectionMatrix(); }
  const old = marks(); probe.copy(camera, false);
  const N = max / AHEAD_STEP | 0, L = lead / AHEAD_STEP, way = (rider().isTruck ? truck.ahead(N + L) : trainAheadPath(rider(), N + L)).slice(L), found = [];   // lead: seconds until the scene begins
  for (const span of [aim, Math.min(aim, 7), 25, 45]) {   // the stretch it covers in that many seconds has to fit; the long ones only where it stays in one place, such as round a bend and through a station
    if (span > max) continue; const some = [...way.slice(0, span / AHEAD_STEP + 1), ...show], box = new THREE.Box3().setFromPoints(some); if (span > 20 && box.getSize(sp1).length() > 15) continue; const at = box.getCenter(new THREE.Vector3()).setY(.5);
    for (let i = 0; i < 9; i++) for (const pol of [.7, .95, 1.15, 1.32]) {
      const az = HOMES.overview.az + SCENE.side * (i / 4 - 1);
      let r = SCENE.r * .4; for (; r < SCENE.r * 3; r *= 1.15) { lookFrom(probe, at, az, pol, r); if (some.every(p => inPicture(probe, p, near > 1 ? .24 : .14))) break; }
      for (const more of grow) { const R = Math.min(SCENE.r * 3, r * more); lookFrom(probe, at, az, pol, R);
        let out = way.findIndex(p => !inPicture(probe, p, .06)); if (out < 0) out = N + 1; const stay = out * AHEAD_STEP;
        const m = freshness(old, probe), alike = m < ALIKE ? 9 : m < 1.5 * ALIKE ? 1.5 * (1.5 - m / ALIKE) * 2 : 0;   // the picture has to change
        found.push({at, az, pol, r: R, out, score: (stay < SCENE.min ? stay / SCENE.min * 2 - 3 : stay < aim ? 1 - (aim - stay) / 12 : 1 + .9 * Math.min(1, (Math.min(stay, max) - aim) / 35)) + near * Math.min(1.3, 11 / R) - alike + chance() * .7}); }
    }
  }
  found.sort((a, b) => b.score - a.score);
  let best = null;
  for (const f of found.slice(0, 40)) { if (best && f.score <= best.score) break;   // hiding only ever lowers a score
    lookFrom(probe, f.at, f.az, f.pol, f.r); if (solids.some(({b}) => b.distanceToPoint(probe.position) < .4)) continue;
    const seen = way.slice(0, Math.max(1, Math.min(f.out, N))), every = Math.max(2, Math.ceil(seen.length / 12)), k = seen.filter((p, i) => i % every === 0); f.score -= 6 * k.filter(p => hidden(probe.position, p)).length / k.length;
    if (watching()) f.score -= 2 * (1 - action(probe, 10, FAR(), lead).share);
    if (!best || f.score > best.score) f.score -= 1.8 * signTrouble(probe);
    if (!best || f.score > best.score) best = f; }
  best = best || found[0];
  shot = {at: best.at, az: best.az, pol: best.pol, r: best.r, max, age: 0, touched: -9, hid: 0, look: 0};
  Object.assign(views.follow, {az: best.az, pol: best.pol, zoom: best.r / SCENE.r});
}
// the change from one scene to the next: the last picture lies over the layout and goes away in one of a few ways. Both
// keep running until it has gone. Mostly dissolves, with the others taking turns in between. The iris closes on a vehicle and opens on the
// same one, so it is only for scenes that stay with it; the dark is only for a change of subject
const CHANGES = ['dissolve', 'wipe', 'dissolve', 'wipe', 'dissolve', 'dark'], SAME = ['dissolve', 'wipe', 'dissolve', 'iris', 'dissolve', 'wipe']; let turn = 0, leaving = null;   // leaving: the camera of the picture on its way out
// in Watch some changes of subject are a slow flight there (see `flies`); false makes them all one of CHANGES
const FLIGHTS = true;
// how fast: `pace` in picture widths and zoom together (1.4 for a move of one picture width, .7 for a zoom of 2.7 times), `turn` in radians, both a
// second on average; shortest and longest in seconds. So a long way or a deep zoom takes longer instead of going faster
const FLIGHT = {pace: .25, turn: .35, min: 4, max: 14, bend: 1.4};
// the way from one picture to another: over a long distance the camera draws back, travels and comes in again, so that what is in the picture
// passes evenly (van Wijk and Nuij, "Smooth and efficient zooming and panning"). at(k): the distance to the point looked at, and how much of the way that point has gone
function flightPath(from, to) {
  const b = FLIGHT.bend, wide = .69 * Math.max(1, camera.aspect), w0 = from.p.distanceTo(from.l) * wide, w1 = to.p.distanceTo(to.l) * wide, u = from.l.distanceTo(to.l);
  if (u < .01) { const z = Math.log(w1 / w0); return {far: Math.abs(z) / b, at: k => [w0 * Math.exp(z * k) / wide, k]}; }
  const end = (w, s) => -Math.asinh((w1 * w1 - w0 * w0 + s * b ** 4 * u * u) / (2 * w * b * b * u)), r0 = end(w0, 1), r1 = end(w1, -1), far = (r1 - r0) / b;
  return {far, at: k => { const r = r0 + (r1 - r0) * k; return [w0 * Math.cosh(r0) / Math.cosh(r) / wide, w0 / (b * b) * (Math.cosh(r0) * Math.tanh(r) - Math.sinh(r0)) / u]; }};
}
// where the camera is, k of the way there. It goes round the point it looks at while that point moves from the old subject to the new one, so
// the picture turns evenly. It rises by half of `lift` in the middle
const way0 = new THREE.Spherical(), way1 = new THREE.Spherical();
const turns = (from, to) => { way0.setFromVector3(sp1.subVectors(from.p, from.l)); way1.setFromVector3(sp1.subVectors(to.p, to.l)); };
function onWay(from, to, lift, k, out, look, path = flightPath(from, to)) {
  turns(from, to); const [r, u] = path.at(k); look.lerpVectors(from.l, to.l, u);
  way0.set(r, way0.phi + (way1.phi - way0.phi) * k, lerpAngle(way0.theta, way1.theta, k)); out.setFromSpherical(way0).add(look); out.y += 2 * k * (1 - k) * lift; return out;
}
function flightTime(from, to) {
  turns(from, to); const a = Math.abs(lerpAngle(0, way1.theta - way0.theta, 1)) * Math.sin((way0.phi + way1.phi) / 2);
  return Math.max(FLIGHT.min, Math.min(FLIGHT.max, Math.max(flightPath(from, to).far / FLIGHT.pace, Math.hypot(a, way1.phi - way0.phi) / FLIGHT.turn)));
}
function clearLift(from, to) {   // the least that carries the camera over whatever stands in between
  solids = solids || findSolids(); const near = solids.filter(({b}) => b.distanceToPoint(from.p) > .4 && b.distanceToPoint(to.p) > .4), at = new THREE.Vector3(), path = flightPath(from, to);
  for (let lift = 0; lift < 24; lift += 1.5) { let clear = true; for (let k = .01; clear && k < 1; k += .01) { onWay(from, to, lift, k, at, sp2, path); clear = at.y > .5 && !near.some(({b}) => b.distanceToPoint(at) < .4); } if (clear) return lift; }
  return 24;
}
const here = () => ({p: camera.position.clone(), l: curLook.clone()});   // where the camera is now
const standAt = (at, az, pol, r) => { const sp = Math.sin(pol); return {p: new THREE.Vector3(at.x + r * sp * Math.sin(az), at.y + r * Math.cos(pol), at.z + r * sp * Math.cos(az)), l: at.clone()}; };
const spotOf = o => standAt(sp2.set(target.x + (o.px || 0), lookY(o), target.z + (o.pz || 0)), o.az, o.pol, baseR * o.zoom);   // where an overview place puts it
// a scene to fly to has to be chosen for when the camera lands, and how long the flight takes depends on the scene: try, and try again with the time it needs
function flyToScene(opts) {
  const from = here(), p = locoCar(rider()).position; let lead = Math.ceil(flightTime(from, standAt(p, HOMES.overview.az, 1, SCENE.r)) * 2) / 2, need;
  for (let i = 0; ; i++) { chooseScene(typeof opts === 'function' ? opts(lead) : {...opts, lead}); need = flightTime(from, standAt(shot.at, shot.az, shot.pol, shot.r)); if (i === 2 || need <= lead && lead - need < 1.5) break; lead = Math.ceil(need * 2) / 2; }
  slowly(Math.max(lead, need)); return lead;
}
const nextChange = same => same ? SAME[turn++ % SAME.length] : CHANGES[turn++ % CHANGES.length];
function drawLeaving() {   // before the frame itself, with the shadows and the fog it had
  if (!leaving) return; const f = scene.fog, {near, far} = f, m = renderer.shadowMap;
  f.near = leaving.near; f.far = leaving.far; renderer.render(scene, leaving.cam); leaving.ctx.drawImage(cvs, 0, 0); f.near = near; f.far = far; m.autoUpdate = false;
}
const veil = document.createElement('div'), still = document.createElement('canvas'), hole = document.createElement('div'); veil.className = 'veil'; veil.append(still, hole); stage.append(veil); veil.hidden = true;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const onScreen = () => { if (state.mode !== 'follow') return [stage.clientWidth / 2, stage.clientHeight / 2]; const p = sp1.copy(locoCar(rider()).position).setY(.5).project(camera), W = stage.clientWidth, H = stage.clientHeight; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function change(kind, act) {
  if (calm.matches) { act(); return; }   // a plain cut
  still.width = cvs.width; still.height = cvs.height; leaving = {cam: camera.clone(), near: scene.fog.near, far: scene.fog.far, ctx: still.getContext('2d')}; drawLeaving(); renderer.shadowMap.autoUpdate = true;
  const same = watching() || state.mode === 'follow' ? state.mode + state.ride : ''; const from = onScreen(); act(); if (blend) { leaving = null; veil.hidden = true; return; }   // a flight needs no picture laid over it
  if (typeof kind === 'function') kind = kind(same === state.mode + state.ride && state.mode === 'follow'); placeCamera(); camera.updateMatrixWorld();
  [veil, still, hole].forEach(e => e.getAnimations().forEach(a => a.cancel())); veil.hidden = false; hole.hidden = kind !== 'iris'; veil.style.background = kind === 'dark' ? '#000' : 'none';
  const run = (e, frames, ms, delay = 0) => e.animate(frames, {duration: ms, delay, easing: 'ease-in-out', fill: 'both'});
  let end;
  if (kind === 'wipe') end = run(still, [{clipPath: 'inset(0 0 0 0)'}, {clipPath: 'inset(0 0 0 100%)'}], 900);
  else if (kind === 'dark') { run(still, [{opacity: 1}, {opacity: 0}], 500); end = run(veil, [{opacity: 1}, {opacity: 0}], 600, 500); }
  else if (kind === 'iris') { const big = 2.2 * Math.hypot(stage.clientWidth, stage.clientHeight), at = ([x, y], d) => ({left: x + 'px', top: y + 'px', width: d + 'px', height: d + 'px'}), to = onScreen();
    run(hole, [at(from, big), at(from, 0)], 550).onfinish = () => { still.style.visibility = 'hidden'; leaving = null; }; end = hole.animate([at(from, 0), {...at(to, 0), offset: .08}, at(to, big)], {duration: 750, delay: 550, easing: 'ease-in-out', fill: 'forwards'}); }
  else end = run(still, [{opacity: 1}, {opacity: 0}], 700);
  still.style.visibility = ''; const gone = leaving; end.onfinish = () => { veil.hidden = true; if (leaving === gone) leaving = null; };
}
// is it time for another scene? Never while someone is moving the picture, or just after
function watchScene(dt) {
  const v = views.follow; if (v.az !== shot.az || v.pol !== shot.pol || v.zoom !== shot.r / SCENE.r) Object.assign(shot, {az: v.az, pol: v.pol, r: v.zoom * SCENE.r, touched: shot.age});
  if (!dt || !state.running) return;
  shot.age += dt; if (watching() && allStill() && !pts.size) { toStill(); return; } if (pts.size || shot.age - shot.touched < SCENE.min || shot.age < 2) return;
  if (shot.age > 20 && ball) ball.left = Math.min(ball.left, 1);   // long scenes: one more is enough
  const p = locoCar(rider()).position;
  if ((shot.look -= dt) < 0) { shot.look = .5; shot.hid = hidden(camera.position, p) ? shot.hid + .5 : 0; }
  if (shot.age >= shot.max || lull(dt) || !inPicture(camera, p, .02) || (shot.age >= SCENE.min && shot.hid > 1.5) || (shot.age >= SCENE.max && shot.look === .5 && watching() && due())) changeScene();
}

// ---------- Watch: films the town the way a match is filmed. One vehicle has the ball: the most interesting thing going on. Watch stays
// with it for two or three scenes, and then takes a calm look somewhere else.
// state.spot is 'Watch' all the while, whatever is in the picture ----------
const WATCH = 'Watch', watching = () => state.spot === WATCH, shown = {};   // shown: when each thing was last in the picture
let place = null, lastUp = '', ball = null, rest = 1, lastHigh = -99, upNow = null;   // ball: who has it and for how many more scenes; rest: calm scenes to come; upNow: what the scene is about
const HIGH = .75;
// what is going on now or in the next seconds, each with its impact from 0 to 1. Reads the layout and changes nothing
function stories() {
  const N = SCENE.max / AHEAD_STEP, all = [...trains, truckRider].filter(q => q.isTruck || !q.parked), out = [], gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  paths = new Map(all.map(q => [q, q.isTruck ? truck.ahead(N + FLIGHT.max / AHEAD_STEP) : trainAheadPath(q, N + FLIGHT.max / AHEAD_STEP)]));   // on past the longest flight
  const way = new Map([...paths].map(([q, W]) => [q, W.slice(0, N + 1)])), add = (name, impact, when, who, k = when / AHEAD_STEP) => out.push({name, impact, when, who, spots: who.map(q => way.get(q)[Math.round(k)])});
  const inDepot = q => !q.isTruck && q.T.seg.startsWith('depot'), over = p => (p.x > 23 && p.x < 28) || (p.z < -12 && p.z > -17.5);   // over: on a bridge between two tables
  all.forEach((q, i) => {
    const W = way.get(q), goes = gap(W[0], W[8]) > .5; add('alone', .2, 0, [q]);
    for (const o of all.slice(i + 1)) { if (inDepot(q) || inDepot(o)) continue;   // two that meet
      const V = way.get(o), both = goes && gap(V[0], V[8]) > .5; if (!goes && gap(V[0], V[8]) < .5) continue;
      let k = 0; W.forEach((p, n) => { if (gap(p, V[n]) < gap(W[k], V[k])) k = n; });
      if (gap(W[k], V[k]) < 3.4) add('meet', k === 0 ? .5 : both ? .9 : .8, k * AHEAD_STEP, [q, o]); }
    const b = W.findIndex(over); if (b >= 0) add('bridge', .55, b * AHEAD_STEP, [q]);
    if (q.isTruck) {
      const m = truck.moves[truck.mi], next = truck.moves[truck.mi + 1], soon = next && next.k === 'rail' ? (m.L - truck.d) / Math.max(.4, truck.vel) : 99;
      if (m && m.k === 'rail' && m.ph !== 'run') add('rails', m.ph === 'up' ? .65 : .85, 0, [q]); else if (soon < 9) add('rails', .85, soon, [q]);
      if (truck.status === 'waiting at the crossing') for (const o of trains) if (way.has(o)) { const V = way.get(o); let k = 0; V.forEach((p, n) => { if (gap(p, W[0]) < gap(V[k], W[0])) k = n; }); if (k > 1 && gap(V[k], W[0]) < 3.6) add('crossing', .8, k * AHEAD_STEP, [q, o]); }
      if (/^(parking|pulling|leaving)/.test(truck.status)) add('parking', .5, 0, [q]);
      return;
    }
    if (inDepot(q)) { if (goes) add('sets off', clock - (shown['sets off'] ?? -999) > 240 ? .75 : .45, 2, [q]); return; }
    if (q.vel < .05 && /waiting/.test(q.status || '')) for (const o of all) if (o !== q && !inDepot(o)) {   // held while another comes through
      const V = way.get(o); let k = 0; V.forEach((p, n) => { if (gap(p, W[0]) < gap(V[k], W[0])) k = n; }); if (k > 0 && gap(V[k], W[0]) < 7) add('held', .85, k * AHEAD_STEP, [q, o]); }
    if (q.dwell > 0) add('station', .4, 0, [q]); else { const k = W.findIndex((p, n) => n > 2 && n < N - 2 && gap(p, W[n + 2]) < .02); if (k > 0) add('station', .5, k * AHEAD_STEP, [q]); }
  });
  if (stepFox.left() > 11 + FLIGHT.min) out.push({name: 'fox', impact: .5, when: 0, who: [], spots: []});
  return out;
}
// is anything moving in this picture over the next seconds? share: how much of the time; first: when it starts. Only what is close enough to see counts
let paths = new Map(), quietFor = 0;
const FAR = () => camera.aspect < .9 ? 58 : 34;
function action(cam, secs, far = FAR(), lead = 0) {   // lead: seconds until the picture is there
  const n = secs / AHEAD_STEP, L = Math.round(lead / AHEAD_STEP); let first = 99, on = 0;
  for (let k = 0; k < n; k++) for (const W of paths.values()) if (W[k + L + 1] && Math.hypot(W[k + L + 1].x - W[k + L].x, W[k + L + 1].z - W[k + L].z) > .1 && inPicture(cam, W[k + L], .04) && cam.position.distanceTo(W[k + L]) < far) { on++; first = Math.min(first, k * AHEAD_STEP); break; }
  return {share: on / n, first};
}
const setsOff = (W, secs) => { let m = 0, first = 99; const n = secs / AHEAD_STEP; for (let k = 0; k < n; k++) if (Math.hypot(W[k + 1].x - W[k].x, W[k + 1].z - W[k].z) > .1) { m++; first = Math.min(first, k * AHEAD_STEP); } return first <= 1 && m / n >= .6; };   // on the move by then, and for most of it
let askedAt = -9, answer = false;
function soon(secs) { if (clock < askedAt || clock - askedAt > .5) { askedAt = clock; stories(); answer = action(camera, secs, place && !place.at ? 999 : FAR()).first < 99; } return answer; }   // will anything move in this picture?
// has everything in the picture stood still for a moment? Then Watch moves on
const wasAt = new Map();
function lull(dt) {
  if (!watching() || PEACEFUL.includes(lastUp) || place?.told) return false;
  let on = false; const far = place && !place.at ? 999 : FAR();
  for (const o of [...trains.map(t => t.cars[t.loco]), truck.g]) { const p = o.position, w = wasAt.get(o) || wasAt.set(o, p.clone()).get(o); if (p.distanceTo(w) > dt * .15 && inPicture(camera, p, 0) && camera.position.distanceTo(p) < far) on = true; w.copy(p); }
  quietFor = on ? 0 : quietFor + dt; if (quietFor < 1.2 || (place || shot).age < SCENE.min) return false;
  return quietFor > 5 || !soon(3.5);   // a stop at a station is part of the scene; the train sets off again in a moment
}
// the turning points of the first day, in the order they are to be told; whatever is due goes before everything else. Each is given one or
// two scenes, and Green's trouble a third a little later. Reads the layout and changes nothing but `told`
const wornLoop = () => { const b = new THREE.Box3().setFromPoints(segs.inner.curve.getSpacedPoints(60)), c = b.getCenter(new THREE.Vector3());
  return {label: 'The inner loop', at: [c.x, c.z], set: () => Object.assign(views.overview, {az: HOMES.overview.az + .25, pol: .72, zoom: (portrait ? 30 : 19) / baseR, px: c.x - target.x, pz: c.z - target.z, py: 0})}; };
function moment() {
  if (!DAY.scenes || !day || day.part === 'still') return null;
  const works = trains.find(t => t.service), slow = trains.find(t => t.rough), untold = (k, n) => (told[k] || 0) < n, fromShed = t => { const p = locoCar(t).position; return Math.hypot(p.x - D.shed.x, p.z - D.shed.z); };
  if (day.part === 'home') { const out = trains.filter(t => !t.parked).sort((a, b) => fromShed(a) - fromShed(b))[0] || (truck.moves[truck.mi]?.k !== 'park' && truckRider); return out ? {name: 'home', who: out} : null; }
  if (untold('finished', 1)) {   // the first rest: the works train goes in, and the town looks finished
    if (works.job === 'rest' && !works.parked && untold('rest', 2) && eastIds().includes(works.T.seg)) return {name: 'rest', who: works};
    return works.resting ? {name: 'finished', view: VIEWS[0]} : null;
  }
  if (untold('worn', 1)) return slow || jobDirt('inner') > .82 ? {name: 'worn', view: wornLoop()} : null;   // the dark track before the slow train
  if (works.working && works.job === 'inner' && works.T.seg === 'inner' && untold('mend', 2) && untold('well', 1)) return {name: 'mend', who: works};
  if (slow) return untold('slow', 2) || untold('slow', 3) && clock - shown.slow > 60 ? {name: 'slow', who: slow} : null;
  return told.slow && told.mend && untold('well', 1) && trains.some(t => t.electric && t.vel > .3) ? {name: 'well', who: trains.find(t => t.electric)} : null;
}
const due = () => { const m = moment(); return !!m && m.name !== upNow?.day; };   // is a turning point waiting for the picture?
function tell(m) {
  told[m.name] = (told[m.name] || 0) + 1; shown[m.name] = clock; ball = null; rest = 1; quietFor = 0; lastHigh = clock;
  const fly = flies(m.who); if (m.who) ball = {who: m.who, left: 1};
  lastUp = m.view ? m.view.label : m.who.name; shown[lastUp] = clock; if (m.who) state.ride = m.who.idx;
  upNow = {level: 'high', story: {name: m.name, impact: 1, when: 0, who: m.who ? [m.who] : [], spots: []}, name: lastUp, t: clock, day: m.name};
  enterMode(m.view ? 'overview' : 'follow', !fly); state.spot = WATCH;
  if (m.view) { m.view.set(); const v = views.overview; place = {age: -flyToPlace(), at: m.view.at, stay: 12, told: true, touched: -9, was: [v.az, v.pol, v.zoom, v.px, v.pz].join()}; }
  else (fly ? flyToScene : chooseScene)({aim: 11, near: 1.4, grow: [1, 1.3]});
}
// the last scene of the day: the opening's flight the other way, up to the whole town, held while it stands still and until the trains are on their way
const LAST = 9;   // seconds from landing
const allStill = () => DAY.scenes && !!day && day.part === 'still', allIn = () => DAY.scenes && evening() && trains.every(t => t.parked) && truck.moves[truck.mi]?.k === 'park';   // allIn: from the moment the last one stands
const changeScene = () => { if (watching() && allIn()) toStill(); else if (watching()) nextScene(); else change(nextChange, chooseScene); };
const nextScene = () => change(nextChange, () => nextUp(true));
const filmed = () => state.mode === 'follow' ? rider() : null;   // the vehicle the picture is on, if it is on one
const slowly = dur => { if (blend) Object.assign(blend, {dur, lift: null, slow: true}); };   // the flight just begun is a slow one, and as high as it has to be
const flyToPlace = () => { if (!blend) return 0; const dur = flightTime(blend, spotOf(views.overview)); slowly(dur); return dur; };   // to where the overview is set now; gives the seconds it takes
// flights are kept apart: a subject is followed for two or three scenes with ordinary changes, and then one flight goes to the next. A place
// is slipped in after a vehicle's scenes with an ordinary change, and the flight goes on from there
const APART = 2; let sinceFlight = 0;   // scenes since the last flight, the one it landed on included
const flies = who => { const go = FLIGHTS && !calm.matches && sinceFlight >= APART && filmed() !== who && !(filmed() && !who); sinceFlight = go ? 1 : sinceFlight + 1; return go; };
function toStill() {
  enterMode('overview', calm.matches); state.spot = WATCH; Object.assign(views.overview, HOMES.overview); if (winterOn && !calm.matches) seeShow(); sinceFlight = 1;
  const v = views.overview; place = {age: -flyToPlace(), stay: 0, still: true, touched: -9, was: [v.az, v.pol, v.zoom, v.px, v.pz].join()};
  ball = null; rest = 1; quietFor = 0; lastUp = 'Overview'; shown[lastUp] = clock; upNow = {level: 'low', story: {name: 'still', impact: 0, when: 0, who: [], spots: []}, name: lastUp, t: clock, day: 'still'}; syncRide();
}
function nextUp(mayFly = false) {
  const now = stories().filter(e => !e.who.length || e.who.some((q, i) => setsOff(paths.get(q), 12) && (i === 0 || e.when < 6))), since = k => k in shown && shown[k] <= clock ? Math.min(300, clock - shown[k]) : 300, top = (list, score) => list.map(x => [score(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1];
  if (clock < lastHigh) lastHigh = -99;   // after Start over
  if (allIn()) return toStill();
  const turning = moment(); if (turning) { if (!mayFly) sinceFlight = 0; return tell(turning); }
  if (!mayFly) sinceFlight = 0;
  const wait = clock - lastHigh, thirst = Math.min(1.2, wait / 75), of = q => top(now.filter(e => e.who[0] === q || e.who[1] === q), e => e.impact - e.when / 60);
  let story = null, who = null, view = null, low = false;
  const big = e => e.impact >= HIGH && e.when < 9;
  if (thirst > .9 && now.some(big)) rest = 0;   // quiet for long enough
  const early = mayFly && sinceFlight < APART; if (early && !(ball && ball.left > 0 && of(ball.who))) rest = 1;   // too soon for another flight, and nothing more to see here: a place comes in between
  if (ball && ball.left > 0 && of(ball.who) && (sinceFlight < APART || of(ball.who).impact >= .4 || lasting(ball.who))) {   // stay with the ball, unless there is something far better
    const more = top(now.filter(e => big(e) && !e.who.includes(ball.who)), e => e.impact); if (more && sinceFlight >= APART && thirst > .5 && more.impact > of(ball.who).impact + .15) ball = {who: more.who[0], left: Math.max(2, ball.left)};
    who = ball.who; ball.left--;
  } else if (rest > 0 || !now.some(e => e.who.length)) {   // calm: whatever hasn't been seen for longest, from further off
    rest--; ball = null; low = true;
    const quiet = [...VIEWS.filter(v => v.inWatch && v.label !== lastUp && (v.label !== FOX || stepFox.left() > 11 + (filmed() ? 0 : FLIGHT.min)) && !sameAs(v) && busy(v)), ...now.filter(e => !early && e.name === 'alone' && e.who[0].name !== lastUp && of(e.who[0]).impact < .5).map(e => e.who[0])];
    const pick = top(quiet, v => since(v.label || v.name) / 300 + (v.label === FOX ? .15 : v.label ? 0 : .35) + chance() * .5)
      || top(VIEWS.filter(v => v.inWatch && v.label !== lastUp), v => since(v.label) / 300 + chance() * .5) || VIEWS.find(v => v.inWatch);   // nothing calm is busy (every train parked, say): any place not just shown
    if (pick.set) view = pick; else { who = pick; ball = {who, left: 1 + Math.floor(chance() * 2)}; }
  } else {   // a new ball
    // a vehicle not seen for a few minutes gets its turn, whatever it is doing
    const e = top(now.filter(x => x.name !== 'fox' || since(FOX) > 200), x => { const old = x.who.length ? Math.max(...x.who.map(q => since(q.name))) : 0; return x.impact * (.5 + thirst) - x.when / 60 + old / 250 + (old > 200 ? 1 : 0) + chance() * .35; });
    if (!e.who.length) view = VIEWS.find(v => v.label === FOX);
    else { who = top(e.who, q => since(q.name) + chance() * 60); ball = {who, left: 1 + Math.floor(chance() * 2)}; }
    rest = 1;
  }
  const fly = flies(who); quietFor = 0; lastUp = view ? view.label : who.name; shown[lastUp] = clock; if (who) { story = of(who); state.ride = who.idx; }
  const high = !low && story && story.impact >= HIGH && story.when < 9 && wait > 35; if (high) { lastHigh = clock; for (const q of story.who) shown[q.name] = clock; shown[story.name] = clock; }
  upNow = {level: high ? 'high' : low || story && story.impact < .4 ? 'low' : 'mid', story, name: lastUp, t: clock};
  enterMode(view ? 'overview' : 'follow', !fly); state.spot = WATCH;
  if (view) { view.set(fly); const v = views.overview; place = {age: -flyToPlace(), at: view.at, stay: (low ? 10.5 : 8) + chance() * 3, touched: -9, was: [v.az, v.pol, v.zoom, v.px, v.pz].join()}; return; }
  const scene = (lead = 0) => ({lead, ...(high && story.when >= lead - 3 ? {aim: Math.max(6.5, Math.min(9, story.when + 2 - lead)), max: 20, near: 1.8, grow: [1, 1.15], show: story.spots} : upNow.level === 'low' ? {aim: 13, near: .4, grow: [1.5, 2.2]} : {aim: 9.5})});
  if (fly) flyToScene(scene); else chooseScene(scene());
}
// The Fox: wherever he is. Of many places round the way he is about to go, the one from which he is seen longest; the nearer ones first. fly: the
// camera takes its time to get there, so it is chosen for when it lands
const FOX = 'The Fox', FOX_SCENE = {secs: 14, wide: 4.5, near: [5, 6.5, 8.5], min: 5};   // wide: how much of his way one picture takes in
const foxHidden = (from, p) => hidden(from, p, p.y + .1) || hidden(from, p, p.y + .35);   // he is smaller than a train: his feet and his ears
function frameFox(fly) {
  solids = solids || findSolids(); const o = views.overview, big = camera.aspect < .9 ? 1.3 : 1, at = new THREE.Vector3(); probe.copy(camera, false); probe.fov = 38; probe.updateProjectionMatrix();
  const choose = lead => {
    const way = stepFox.ahead(lead, FOX_SCENE.secs); let n = way.findIndex(p => p.distanceTo(way[0]) > FOX_SCENE.wide); if (n < 0) n = way.length;
    at.copy(way[0]).add(way[n - 1]).multiplyScalar(.5); at.y += .2; let best = null;
    for (const r of FOX_SCENE.near) for (const pol of [1.05, .8]) for (let a = 0; a < 12; a++) {
      const az = .2 + a * Math.PI / 6; lookFrom(probe, at, az, pol, r * big); let stay = 0; while (stay < n && inPicture(probe, way[stay], .28) && !foxHidden(probe.position, way[stay])) stay++;
      const score = stay - r * .25 - (pol < 1 ? .5 : 0) + Math.cos(az) * .4; if (!best || score > best.score) best = {score, az, pol, r: r * big}; }   // from the front of the tables rather than from behind
    Object.assign(o, {az: best.az, pol: best.pol, zoom: best.r / baseR, px: at.x - target.x, pz: at.z - target.z, py: at.y});
  };
  choose(0); if (fly) for (let i = 0; i < 2; i++) choose(flightTime(here(), spotOf(o)));
}
// chosen by a visitor, it goes from scene to scene with him: when he comes to the edge of the picture or has gone behind something, and nobody is moving the picture
let foxShot = null;
// out of the picture, or behind something? In the mouth of the den something always stands in front of him, so there only the den counts
function foxLost() {
  const p = stepFox.g.position, home = Math.hypot(p.x - DEN[0], p.z - DEN[1]) < 1.4; camera.updateMatrixWorld();
  return !inPicture(camera, home ? stepFox.ahead(0, 0)[0] : p, .12) ? 'out' : !home && foxHidden(camera.position, p) ? 'behind' : '';
}
function watchFox(dt) {
  const v = views.overview, is = [v.az, v.pol, v.zoom, v.px, v.pz].join(); if (!foxShot) foxShot = {age: 0, touched: -9, hid: 0, look: 0, was: is}; const q = foxShot;
  if (is !== q.was) { q.was = is; q.touched = q.age; } if (!state.running) return; q.age += dt; if ((q.look -= dt) > 0) return; q.look = .5;
  const lost = foxLost(); q.hid = lost === 'out' ? 9 : lost ? q.hid + .5 : 0;
  if (q.hid > 1.5 && !pts.size && q.age >= FOX_SCENE.min && q.age - q.touched >= FOX_SCENE.min) change('dissolve', () => { frameFox(); enterMode('overview', true); foxShot = null; });
}
// a place is worth showing while something moves there; the peaceful ones always are
const PEACEFUL = ['The Lake', FOX];
const lasting = q => setsOff(paths.get(q), 12);
function sameAs(v) { const o = views.overview, was = {...o}; v.set(); const {p, l} = spotOf(o); Object.assign(o, was); probe.copy(camera, false); probe.position.copy(p); probe.lookAt(l); probe.updateMatrixWorld(); return freshness(marks(), probe) < ALIKE; }   // nearly the picture that is there now
function busy(v) {
  if (PEACEFUL.includes(v.label)) return true;
  const o = views.overview, was = {...o}; v.set(); const at = sp2.set(target.x + o.px, lookY({...o, pol: Math.min(o.pol, 1.5)}), target.z + o.pz).clone(), lead = filmed() ? 0 : flightTime(here(), spotOf(o)); probe.copy(camera, false); lookFrom(probe, at, o.az, o.pol, baseR * o.zoom); Object.assign(o, was);
  const a = action(probe, 7, v.at ? undefined : 999, lead); return a.first <= 1 && a.share >= .5;   // a train may stand at the platform for a moment
}
