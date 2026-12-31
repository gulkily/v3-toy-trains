// Homes for the town's people.
'use strict';

// ---------- homes for the town's people: their spaces, no figures ----------
// the same piece many times over, drawn as one: `at` lists [x, y, z, turn] within the group g
const many = (g, geo, m, at, shadow) => { const im = new THREE.InstancedMesh(geo, m, at.length), o = new THREE.Object3D();
  at.forEach(([x, y, z, ry = 0], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = !!shadow; im.receiveShadow = true; g.add(im); return im; };
const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), glassM = mat(0x24425e, {roughness: .2, metalness: .3}), trimM = mat(0xf3efe4), roofM = mat(0x4a4f55), ironM = mat(0x2a2e33);
const bench = (g, x, z, ry = 0) => { const b = new THREE.Group(); put(g, b, x, 0, z, 0, ry); put(b, box(.46, .025, .13, woodM), 0, .13, 0); put(b, box(.46, .09, .02, woodM), 0, .22, -.07, -.15); [-.17, .17].forEach(dx => put(b, box(.025, .13, .12, ironM), dx, .065, 0)); };
{ // the Apartments: four floors of brick, balconies on the front, the washing out on the roof
  const W = 2.8, D = 1.7, F = .5, top = F * 4, g = homeAt(29.75, 5.45), brickM = mat(0xb06a4c), paveM = mat(0xb9b4a6, {roughness: 1});
  put(g, box(W, top, D, brickM), 0, top / 2, 0); put(g, box(W + .04, .12, D + .04, stoneM), 0, .06, 0);
  many(g, slab(W + .05, .035, D + .05), trimM, [1, 2, 3].map(f => [0, f * F, 0]));
  put(g, box(W + .1, .06, D + .1, roofM), 0, top + .03, 0);
  many(g, slab(W + .1, .1, .05), trimM, [-1, 1].map(k => [0, top + .1, k * (D / 2 + .025)])); many(g, slab(.05, .1, D + .1), trimM, [-1, 1].map(k => [k * (W / 2 + .025), top + .1, 0]));
  const cols = [-1.1, -.55, 0, .55, 1.1], front = D / 2, win = [], bal = [], rail = [], post = [];
  for (let f = 0; f < 4; f++) { const y = f * F + .28;
    for (const x of cols) { if (f || x) win.push([x, y, front]); win.push([x, y, -front, Math.PI]); if (f && (x === -.55 || x === .55)) { const by = f * F + .03; bal.push([x, by, front + .14]); rail.push([x, by + .19, front + .27]); for (let k = -3; k <= 3; k++) post.push([x + k * .07, by + .1, front + .27]); [-1, 1].forEach(sg => post.push([x + sg * .21, by + .1, front + .14])); } }
    [-.4, .4].forEach(z => [-1, 1].forEach(k => win.push([k * W / 2, y, z, k * Math.PI / 2]))); }
  many(g, slab(.27, .31, .03), trimM, win); many(g, slab(.21, .25, .045), glassM, win);
  many(g, slab(.46, .03, .28), stoneM, bal, true); many(g, slab(.46, .02, .02), ironM, rail); many(g, slab(.012, .19, .012), ironM, post);
  put(g, box(.3, .38, .05, mat(0x2f5a4a)), 0, .2, front + .01); put(g, box(.5, .03, .24, roofM), 0, .45, front + .12);
  // on the roof: the stair head, two vents, and a line of washing
  put(g, box(.5, .32, .45, brickM), -.95, top + .22, -.4); put(g, box(.56, .03, .51, roofM), -.95, top + .395, -.4); [-.35, -.1].forEach(x => put(g, cyl(.05, .18, stoneM, 8), x, top + .15, -.55));
  [-.1, 1.2].forEach(x => put(g, cyl(.014, .4, ironM, 6), x, top + .26, .25)); put(g, box(1.3, .008, .008, trimM), .55, top + .44, .25);
  [[0x5b8fb9, .16, .2], [0xf3efe4, .24, .26], [0xd9608f, .13, .16], [0xe8c22a, .16, .2], [0xf3efe4, .24, .26]].forEach(([c, w, h], i) => put(g, box(w, h, .012, mat(c)), .06 + i * .25, top + .435 - h / 2, .25, .06 * (i % 2 ? 1 : -1)));
  // out front: a paved path to the road, a bench, and bicycles against the wall
  put(g, box(.34, .02, .5, paveM), 0, .012, front + .25); put(g, box(2.06, .02, .26, paveM), .86, .012, front + .5);
  bench(g, -.62, front + .52);
  [[-1.2, 0xc8312b], [-1.02, 0x35577a]].forEach(([x, c]) => { const b = new THREE.Group(), m = mat(c); put(g, b, x, 0, front + .32, 0, Math.PI / 2 - .12, 0); b.rotation.x = .12;
    [-.13, .13].forEach(dx => put(b, new THREE.Mesh(new THREE.TorusGeometry(.075, .009, 5, 16), ironM), dx, .085, 0));
    put(b, box(.17, .014, .014, m), .02, .17, 0); put(b, box(.14, .014, .014, m), -.05, .125, 0, 0, 0, -.6); put(b, box(.13, .014, .014, m), .05, .125, 0, 0, 0, .8); put(b, box(.014, .12, .014, m), .115, .15, 0, 0, 0, .2); put(b, box(.014, .014, .13, ironM), .1, .215, 0); put(b, box(.07, .018, .035, ironM), -.075, .2, 0); });
}
{ // the Emergency Office: one low building for all of them, with two bays onto the forecourt and a siren on the roof
  const g = homeAt(33.25, 5.5), front = .75, redM = mat(0xb5302a);
  put(g, box(2, .8, 1.5, mat(0xe4e2dc)), 0, .4, 0); put(g, box(2.1, .07, 1.6, roofM), 0, .83, 0); put(g, box(2.02, .1, 1.52, redM), 0, .06, 0);
  const bays = [-.62, .08]; many(g, slab(.62, .5, .03), trimM, bays.map(x => [x, .25, front])); many(g, slab(.55, .46, .045), redM, bays.map(x => [x, .23, front]));
  many(g, slab(.55, .012, .05), mat(0x7a1f1b), bays.flatMap(x => [.1, .2, .3].map(y => [x, y, front]))); many(g, slab(.1, .06, .05), glassM, bays.flatMap(x => [-.17, 0, .17].map(dx => [x + dx, .38, front])));
  put(g, box(.24, .42, .04, mat(0x35577a)), .68, .22, front); put(g, box(.36, .03, .18, roofM), .68, .47, front + .08);
  const wins = [[-.55, .42, -front, Math.PI], [0, .42, -front, Math.PI], [.55, .42, -front, Math.PI], [1, .42, .25, Math.PI / 2], [1, .42, -.3, Math.PI / 2], [-1, .42, 0, -Math.PI / 2]];
  many(g, slab(.34, .28, .03), trimM, wins); many(g, slab(.28, .22, .045), glassM, wins);
  put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.28, .24), new THREE.MeshBasicMaterial({map: sign('Emergency')})), -.27, .655, front + .012);
  put(g, cyl(.022, .55, ironM, 6), .75, 1.12, -.45); [0, Math.PI].forEach(a => { const h = new THREE.Mesh(new THREE.ConeGeometry(.07, .15, 10), redM); put(g, h, .75 + Math.cos(a) * .08, 1.36, -.45, 0, 0, a ? -Math.PI / 2 : Math.PI / 2); });
  put(g, box(.4, .16, .3, mat(0xb8bcc2)), -.5, .94, -.3);
}

