// Lineside verges and homes for the town's animals.
'use strict';

// ---------- lineside verges: wildflowers beside the running lines, kept in 1-unit stretches the Service train sows ----------
// they come after the trees and signals, with their own random numbers, so nothing else on the layout moves
let vsd = 20261226;
const vrnd = () => (vsd = vsd * 16807 % 2147483647) / 2147483647;
// where the animals' homes stand; the verges leave room for the ones beside the line
const HOMES_AT = {
  owl: [8.5, 5.9], owlStrip: {x: [4.5, 12.6], z: [5, 7.6]},   // rough grass kept plain in front of the owl box, to hunt over
  culverts: [['outer', [-3.2, 8]], ['inner', [5, -4]], ['lake', [-3.85, -29]], ['east', [30, 0]]],
  bees: [[-2.9, 5.9], [-1.9, -34.9], [-9, -38.4]],
  fox: [-7.9, -26.7], duck: [3, -32.3], logs: [9.6, -27.05]
};
const VERGE = 1, verges = {};   // stretches by 'line:number', each {plants, right, left}
{ const yard = []; for (const r of depotRoads) { const S = segs[r.id]; for (let s = 4; s < S.len - 4; s += .3) yard.push(S.curve.getPointAt(s / S.len)); }
  const culverts = HOMES_AT.culverts.map(([id, at]) => segs[id].curve.getPointAt(nearestU(segs[id].curve, at)));
  const M = LAYOUT.monument, K = LAYOUT.lake, W = HOMES_AT.owlStrip, near = (list, x, z, r) => list.some(p => Math.hypot(p.x - x, p.z - z) < r);
  const stands = switches.map(l => l.lamp.parent.position);
  const onPlatform = (x, z) => stationViews.some(s => { const L = LAYOUT.stations.find(q => q.name === s.name); if (!L) return false;
    const dx = x - s.x, dz = z - s.z, a = dx * s.tx + dz * s.tz, v = dx * s.nx + dz * s.nz; return Math.abs(a) < L.len / 2 + .3 && v > -.9 && v < (L.island ? 3.2 : 1.5); });
  // the places the train doesn't sow
  const sowable = (x, z, q) => onTable(x, z, .3) && trackDist(x, z) > .62 && !onPlatform(x, z) && !onPad(x, z)
    && !nearRoad(x, z, RW / 2 + .6)   // roads, and a gap each side of a crossing so the pickup can see trains
    && !near(yard, x, z, 1.3) && (Math.abs(x - D.shed.x) > D.shed.w / 2 + 1 || Math.abs(z - D.shed.z) > D.shed.d / 2 + 1)   // the depot yard
    && ((x - K.x) / (K.rx + .65)) ** 2 + ((z - K.z) / (K.rz + .65)) ** 2 > 1   // the lake and its shore
    && !near(culverts, x, z, .95) && !(x > W.x[0] && x < W.x[1] && z > W.z[0] && z < W.z[1])
    && !(Math.hypot(q.x - M.x, q.z - M.z) < 3.8 && Math.hypot(x - M.x, z - M.z) < Math.hypot(q.x - M.x, q.z - M.z))   // the Stones' side of the bend
    && patches.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + .1) && HOMES_AT.bees.every(([a, b]) => Math.hypot(a - x, b - z) > .9)
    && obstacles.every(([a, b]) => Math.hypot(a - x, b - z) > .16) && !near(stands, x, z, .3) && !near(signals, x, z, .14)
    && Math.hypot(x - 32, z + 9.5) > 2.3 && Math.hypot(x - LAYOUT.store.x, z - LAYOUT.store.z) > 2.2 && ((x + 6) / 3.1) ** 2 + (z / 2.4) ** 2 > 1;
  const centres = [], clamp = (S, s) => S.loop ? wrap(s / S.len) : Math.max(0, Math.min(1, s / S.len));
  for (const id of ['outer', 'inner', 'lake', 'east']) { const S = segs[id];
    for (let b = 0; b < S.len / VERGE; b++) { const V = verges[id + ':' + b] = {plants: [], id, b};
      for (const side of [-1, 1]) {
        if (vrnd() < .2) continue;   // a gap here and there
        const s = (b + vrnd()) * VERGE, off = .78 + vrnd() * .32, kind = Math.floor(vrnd() * FLOWERS.length), u = clamp(S, s);
        const q = S.curve.getPointAt(u), tg = S.curve.getTangentAt(u);
        const cx = q.x - tg.z * side * off, cz = q.z + tg.x * side * off;
        if (!sowable(cx, cz, q) || centres.some(c => Math.hypot(c[0] - cx, c[1] - cz) < .5)) continue;   // lines that run side by side share one verge
        centres.push([cx, cz]);
        for (let k = 0; k < 17; k++) {
          const a = vrnd() * Math.PI * 2, r = .45 * Math.sqrt(vrnd()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
          const h = .06 + vrnd() * .09, tuft = vrnd() < .3, stray = vrnd() < .15, any = Math.floor(vrnd() * FLOWERS.length), turn = [vrnd(), vrnd(), vrnd(), vrnd()];
          if (!sowable(x, z, q)) continue;
          V.plants.push({x, y: 0, z, side, h, tuft, s: tuft ? .7 + turn[0] * .7 : kind === GOLDENROD ? 1.35 : 1, col: FLOWERS[stray ? any : kind], turn, last: vrnd()});
        }
      }
    }
  }
}
// the later roads clear only the plants in their way
for (const V of Object.values(verges)) V.plants = V.plants.filter(({x, z}) => laterRoadPts.every(p => Math.hypot(p.x - x, p.z - z) > RW / 2 + .6));
// the footpath from the church door to the picnic tables; it clears plants the same way
const CHURCH = [41.7, 5.2, -1], footpath = curveOf([[40.5, 5.93], [40.02, 5.7], [39.72, 4.7], [39.75, 3.4], [39.95, 2.2], [40, 1.2], [40.2, .2], [40.45, -.7]]);
const footPts = footpath.getSpacedPoints(400);
for (const V of Object.values(verges)) V.plants = V.plants.filter(({x, z}) => Math.hypot(x - CHURCH[0], z - CHURCH[1]) > 1.6 && footPts.every(p => Math.hypot(p.x - x, p.z - z) > .24));
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// wildflower seed: a mix of small dull seeds that drop from the spreader and lie on the soil until they sprout, and a few with a pale tuft
// that drift down slowly. The Service train throws it at the verge it is sowing, and grown flowers drop their own
const tuftGeo = () => {   // a stalk with fine hairs spreading from its top, like a dandelion's
  const P = [], hair = (x0, y0, z0, x1, y1, z1, w) => { const a = Math.atan2(z1 - z0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w, dz = Math.sin(a) * w; P.push(x0, y0, z0, x1 - dx, y1, z1 - dz, x1 + dx, y1, z1 + dz); };
  hair(0, .03, 0, 0, 0, .0004, .0014); for (let i = 0; i < 16; i++) { const a = i * 2.4, up = .25 + .75 * (i / 16), l = .03, h = Math.sqrt(1 - up * up * .8); hair(0, .03, 0, Math.cos(a) * l * h, .03 + l * up * .9, Math.sin(a) * l * h, .0016); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
};
const SEEDS = 800, SEED_RATE = 30, SEED_COLS = [0x4a3523, 0x6b4c2e, 0x2f2620, 0x8a6b42, 0x5d5136], seeds = Array.from({length: SEEDS}, () => ({age: 99})), seedFrom = new THREE.Vector3();
const seedMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 6, 4), mat(0xffffff, {roughness: 1}), SEEDS), tuftMesh = new THREE.InstancedMesh(tuftGeo(), mat(0xdcd6c4, {roughness: 1, side: THREE.DoubleSide}), SEEDS);
for (let i = 0; i < SEEDS; i++) seedMesh.setColorAt(i, plantCol.setHex(SEED_COLS[i % SEED_COLS.length])); [seedMesh, tuftMesh].forEach(m => { m.visible = false; m.frustumCulled = false; scene.add(m); });
let seedDue = 0, seedNext = 0;
// one seed on its way from (x0, y0, z0) to the ground at (x, z): `fall` seconds in the air, `lie` seconds on the soil
const throwSeed = o => Object.assign(seeds[seedNext++ % SEEDS], {age: 0, still: false, lift: o.light ? .3 : .16, turn: chance() * 6.3, size: .8 + chance() * .7}, o);
function castSeed(tr, g, dt) {
  const V = tr.vel > .1 ? vergeAt(tr) : null, on = !!V && V.plants.length > 0;
  if (sowing(tr) && tr.vel > .1) g.userData.spreaders.forEach((d, i) => d.rotation.y += (i ? 1 : -1) * dt * 18);
  for (seedDue = on ? seedDue + dt * SEED_RATE : 0; seedDue >= 1; seedDue--) { const p = V.plants[Math.floor(chance() * V.plants.length)], light = chance() < .15;
    let best = 9; for (const d of g.userData.spreaders) { d.getWorldPosition(plantPose.position); const m = Math.hypot(plantPose.position.x - p.x, plantPose.position.z - p.z); if (m < best) { best = m; seedFrom.copy(plantPose.position); } }   // from the spreader on the plant's side
    const a = chance() * 6.3, r = chance() * .07;
    throwSeed({light, fall: light ? 1.8 + chance() * 1.6 : .45 + chance() * .3, lie: 10 + chance() * 5, x0: seedFrom.x, y0: seedFrom.y, z0: seedFrom.z, x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r}); }
}
function flySeeds(dt) {
  let moved = false;
  seeds.forEach((n, i) => { if (n.age >= 99) { if (!n.gone) { n.gone = moved = true; plantPose.scale.setScalar(0); plantPose.updateMatrix(); seedMesh.setMatrixAt(i, plantPose.matrix); tuftMesh.setMatrixAt(i, plantPose.matrix); } return; }
    n.gone = false; n.age += dt; const k = Math.min(1, n.age / n.fall), over = n.age - n.fall - n.lie; if (k === 1 && over < 0 && n.still) return;   // lying on the soil
    const sway = n.light ? Math.sin(n.age * 3 + n.turn) * .06 * (1 - k) : 0, out = n.light ? 1 - (1 - k) ** 2 : k, left = 1 - Math.max(0, over) / 1.5; moved = true; n.still = k === 1;   // sinks into the soil at the end
    if (left <= 0) { n.age = 99; return; }
    plantPose.position.set(n.x0 + (n.x - n.x0) * out + sway, (n.light ? n.y0 * (1 - k) : n.y0 * (1 - k * k)) + n.lift * k * (1 - k) + .008 * left, n.z0 + (n.z - n.z0) * out + sway * .7);
    if (n.light) plantPose.rotation.set(sway * 5 + (k === 1 ? 1.2 : 0), n.turn, sway * 4); else plantPose.rotation.set(k * 5, n.turn, k === 1 ? 0 : k * 3);
    plantPose.scale.set(1.9 * n.size * left, .75 * n.size * left, .9 * n.size * left); plantPose.updateMatrix(); seedMesh.setMatrixAt(i, plantPose.matrix);
    plantPose.scale.setScalar(n.light ? n.size * left : 0); plantPose.updateMatrix(); tuftMesh.setMatrixAt(i, plantPose.matrix); });
  if (moved) { seedMesh.instanceMatrix.needsUpdate = tuftMesh.instanceMatrix.needsUpdate = true; seedMesh.visible = tuftMesh.visible = true; }
}

