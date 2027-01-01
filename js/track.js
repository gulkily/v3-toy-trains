// The track graph, and the track as it looks.
'use strict';

// ---------- track graph ----------
const segs = {}, drawList = [];
// a constant-radius arc on the board, for track laid in pieces
class ArcCurve extends THREE.Curve {
  constructor(cx, cz, r, a0, a1) { super(); Object.assign(this, {cx, cz, r, a0, a1}); }
  getPoint(t, out = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return out.set(this.cx + this.r * Math.cos(a), 0, this.cz + this.r * Math.sin(a)); }
  getLength() { return Math.abs(this.a1 - this.a0) * this.r; }
}
// lay pieces end to end from a point and heading: ['straight', length] or ['arc', radius, degrees]
function layPieces(start, heading, list) {
  let x = start.x, z = start.z, h = heading; const curves = [];
  for (const [kind, a, b] of list) {
    if (kind === 'straight') { const p0 = new THREE.Vector3(x, 0, z); x += Math.cos(h) * a; z += Math.sin(h) * a; curves.push(new THREE.LineCurve3(p0, new THREE.Vector3(x, 0, z))); }
    else { const d = b * Math.PI / 180, sg = Math.sign(d), cx = x + a * Math.cos(h + sg * Math.PI / 2), cz = z + a * Math.sin(h + sg * Math.PI / 2), a0 = h - sg * Math.PI / 2;
      curves.push(new ArcCurve(cx, cz, a, a0, a0 + d)); x = cx + a * Math.cos(a0 + d); z = cz + a * Math.sin(a0 + d); h += d; }
  }
  const path = new THREE.CurvePath(); curves.forEach(c => path.add(c)); path.end = new THREE.Vector3(x, 0, z); path.heading = h; return path;
}
// pieces that must end at a known point: says so in the console if they miss it
function layTo(id, start, heading, list, end) {
  const path = layPieces(start, heading, list), miss = path.end.distanceTo(end);
  if (miss > .01) console.warn(id + ' pieces do not close: they end ' + miss.toFixed(3) + ' away');
  return path;
}
const headingOf = t => Math.atan2(t.z, t.x);
for (const [id, {at, pieces}] of Object.entries(LAYOUT.loops)) {
  const curve = layTo(id, v3(at), 0, pieces, v3(at)); curve.arcLengthDivisions = 3000;
  segs[id] = {id, curve, len: curve.getLength(), loop: true};
  drawList.push(segs[id]);
}
const piece = curve => ({curve, len: curve.getLength(), loop: false});
const cat = pts => new THREE.CatmullRomCurve3(pts, false, 'centripetal');
const nearestU = (curve, [x, z]) => { let u = 0, best = 1e9; for (let i = 0; i < 1200; i++) { const p = curve.getPointAt(i/1200); const d = Math.hypot(p.x-x, p.z-z); if (d < best) { best = d; u = i/1200; } }
  for (let h = 1/2400; h > 1e-7; h /= 2) for (const q of [u - h, u + h]) { if (q < 0 || q >= 1) continue; const p = curve.getPointAt(q), d = Math.hypot(p.x-x, p.z-z); if (d < best) { best = d; u = q; } }   // close in, so pieces laid from here meet
  return u; };