{ // the Ranger's Cabin: logs, a stone chimney and a porch, in a clearing in the Lake Board woods
  const W = 1.4, D = .95, H = .5, g = homeAt(-11.2, -26.45, .55), front = D / 2, logM = mat(0x8a5f3c), rf = mat(0x3f5a45);
  put(g, box(W + .2, .06, D + .62, stoneM), 0, .03, .2); put(g, box(W - .04, H, D - .04, darkWoodM), 0, .06 + H / 2, 0);
  const lx = new THREE.CylinderGeometry(.052, .052, W + .16, 8).rotateZ(Math.PI / 2), lz = new THREE.CylinderGeometry(.052, .052, D + .16, 8).rotateX(Math.PI / 2), rows = [0, 1, 2, 3, 4];
  many(g, lx, logM, rows.flatMap(i => [-front, front].map(z => [0, .11 + i * .1, z])), true); many(g, lz, logM, rows.flatMap(i => [-W / 2, W / 2].map(x => [x, .11 + i * .1, 0])), true);
  // the roof runs on over the porch at the front
  const gable = new THREE.Shape([[-front - .02, 0], [front + .02, 0], [0, .36]].map(([a, b]) => new THREE.Vector2(a, b))), gg = new THREE.ExtrudeGeometry(gable, {depth: W, bevelEnabled: false}); gg.rotateY(-Math.PI / 2); gg.translate(W / 2, .56, 0); put(g, new THREE.Mesh(gg, logM), 0, 0, 0);
  const a = Math.atan2(.36, front); put(g, box(W + .34, .04, .74, rf), 0, .76, -.275, -a); put(g, box(W + .34, .04, .74, rf), 0, .76, .275, a); put(g, box(W + .34, .035, .5, rf), 0, .545, .78, .2); put(g, box(W + .34, .05, .07, darkWoodM), 0, .945, 0);
  many(g, new THREE.CylinderGeometry(.025, .025, .46, 6), darkWoodM, [-.68, -.24, .24, .68].map(x => [x, .28, .95]), true); [-.46, .46].forEach(x => put(g, box(.42, .025, .025, woodM), x, .25, .95));
  put(g, box(.26, .4, .04, mat(0x2f5a4a)), 0, .26, front + .045); many(g, slab(.28, .24, .03), trimM, [[-.42, .33, front + .045], [.42, .33, front + .045], [-W / 2 - .05, .33, 0, Math.PI / 2]]); many(g, slab(.22, .18, .045), glassM, [[-.42, .33, front + .045], [.42, .33, front + .045], [-W / 2 - .05, .33, 0, Math.PI / 2]]);
  bench(g, .45, .62); put(g, box(.26, 1.1, .3, stoneM), W / 2 + .16, .55, 0); put(g, box(.32, .06, .36, mat(0x8d8a80, {flatShading: true})), W / 2 + .16, 1.12, 0);
  // the woodpile: split logs, end on, between two stakes
  const pile = [], ends = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7 - (r % 2); c++) { const z = -.33 + c * .1 + (r % 2) * .05, y = .055 + r * .088; pile.push([-1.02, y, z]); ends.push([-1.182, y, z, -Math.PI / 2]); }
  many(g, new THREE.CylinderGeometry(.05, .05, .32, 7).rotateZ(Math.PI / 2), darkWoodM, pile, true); many(g, new THREE.CircleGeometry(.042, 7), mat(0xc9a877), ends); [-.42, .42].forEach(z => put(g, box(.03, .46, .03, woodM), -1.02, .23, z));
}