// ---------- homes for the town's animals ----------
const woodM = mat(0x8a6a44), darkWoodM = mat(0x5a4028), holeM = mat(0x14110e, {roughness: 1}), stoneM = mat(0xb9b4a6, {flatShading: true}), earthM = mat(0x8a6f4a, {roughness: 1}), nestM = mat(0x9a7350, {roughness: 1, flatShading: true});
const homeAt = (x, z, ang = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ang; scene.add(g); return g; };   // its front faces +z, turned by ang
const put = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const flatPiece = (geo, m) => { const q = new THREE.Mesh(geo, m); q.receiveShadow = true; return q; };
{ // ducks and moorhens: a little house on a moored raft
  const [x, z] = HOMES_AT.duck, g = homeAt(x, z, Math.PI / 2 - .3);
  put(g, box(.62, .07, .8, woodM), 0, .05, .05);
  put(g, box(.44, .28, .42, mat(0xc9b48a)), 0, .22, -.08);
  [-1, 1].forEach(sg => put(g, box(.34, .03, .54, mat(0x3f6b4a)), sg * .13, .42, -.08, 0, 0, -sg * .6));
  put(g, box(.15, .17, .02, holeM), 0, .175, .135);
  put(g, box(.18, .02, .3, darkWoodM), 0, .045, .56, .28);
  put(g, cyl(.025, .5, darkWoodM, 6), -.34, .12, -.36);
}
{ // frogs and newts: a pile of old logs on the damp sand
  const [x, z] = HOMES_AT.logs, g = homeAt(x, z, .35), endM = mat(0xc9a877), mossM = mat(0x5f8c45, {roughness: 1});
  [[-.15, .07, 0, .07, .62], [0, .065, .03, .065, .55], [.14, .07, -.02, .07, .66], [-.07, .18, 0, .06, .56], [.07, .18, .02, .062, .5]].forEach(([a, b, c, r, L], i) => {
    put(g, cyl(r, L, i % 2 ? woodM : darkWoodM, 9), a, b, c, Math.PI / 2, 0, (i % 3 - 1) * .08);
    put(g, flatPiece(new THREE.CircleGeometry(r * .8, 9), endM), a - (i % 3 - 1) * .08 * L / 2, b, c + L / 2 + .003); });
  put(g, box(.12, .02, .3, mossM), -.07, .245, -.05);
  [[.32, .1], [-.32, -.12], [.27, -.22]].forEach(([a, c], i) => put(g, box(.14, .08, .11, stoneM), a, .035, c, 0, i));
}
// bats: boxes on the rail bridges and the Depot Hall, open at the bottom
const batBox = (x, y, z, ang) => { const g = homeAt(x, z, ang); put(g, box(.2, .28, .1, woodM), 0, y, 0); put(g, box(.26, .03, .17, darkWoodM), 0, y + .155, .025, .25); put(g, box(.16, .02, .06, holeM), 0, y - .14, 0); put(g, box(.2, .02, .012, darkWoodM), 0, y + .02, .055); };
{ const B = LAYOUT.bridge, K = LAYOUT.lakeBridge, bay = (B.x2 - B.x1) / 4, bayK = (K.z1 - K.z2) / 4;
  [1, 3].forEach(i => batBox(B.x1 + i * bay, .92, B.halfW + .115, 0));
  [-1, 1].forEach(sg => batBox(K.x + sg * (K.halfW + .115), .92, K.z1 - bayK, sg * Math.PI / 2));
  batBox(33.65, .82, -9.1, Math.PI / 2);
}
// swallows and swifts: mud nests on a ledge under each station roof, at both ends of the building
for (const s of stationViews) { const L = LAYOUT.stations.find(q => q.name === s.name); if (!L) continue;
  const g = homeAt(s.x, s.z, Math.atan2(s.nx, s.nz));
  [-1, 1].forEach(sg => { const x = sg * (L.len * .26 + .055); put(g, box(.11, .025, .62, woodM), x, 1.17, .6);
    [-.2, 0, .2].forEach(dz => put(g, flatPiece(new THREE.SphereGeometry(.075, 8, 5), nestM), x, 1.24, .6 + dz)); });
}

