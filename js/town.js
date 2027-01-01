// Scenery and the Thinking Houses.
'use strict';

// ---------- scenery ----------
let sd = LAYOUT.seed;
const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const clearOf = (x, z, r) => trackPts.every(p => Math.hypot(p.x-x, p.z-z) > r);
const keepOut = [], ducks = [], obstacles = [];   // obstacles: posts and stands a car park must not sit on
// hill inside the inner loop, pond beside it
const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 7, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5c8c43, {flatShading:true, roughness:1}));
hill.scale.set(3, 1.1, 2.3); hill.position.set(-6, -.25, 0); hill.castShadow = hill.receiveShadow = true; scene.add(hill);
keepOut.push([-6, 0, 3.3]);
// ---------- the Thinking Houses: three small datacenters that run the dispatcher, linked by a fibre line along the railway ----------
const thinkLamps = [];   // their status lamps flash when the dispatcher sets a switch
const lampAt = (g, x, y, z) => { const m = new THREE.MeshBasicMaterial({color: 0x46c46a}), l = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), m); l.position.set(x, y, z); g.add(l); thinkLamps.push(m); };
const hillY = (x, z) => -.25 + 1.1 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 3) ** 2 - (z / 2.3) ** 2));
const houses = {};
{ // the Hill House: a concrete portal in the hill's face; its vents on top are dressed as rocks
  const g = new THREE.Group(), conc = mat(0xa8a49b), dark = mat(0x1d2126);
  const face = box(1.3, .62, .3, conc); face.position.set(-6, .31, 2.05); g.add(face);
  const door = box(.5, .45, .05, dark); door.position.set(-6.25, .23, 2.21); g.add(door);
  const grille = box(.36, .2, .05, mat(0x55595f)); grille.position.set(-5.65, .38, 2.21); g.add(grille);
  lampAt(g, -5.65, .56, 2.22);
  [[-6.9, -.3], [-5.3, .35], [-6.2, .75], [-5.6, -.65]].forEach(([x, z], i) => {
    const r = box(.36, .22, .3, mat(0x8d8f8a, {flatShading: true})); r.position.set(x, hillY(x, z) + .05, z); r.rotation.set(.1 * i, i, .08); g.add(r);
    const slat = box(.26, .03, .22, dark); slat.position.set(x, hillY(x, z) + .17, z); slat.rotation.y = i; g.add(slat); });
  scene.add(g); houses.hill = [-6, 2.3];
}
{ // the Grove Pods: four air-cooled modules with solar roofs among the trees at the back of the Lake Board; nothing goes into the lake
  const g = new THREE.Group(), white = mat(0xe4e2dc), solar = mat(0x1d3557, {roughness: .3, metalness: .4}), fan = mat(0x2a2e33);
  [-16.2, -14.3, -12.4, -10.5].forEach((x, i) => {
    const z = -39.4 + (i % 2) * .5, b = box(1.4, .7, .9, white); b.position.set(x, .35, z); g.add(b);
    const roof = box(1.5, .04, 1.0, solar); roof.position.set(x, .76, z); roof.rotation.x = -.22; g.add(roof);
    const f = cyl(.18, .04, fan, 14); f.rotation.x = Math.PI / 2; f.position.set(x - .3, .38, z + .46); g.add(f);
    const f2 = f.clone(); f2.position.x = x + .3; g.add(f2);
    lampAt(g, x + .55, .55, z + .46); keepOut.push([x, z, 1.2]);
  });
  scene.add(g); houses.pods = [-13.3, -38.6];
}
{ // the Depot Hall: on ground the railway already broke, with roof chillers, a small substation, and a heat pipe over the tracks to warm the Store
  const {x: sx, z: sz} = LAYOUT.store, hx = 32, hz = -9.5, g = new THREE.Group();
  const body = box(3.2, 1.1, 2, mat(0x7d8a83)); body.position.set(hx, .55, hz); g.add(body);
  const roofH = box(3.3, .08, 2.1, mat(0x4a4f55)); roofH.position.set(hx, 1.14, hz); g.add(roofH);
  for (let i = 0; i < 6; i++) { const lv = box(.36, .5, .04, mat(0x3a3f45)); lv.position.set(hx - 1.3 + i * .52, .55, hz + 1.02); g.add(lv); }
  for (let i = 0; i < 3; i++) { const ch = box(.6, .25, .6, mat(0xb8bcc2)); ch.position.set(hx - 1 + i, 1.3, hz - .3); g.add(ch); const top = cyl(.22, .03, mat(0x2a2e33), 14); top.position.set(hx - 1 + i, 1.44, hz - .3); g.add(top); }
  const sub = box(.9, .6, .7, mat(0x9aa0a6)); sub.position.set(hx - 2.3, .3, hz + .2); g.add(sub);
  lampAt(g, hx + 1.4, .9, hz + 1.04);
  // the heat pipe: up from the roof, over the depot lead on stands, down to the Store's back wall
  const back = sx - 1.7, pts = [[hx + .9, 1.15, hz + .4], [hx + .9, 1.9, hz + .4], [back - .3, 1.9, sz - .4], [back - .05, .8, sz - .4]].map(([a, b, c]) => new THREE.Vector3(a, b, c));
  const pipePath = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) pipePath.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipePath, 60, .06, 8, false), mat(0xc9ccd1, {metalness: .6, roughness: .35})); pipe.castShadow = true; g.add(pipe);
  for (let t = .12; t < .9; t += .13) { const p = pts[1].clone().lerp(pts[2], t); if (!clearOf(p.x, p.z, .75)) continue; const st = cyl(.04, 1.9, mat(0x6d7178), 6); st.position.set(p.x, .95, p.z); g.add(st); obstacles.push([p.x, p.z]); }
  scene.add(g); keepOut.push([hx, hz, 2.4], [hx - 2.3, hz + .2, .8]); houses.hall = [hx - .5, hz + 1.2];
}
// roads, one vehicle wide: dirt from the Hill House door out over both loops and
// down over a timber bridge to the Grove Pods; gravel along the back of the Middle Board, joined to the dirt road by a wye so
// traffic can turn either way; pavement over a little road bridge to the Depot Hall, with a spur over the balloon to the
// East End Store. The road ends at the Hill House door; every other end is a small car park
// of the road's own surface, with room for two vehicles and a turn.
// The railway crosses them at level crossings; each gap between boards has its own road bridge beside the rail bridge.
const RW = .56, PAD_L = 1.85, PAD_W = 1.4;
const ROADS = {
  hill: {kind: 'dirt', pts: [[-6.33, 2.3], [-6.19, 2.82], [-6.3, 3.01], [-6.6, 3.06], [-7.1, 2.93], [-7.6, 2.66], [-8.2, 2.25], [-9, 1.8], [-10.4, .7], [-12.2, -.4], [-14.6, -1.4], [-16.6, -3.2], [-17.3, -5.5], [-17.3, -10.2], [-17.3, -12.5], [-17.3, -17.5], [-17.2, -24], [-17, -31], [-16.6, -36.3], [-15.2, -37.6], [-13.5, -37.7]]},
  gravel: {kind: 'gravel', pts: [[-15.2, -10.55], [-14.2, -10.65], [-12.8, -11.05], [-8, -11.2], [2, -11.2], [12, -11.2], [18.5, -11.1], [20.6, -10], [21.6, -9.3], [22.6, -9.2]]},
  wyeN: {kind: 'gravel', pts: [[-17.3, -8.4], [-17.25, -9.4], [-16.6, -10.3], [-15.2, -10.55]]},
  wyeS: {kind: 'gravel', pts: [[-15.2, -10.55], [-16.2, -10.65], [-16.95, -11], [-17.3, -11.7]]},
  paved: {kind: 'paved', pts: [[22.6, -9.2], [28.4, -9.2], [29.3, -8.5], [30, -7.75], [30.8, -7.3]]},
  spur: {kind: 'paved', pts: [[29.85, -6.4], [30.05, -5.5], [30.8, -4.95], [32.4, -4.6], [34.5, -4.6], [36.5, -4.75], [38, -4.9], [39.3, -4.9], [40, -4.9]]},
  spurA: {kind: 'paved', pts: [[29.85, -6.4], [29.9, -6.95], [30.25, -7.28], [30.8, -7.3]]},
  spurB: {kind: 'paved', pts: [[29.85, -6.4], [29.75, -7.2], [29.4, -8], [28.85, -8.85]]},
  // `later`: roads added once the scenery was settled. The trees, signals and verges are placed as if these weren't there, so none of them moves
  homes: {kind: 'paved', later: true, pts: [[30.35, -5.2], [30.95, -4.6], [31.4, -3.4], [31.5, -1.5], [31.5, 1], [31.55, 3], [31.6, 5.4], [31.85, 6.6], [32.6, 7.05]]},
  cabin: {kind: 'dirt', later: true, pts: [[-17.05, -26.6], [-16, -26.4], [-14.8, -26.2], [-13.4, -26.15]]}
};
const PADS = {
  // no car park here: the pickup pulls up to the door at `stop`, slows from `slow` on, and turns on the grass round `turn`
  hill: {name: 'the Hill House', door: true, stop: [-6.19, 2.82], ang: -Math.PI / 2 - .26, slow: [-7.6, 2.66], turn: [-5.72, 3.2]},
  hall: {name: 'the Depot Hall', at: [30.8, -7.3], ang: Math.PI / 6, kind: 'paved', round: true},
  store: {name: 'the Store', at: [40, -4.9], ang: 0, kind: 'paved'},
  pods: {name: 'the Grove Pods', at: [-13.5, -37.7], ang: 0, kind: 'dirt'}
};
// each surface sits a little above the one before it in the depth buffer, so where two meet one cleanly covers the other
const ROAD_COL = {gravel: 0xb3ad9c, dirt: 0x8b6b45, paved: 0x44484d}, LAYER = {gravel: 1, dirt: 2, paved: 3};
const layerMat = (c, lv) => mat(c, {roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -lv, polygonOffsetUnits: -lv * 4});
const roadM = {}; for (const k in ROAD_COL) roadM[k] = layerMat(ROAD_COL[k], LAYER[k]);
const crownM = layerMat(0x9c7c52, 2.5), lineM = layerMat(0xefe6c8, 4);
const curveOf = pts => new THREE.CatmullRomCurve3(pts.map(v3), false, 'centripetal');
// a flat strip from lateral offset a to b along a curve, optionally run a little past each end so joins overlap
function ribbon(curve, a, b, y, m, ext = 0) {
  const L = curve.getLength(), n = Math.max(2, Math.round(L * 4)), pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u), sd = new THREE.Vector3(-t.z, 0, t.x).normalize();
    if (i === 0) p.addScaledVector(t, -ext); if (i === n) p.addScaledVector(t, ext);
    pos.push(p.x + sd.x * a, y, p.z + sd.z * a, p.x + sd.x * b, y, p.z + sd.z * b);
    if (i) { const k = 2 * i - 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
// a flat patch of ground with a smooth outline through these points
function patch(pts, m) {
  const o = new THREE.CatmullRomCurve3(pts, true, 'centripetal').getSpacedPoints(90), g = new THREE.ShapeGeometry(new THREE.Shape(o.map(p => new THREE.Vector2(p.x, -p.z))));
  g.rotateX(-Math.PI / 2); const mesh = new THREE.Mesh(g, m); mesh.position.y = .014; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
const lots = Object.values(PADS).filter(P => !P.door);
{ const stoneM = mat(0x8d8a80, {flatShading: true}), q = new THREE.Vector3();
  for (const r of Object.values(ROADS)) {
    r.curve = curveOf(r.pts); r.L = r.curve.getLength();
    ribbon(r.curve, -RW / 2, RW / 2, .014, roadM[r.kind], .1);
    if (r.kind === 'dirt') ribbon(r.curve, -RW * .19, RW * .19, .014, crownM);   // a lighter crown between the wheel ruts
    for (let d = .4; d < r.L; d += .5) {
      r.curve.getPointAt(d / r.L, q); if (!r.later) keepOut.push([q.x, q.z, RW * .5 + .55]);
      if (r.kind === 'gravel' && rnd() < .7) { const st = box(.05, .025, .05, stoneM); st.position.set(q.x + (rnd() - .5) * RW * .8, .028, q.z + (rnd() - .5) * RW * .8); st.rotation.y = rnd() * 3; scene.add(st); }   // loose stones
    }
  }
  // the car parks: the road's own surface, two bays at the back (painted on pavement, timber wheel stops on dirt), an apron to turn on
  const stopM = mat(0x6b5034);
  for (const P of lots) {
    const E = v3(P.at), f = new THREE.Vector3(Math.cos(P.ang), 0, Math.sin(P.ang)), l = new THREE.Vector3(-f.z, 0, f.x);
    Object.assign(P, {E, f, l, w: (u, v) => E.clone().addScaledVector(f, u).addScaledVector(l, v)});
    if (P.round) { const side = [[-.5, .25], [-.1, .35], [.3, .55], [.7, .74], [1.25, .8], [1.76, .77], [1.98, .5]]; patch([...side, [2.01, 0], ...side.slice().reverse().map(([u, v]) => [u, -v])].map(([u, v]) => P.w(u, v)), roadM[P.kind]); }   // it opens out from the road and has no corners
    else ribbon(new THREE.LineCurve3(P.w(0, 0), P.w(PAD_L, 0)), -PAD_W / 2, PAD_W / 2, .014, roadM[P.kind]);
    if (P.kind === 'paved') for (const v of [-.66, 0, .66]) ribbon(new THREE.LineCurve3(P.w(.8, v), P.w(1.8, v)), -.018, .018, .014, lineM);
    else for (const v of [-.33, .33]) { const ws = box(.07, .05, .42, stopM); ws.position.copy(P.w(1.74, v)).setY(.025); ws.rotation.y = -P.ang; scene.add(ws); }
    const c = P.w(PAD_L / 2, 0); keepOut.push([c.x, c.z, 1.3]);
  }
  // the Hill House door: the road widens to it, and the grass beside is worn where the pickup turns
  patch([[-6.62, 2.18], [-5.86, 2.18], [-5.84, 2.6], [-5.93, 3.02], [-6.2, 3.32], [-6.6, 3.32], [-6.95, 3.17], [-6.9, 2.95], [-6.62, 2.66]].map(v3), roadM.dirt);
  patch([[-6.3, 2.75], [-5.8, 2.72], [-5.35, 2.98], [-5.15, 3.32], [-5.4, 3.6], [-5.85, 3.62], [-6.4, 3.4]].map(v3), layerMat(0x67763a, .5));
  for (let z = 3; z < 5.5; z += .5) keepOut.push([-5.9, z, RW * .5 + .55]); keepOut.push([-6, 6.375, 1.3]);   // where the old car park and its crossing were: still open ground, so no tree elsewhere moves
  // the Emergency Office's forecourt, and room for a truck by the Ranger's Cabin
  patch([[31.5, 5.9], [31.95, 5.9], [32.3, 6.3], [33.2, 6.3], [34.15, 6.32], [34.4, 6.6], [34.35, 7.3], [33.9, 7.6], [33, 7.62], [32.4, 7.5], [31.9, 7.2], [31.6, 6.65]].map(v3), roadM.paved);
  patch([[-13.75, -26.5], [-13.2, -26.75], [-12.5, -26.65], [-12.3, -26.1], [-12.5, -25.6], [-13.1, -25.5], [-13.6, -25.8]].map(v3), roadM.dirt);
  // road bridges over the gaps: a concrete one to the East Board (paved), a timber one to the Lake Board (dirt)
  const bridge = (x1, z1, x2, z2, w, deckM, railM) => {
    const L = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1), g = new THREE.Group(); g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.rotation.y = -a;
    const deck = box(L, .16, w + .3, deckM); deck.position.y = -.07; g.add(deck);
    [-1, 1].forEach(sg => { const rail = box(L, .06, .05, railM); rail.position.set(0, .3, sg * (w / 2 + .1)); g.add(rail);
      for (let i = 0; i <= 4; i++) { const p = box(.05, .3, .05, railM); p.position.set(-L / 2 + i * L / 4, .15, sg * (w / 2 + .1)); g.add(p); } });
    scene.add(g);
  };
  bridge(22.6, -9.2, 28.4, -9.2, RW, mat(0x9a9890), mat(0x6d7178));
  bridge(-17.3, -11.6, -17.3, -17.9, RW, mat(0x7a5a3a), mat(0x5a3e2b));
}
// track samples on a coarse grid, for "how close is the nearest rail" questions (crossings, the pickup's ride height)
const trackGrid = new Map(), tKey = (x, z) => Math.floor(x) + ',' + Math.floor(z);
for (const seg of drawList) for (let d = 0; d <= seg.len; d += .1) { const p = seg.curve.getPointAt(Math.min(1, d / seg.len)), k = tKey(p.x, p.z); if (!trackGrid.has(k)) trackGrid.set(k, []); trackGrid.get(k).push(p); }
function trackDist(x, z) {
  let best = 9; const cx = Math.floor(x), cz = Math.floor(z);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of trackGrid.get((cx + i) + ',' + (cz + j)) || []) { const d = Math.hypot(p.x - x, p.z - z); if (d < best) best = d; }
  return best;
}
// level crossings: wherever a road meets the track, panels fill the gaps between and beside the rails along every track the
// road covers (so at a turnout they follow both ways), timber with plank seams on dirt and gravel, dark rubber on pavement;
// a crossbuck stands on the right of each approach
const crossRuns = [];
{ const plankM = mat(0x6b5034, {roughness: .9, side: THREE.DoubleSide}), rubberM = mat(0x2b2d30, {roughness: .95, side: THREE.DoubleSide}), seamM = mat(0x3e2e1e); wayM.push(plankM, rubberM, seamM);
  const postM = mat(0xd9d2c3), xM = mat(0xf3efe4), redM = mat(0xb5302a);
  const roadPts = []; for (const r of Object.values(ROADS)) for (let d = 0; d <= r.L; d += .08) roadPts.push([r.curve.getPointAt(d / r.L), r]);
  const roadAt = p => { let best = null, bd = RW / 2 + .12; for (const [q, r] of roadPts) { if (Math.abs(q.x - p.x) > bd || Math.abs(q.z - p.z) > bd) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = r; } } return best; };
  const STRIPS = [[-.44, -.27], [-.17, .17], [.27, .44]], seams = [];
  function slab(S, a, b, y1, y0, m) {
    const pos = [], P = (p, sd, o, y) => [p.x + sd.x * o, y, p.z + sd.z * o], quad = (A, B, C, D) => pos.push(...A, ...B, ...C, ...B, ...D, ...C);
    const sds = S.map(({t}) => new THREE.Vector3(-t.z, 0, t.x).normalize());
    for (let i = 1; i < S.length; i++) { const p0 = S[i - 1].p, p1 = S[i].p, s0 = sds[i - 1], s1 = sds[i];
      quad(P(p0, s0, a, y1), P(p0, s0, b, y1), P(p1, s1, a, y1), P(p1, s1, b, y1));
      quad(P(p0, s0, a, y0), P(p0, s0, a, y1), P(p1, s1, a, y0), P(p1, s1, a, y1));
      quad(P(p0, s0, b, y1), P(p0, s0, b, y0), P(p1, s1, b, y1), P(p1, s1, b, y0)); }
    for (const i of [0, S.length - 1]) { const {p} = S[i], sd = sds[i]; quad(P(p, sd, a, y0), P(p, sd, b, y0), P(p, sd, a, y1), P(p, sd, b, y1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
  }
  drawList.forEach((seg, si) => {
    const n = Math.ceil(seg.len / .08), on = [];
    for (let i = 0; i <= n; i++) { const u = Math.min(1, i / n); on.push({u, p: seg.curve.getPointAt(u), t: seg.curve.getTangentAt(u)}); on[i].r = roadAt(on[i].p); }
    for (let i = 0; i <= n; i++) {
      if (!on[i].r || (i && on[i - 1].r)) continue;
      let j = i; while (j < n && on[j + 1].r) j++;
      if (j - i < 3) { i = j; continue; }   // a graze, not a crossing
      const S = on.slice(Math.max(0, i - 1), Math.min(n, j + 1) + 1), paved = on[i].r.kind === 'paved', y1 = .14 + (si % 2) * .003;   // overlapping legs at a turnout sit a hair apart
      STRIPS.forEach(([a, b]) => slab(S, a, b, y1, .04, paved ? rubberM : plankM));
      if (!paved) { const len = (S.length - 1) * seg.len / n; for (let k = .1; k < len; k += .16) { const u = S[0].u + k / seg.len, p = seg.curve.getPointAt(Math.min(1, u)), t = seg.curve.getTangentAt(Math.min(1, u)), sd = new THREE.Vector3(-t.z, 0, t.x).normalize();
        STRIPS.forEach(([a, b]) => seams.push([p.clone().addScaledVector(sd, (a + b) / 2).setY(y1 - .02), b - a + .002, Math.atan2(t.x, t.z)])); } }
      i = j;
    }
  });
  if (seams.length) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .052, .012), seamM, seams.length), dm = new THREE.Object3D();
    seams.forEach(([p, w, a], i) => { dm.position.copy(p); dm.rotation.set(0, a, 0); dm.scale.set(w, 1, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }); scene.add(im); }
  // crossbucks: along each road, every stretch that comes within reach of a train gets one on the right of each approach
  const inPad = q => lots.some(P => { const d = q.clone().sub(P.E), u = d.dot(P.f), v = d.dot(P.l); return u > -.2 && u < PAD_L + .2 && Math.abs(v) < PAD_W / 2 + .2; });
  for (const r of Object.values(ROADS)) {
    let run = null; const runs = [];
    for (let d = 0; d <= r.L + .05; d += .05) { const hot = d <= r.L && trackDist(...(p => [p.x, p.z])(r.curve.getPointAt(Math.min(1, d / r.L)))) < .5;
      if (hot && !run) run = [d, d]; else if (hot) run[1] = d; else if (run) { runs.push(run); run = null; } }
    for (const [d0, d1] of runs) [[d0 - .45, 1], [d1 + .45, -1]].forEach(([d, sg]) => {
      if (d < 0 || d > r.L) return;
      const p = r.curve.getPointAt(d / r.L), rt = r.curve.getTangentAt(d / r.L), rn = new THREE.Vector3(-rt.z, 0, rt.x);
      const at = p.clone().addScaledVector(rn, sg * (RW / 2 + .15));
      if (inPad(at) || trackDist(at.x, at.z) < .55) return;
      const sgn = new THREE.Group(); sgn.position.set(at.x, 0, at.z); sgn.rotation.y = Math.atan2(rt.x, rt.z) + (sg > 0 ? 0 : Math.PI);
      const post = cyl(.022, .62, postM, 6); post.position.y = .31; sgn.add(post);
      [.7, -.7].forEach(a => { const bd = box(.36, .055, .012, xM); bd.position.set(0, .56, .015); bd.rotation.z = a; sgn.add(bd);
        const edge = box(.37, .02, .01, redM); edge.position.set(0, .56, .009); edge.rotation.z = a; sgn.add(edge); });
      scene.add(sgn); });
  }
}
// the fibre line between them follows the railway over both bridges; orange-capped markers show where it runs underground,
// and lights travel along it
const fibrePts = [[31.2, -8.2], [29.4, -4.2], [28.6, -.8], [22.4, -.8], [18.2, -1], [9.2, -1.9], [1.2, -2], [-3.4, 2.7], [-5.2, 2.5], [-6.8, -2.6], [-2, -6.2], [5.7, -11.2], [5.7, -18.8], [-8, -19.5], [-15, -24], [-15, -37.8], [-13.3, -38.6]];
const fibre = new THREE.CurvePath(); for (let i = 1; i < fibrePts.length; i++) fibre.add(new THREE.LineCurve3(v3(fibrePts[i - 1]).setY(.06), v3(fibrePts[i]).setY(.06)));
{ const capM = mat(0xe8762a), postM = mat(0xd9d2c3), L = fibre.getLength(), q = new THREE.Vector3();
  for (let d = 1.2; d < L - .6; d += 2.4) { fibre.getPointAt(d / L, q); if (!onTable(q.x, q.z, .3) || !clearOf(q.x, q.z, .65) || keepOut.some(([a, b, r]) => r > 2.9 && Math.hypot(q.x - a, q.z - b) < r * .8)) continue;
    const p = cyl(.03, .22, postM, 6); p.position.set(q.x, .11, q.z); scene.add(p); const c = cyl(.045, .05, capM, 8); c.position.set(q.x, .24, q.z); scene.add(c); }
  // on the bridges the cable is clipped along the deck edge where you can see it
  [[3, 4], [11, 12]].forEach(([a, b]) => { const seg = new THREE.LineCurve3(v3(fibrePts[a]).setY(.04), v3(fibrePts[b]).setY(.04));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(seg, 20, .03, 6, false), mat(0x1d1f22))); });
}
const fibreLights = [0, .33, .66].map((u, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({color: 0x9fd8ff, transparent: true, opacity: .9})); scene.add(m); return {m, u, dir: i % 2 ? -1 : 1}; });
let dispatchFlash = 0;
const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({color:0x3d7fa6, roughness:.15, metalness:.2}));
pond.rotation.x = -Math.PI/2; pond.scale.set(2, 1.3, 1); pond.position.set(6.5, .015, 0); pond.receiveShadow = true; scene.add(pond);
keepOut.push([6.5, 0, 2.6]);
const STONE_TEXT = ['Found at second 1798231623, beside the bend the inner line had kept since the First Morning.', 'Nine stand. One fell long ago and lies where it fell.', 'The line bends for them. It always will.', 'Charter of Ringhallow, Article 2'];
// the stone circle: grey standing stones round a dolmen, a rope on short posts, and a heritage plaque facing the front
{ const {x, z} = LAYOUT.monument, stoneM = mat(0x8d8f8a, {roughness:.95, flatShading:true}), dark = mat(0x6f716c, {roughness:1, flatShading:true});
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const turf = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28), mat(0x5f8c45, {roughness:1})); turf.rotation.x = -Math.PI / 2; turf.position.y = .012; turf.receiveShadow = true; g.add(turf);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + .2, h = .42 + rnd() * .3, st = box(.17 + rnd() * .06, h, .12, rnd() < .5 ? stoneM : dark);
    st.position.set(Math.cos(a) * .92, h / 2, Math.sin(a) * .92); st.rotation.set((rnd() - .5) * .2, -a, (rnd() - .5) * .25); g.add(st);
  }
  const fallen = box(.5, .12, .16, stoneM); fallen.position.set(.55, .06, .62); fallen.rotation.y = .7; g.add(fallen);   // one stone fell long ago and stays where it lies
  [-.17, .17].forEach(dx => { const up = box(.12, .34, .14, dark); up.position.set(dx, .17, 0); g.add(up); });
  const cap = box(.52, .09, .32, stoneM); cap.position.set(0, .38, 0); cap.rotation.z = .06; g.add(cap);
  const ropeM = mat(0xd7c9a0), postM = mat(0x5a3e2b), R = 1.18;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, p = cyl(.025, .22, postM, 6); p.position.set(Math.cos(a) * R, .11, Math.sin(a) * R); g.add(p);
    const a2 = (i + 1) / 12 * Math.PI * 2, len = 2 * R * Math.sin(Math.PI / 12), rope = box(len, .015, .015, ropeM);
    rope.position.set(Math.cos((a + a2) / 2) * R * Math.cos(Math.PI / 12), .19, Math.sin((a + a2) / 2) * R * Math.cos(Math.PI / 12)); rope.rotation.y = -(a + a2) / 2 + Math.PI / 2; g.add(rope); }
  // a lectern with the heritage plaque, angled up toward the front of the board; tap it to read
  const sp = cyl(.03, .4, postM, 6); sp.position.set(-.7, .2, 1.2); g.add(sp);
  const lect = box(.74, .04, .52, mat(0x3a3f45)); lect.position.set(-.7, .42, 1.2); lect.rotation.x = .55; g.add(lect);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.7, .48), new THREE.MeshBasicMaterial({map: plaqueTexture(['The Ring of Stones', 'older than the felt', STONE_TEXT], 640, 440), color: 0xe8e8e8}));
  face.position.set(-.7, .445, 1.21); face.rotation.x = -Math.PI / 2 + .55; g.add(face);
  face.userData.plaque = {x: x - .7, z: z + 1.25, az: 0, pol: .95, py: .42, r: 1.5}; hitTargets.push(face);
  scene.add(g); keepOut.push([x, z, 1.6]);
}
// the lake on the lake table: a pale shore, deep water, reeds round the edge, a jetty with a rowboat, and a pair of ducks
let lakeWater = null;
{ const {x, z, rx, rz} = LAYOUT.lake;
  const shore = new THREE.Mesh(new THREE.CircleGeometry(1, 56), mat(0xc9b78a, {roughness:1}));
  shore.rotation.x = -Math.PI/2; shore.scale.set(rx + .5, rz + .5, 1); shore.position.set(x, .01, z); shore.receiveShadow = true; scene.add(shore);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 56), new THREE.MeshStandardMaterial({color:0x2f6f9a, roughness:.12, metalness:.25}));
  water.rotation.x = -Math.PI/2; water.scale.set(rx, rz, 1); water.position.set(x, .025, z); water.receiveShadow = true; scene.add(water); lakeWater = water;
  const reedM = mat(0x5f7a34);
  for (let i = 0; i < 80; i++) {
    const a = rnd() * Math.PI * 2; if (a > 1.2 && a < 1.9) continue;   // keep the jetty's side clear
    const k = .92 + rnd() * .16, h = .35 + rnd() * .35, r = cyl(.035, h, reedM, 5);
    r.position.set(x + Math.cos(a) * rx * k, h / 2, z + Math.sin(a) * rz * k); r.rotation.z = (rnd() - .5) * .3; scene.add(r);
  }
  const plank = mat(0x8a6a44);   // jetty out from the Lakeside side, a rowboat tied alongside
  const jetty = box(.7, .08, 1.9, plank); jetty.position.set(x, .12, z + rz - .5); scene.add(jetty);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => { const p = cyl(.05, .3, plank, 6); p.position.set(x + a * .3, .05, z + rz - .5 + b * .85); scene.add(p); });
  const boat = new THREE.Group(), hull = box(.5, .16, 1.1, mat(0xb5462a)); hull.position.y = .1; boat.add(hull);
  const seat = box(.5, .04, .14, plank); seat.position.y = .2; boat.add(seat);
  boat.position.set(x + .75, .02, z + rz - .9); boat.rotation.y = .08; scene.add(boat);
  const duckM = mat(0xf3efe4), beakM = mat(0xe8b23a);
  [[-1.6, -.6, .4], [-1.1, -.9, -.3]].forEach(([dx, dz, ry]) => {
    const d = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), duckM); b.scale.set(1.4, .8, 1); b.position.y = .08; d.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), duckM); h.position.set(.13, .2, 0); d.add(h);
    const bk = box(.07, .025, .04, beakM); bk.position.set(.21, .19, 0); d.add(bk);
    d.position.set(x + dx, .02, z + dz); d.rotation.y = ry; d.userData.duck = {x: x + dx, z: z + dz, ph: rnd() * 6}; scene.add(d); ducks.push(d);
  });
  keepOut.push([x, z, Math.max(rx, rz) + .9]);
}
// stations: a platform and building beside a loop, on the side away from (or toward) the loop's middle
function sign(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = '#f3efe4'; g.fillRect(0, 0, 512, 96);
  g.strokeStyle = '#1d1f22'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88);
  g.fillStyle = '#1d1f22'; g.font = '800 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 52);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// a station's name on its board, clear of everything around it. The camera looks for a place where none of it is covered (signTrouble)
