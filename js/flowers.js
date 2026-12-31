// Wildflowers that spread by themselves.
'use strict';

// ---------- views: overview orbits the board, follow shows its vehicle in still scenes, cab rides on it ----------
// ---------- wildflowers that spread by themselves. The Service train sows the first ones; each flower then drops a few seeds, and one that
// lands on open grass with room round it grows into another like its parent. Every plant stands on one of a fixed set of spots ----------
// seconds after sowing: sprouts, stem rises, flower opens and is open; then when it drops its seed, and when it dies. The rest: seeds from
// each; how many neighbors within .6 a seed bears while plants are few, and once there are many (fill says how many that is)
const GROW = {sprout: 12, stem: 28, open: 64, full: 77, seed: [130, 190], shed: 28, die: [270, 420], wither: 25, seeds: 4, crowd: 17, thin: 2, fill: [2500, 6000], slots: 7000};
const spotX = [], spotZ = [], spotCell = new Map(), cellOf = (x, z) => Math.floor(x * 2) * 4096 + Math.floor(z * 2);
{
  // first paint everything flowers must keep off onto a fine grid, then lay the spots on what is left
  const X0 = -26, Z0 = -48, C = .1, W = 820, H = 660, bad = new Uint8Array(W * H);
  const paint = (x0, x1, z0, z1, f) => { for (let j = Math.max(0, Math.floor((z0 - Z0) / C)); j <= Math.min(H - 1, Math.ceil((z1 - Z0) / C)); j++) for (let i = Math.max(0, Math.floor((x0 - X0) / C)); i <= Math.min(W - 1, Math.ceil((x1 - X0) / C)); i++) if (!bad[j * W + i] && f(X0 + i * C, Z0 + j * C)) bad[j * W + i] = 1; };
  const oval = (x, z, a, b = a) => paint(x - a, x + a, z - b, z + b, (u, v) => ((u - x) / a) ** 2 + ((v - z) / b) ** 2 < 1), rect = (x0, x1, z0, z1) => paint(x0, x1, z0, z1, () => true);
  const K = LAYOUT.lake, M = LAYOUT.monument, O = HOMES_AT.owlStrip;
  for (const p of trackPts) oval(p.x, p.z, .68);
  for (const p of [...roadPts, ...laterRoadPts]) oval(p.x, p.z, RW / 2 + .35);
  for (const p of footPts) oval(p.x, p.z, .24);
  for (const [x, z] of obstacles) oval(x, z, .18);
  for (const q of stationViews) oval(q.x, q.z, 2.3);
  for (const [x, z, q] of patches) oval(x, z, q + .1);   // the meadows
  for (const [x, z] of HOMES_AT.bees) oval(x, z, .9);
  for (const [id, at] of HOMES_AT.culverts) { const p = segs[id].curve.getPointAt(nearestU(segs[id].curve, at)); oval(p.x, p.z, .95); }
  oval(...HOMES_AT.fox, 1); oval(K.x, K.z, K.rx + .65, K.rz + .65); oval(6.5, 0, 2.15, 1.45); oval(-6, 0, 3.1, 2.4);   // the den, the lake, the pond, the hill
  oval(M.x, M.z, 3.4); rect(...O.x, ...O.z); rect(D.shed.x - D.shed.w / 2 - 1, D.shed.x + D.shed.w / 2 + 1, D.shed.z - D.shed.d / 2 - 1, D.shed.z + D.shed.d / 2 + 1); oval(CHURCH[0], CHURCH[1], 1.6); oval(LAYOUT.store.x, LAYOUT.store.z, 2.4);   // the Stones, the owl's grass, the depot, the Church, the Store
  scene.updateMatrixWorld(); const moving = new Set([...trains.flatMap(t => t.cars), truck.g, underThings]), b = new THREE.Box3();
  const walk = o => { if (moving.has(o)) return;   // whatever stands on the ground, and the shade right under a tree
    if (o.isMesh && !o.isInstancedMesh && o.geometry.type !== 'TubeGeometry') { b.setFromObject(o); const w = b.max.x - b.min.x, d = b.max.z - b.min.z;
      if (b.min.y < .3 && b.max.y > .1 && w < 12 && d < 12) rect(b.min.x - .1, b.max.x + .1, b.min.z - .1, b.max.z + .1);
      else if (o.geometry.type === 'ConeGeometry' && b.min.y < 1) oval((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, w * .3); }
    o.children.forEach(walk); };
  walk(scene);
  let q = 20261228; const rr = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let u = X0; u < X0 + W * C; u += .17) for (let v = Z0; v < Z0 + H * C; v += .17) { const x = u + rr() * .12, z = v + rr() * .12; if (bad[Math.round((z - Z0) / C) * W + Math.round((x - X0) / C)] !== 0 || !onTable(x, z, .3) || onPad(x, z)) continue;
    const c = cellOf(x, z); (spotCell.get(c) || spotCell.set(c, []).get(c)).push(spotX.length); spotX.push(x); spotZ.push(z); }
}
const standing = new Array(spotX.length).fill(null), flowers = [];   // which plant stands on each spot, and all of them
function spotsNear(x, z, far, see) { for (let u = Math.floor((x - far) * 2); u <= Math.floor((x + far) * 2); u++) for (let v = Math.floor((z - far) * 2); v <= Math.floor((z + far) * 2); v++) for (const i of spotCell.get(u * 4096 + v) || []) { const d = Math.hypot(spotX[i] - x, spotZ[i] - z); if (d < far) see(i, d); } }
// the parts, each drawn as one grouped mesh. A plant takes a place in one only while it has that part
const partGeo = (tris, dy = 0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris.map((v, i) => i % 3 === 1 ? v + dy : v), 3)); g.computeVertexNormals(); return g; };
const ring = (n, inner, outer, wide, rise) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, at = (d, w, y) => [Math.cos(a) * d - Math.sin(a) * w, y, Math.sin(a) * d + Math.cos(a) * w], m = inner + (outer - inner) * .6;
  P.push(...at(inner, 0, 0), ...at(m, -wide, rise * .7), ...at(m, wide, rise * .7), ...at(m, wide, rise * .7), ...at(m, -wide, rise * .7), ...at(outer, 0, rise)); } return P; };