{ // the barn owl: a box on a tall post, looking out over a strip of grass that is never sown
  const [x, z] = HOMES_AT.owl, g = homeAt(x, z);
  put(g, cyl(.045, 1.5, darkWoodM, 8), 0, .75, -.12);
  put(g, box(.36, .42, .3, woodM), 0, 1.5, 0); put(g, box(.46, .04, .44, darkWoodM), 0, 1.74, .03, .18);
  put(g, flatPiece(new THREE.CircleGeometry(.085, 14), holeM), 0, 1.56, .152); put(g, box(.3, .025, .14, darkWoodM), 0, 1.42, .2);
}
// hedgehogs: small stone culverts under the line, so nobody has to cross the rails
for (const [id, at] of HOMES_AT.culverts) { const S = segs[id], u = nearestU(S.curve, at), q = S.curve.getPointAt(u), tn = S.curve.getTangentAt(u);
  const g = homeAt(q.x, q.z, Math.atan2(-tn.z, tn.x));
  [0, Math.PI].forEach(a => { const m = new THREE.Group(); m.rotation.y = a; g.add(m);
    put(m, box(.44, .19, .07, stoneM), 0, .095, .56); put(m, box(.5, .03, .11, stoneM), 0, .2, .56);
    put(m, flatPiece(new THREE.CircleGeometry(.115, 14, 0, Math.PI), holeM), 0, .015, .597);
    [-1, 1].forEach(sg => put(m, box(.05, .1, .2, stoneM), sg * .2, .05, .67, 0, sg * .35)); }); }