// picnic tables on the grass between the East End Store and the station. The strip along the Store's walls stays clear, for the weekly standup's long table
for (const [x, z, a] of [[39.2, .15, .25], [41.7, .1, -.2], [39.1, 1.75, -.5], [42.1, 1.75, .45]]) { const g = homeAt(x, z, a);
  many(g, slab(.78, .025, .095), woodM, [-.105, 0, .105].map(dz => [0, .3, dz]), true); many(g, slab(.78, .025, .12), woodM, [-.31, .31].map(dz => [0, .17, dz]), true);
  [-.27, .27].forEach(dx => { put(g, box(.035, .025, .66, darkWoodM), dx, .15, 0); [-1, 1].forEach(sg => put(g, box(.035, .35, .035, darkWoodM), dx, .15, sg * .15, -sg * .5)); }); }

{ // the Church, on the lawn by the East End Store: a bell tower with a spire, and an eight-sided hall under a dome, for everyone. It carries no symbol of any faith
  const g = homeAt(...CHURCH), wallM = mat(0xf7f3e8, {emissive: 0x35332c}), rf = mat(0x47525c), copper = mat(0x5fa58c, {roughness: .55, metalness: .15}), gold = mat(0xd9aa3c, {roughness: .3, metalness: .6}), doorM = mat(0x7d3b2b);
  const arch = (w, h, d) => { const q = new THREE.Shape(); q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.lineTo(w / 2, h - w / 2); q.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); q.lineTo(-w / 2, 0); return new THREE.ExtrudeGeometry(q, {depth: d, bevelEnabled: false, curveSegments: 8}); };
  const GLASS = [0xc8452f, 0xe08a2e, 0xe3c23a, 0x4f9a4a, 0x2f8f94, 0x3b66b0, 0x5a4aa0, 0xa8477e].map(c => mat(c, {roughness: .25, emissive: c, emissiveIntensity: .18}));
  // the hall: side 0 faces the front, where the porch is; the other seven each have a window in their own color and a small round one over it
  const A = .86, H = .92, base = .1, R = A / Math.cos(Math.PI / 8), eight = (r, r2, h, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, 8, 1).rotateY(Math.PI / 8), m); q.castShadow = q.receiveShadow = true; return q; };
  const at = (i, x, y, d) => { const a = i * Math.PI / 4; return [d * Math.sin(a) + x * Math.cos(a), y, d * Math.cos(a) - x * Math.sin(a), a]; };
  put(g, eight(R + .1, R + .1, base, stoneM), 0, base / 2, 0); put(g, eight(R, R, H, wallM), 0, base + H / 2, 0); put(g, eight(R + .09, R + .09, .07, trimM), 0, base + H + .035, 0);
  const sides = [1, 2, 3, 4, 5, 6, 7]; many(g, arch(.36, .56, .02), trimM, sides.map(i => at(i, 0, base + .1, A)));
  const disc = (r, d, m) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 24).rotateX(Math.PI / 2), m);
  sides.forEach(i => { many(g, arch(.27, .47, .035), GLASS[i], [at(i, 0, base + .145, A)]); const [x, y, z, a] = at(i, 0, base + .79, A);
    put(g, disc(.1, .03, trimM), x, y, z, 0, a); put(g, disc(.068, .05, GLASS[(i + 4) % 8]), x, y, z, 0, a); });
  put(g, eight(.7, .84, .1, rf), 0, base + H + .12, 0); const drum = cyl(.6, .16, wallM, 32); put(g, drum, 0, base + H + .25, 0); many(g, slab(.1, .1, .02), glassM, Array.from({length: 16}, (_, i) => { const a = i * Math.PI / 8; return [.6 * Math.sin(a), base + H + .25, .6 * Math.cos(a), a]; }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.65, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), copper); dome.scale.y = .92; dome.castShadow = true; put(g, dome, 0, base + H + .33, 0); put(g, cyl(.67, .03, trimM, 32), 0, base + H + .335, 0);
  put(g, cyl(.03, .12, gold, 10), 0, base + H + .97, 0); put(g, new THREE.Mesh(new THREE.SphereGeometry(.065, 14, 10), gold), 0, base + H + 1.06, 0);

  // the porch: a gable with a rose window over the door
  const pw = .74, pd = .5, ph = .74, rise = .42, front = A + pd - .06; put(g, box(pw + .12, base, pd + .1, stoneM), 0, base / 2, front - pd / 2); put(g, box(.6, .05, .2, stoneM), 0, .025, front + .14);
  put(g, box(pw, ph, pd, wallM), 0, base + ph / 2, front - pd / 2); const gable = new THREE.ExtrudeGeometry(new THREE.Shape([[-pw / 2, 0], [pw / 2, 0], [0, rise]].map(([a, b]) => new THREE.Vector2(a, b))), {depth: pd, bevelEnabled: false}); put(g, new THREE.Mesh(gable, wallM), 0, base + ph, front - pd);
  const slope = Math.atan2(rise, pw / 2); [-1, 1].forEach(sg => put(g, box(Math.hypot(rise, pw / 2) + .1, .045, pd + .1, rf), sg * (pw / 4 + .03), base + ph + rise / 2, front - pd / 2 + .03, 0, 0, -sg * slope));
  many(g, arch(.42, .58, .02), trimM, [[0, base, front]]); many(g, arch(.33, .52, .035), doorM, [[0, base, front]]); put(g, box(.012, .44, .01, darkWoodM), 0, base + .24, front + .038);
  const ry = base + ph + .06; put(g, disc(.165, .02, trimM), 0, ry, front + .01);
  GLASS.forEach((m, i) => { const a = i * Math.PI / 4; put(g, disc(.044, .03, m), .098 * Math.sin(a), ry + .098 * Math.cos(a), front + .015); }); put(g, disc(.045, .032, gold), 0, ry, front + .015);

  // the tower: an open belfry with its bell, and the spire
  const tx = -.8, tz = .7, tw = .5, top = 1.72; put(g, box(tw + .12, base, tw + .12, stoneM), tx, base / 2, tz); put(g, box(tw, top - base, tw, wallM), tx, base + (top - base) / 2, tz); put(g, box(tw + .09, .055, tw + .09, trimM), tx, top + .027, tz);
  many(g, arch(.18, .5, .02), trimM, [[tx, .95, tz + tw / 2], [tx - tw / 2, .95, tz, -Math.PI / 2]]); many(g, arch(.12, .43, .035), GLASS[5], [[tx, .985, tz + tw / 2], [tx - tw / 2, .985, tz, -Math.PI / 2]]);
  const bh = .44, by = top + .055, e = tw / 2 - .045; many(g, slab(.08, bh, .08), wallM, [[-e, -e], [e, -e], [-e, e], [e, e]].map(([x, z]) => [tx + x, by + bh / 2, tz + z]), true); put(g, box(tw - .08, .03, .03, darkWoodM), tx, by + bh - .05, tz);
  const bellM = gold.clone(); bellM.side = THREE.DoubleSide; put(g, new THREE.Mesh(new THREE.LatheGeometry([[0, .2], [.05, .195], [.075, .15], [.085, .07], [.125, .0], [.11, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 16), bellM), tx, by + bh - .27, tz);
  put(g, box(tw + .09, .055, tw + .09, trimM), tx, by + bh + .027, tz); const spire = new THREE.Mesh(new THREE.ConeGeometry((tw / 2 + .03) * Math.SQRT2, 1.05, 4), rf); spire.castShadow = true; put(g, spire, tx, by + bh + .055 + .525, tz, 0, Math.PI / 4);
  put(g, cyl(.018, .16, gold, 8), tx, by + bh + 1.14, tz); put(g, new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), gold), tx, by + bh + 1.24, tz);

  bench(g, 1.05, -.15, Math.PI / 2);   // looks out over the line
  // the footpath
  ribbon(new THREE.CatmullRomCurve3(footPts.filter((_, i) => i % 6 === 0 || i === footPts.length - 1)), -.14, .14, .013, roadM.dirt);
}