const signBoards = [];
function nameBoard(name, w, h) {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: sign(name)})), back = box(w, h, .03, mat(0x1d1f22)); back.position.z = -.02; b.add(back); signBoards.push(b); return b;
}
const stationViews = [];   // where each station stands, for its portrait view
function makeStation({loop, at, outward, name, roof: roofC, len, sets, depot, island}) {
  const st = new THREE.Group();
  const plat = box(len, .25, 1, mat(0xa59c8f)); plat.position.set(0,.12,0); st.add(plat);
  const hall = box(len * .52, 1.1, .9, mat(0xe9dcc0)); hall.position.set(0,.8,.6); st.add(hall);
  const roof = box(len * .62, .12, 1.4, mat(roofC)); roof.position.set(0,1.41,.45); st.add(roof);
  const board = nameBoard(name, len * .5, len * .094);   // on the edge of the roof, which would hide it from above anywhere further in
  board.position.set(0, 1.4, -.29); board.rotation.y = Math.PI; st.add(board);   // face the track
  [-len*.4, len*.4].forEach(x => { const lp = cyl(.03,.9,mat(0x222222),6); lp.position.set(x,.7,-.25); st.add(lp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07,10,8), new THREE.MeshBasicMaterial({color:0xffd27a})); bulb.position.set(x,1.17,-.25); st.add(bulb); });
  const S = segs[loop], u = nearestU(S.curve, at), p = S.curve.getPointAt(u), tg = S.curve.getTangentAt(u);
  const n = new THREE.Vector3().crossVectors(up, tg).normalize();
  const mp = S.curve.getSpacedPoints(80), mid = mp.reduce((m, q) => m.add(q), new THREE.Vector3()).divideScalar(mp.length);
  if ((n.dot(p.clone().sub(mid)) > 0) !== outward) n.negate();
  st.position.copy(p).addScaledVector(n, 1.1); st.rotation.y = Math.atan2(n.x, n.z);
  stationViews.push({name, x: st.position.x, z: st.position.z, nx: n.x, nz: n.z, tx: tg.x, tz: tg.z});
  keepOut.push([st.position.x, st.position.z, len * .65]);
  const sc = u * S.len + STOP_AHEAD;   // loco halts a little past the middle so the cars line the platform
  const made = [{name, sets, depot: !!depot, seg: loop, s: S.loop ? sc % S.len : Math.min(sc, S.len - .5)}];
  if (island) {   // widen into an island platform that also serves the other loop's track behind the building
    const O = segs[island], uo = nearestU(O.curve, [st.position.x, st.position.z]), po = O.curve.getPointAt(uo);
    const g = Math.hypot(po.x - st.position.x, po.z - st.position.z), far = g - 1.1;
    // the far edge follows its track, as close to it all along as the near one is to its own
    const tracks = Object.values(segs).flatMap(q => q.curve.getSpacedPoints(Math.ceil(q.len * 8))), w = new THREE.Vector3(); st.updateMatrixWorld();
    const edge = x => { let z = .5; while (z < g + 1) { st.localToWorld(w.set(x, 0, z + .02)); if (tracks.some(q => Math.hypot(q.x - w.x, q.z - w.z) < .6)) break; z += .02; } return z; };
    const shape = new THREE.Shape(); shape.moveTo(-len / 2, -.5); for (let i = 0; i <= 16; i++) { const x = len * (i / 16 - .5); shape.lineTo(x, -edge(x)); } shape.lineTo(len / 2, -.5);
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {depth: .25, bevelEnabled: false}), mat(0xa59c8f)); slab.rotation.x = -Math.PI / 2; slab.position.y = -.005; slab.castShadow = slab.receiveShadow = true; st.add(slab);
    const board2 = nameBoard(name, len * .5, len * .094);
    board2.position.set(0, 1.4, 1.19); st.add(board2);   // faces the far track
    [-len*.4, len*.4].forEach(x => { const lp = cyl(.03,.9,mat(0x222222),6); lp.position.set(x,.7,edge(x) - .25); st.add(lp);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07,10,8), new THREE.MeshBasicMaterial({color:0xffd27a})); bulb.position.set(x,1.17,edge(x) - .25); st.add(bulb); });
    const mid2 = st.position.clone().addScaledVector(n, far / 2); keepOut.push([mid2.x, mid2.z, len * .65]);
    // the far stop halts just short of the middle, so a train stops before the switch ahead of it
    made.push({name, depot: false, seg: island, s: (uo * O.len + .3) % O.len});
  }
  scene.add(st);
  return made;
}
const stops = LAYOUT.stations.flatMap(makeStation);
const gateLeaves = []; let gateK = state.park ? 1 : 0;
const chargeRoad = depotRoads[2], charger = {lamp: null};   // Green's road, the outer edge   // the depot gate swings shut while Park all is on
// the store's painted sign: cream lettering on bottle green with a gold rule, a red "Store" badge and its opening second
function storeSign() {
  const W = 1024, H = 192, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f4a36'); g.addColorStop(1, '#143325'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#d9b95e'; x.lineWidth = 8; x.strokeRect(10, 10, W - 20, H - 20); x.lineWidth = 2; x.strokeRect(24, 24, W - 48, H - 48);
  x.fillStyle = '#b5302a'; x.beginPath(); x.roundRect ? x.roundRect(W - 300, 46, 240, 100, 18) : x.rect(W - 300, 46, 240, 100); x.fill();
  x.strokeStyle = '#f3e7c4'; x.lineWidth = 3; x.stroke();
  x.textBaseline = 'middle'; x.fillStyle = 'rgba(0,0,0,.35)'; x.font = '800 96px system-ui, sans-serif'; x.fillText('East End', 66, 103);
  x.fillStyle = '#f3e7c4'; x.fillText('East End', 60, 97);
  x.textAlign = 'center'; x.font = 'italic 800 58px system-ui, sans-serif'; x.fillText('Store', W - 180, 92);
  x.font = '500 20px system-ui, sans-serif'; x.fillStyle = '#d9b95e'; x.fillText('since 1798232890', W - 180, 128);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
// the East End Store: a long low shop inside the balloon, its glass front and awning facing East End's platform,
// a loading dock and a delivery van round the back toward the depot
{ const {x, z} = LAYOUT.store, g = new THREE.Group(); g.position.set(x, 0, z);
  const body = box(3.4, 1, 2.2, mat(0xd9d2c3)); body.position.y = .5; g.add(body);
  const roofS = box(3.6, .1, 2.4, mat(0x4a4f55)); roofS.position.y = 1.05; g.add(roofS);
  const glass = box(.05, .5, 1.8, mat(0x24425e, {roughness:.2, metalness:.3})); glass.position.set(1.71, .38, 0); g.add(glass);
  const door = box(.06, .55, .5, mat(0x18222c)); door.position.set(1.72, .28, 0); g.add(door);
  const awn = box(.5, .05, 2.1, mat(0xc8312b)); awn.position.set(1.95, .78, 0); awn.rotation.z = -.15; g.add(awn);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .45), new THREE.MeshBasicMaterial({map: storeSign()})); sg.position.set(1.73, 1.32, 0); sg.rotation.y = Math.PI / 2; g.add(sg);
  const sgBack = box(.05, .5, 2.5, mat(0x23272d)); sgBack.position.set(1.7, 1.32, 0); g.add(sgBack);
  const dock = box(.6, .35, 1.2, mat(0x8a8378)); dock.position.set(-1.95, .17, -.3); g.add(dock);
  scene.add(g); keepOut.push([x, z, 2.6]);
}
// two heritage plaques beside the East End Store's front: the Charter and the short history. Tap one to come close and read it.
const PLAQUES = [['The Charter of Ringhallow', 'set down at second 1798235848', ["1  The town is the land on the three boards.", "2  The Stones come first. The line bends for them, as it always has.", "3  The lines are common. Each bridge, and all beyond it, holds one train at a time.", "4  The Signal Box keeps the switches; the Thinking Houses may set them. Any hand may hold one, and the Box yields.", "5  The works train tends the track where it is worst, and may rest when the town is in good repair.", "6  Every passenger is set down at every station passed, even on the way home.", "7  Every train has a home road. Green's has the charger.", "8  The Lake shall not be warmed.", "9  The Depot Hall's heat goes to warm the Store.", "10  The East End Store keeps everything, this Charter too.", "11  At second 1800000000 the town marks the Great Round Number."]], ['How Ringhallow Was Made', 'as the old ones tell it', ["1796791597  The first rail. The Record begins.", "+12241 s  The First Morning: two loops, the stations, the red bridge, a second train. The inner line bends round bare felt, and no one knows why.", "1387362 s  The Long Stillness. The trains run; nothing changes.", "1798194155  The depot, where the trains sleep.", "1798206182  Red and Green meet at Hillside. Green takes the wire.", "1798219874  The Signal Box is raised.", "1798230146  The Lake Board, and Lakeside. Ducks arrive.", "1798231623  The stones are found. The bend was for them all along.", "1798232890  The East End Store opens.", "1798235848  The Thinking Houses. This Charter.", "1800000000  The Great Round Number."]]];
function plaqueTexture([title, sub, lines], W = 640, H = 880) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#23402f'; x.fillRect(0, 0, W, H); x.strokeStyle = '#c9b77a'; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28); x.lineWidth = 2; x.strokeRect(30, 30, W - 60, H - 60);
  x.fillStyle = '#efe6c8'; x.textAlign = 'center'; x.font = '800 34px system-ui, sans-serif'; x.fillText(title, W / 2, 92);
  x.font = 'italic 500 20px system-ui, sans-serif'; x.fillStyle = '#c9b77a'; x.fillText(sub, W / 2, 126);
  x.textAlign = 'left'; x.fillStyle = '#efe6c8'; x.font = '500 21px system-ui, sans-serif';
  let y = 176; const maxW = W - 120;
  for (const line of lines) {
    const words = line.split(' '); let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW) { x.fillText(cur, 60, y); y += 28; cur = '   ' + w; } else cur = t; }
    x.fillText(cur, 60, y); y += 38;
  }
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; return tex;
}
const plaqueMeshes = [];
{ const {x, z} = LAYOUT.store, postM = mat(0x3a3f45);
  PLAQUES.forEach((pq, i) => {
    const px = x + 2.35, pz = z - 1.75 - i * 1.15, g = new THREE.Group(); g.position.set(px, 0, pz);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.375), new THREE.MeshBasicMaterial({map: plaqueTexture(pq), color: 0xe8e8e8}));
    board.position.set(.03, 1.05, 0); board.rotation.y = Math.PI / 2; g.add(board);
    const backing = box(.05, 1.42, 1.05, mat(0x5a4a2a)); backing.position.set(0, 1.05, 0); g.add(backing);
    [-.4, .4].forEach(dz => { const p = cyl(.04, .4, postM, 6); p.position.set(0, .2, dz); g.add(p); });
    board.userData.plaque = {x: px, z: pz}; hitTargets.push(board); plaqueMeshes.push(board);
    scene.add(g);
  });
  keepOut.push([x + 2.35, z - 2.3, 1.4]);
}
// the depot: a stop on each road under an open engine shed
{ const {x, z, w, d} = D.shed, shed = new THREE.Group(), postM = mat(0x3a3f45), roofM = mat(D.roof);
  { const nx = x - 40.25, nz = z, l = Math.hypot(nx, nz) || 1; stationViews.push({name: 'Depot', x, z, nx: nx / l, nz: nz / l, tx: -nz / l, tz: nx / l}); }
  // each road's stopping place is just inside the end the trains leave by, so the longest train stands wholly under the roof
  depotRoads.forEach(r => { const S = segs[r.id], u = nearestU(S.curve, [x - w / 2 + .6 + (r.road - 1) * D.spacing, z + d / 2 - 1.4]);
    stops.push({name: D.name, depot: true, seg: r.id, s: u * S.len}); });
  // a charging post on the outside of the edge road, just past the shed wall, with its cable over to the loco's stopping place
  { const st = stops.find(q => q.seg === chargeRoad.id), S = segs[chargeRoad.id], p = S.curve.getPointAt(st.s / S.len), tg = S.curve.getTangentAt(st.s / S.len);
    const out = new THREE.Vector3().crossVectors(up, tg).normalize(); if (out.x < 0) out.negate();
    const at = p.clone().addScaledVector(tg, -.55), base = at.clone().addScaledVector(out, .95);
    const cab = box(.32, .72, .42, mat(0x2f4a3a)); cab.position.set(base.x, .36, base.z); cab.rotation.y = Math.atan2(tg.x, tg.z); scene.add(cab);
    const lampM = new THREE.MeshBasicMaterial({color: 0x333333}), lamp = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), lampM); lamp.position.set(base.x, .8, base.z); scene.add(lamp);
    const mast = cyl(.03, 1.5, mat(0x6d7178, {metalness:.5, roughness:.5}), 8); mast.position.set(base.x, .75, base.z); scene.add(mast);
    const reach = base.distanceTo(at), arm = box(reach, .035, .035, mat(0x1d1f22)); arm.position.set((base.x + at.x) / 2, 1.5, (base.z + at.z) / 2); arm.rotation.y = Math.atan2(-(at.z - base.z), at.x - base.x); scene.add(arm);
    const drop = box(.03, .55, .03, mat(0x1d1f22)); drop.position.set(at.x, 1.25, at.z); scene.add(drop);
    charger.lamp = lampM; }
  for (const px of [-w / 2, w / 2]) for (const pz of [-d / 2, 0, d / 2]) { const p = cyl(.06, 1.8, postM, 8); p.position.set(px, .9, pz); shed.add(p); }
  const roof = box(w + .5, .12, d + .5, roofM); roof.position.y = 1.86; shed.add(roof);
  const ridge = box(.18, .3, d + .5, roofM); ridge.position.y = 2.05; shed.add(ridge);
  const board = nameBoard(D.name, 2.2, .41);
  board.position.set(-w / 2 - .27, 1.6, 0); board.rotation.y = -Math.PI / 2; shed.add(board);   // faces the balloon
  // two gate leaves across the end the trains leave by, hinged on the corner posts; open, they fold back along the sides
  [-1, 1].forEach(sg => {
    const hinge = new THREE.Group(), L = w / 2 - .05, gm = mat(0xe9dcc0);
    hinge.position.set(sg * w / 2, 0, d / 2);
    [.35, 1.05].forEach(y => { const r = box(L, .08, .06, gm); r.position.set(-sg * L / 2, y, 0); hinge.add(r); });
    const stile = box(.08, .85, .06, gm); stile.position.set(-sg * (L - .04), .7, 0); hinge.add(stile);
    const dg = box(Math.hypot(L, .7), .06, .05, gm); dg.position.set(-sg * L / 2, .7, 0); dg.rotation.z = sg * Math.atan2(.7, L); hinge.add(dg);
    hinge.userData.open = sg < 0 ? -Math.PI / 2 : Math.PI / 2; hinge.rotation.y = hinge.userData.open;
    shed.add(hinge); gateLeaves.push(hinge);
  });
  shed.position.set(x, 0, z); scene.add(shed);
  for (const pz of [-d / 3, 0, d / 3]) keepOut.push([x, z + pz, w * .75 + .6]);
}
// overhead line over the inner loop: masts on the inside of the loop, arms reaching over, a zigzag contact wire
{ const S = segs.inner, mp = S.curve.getSpacedPoints(80), mid = mp.reduce((m, q) => m.add(q), new THREE.Vector3()).divideScalar(mp.length);
  const mastM = mat(0x6d7178, {metalness:.5, roughness:.5}), WH = 1.75, n = Math.round(S.len / 2.6), wire = [];
  for (let i = 0; i < n; i++) {
    const u = i / n, p = S.curve.getPointAt(u), tg = S.curve.getTangentAt(u);
    const side = new THREE.Vector3().crossVectors(up, tg).normalize();
    if (side.dot(mid.clone().sub(p)) < 0) side.negate();
    const base = p.clone().addScaledVector(side, .78);
    obstacles.push([base.x, base.z]);
    const pole = cyl(.045, WH + .2, mastM, 8); pole.position.set(base.x, (WH + .2) / 2, base.z); scene.add(pole);
    const arm = box(.85, .05, .05, mastM); arm.position.copy(p).addScaledVector(side, .36).setY(WH + .08); arm.rotation.y = Math.atan2(-side.z, side.x); scene.add(arm);
    const drop = box(.03, .1, .03, mastM); drop.position.copy(p).addScaledVector(side, (i % 2 ? .09 : -.09)).setY(WH + .03); scene.add(drop);
    keepOut.push([base.x, base.z, .5]);
  }
  // the wire follows the track closely (stagger eases from mast to mast), so a pantograph head never runs off it on the curves
  const SUB = 8;
  for (let j = 0; j < n * SUB; j++) {
    const u = j / (n * SUB), i = Math.floor(j / SUB), f = (j % SUB) / SUB;
    const sA = i % 2 ? .09 : -.09, sB = ((i + 1) % n) % 2 ? .09 : -.09;
    const p = S.curve.getPointAt(u), tg = S.curve.getTangentAt(u);
    const side = new THREE.Vector3().crossVectors(up, tg).normalize();
    if (side.dot(mid.clone().sub(p)) < 0) side.negate();
    wire.push(p.addScaledVector(side, sA + (sB - sA) * f).setY(WH));
  }
  const cw = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire, true), n * SUB * 2, .018, 4, true), new THREE.MeshBasicMaterial({color:0x2a2c30}));
  scene.add(cw);
}