// wild bees: hotels of hollow stems beside the meadows, with small bare patches of sunny ground for the kinds that dig
{ const holes = [], soil = [];
  HOMES_AT.bees.forEach(([x, z], i) => { const a = [0, Math.PI / 2, 0][i], g = homeAt(x, z, a);
    [-.2, .2].forEach(dx => put(g, cyl(.022, .5, darkWoodM, 6), dx, .25, -.03));
    put(g, box(.5, .38, .16, mat(0xc9a877)), 0, .42, 0); put(g, box(.6, .035, .28, mat(0x7c2f24)), 0, .63, .02, .12);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) holes.push([g, -.2 + c * .08 + (r % 2 ? .015 : -.015), .29 + r * .085]);
    [[-.5, .45, .2], [.1, .62, .26], [.6, .35, .17]].forEach(([dx, dz, r]) => put(g, flatPiece(new THREE.CircleGeometry(r, 12), earthM), dx, .012, dz, -Math.PI / 2)); });
  const im = new THREE.InstancedMesh(new THREE.CircleGeometry(.024, 8), holeM, holes.length), o = new THREE.Object3D(), w = new THREE.Vector3();
  holes.forEach(([g, x, y], i) => { g.updateMatrixWorld(); o.position.copy(g.localToWorld(w.set(x, y, .083))); o.rotation.y = g.rotation.y; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); scene.add(im);
}
{ // the fox: an earth in the woods, its mouth under a root
  const [x, z] = HOMES_AT.fox, g = homeAt(x, z, .3), mound = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 7), mat(0x64803f, {flatShading: true, roughness: 1})); mound.scale.set(.75, .42, .6); mound.castShadow = mound.receiveShadow = true;
  put(g, mound, 0, -.02, 0);
  put(g, flatPiece(new THREE.CircleGeometry(.36, 14), earthM), .02, .012, .74, -Math.PI / 2);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.15, .04, 5, 12, Math.PI), earthM); put(g, rim, 0, .015, .6);
  put(g, flatPiece(new THREE.CircleGeometry(.15, 14, 0, Math.PI), holeM), 0, .015, .612);
  put(g, cyl(.035, .6, darkWoodM, 6), .04, .24, .54, 0, .2, 1.35);
}

