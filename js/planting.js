// Planting shared by the meadows and the lineside verges.
'use strict';

// ---------- planting: shared by the meadows here and the lineside verges further down ----------
// clover, bee balm, aster, coneflower, goldenrod and milkweed, with low green tufts between them
const FLOWERS = [0xf3efe4, 0xc8312b, 0x8a6fd1, 0xd9608f, 0xe8c22a, 0xc98bb0], GOLDENROD = 4;
const roadPts = [], laterRoadPts = []; for (const r of Object.values(ROADS)) for (let d = 0; d <= r.L; d += .1) (r.later ? laterRoadPts : roadPts).push(r.curve.getPointAt(d / r.L));
const nearRoad = (x, z, m) => roadPts.some(p => Math.abs(p.x - x) < m && Math.abs(p.z - z) < m && Math.hypot(p.x - x, p.z - z) < m);
const onPad = (x, z) => Math.hypot(x - PADS.hill.turn[0], z - PADS.hill.turn[1]) < .75 || lots.some(P => { const dx = x - P.E.x, dz = z - P.E.z, u = dx * P.f.x + dz * P.f.z, v = dx * P.l.x + dz * P.l.z; return u > -.15 && u < PAD_L + .15 && Math.abs(v) < PAD_W / 2 + .15; });
// where a plant may stand: on a table, clear of rails, roads, car parks, posts and stations
const plantable = (x, z) => onTable(x, z, .3) && trackDist(x, z) > .65 && !nearRoad(x, z, RW / 2 + .08) && !onPad(x, z)
  && obstacles.every(([a, b]) => Math.hypot(a - x, b - z) > .16) && stationViews.every(s => Math.hypot(s.x - x, s.z - z) > 2.3);