const partOf = (geo, opts = {}) => { const im = new THREE.InstancedMesh(geo, mat(0xffffff, {roughness: .85, side: THREE.DoubleSide, ...opts}), GROW.slots); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(GROW.slots * 3).fill(1), 3); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; scene.add(im); return {im, own: []}; };
const litFromAbove = P => { const both = []; for (let i = 0; i < P.length; i += 9) both.push(...P.slice(i, i + 9), ...P.slice(i, i + 3), ...P.slice(i + 6, i + 9), ...P.slice(i + 3, i + 6)); const g = partGeo(both), N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0); return g; };   // petals glow the same from either side
const plumeGeo = () => { const P = [], N = []; for (let i = 0; i < 6; i++) { const k = i / 5, a = i * 2.4, d = .03 * (1 - k * .85), g = new THREE.OctahedronGeometry(.02 - k * .007, 0).translate(Math.cos(a) * d, k * .085, Math.sin(a) * d); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; };
const PARTS = {
  leaves: partOf(partGeo(ring(2, .004, .05, .017, .014))),   // two round leaves
  stem: partOf(new THREE.CylinderGeometry(.005, .007, 1, 3, 1, true).translate(0, .5, 0)),
  heart: partOf(new THREE.OctahedronGeometry(.021, 0), {flatShading: true}),   // the bud, then the middle of the flower, then the seed head
  petals: partOf(litFromAbove(ring(6, .008, .068, .023, .016)), {side: THREE.FrontSide}),
  plume: partOf(plumeGeo(), {side: THREE.FrontSide}),   // goldenrod: a spray of small heads
  puff: partOf(tuftGeo().translate(0, -.03, 0))
};
const HEARTS = [0xe3b52c, 0x2a1c1c, 0xe8c84a, 0xe9c24a, 0xb98a18, 0x7c4a5c], FLUFFY = [true, false, false, false, true, true], C1 = new THREE.Color(), C2 = new THREE.Color(), GREENS = [0x5c8a37, 0x4f7a32, 0x67913f], BROWN = 0x8d7347, moved = new THREE.Matrix4();
function showPart(p, k, col) {
  const {im, own} = PARTS[k]; let a = p.at[k]; if (a === undefined) { a = p.at[k] = own.length; own.push(p); im.count = own.length; }
  plantPose.updateMatrix(); im.setMatrixAt(a, plantPose.matrix); im.setColorAt(a, col); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
}
function dropPart(p, k) {   // the last one moves into the gap
  const a = p.at[k]; if (a === undefined) return; const {im, own} = PARTS[k], z = own.pop(); delete p.at[k]; im.count = own.length;
  if (z !== p) { im.getMatrixAt(own.length, moved); im.setMatrixAt(a, moved); im.getColorAt(own.length, C2); im.setColorAt(a, C2); own[a] = z; z.at[k] = a; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; }
}
// what a plant will be like follows from its spot and when it was sown, so only those need keeping
function plantOn(i, kind, born, done = false) {
  if (standing[i] || flowers.length >= GROW.slots || !(i < spotX.length)) return null; born = Math.round(born * 10) / 10;
  const trait = n => { const v = Math.sin(i * 12.9898 + born * 7.13 + n * 78.233) * 43758.5453; return v - Math.floor(v); }, from = ([a, b], n) => a + (b - a) * trait(n);
  const p = {i, kind, born, done, x: spotX[i], z: spotZ[i], at: {}, seedAt: from(GROW.seed, 1), dieAt: from(GROW.die, 2), h: from([.075, .165], 3) * (kind === GOLDENROD ? 1.25 : 1), turn: trait(4) * 6.3, rx: from([-.2, .2], 5), rz: from([-.2, .2], 6), size: from([.8, 1.25], 7), green: GREENS[Math.floor(trait(8) * 3)], next: 0, n: flowers.length};
  standing[i] = p; flowers.push(p); return p;
}
function pullUp(p) { for (const k in p.at) dropPart(p, k); standing[p.i] = null; const z = flowers.pop(); if (z !== p) { flowers[p.n] = z; z.n = p.n; } }
function drawFlower(p) {
  const a = clock - p.born, G = GROW, left = p.dieAt - a, since = a - p.seedAt, fade = ease(left / G.wither), brown = 1 - ease(left / G.wither * 1.6);
  if (a < G.sprout) { for (const k in p.at) dropPart(p, k); p.next = p.born + G.sprout; return; }
  const leaf = (.45 * ease((a - G.sprout) / 10) + .55 * ease((a - G.stem) / 30)) * fade, up = ease((a - G.stem) / (G.open - G.stem)), bud = ease((a - G.stem - 8) / 22), shed = since < 0 ? 0 : ease(since / 4) * (1 - ease((since - G.shed + 7) / 7)), open = ease((a - G.open) / (G.full - G.open)) * (1 - shed) * fade;
  plantPose.position.set(p.x, .004, p.z); plantPose.rotation.set(0, p.turn, 0); plantPose.scale.setScalar(leaf * p.size); showPart(p, 'leaves', C1.setHex(p.green).lerp(C2.setHex(BROWN), brown));
  if (up > 0) { const h = p.h * up * (.35 + .65 * fade), lean = 1 + brown * 3; plantPose.rotation.set(p.rx * lean, 0, p.rz * lean); plantPose.scale.set(1, h, 1); showPart(p, 'stem', C1.setHex(p.green).lerp(C2.setHex(BROWN), brown));
    sp1Top.set(0, h, 0).applyEuler(plantPose.rotation); plantPose.position.add(sp1Top); } else dropPart(p, 'stem');
  if (bud > 0) { plantPose.rotation.y = p.turn; plantPose.scale.setScalar(p.size * bud * (.75 + .25 * open + .35 * shed) * (.4 + .6 * fade)); if (open < .5) plantPose.scale.y *= 1.35; showPart(p, 'heart', C1.setHex(0x7da446).lerp(C2.setHex(HEARTS[p.kind]), ease((a - G.open) / 10)).lerp(C2.setHex(0xb79b68), Math.max(shed, brown))); } else dropPart(p, 'heart');
  const bloom = p.kind === GOLDENROD ? 'plume' : 'petals';
  if (open > .02) { plantPose.scale.setScalar(p.size * open); showPart(p, bloom, C1.setHex(FLOWERS[p.kind])); } else dropPart(p, bloom);
  if (FLUFFY[p.kind] && shed > .02 && since < 14) { plantPose.scale.setScalar(p.size * shed * 1.1); showPart(p, 'puff', C1.setHex(0xe9e4d4)); } else dropPart(p, 'puff');
  p.next = a < G.full || (since >= 0 && since < G.shed + 1) || left < G.wither ? 0 : p.born + (since < 0 ? Math.min(p.seedAt, p.dieAt - G.wither) : p.dieAt - G.wither);   // nothing changes until then
}
const sp1Top = new THREE.Vector3();
function dropSeeds(p) {
  p.done = true; const top = p.h + .02, [few, many] = GROW.fill, room = GROW.crowd + (GROW.thin - GROW.crowd) * Math.max(0, Math.min(1, (flowers.length - few) / (many - few)));   // the more there are in town, the less crowding a seed bears, so they move on to open ground
  for (let n = 0; n < GROW.seeds; n++) { const q = chance(), far = q < .82 ? .14 + chance() * .46 : q < .96 ? .6 + chance() * 1.2 : 2 + chance() * 4, a = chance() * Math.PI * 2, x = p.x + Math.cos(a) * far, z = p.z + Math.sin(a) * far;
    let spot = -1, near = 9, crowd = 0; spotsNear(x, z, .15, (i, d) => { if (!standing[i] && d < near) { near = d; spot = i; } }); if (spot < 0) continue;   // not on open grass, or taken
    spotsNear(x, z, .6, i => { if (standing[i]) crowd++; });
    const light = far > 1.4 || (FLUFFY[p.kind] && chance() < .5), fall = light ? 2 + far * .7 : .5 + chance() * .4, takes = crowd <= room;
    throwSeed({light, fall, lie: takes ? GROW.sprout - 1 : 3 + chance() * 4, lift: light ? .3 + far * .12 : .12, x0: p.x, y0: top, z0: p.z, x: spotX[spot], z: spotZ[spot]});
    if (takes) plantOn(spot, p.kind, clock + fall); }
}
// a few times a second for each plant, a share of them in each frame. all: every one, now
let tended = 0;
function tendFlowers(dt, all) {
  for (let n = all ? flowers.length : Math.min(flowers.length, Math.ceil(flowers.length * dt * 5)); n > 0; n--) { if (tended >= flowers.length) tended = 0; const p = flowers[tended]; if (!p) return;
    if (clock - p.born >= p.dieAt) { pullUp(p); continue; }   // another takes its place in the list
    if (!p.done && clock - p.born >= p.seedAt) dropSeeds(p);
    if (all || clock >= p.next) drawFlower(p); tended++; }
}
// where the train sows: the spots nearest to each verge's plants, and the kind that grows there. Half the time a lap brings another kind
for (const V of Object.values(verges)) { const took = new Set(); V.spots = []; for (const p of V.plants) { let spot = -1, near = 9; spotsNear(p.x, p.z, .3, (i, d) => { if (!took.has(i) && d < near) { near = d; spot = i; } }); if (spot >= 0) { took.add(spot); V.spots.push([spot, FLOWERS.indexOf(p.col)]); } } }
function sowVerge(V, age) {
  const other = chance() < .5 ? Math.floor(chance() * FLOWERS.length) : -1;
  for (const [i, kind] of V.spots) plantOn(i, other >= 0 && chance() < .8 ? other : kind, age ? clock - age[0] - chance() * (age[1] - age[0]) : clock + .6 + chance() * 1.4);
}
// a few patches are already in flower when the page opens
const FLOWERING = {outer: [[4, 9], [38, 44], [62, 66]], inner: [[8, 13], [30, 34]], lake: [[30, 36], [58, 63]], east: [[31, 36], [52, 58]]};
for (const id in FLOWERING) for (const [a, b] of FLOWERING[id]) for (let k = a; k < b; k++) if (verges[id + ':' + k]) sowVerge(verges[id + ':' + k], [20, 150]);
tendFlowers(0, true);
// kept as one list of numbers: how far on the spot is from the last, the kind and whether it has dropped its seed, and when it was sown, in tenths of a second.
// Worked out again only every ten seconds, and when the page goes away
let keptList = null, keptAt = 0;
function keepFlowers(now) { if (keptList && !now && clock >= keptAt && clock - keptAt < 10) return keptList; keptAt = clock; let at = 0; return keptList = [...flowers].sort((a, b) => a.i - b.i).flatMap(p => { const step = p.i - at; at = p.i; return [step, p.kind * 2 + p.done, Math.round(p.born * 10)]; }); }
function bringFlowers(list, sown) {
  while (flowers.length) pullUp(flowers[flowers.length - 1]);
  for (const n of seeds) n.age = 99; seedDue = seedNext = 0;   // and no seed left in the air
  if (list) for (let n = 0, at = 0; n + 2 < list.length; n += 3) plantOn(at += list[n], list[n + 1] >> 1, list[n + 2] / 10, list[n + 1] % 2 === 1);
  else for (const id in sown || {}) if (verges[id]) sowVerge(verges[id], [70, 160]);   // kept by an older page
  tended = 0; keptList = null; tendFlowers(0, true);
}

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