// distance from a point along the track, following the switches as set, to the first train in the way (or Infinity)
function trainAhead(segId, s0, dist) {
  // how far a vehicle's nose is past this spot: negative while it is still coming, null on another track
  const S = segs[segId], past = o => { const at = o.isTruck ? truck.railAt : o.T; if (!at || at.seg !== segId) return null; const q = at.s + noseHalf(o) - s0; return S.loop ? wrap(q / S.len + .5) * S.len - S.len / 2 : q; };
  // a vehicle still on its way to this spot isn't ahead of it yet, though its nose is already close
  const coming = o => { const q = past(o); return q !== null && q <= 0 && q > -3; };
  // a nose just past the spot takes the block in that same step, before the body is near enough to be seen
  if (railUsers().some(o => { const q = past(o); return q > 0 && q <= 2 * noseHalf(o); })) return .5;
  const users = railUsers().filter(o => !coming(o));
  // the pickup crossing a road counts where the road meets the track, for as long as it is on the crossing
  return aheadOf(segId, s0, dist, p => users.some(o => o.cars.some(c => { const q = o.isTruck && railTruck.at || c.position; return Math.hypot(q.x - p.x, q.z - p.z) < 1.05; })));
}
// walk the track ahead of a spot, following the switches as set, a point every half unit; stops where `hit` says so and gives the distance
function aheadOf(segId, s0, dist, hit) {
  let seg = segs[segId], s = s0;
  for (let d = .5; d <= dist; d += .5) {
    let ns = s + .5;
    for (const l of links) {
      if (l.from !== seg.id || l.road > 1) continue;
      let j = l.sFrom; if (seg.loop && j < s) j += seg.len;
      if (j >= s && j < ns && (l.sw || l).cross) { seg = segs[l.road ? l.id : l.id]; ns -= j; break; }
    }
    if (seg.loop) ns %= seg.len; else if (ns >= seg.len) { const to = segs[seg.to]; ns = (seg.sTo + ns - seg.len) % to.len; seg = to; }
    s = ns;
    const p = seg.curve.getPointAt(seg.loop ? wrap(s / seg.len) : Math.min(1, s / seg.len));
    if (hit(p)) return d;
  }
  return Infinity;
}
const ASPECT = [0x46c46a, 0xf0c040, 0xff3b30];
let lampChecks = 0;   // how often the lamps were worked out, for tests
function updateSignals() { lampChecks++; for (const g of signals) { const d = trainAhead(g.seg, g.s, BLOCK * 2), a = d <= BLOCK ? 2 : d <= BLOCK * 2 ? 1 : 0; if (a !== g.aspect) showAspect(g, a); } }
function showAspect(g, a) { g.aspect = a; g.m.color.setHex(ASPECT[a]); }
let sigT = 0;
// a nose passing a signal's post: the lamps are worked out in that same step, not at the next timed check
function nosePast(o, at) {
  const was = o.noseAt; o.noseAt = at && {seg: at.seg, s: at.s + noseHalf(o)};
  if (!was || !at || was.seg !== at.seg || o.noseAt.s === was.s) return;
  const S = segs[at.seg], run = S.loop ? wrap((o.noseAt.s - was.s) / S.len) * S.len : o.noseAt.s - was.s;
  if (signals.some(g => g.seg === at.seg && (S.loop ? wrap((g.s - was.s) / S.len) * S.len : g.s - was.s) < run && (S.loop || g.s >= was.s))) sigT = 0;
}