// a plant is {x, y, z, h, s, col, rx, ry, rz}; each kind draws as one instanced mesh. `up` is how far it has grown (0 to 1), `open` how far its flower has opened
const plantPose = new THREE.Object3D(), plantCol = new THREE.Color();
const PLANTS = {
  stem: {geo: new THREE.CylinderGeometry(.006, .008, 1, 3, 1, true), m: mat(0x4f7a32), pose: (p, up) => { plantPose.position.set(p.x, p.y + p.h * up / 2, p.z); plantPose.scale.set(Math.min(1, up * 4), p.h * up, Math.min(1, up * 4)); }},
  tuft: {geo: new THREE.ConeGeometry(.045, .08, 5, 1, true), m: mat(0x4a7a34, {flatShading: true}), pose: (p, up) => { plantPose.position.set(p.x, p.y + .03 * p.s * up, p.z); plantPose.scale.setScalar(p.s * up); }},
  head: {geo: new THREE.IcosahedronGeometry(.032, 0), m: mat(0xffffff, {roughness: .8}), pose: (p, up, open) => { plantPose.position.set(p.x, p.y + p.h * up, p.z); plantPose.scale.set(p.s * open, p.s * .8 * open, p.s * open); }}
};
function posePlant(im, kind, p, i, up, open) { plantPose.rotation.set(p.rx, p.ry, p.rz); PLANTS[kind].pose(p, up, open); plantPose.updateMatrix(); im.setMatrixAt(i, plantPose.matrix); }
function plantMesh(kind, list, up = 1, open = 1) {
  const im = new THREE.InstancedMesh(PLANTS[kind].geo, PLANTS[kind].m, list.length);
  list.forEach((p, i) => { posePlant(im, kind, p, i, up, open); if (kind === 'head') im.setColorAt(i, plantCol.setHex(p.col)); });
  im.receiveShadow = true; scene.add(im); return im;
}
const patches = [];   // every meadow patch, [x, z, radius]: the verges leave these alone
// wild pollinator meadows in the places the town leaves alone: round the Stones, inside the road wye, on the hill over the
// Hill House, along the lake shore by Lakeside, and between the Grove Pods. Flowers grow in patches of one kind, as they do
// in a real meadow
{ const PODS = [-16.2, -14.3, -12.4, -10.5].map((x, i) => [x, -39.4 + (i % 2) * .5]);
  const VENTS = [[-6.9, -.3], [-5.3, .35], [-6.2, .75], [-5.6, -.65]];
  const {x: lx, z: lz, rx, rz} = LAYOUT.lake, lakeside = stationViews.find(s => s.name === 'Lakeside'), aS = Math.atan2((lakeside.z - lz) / rz, (lakeside.x - lx) / rx);
  // each place: how many patches, how many flowers per patch, a way to pick a patch centre, and its own rule for where flowers may stand
  const PLACES = [
    {n: 26, per: 24, spread: .4, pick: () => { const a = rnd() * Math.PI * 2, r = 1.45 + rnd() * 1.9; return [Math.cos(a) * r, 3.3 + Math.sin(a) * r]; },
      ok: (x, z) => Math.hypot(x, z - 3.3) > 1.32 && Math.hypot(x + .7, z - 4.5) > .5},   // round the Stones, outside the rope, clear of the lectern
    {n: 8, per: 20, spread: .32, pick: () => { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return [-17.3 + 2.1 * u, -8.4 - 2.15 * u - 3.3 * v]; }, ok: () => true},   // inside the road wye
    {n: 20, per: 22, spread: .36, pick: () => { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); return [-6 + Math.cos(a) * r * 2.5, Math.sin(a) * r * 1.85]; },
      ok: (x, z) => hillY(x, z) > .06 && VENTS.every(([a, b]) => Math.hypot(a - x, b - z) > .3) && !(z > 1.45 && Math.abs(x + 6) < .9), hill: true},   // the hill, between the vents
    {n: 20, per: 20, spread: .36, pick: () => { const a = aS + (rnd() - .5) * 3.4, d = .6 + rnd() * .9; return [lx + Math.cos(a) * (rx + d), lz + Math.sin(a) * (rz + d)]; },
      ok: (x, z) => ((x - lx) / (rx + .5)) ** 2 + ((z - lz) / (rz + .5)) ** 2 > 1.02},   // the lake shore on the Lakeside side, beyond the sand
    {n: 16, per: 20, spread: .34, pick: () => [-16.9 + rnd() * 7.1, -40.3 + rnd() * 2.3],
      ok: (x, z) => PODS.every(([a, b]) => Math.abs(a - x) > .82 || Math.abs(b - z) > .56)}   // between and behind the Grove Pods
  ];
  const heads = [], stems = [], tufts = [];
  for (const P of PLACES) for (let i = 0, tries = 0; i < P.n && tries < P.n * 5; tries++) {   // keep picking until the place has its patches
    const [cx, cz] = P.pick(), kind = Math.floor(rnd() * FLOWERS.length), col = FLOWERS[kind];
    if (!plantable(cx, cz) || !P.ok(cx, cz)) continue;
    i++;
    patches.push([cx, cz, P.spread]); keepOut.push([cx, cz, P.spread + .5]);   // no tree grows in a meadow
    for (let k = 0; k < P.per; k++) {
      const a = rnd() * Math.PI * 2, r = P.spread * Math.sqrt(rnd()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (!plantable(x, z) || !P.ok(x, z)) continue;
      const y0 = P.hill ? Math.max(0, hillY(x, z)) - .01 : 0, h = .06 + rnd() * .09;
      if (rnd() < .3) { tufts.push({x, y: y0, z, s: .7 + rnd() * .7}); continue; }
      stems.push({x, y: y0, z, h}); heads.push({x, y: y0, z, h, col: rnd() < .15 ? FLOWERS[Math.floor(rnd() * FLOWERS.length)] : col, s: kind === GOLDENROD ? 1.35 : 1});   // goldenrod heads are larger plumes
    }
  }
  for (const p of stems) Object.assign(p, {rx: (rnd() - .5) * .2, ry: 0, rz: (rnd() - .5) * .2});
  for (const p of tufts) Object.assign(p, {rx: 0, ry: rnd() * 3, rz: 0});
  for (const p of heads) Object.assign(p, {rx: rnd() * 3, ry: rnd() * 3, rz: 0});
  plantMesh('stem', stems); plantMesh('tuft', tufts); plantMesh('head', heads);
}
const leaf = [0x2f5e2c, 0x3c7334, 0x25502a].map(c => mat(c, {flatShading:true})), trunk = mat(0x6b4a2f);
const treeFits = (x, z) => onTable(x, z) && clearOf(x, z, 1.35) && !keepOut.some(([a,b,r]) => Math.hypot(x-a, z-b) < r);
const plantTree = (x, z, h, n) => { const g = new THREE.Group();
  const tr = cyl(.07, h*.4, trunk, 6); tr.position.y = h*.2; g.add(tr);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(h*.38, h, 7), leaf[n % 3]); cone.position.y = h*.9; cone.castShadow = true; g.add(cone);
  g.position.set(x, 0, z); scene.add(g); };
let eastTry = 0, eastLost = 0;
for (let n = 0, tries = 0; n < LAYOUT.trees && tries < 1500; tries++) {
  const r0 = rnd(), tb = LAYOUT.tables[r0 < .45 ? 0 : r0 < .65 ? 1 : 2], x = tb.cx + (rnd() - .5) * (tb.w - 1.6), z = tb.cz + (rnd() - .5) * (tb.d - 1.6);
  const fits = treeFits(x, z), east = tb === LAYOUT.tables[1] && eastTry < LAYOUT.eastTreeRecord.length;
  if (!(east ? LAYOUT.eastTreeRecord[eastTry++] === '1' : fits)) continue;
  const h = .7 + rnd()*1.1;
  if (fits) plantTree(x, z, h, n); else eastLost++;   // on the east table a tree the new track is in the way of is planted again below
  n++;
}
{ let es = 20261229; const ernd = () => (es = es * 16807 % 2147483647) / 2147483647, tb = LAYOUT.tables[1];   // its own numbers, so nothing else moves
  for (let tries = 0; eastLost > 0 && tries < 400; tries++) { const x = tb.cx + (ernd() - .5) * (tb.w - 1.6), z = tb.cz + (ernd() - .5) * (tb.d - 1.6), h = .7 + ernd() * 1.1;
    if (treeFits(x, z)) { plantTree(x, z, h, eastLost); eastLost--; } } }