// the fox itself: out of the den, round the clearing and home again. Place and pose follow from the layout's clock alone, so it stops
// with Pause and is where it was after a reload; only the head, which turns after passing trains, is eased from frame to frame
const stepFox = (() => {
  const [hx, hz] = HOMES_AT.fox, fox = homeAt(hx, hz), coat = mat(0xc8642a), white = mat(0xf3ead9), sock = mat(0x2b211c), grow = 1.25;
  const ball = (m, a, b, c) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), m); q.scale.set(a, b, c); q.castShadow = true; return q; };
  const cone = (m, r, h) => { const q = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), m); q.castShadow = true; return q; };
  fox.scale.setScalar(grow);
  // it faces +x. The body turns about the hips, so that it can sit
  const body = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group(); fox.add(body);
  put(body, ball(coat, .15, .056, .05), .1, 0, 0); put(body, ball(coat, .066, .064, .053), .01, -.004, 0); put(body, ball(white, .06, .045, .04), .2, -.02, 0);
  body.add(head); head.position.set(.245, .065, 0);
  put(head, ball(coat, .05, .043, .046), 0, 0, 0); put(head, ball(white, .034, .024, .042), .018, -.018, 0); put(head, cone(coat, .026, .08), .068, -.008, 0, 0, 0, -Math.PI / 2); put(head, ball(sock, .009, .009, .009), .108, -.007, 0);
  for (const sg of [-1, 1]) { put(head, cone(coat, .019, .055), -.014, .056, sg * .027, sg * .2); put(head, cone(sock, .009, .02), -.014, .078, sg * .0315, sg * .2); put(head, ball(sock, .006, .007, .005), .036, .012, sg * .031); }
  body.add(tail); tail.position.set(-.045, .012, 0); put(tail, ball(coat, .11, .036, .036), -.1, 0, 0); put(tail, ball(white, .04, .025, .025), -.2, 0, 0);
  const legs = [[.2, .026, 0], [.2, -.026, Math.PI], [0, .03, Math.PI], [0, -.03, 0]].map(([x, z, ph]) => { const g = new THREE.Group(); put(fox, g, x, .12, z); put(g, cyl(.013, .12, sock, 6), 0, -.06, 0); return {g, x, ph}; });

  // the round: from inside the den, clear of the trees, on this side of the lake line, and back in
  const mouth = [-7.68, -25.95], step = [-7.56, -25.6], walk = new THREE.CatmullRomCurve3([[hx, hz], mouth, step, [-7.35, -25.15], [-6.2, -25.35], [-5.35, -26.2], [-5.1, -27.3], [-5.05, -28.7], [-5.3, -30], [-6.6, -30.28], [-7.9, -30], [-9.1, -29.4], [-9.6, -28.2], [-9.35, -26.8], [-9.35, -25.6], [-9.1, -24.7], [-8.2, -24.65], step, mouth, [hx, hz]].map(v3), false, 'centripetal');
  const L = walk.getLength(), PACE = .5, EASE = .5;
  // where it stops: a place on the round, for how long, doing what, and which way it turns to do it
  const STOPS = [[-7.35, -25.15, 9, 'sit'], [-5.1, -27.3, 16, 'sit', 0], [-5.3, -30, 5, 'sniff'], [-7.9, -30, 5, 'pounce'], [-9.35, -25.6, 7, 'sit', 2.75]];
  const plan = []; const WAKES = 25;   // seconds from the very start until it first comes out
  let T = 0, at = 0;
  const add = (t, a, b, what, face) => { plan.push({from: T, t, a, b, what, face}); T += t; };
  for (const [x, z, t, what, face] of STOPS) {
    let u = 0, best = 9; for (let i = 0; i <= 2000; i++) { const p = walk.getPointAt(i / 2000), d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; u = i / 2000; } }
    add((u * L - at) / PACE + EASE, at, u * L, 'walk'); at = u * L; add(t, at, at, what, face);
  }
  add((L - at) / PACE + EASE, at, L, 'walk'); add(35, L, L, 'home');
  const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, tn = new THREE.Vector3(), near = new THREE.Vector3();
  let look = 0;
  return Object.assign(dt => {
    const t = (clock + T - WAKES) % T, p = plan.find(q => t < q.from + q.t) || plan[plan.length - 1], k = t - p.from, left = p.t - k, going = p.what === 'walk';
    fox.visible = p.what !== 'home'; if (!fox.visible) return;
    // walking: up to pace over EASE seconds, and down again at the end
    const s = !going ? p.a : k < EASE ? p.a + PACE * k * k / EASE / 2 : left < EASE ? p.b - PACE * left * left / EASE / 2 : p.a + PACE * (k - EASE / 2);
    // at a stop it turns first, then settles
    const speed = going ? Math.min(1, k / EASE, left / EASE) : 0, round = going ? 0 : smooth(Math.min(k, left) / 1.2), held = going ? 0 : smooth((Math.min(k, left) - .6) / .7), sit = p.what === 'sit' ? held : 0, sniff = p.what === 'sniff' ? held : 0;
    walk.getPointAt(Math.min(1, s / L), fox.position); walk.getTangentAt(Math.min(1, s / L), tn);
    let turn = Math.atan2(-tn.z, tn.x); if (p.face !== undefined) turn += Math.atan2(Math.sin(p.face - turn), Math.cos(p.face - turn)) * round;
    fox.rotation.y = turn;
    // the pounce: down low, a high leap nose first, then a rummage
    const leap = p.what === 'pounce' && k > 2 && k < 2.7 ? (k - 2) / .7 : 0, low = p.what === 'pounce' ? held : 0, up = 4 * leap * (1 - leap);
    fox.position.y = up * .22; fox.rotation.z = leap ? .7 * Math.cos(leap * Math.PI) * up : 0;
    const stride = s / (.24 * grow) * Math.PI * 2, tilt = sit * .85, duck = 1 - smooth((Math.min(s, L - s) - .95) / .45);   // it ducks to get through the mouth of the den
    fox.scale.setScalar(grow * (1 - .25 * duck));
    body.position.set(0, .13 - .07 * sit - .025 * low * (leap ? 0 : 1) - .06 * duck + Math.abs(Math.sin(stride)) * .006 * speed, 0); body.rotation.z = tilt - .12 * low;
    legs.forEach(({g, x, ph}, i) => { const fore = i < 2; g.rotation.z = Math.sin(stride + ph) * .5 * speed + (fore ? up * .9 : -up * .9) + (fore ? 0 : sit * 1.35);
      g.position.x = fore ? x * Math.cos(tilt) - .01 * sit : x - .02 * sit; g.position.y = fore ? .12 + .075 * sit - .055 * duck : .12 - .095 * sit - .055 * duck; g.scale.y = fore ? g.position.y / .12 : 1 - .3 * sit - .45 * duck; });
    // sitting, it watches the nearest train go by, or looks about
    let want = going ? 0 : Math.sin(clock * .8) * .35 * (sit + sniff);
    if (sit) { let best = 5; for (const tr of trains) { const c = tr.cars[tr.loco].getWorldPosition(near), d = Math.hypot(c.x - fox.position.x, c.z - fox.position.z); if (d < best) { best = d; const a = Math.atan2(-(c.z - fox.position.z), c.x - fox.position.x) - turn; want = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(a), Math.cos(a)))); } } }
    look += (want - look) * Math.min(1, dt * 4);
    head.rotation.set(0, look, -tilt - .95 * sniff - .5 * low, 'ZYX'); head.position.y = .065 - .07 * sniff - .04 * low - .05 * duck; head.scale.y = 1 - .35 * duck;
    tail.rotation.set(0, Math.sin(clock * 1.7) * .12 * (1 - speed) + Math.sin(stride) * .06 * speed + sit * .9, .28 - .5 * speed * .3 - tilt * 1.25);
  }, {g: fox, left: () => Math.max(0, plan[plan.length - 1].from - (clock + T - WAKES) % T)});   // left: seconds until it goes home, 0 while it is in
})();