const links = LAYOUT.links.map(l => {
  const F = segs[l.from], To = segs[l.to];
  const uF = nearestU(F.curve, l.at), uT = nearestU(To.curve, l.join);
  const p0 = F.curve.getPointAt(uF), t0 = F.curve.getTangentAt(uF), p1 = To.curve.getPointAt(uT), t1 = To.curve.getTangentAt(uT);
  const k = p0.distanceTo(p1) * .4;
  let curve;
  if (l.J) {
    // one route for the train, built from pieces; the shared bridge line appears twice in the route but is drawn once
    const J = v3(l.J), K = v3(l.K);
    const out = layTo(l.id + ' out', p0, headingOf(t0), l.out, J);
    const line = new THREE.LineCurve3(J, K), lineBack = new THREE.LineCurve3(K.clone(), J.clone());
    const loopB = l.pieces ? layTo(l.id, K, Math.atan2(K.z - J.z, K.x - J.x), l.pieces, K) : cat([K, ...l.balloon.map(v3), K.clone()]);
    const back = layTo(l.id + ' back', J, Math.atan2(J.z - K.z, J.x - K.x), l.back, p1);
    curve = new THREE.CurvePath(); [out, line, loopB, lineBack, back].forEach(c => curve.add(c));
    curve.arcLengthDivisions = 3000;
    drawList.push(piece(out), piece(line), piece(loopB), piece(back));
  } else {
    curve = l.pieces ? layTo(l.id, p0, headingOf(t0), l.pieces, p1) : new THREE.CubicBezierCurve3(p0, p0.clone().addScaledVector(t0, k), p1.clone().addScaledVector(t1, -k), p1);
    drawList.push(piece(curve));
  }
  segs[l.id] = {id: l.id, curve, len: curve.getLength(), loop: false, to: l.to, sTo: uT * To.len};
  return {...l, sFrom: uF * F.len, p0, t0, p1, cross: state.switches[l.id] ?? false};
});
// depot roads: one-way links from the balloon back to it. Each is one route from the Depot switch to the rejoin, so one switch
// sends a train in and it takes the first road no other train is on. The roads share the lead and the ladders; shared track is
// drawn once
const D = LAYOUT.depot, DE = segs[D.from];
const dsw = {id: 'depot', name: 'Depot switch', short: 'Depot', aheadSeg: 'depot1', cross: state.switches.depot ?? false};
const depotRoads = [];
{ const uB = nearestU(DE.curve, D.at), uM = nearestU(DE.curve, D.join);
  const pB = DE.curve.getPointAt(uB), tB = DE.curve.getTangentAt(uB), pM = DE.curve.getPointAt(uM), tM = DE.curve.getTangentAt(uM);
  Object.assign(dsw, {p0: pB, t0: tB, p1: pM});
  const out = D.lead.slice().reverse(), inn = layPieces(pB, headingOf(tB), D.lead);
  drawList.push(piece(inn));
  for (let i = 0; i < D.roads; i++) {
    const id = 'depot' + (i + 1);
    const curve = layTo(id, pB, headingOf(tB), [...D.lead, ...D.own[i], ...out], pM); curve.arcLengthDivisions = 3000;
    segs[id] = {id, curve, len: curve.getLength(), loop: false, to: D.from, sTo: uM * DE.len};
    const own = layPieces(inn.end, inn.heading, D.own[i]);
    drawList.push(piece(own));
    if (!i) drawList.push(piece(layPieces(own.end, own.heading, out)));
    const l = {id, from: D.from, road: i + 1, sw: dsw, sFrom: uB * DE.len};
    links.push(l); depotRoads.push(l);
  }
}
const switches = [...links.filter(l => !l.road), dsw];   // what the stands, buttons and setSwitches act on

// ---------- track visuals ----------
const ballast = mat(0xffffff, {roughness:1, flatShading:true, vertexColors:true}), steel = mat(0xb8bcc2, {metalness:.8, roughness:.35}), tieM = mat(0x5a3e2b);
const wayM = [];   // what else lies between the rails: turnout parts and crossing planks. Winter keeps them as clear as the track
const trackPts = [], beds = [], sleepers = [], TIE = {len: .72, gap: .3};
for (const seg of drawList) {
  const N = Math.max(8, Math.round(seg.len * 12));
  const offsetCurve = (off, y) => {
    const arr = [];
    for (let i = 0; i < (seg.loop ? N : N + 1); i++) {
      const u = i / N, p = seg.curve.getPointAt(u), tg = seg.curve.getTangentAt(u);
      arr.push(p.addScaledVector(new THREE.Vector3().crossVectors(up, tg).normalize(), off).setY(y));
    }
    return new THREE.CatmullRomCurve3(arr, seg.loop);
  };
  const bedGeo = new THREE.TubeGeometry(offsetCurve(0, seg.loop ? .02 : .0), N, .42, 4, seg.loop);
  bedGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(bedGeo.attributes.position.count * 3), 3));
  const bed = new THREE.Mesh(bedGeo, ballast);
  bed.scale.y = .12; bed.receiveShadow = true; scene.add(bed);
  beds.push(bedGeo);   // coloured by paintWear
  [-.22, .22].forEach(off => { const r = new THREE.Mesh(new THREE.TubeGeometry(offsetCurve(off, .13), N, .028, 6, seg.loop), steel); r.castShadow = true; scene.add(r); });
  // sleepers: where this track lies beside one laid earlier (or its own other end), the sleeper already there is lengthened
  // to carry both, as at a real turnout; the track gets its own again once the two are clear of each other
  for (let i = 0, count = Math.round(seg.len / TIE.gap); i < count; i++) {
    const p = seg.curve.getPointAt(i / count), tg = seg.curve.getTangentAt(i / count), s = i * seg.len / count;
    let under = null, best = TIE.gap * .6;
    for (const o of sleepers) {
      const dx = p.x - o.p.x, dz = p.z - o.p.z, along = Math.abs(dx * o.tg.x + dz * o.tg.z), side = dx * o.tg.z - dz * o.tg.x;
      if (along < best && Math.abs(side) < TIE.len && Math.abs(tg.dot(o.tg)) > .85 && !(o.seg === seg && s - o.s < 2)) { under = o; best = along; under.side = side; }
    }
    // on the east table, a sleeper that would lie on another track's bed at an angle (inside a turnout) is left out, and the
    // nearest one already there is lengthened to reach under it, so no two sleepers cross
    if (!under && p.x > LAYOUT.tables[1].cx - LAYOUT.tables[1].w / 2) { let near = .5;
      for (const o of sleepers) { const dx = p.x - o.p.x, dz = p.z - o.p.z, dist = Math.hypot(dx, dz);
        if (dist < near && !(o.seg === seg && s - o.s < 2)) { under = o; near = dist; under.side = dx * o.tg.z - dz * o.tg.x; } } }
    if (under) { under.lo = Math.min(under.lo, under.side - TIE.len / 2); under.hi = Math.max(under.hi, under.side + TIE.len / 2); }
    else sleepers.push({p, tg, seg, s, lo: -TIE.len / 2, hi: TIE.len / 2});
  }
  for (let s = 0; s < seg.len; s += .5) trackPts.push(seg.curve.getPointAt(s / seg.len));
}

{ const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(TIE.len, .06, .12), tieM, sleepers.length), dummy = new THREE.Object3D();
  sleepers.forEach(({p, tg, lo, hi}, i) => { const mid = (lo + hi) / 2;
    dummy.position.set(p.x + tg.z * mid, .07, p.z - tg.x * mid); dummy.rotation.set(0, Math.atan2(tg.x, tg.z), 0); dummy.scale.x = (hi - lo) / TIE.len; dummy.updateMatrix(); ties.setMatrixAt(i, dummy.matrix); });
  ties.receiveShadow = true; scene.add(ties); }

// turnout parts: a tie bar and its machine at the toe, a frog where the two inner rails cross, and a check rail inside each
// outer rail opposite the frog
{ const frogM = mat(0x8a8e94, {metalness:.7, roughness:.4}), barM = mat(0x25282c), boxM = mat(0x3a3f45); wayM.push(frogM, barM);
  const right = tg => new THREE.Vector3(-tg.z, 0, tg.x), yaw = tg => Math.atan2(tg.x, tg.z);
  for (const t of LAYOUT.turnouts) {
    const p0 = v3(t.at), h = t.h * Math.PI / 180, A = layPieces(p0, h, t.main || [['straight', 4]]), B = layPieces(p0, h, t.branch), LA = A.getLength(), LB = B.getLength();
    const at = (c, L, d) => c.getPointAt(Math.min(1, d / L)), tgt = (c, L, d) => c.getTangentAt(Math.min(1, d / L));
    const side = Math.sign(right(tgt(A, LA, 1.2)).dot(at(B, LB, 1.2).sub(at(A, LA, 1.2)))) || 1;   // which side of the main route the branch leaves on
    let d = .4; while (d < 3.4 && at(A, LA, d).distanceTo(at(B, LB, d)) < .44) d += .02;   // the inner rails cross where the routes are one gauge apart
    const ta = tgt(A, LA, d), tb = tgt(B, LB, d), fa = at(A, LA, d).addScaledVector(right(ta), side * .22), fb = at(B, LB, d).addScaledVector(right(tb), -side * .22);
    const dir = ta.clone().add(tb).normalize(), nose = fa.lerp(fb, .5);
    const frog = box(.1, .05, .62, frogM); frog.position.copy(nose).addScaledVector(dir, .22).setY(.15); frog.rotation.y = yaw(dir); scene.add(frog);
    const plate = box(.36, .02, .9, barM); plate.position.copy(nose).addScaledVector(dir, .1).setY(.105); plate.rotation.y = yaw(dir); scene.add(plate);
    for (const [c, L, tg, sg] of [[A, LA, ta, -side], [B, LB, tb, side]]) { const r = box(.03, .05, .85, steel); r.position.copy(at(c, L, d)).addScaledVector(right(tg), sg * .15).setY(.135); r.rotation.y = yaw(tg); scene.add(r); }
    const t0 = tgt(A, LA, .15), q = at(A, LA, .15);
    const bar = box(.95, .03, .05, barM); bar.position.copy(q).addScaledVector(right(t0), -side * .2).setY(.1); bar.rotation.y = yaw(t0); scene.add(bar);
    const motor = box(.2, .16, .34, boxM); motor.position.copy(q).addScaledVector(right(t0), -side * .66).setY(.08); motor.rotation.y = yaw(t0); scene.add(motor);
  }
}

// switch stands: a post with a lamp on the side away from the crossover; green = through, amber = cross
const hitTargets = [];
switches.forEach(l => {
  const n = new THREE.Vector3().crossVectors(up, l.t0).normalize();
  const S = segs[l.aheadSeg || l.id], ahead = S.curve.getPointAt(Math.min(1, 2.5 / S.len));
  if (n.dot(ahead.sub(l.p0)) > 0) n.negate();   // stand on the side the branch doesn't take
  const g = new THREE.Group();
  const post = cyl(.05, .9, mat(0x2a2a2a), 8); post.position.y = .45; g.add(post);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34), new THREE.MeshBasicMaterial({color:0x46c46a}));
  lamp.position.y = 1.0; g.add(lamp);
  const lever = box(.5,.08,.08, mat(0xc8312b)); lever.position.set(0,.12,.2); g.add(lever);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.75, 8, 6), new THREE.MeshBasicMaterial({visible:false}));
  hit.position.y = .7; hit.userData.link = l; g.add(hit); hitTargets.push(hit);
  g.position.copy(l.p0).addScaledVector(n, .95);
  g.rotation.y = Math.atan2(l.t0.x, l.t0.z);
  l.lamp = lamp; l.lever = lever; scene.add(g);
});
