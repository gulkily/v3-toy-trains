// The hi-rail pickup.
'use strict';

// ---------- the hi-rail pickup: Ringhallow's one road vehicle. It drives the roads between the Thinking Houses and the Store
// and parks at each, giving way at every level crossing; every other trip it sets its guide wheels down at a crossing and
// runs a lap of a loop like a little train, signals and all, then lifts off and drives on ----------
const truck = (() => {
  const g = new THREE.Group(), white = mat(0xf1efe8), orange = mat(0xe8762a), dark = mat(0x23272d), steelM = mat(0x9aa0a8, {metalness: .6, roughness: .4});
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
  add(box(.84, .06, .34, black), 0, .13, 0);
  add(box(.34, .24, .4, white), .1, .3, 0);   // cab
  add(box(.2, .13, .4, white), .36, .225, 0);   // hood
  const blockers = [add(box(.02, .11, .36, dark), .27, .36, 0)];   // windscreen (hidden while you ride inside)
  [-1, 1].forEach(sg => blockers.push(add(box(.22, .1, .02, dark), .1, .36, sg * .2)));
  [-1, 1].forEach(sg => add(box(.85, .035, .02, orange), 0, .2, sg * .205));   // works stripe
  add(box(.42, .03, .38, white), -.22, .17, 0);   // bed
  [-1, 1].forEach(sg => add(box(.42, .1, .03, white), -.22, .24, sg * .19));
  add(box(.03, .1, .4, white), -.42, .24, 0);
  add(box(.08, .08, .36, steelM), -.06, .24, 0);   // toolbox across the bed
  const beaconM = new THREE.MeshBasicMaterial({color: 0x6b4a1c}); add(new THREE.Mesh(new THREE.BoxGeometry(.07, .05, .12), beaconM), .1, .445, 0);
  const lampM = new THREE.MeshBasicMaterial({color: 0xfff2b0}); [-.13, .13].forEach(z => add(new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), lampM), .465, .22, z));
  const wheels = [[.27, -.19], [.27, .19], [-.27, -.19], [-.27, .19]].map(([x, z]) => { const pv = new THREE.Group(); pv.position.set(x, .09, z); const w = cyl(.09, .06, black, 14); w.rotation.x = Math.PI / 2; pv.add(w); g.add(pv); return pv; });
  const guides = [.5, -.5].map(x => { const gw = new THREE.Group(); gw.position.set(x, .07, 0); const arm = box(.07, .04, .47, steelM); arm.position.y = .1; gw.add(arm);
    [-.22, .22].forEach(z => { const w = cyl(.045, .03, steelM, 12); w.rotation.x = Math.PI / 2; w.position.set(0, .045, z); gw.add(w); }); g.add(gw); return gw; });
  scene.add(g);
  return {g, wheels, guides, beaconM, blockers, moves: [], mi: 0, d: 0, vel: 0, t: 0, trip: 0, at: 'hill', status: '', onRail: false, rail: null, crossing: []};
})();
railTruck.proxy = {name: 'pickup', isTruck: true, cars: [truck.g], parked: false, vel: 0, LEN: 1, T: {seg: 'truck', hist: []}, lights: [], holds: [], inside: null, asks: null};
railTruck.both = [...trains, railTruck.proxy];
{ const T = truck, V = (x, z) => new THREE.Vector3(x, 0, z), groundY = (x, z) => { const d = trackDist(x, z); return d < .44 ? .14 : d > .58 ? .014 : .14 + (.014 - .14) * (d - .44) / .14; };
  // a path: points every ~5 cm, with running length, ride height, and the stretches where a train could reach the pickup
  // The first `padA` and everything from `padB` on is driven at car-park pace
  const path = (pts, rev = false, padA = 0, padB = Infinity) => {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const ys = pts.map(p => groundY(p.x, p.z)), hot = pts.map(p => trackDist(p.x, p.z) < .8), zones = [];
    for (let i = 0; i < pts.length; i++) if (hot[i] && (!i || !hot[i - 1])) { let j = i; while (j + 1 < pts.length && hot[j + 1]) j++; let c = i, cd = 9; for (let k = i; k <= j; k++) { const d = trackDist(pts[k].x, pts[k].z); if (d < cd) { cd = d; c = k; } } let w = i; while (w > 0 && trackDist(pts[w - 1].x, pts[w - 1].z) < 1.55) w--;   // the stop line: well back from the rails
      zones.push({d0: cum[i], d1: cum[j], ds: cum[w], p: pts[c], clearT: 0}); i = j; }
    zones.forEach(z => { if (z.d0 < .02) z.go = true; });   // a path that starts on the rails is already committed
    return {k: 'path', pts, cum, ys, L: cum[cum.length - 1], rev, zones, padA: cum[Math.min(padA, pts.length - 1)], padB: cum[padB] ?? Infinity};
  };
  // several stretches driven as one: joined, and with the corners at the joins rounded, so it turns as it drives. The ends stay where they are
  const joined = (...parts) => { const raw = [], starts = []; for (const part of parts) { starts.push(raw.length); for (const p of part) if (!raw.length || p.distanceTo(raw[raw.length - 1]) > .02) raw.push(p); }
    const pts = raw.map((p, i) => { const w = Math.min(8, i, raw.length - 1 - i), o = new THREE.Vector3(); for (let k = i - w; k <= i + w; k++) o.add(raw[k]); return o.multiplyScalar(1 / (2 * w + 1)); });
    return {pts, starts}; };
  const at = (P, d, out) => { d = Math.max(0, Math.min(P.L, d)); let lo = 0, hi = P.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] <= d) lo = m; else hi = m; }
    const f = P.cum[hi] > P.cum[lo] ? (d - P.cum[lo]) / (P.cum[hi] - P.cum[lo]) : 0; out.copy(P.pts[lo]).lerp(P.pts[hi], f); out.y = P.ys[lo] + (P.ys[hi] - P.ys[lo]) * f; return out; };
  const S = (k, from, to) => { const r = ROADS[k], n = Math.ceil(r.L / .05), a = []; for (let i = 0; i <= n; i++) a.push(r.curve.getPointAt(i / n));
    const near = q => { let bi = 0, bd = 1e9; a.forEach((p, i) => { const d = (p.x - q[0]) ** 2 + (p.z - q[1]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; };
    const i = from ? near(from) : 0, j = to ? near(to) : a.length - 1; return i <= j ? a.slice(i, j + 1) : a.slice(j, i + 1).reverse(); };
  const first = k => ROADS[k].pts[0], last = k => ROADS[k].pts[ROADS[k].pts.length - 1];
  const smooth = pts => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(2, Math.ceil(c.getLength() / .05)); return c.getSpacedPoints(n); };
  const arc = (cu, cv, r, a0, a1, P) => { const o = [], n = 16; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(P.w(cu + r * Math.cos(a), cv + r * Math.sin(a))); } return o; };
  // in at a car park: up the apron and nose-first into the left bay. Out: back out swinging round, then forward to the road
  const BAY = [1.4, -.32];
  const padIn = P => smooth([[0, 0], [.35, 0], [.7, -.12], [1, -.3], [1.2, -.32], [1.4, -.32]].map(([u, v]) => P.w(u, v)));
  const padOut = P => [[P.w(1.4, -.32), ...arc(1.25, .13, .45, -Math.PI / 2, -Math.PI, P)], smooth([...arc(.35, .13, .45, 0, -Math.PI / 2, P), P.w(.15, -.18), P.w(0, 0)])];
  const ROUTE = [
    ['hill', 'hall', () => [...S('hill', PADS.hill.slow, first('wyeN')), ...S('wyeN'), ...S('gravel'), ...S('paved')]],
    ['hall', 'store', () => [...S('spurA', last('spurA'), first('spurA')), ...S('spur')]],
    ['store', 'pods', () => [...S('spur', last('spur'), first('spur')), ...S('spurB'), ...S('paved', last('spurB'), first('paved')), ...S('gravel', last('gravel'), first('gravel')), ...S('wyeS'), ...S('hill', last('wyeS'), last('hill'))]],
    ['pods', 'hill', () => S('hill', last('hill'), PADS.hill.slow)]
  ];
  // at a door: in along the road, nose to the door; out by backing round onto the grass, then forward onto the road
  const doorIn = P => { const a = S('hill', P.slow, P.stop), k = Math.max(1, a.length - 24), back = d => V(P.stop[0] - Math.cos(P.ang) * d, P.stop[1] - Math.sin(P.ang) * d); return smooth([...a.slice(0, k).filter((p, i) => i % 6 === 0 || i === k - 1), back(.42), back(.2), back(0)]); };   // it comes to a stand at the angle it is parked at
  const doorOut = P => { const [x, z] = P.stop, R = .46, a0 = .26, back = []; for (let i = 0; i <= 16; i++) { const a = a0 + .95 * i / 16; back.push(V(x + R * (Math.cos(a0) - Math.cos(a)), z + R * (Math.sin(a) - Math.sin(a0)))); }   // it stands turned a little away from the wire mast behind it
    const e = back[16]; return [back, smooth([e, V(e.x - .28, e.z - .14), V(-6.72, 2.95), V(...P.slow)])]; };
  // the winter round, once after a fresh snowfall and once after every shower: over every road there is, so it also calls at the two places it otherwise never drives to.
  // It turns there on the open ground: a little way back round a bend, then forward onto the road
  const SPUR = ROADS.spur.pts[0], FORK = ROADS.homes.pts[0], TRACKSIDE = ROADS.cabin.pts[0];
  const CALLS = {homes: {name: 'the Apartments', stand: [33.2, 7.32], ang: 0, r: .5, road: 'homes', off: [[32.62, 7.12], [32.35, 7.27], [32.02, 7.14], [31.78, 6.75], [31.65, 6.2]], from: [31.6, 5.4]},
    cabin: {name: 'the Ranger\'s Cabin', stand: [-13.1, -25.83], ang: 0, r: .38, road: 'cabin', off: [[-13.38, -26], [-13.6, -25.9], [-13.95, -26.02]], from: [-14.8, -26.2]}};
  const callIn = P => smooth([...(P.road === 'homes' ? [[31.6, 5.4], [31.72, 6.3], [32.1, 6.95]] : [[-14.8, -26.2], [-14.2, -26.15], [-13.5, -26]]), [P.stand[0] - .5, P.stand[1] - .03], P.stand].map(q => V(...q)));
  const callOut = P => { const [x, z] = P.stand, back = []; for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 * i / 16; back.push(V(x - P.r * Math.sin(a), z - P.r * (1 - Math.cos(a)))); } return [back, smooth([back[16], ...P.off.map(q => V(...q)), V(...P.from)])]; };
  const ROUND = [ROUTE[0],
    ['hall', 'homes', () => [...S('spurA', last('spurA'), SPUR), ...S('spur', SPUR, FORK), ...S('homes', FORK, CALLS.homes.from)]],
    ['homes', 'hall', () => [...S('homes', CALLS.homes.from, FORK), ...S('spur', FORK, SPUR), ...S('spurA')]],
    ROUTE[1], ROUTE[2],
    ['pods', 'cabin', () => [...S('hill', last('hill'), TRACKSIDE), ...S('cabin', TRACKSIDE, CALLS.cabin.from)]],
    ['cabin', 'hill', () => [...S('cabin', CALLS.cabin.from, TRACKSIDE), ...S('hill', TRACKSIDE, PADS.hill.slow)]]];
  const place = k => PADS[k] || CALLS[k];
  const PARK = {homes: 13, cabin: 10, hill: 14, hall: 10, store: 9, pods: 10};
  // where a road crosses a loop: the index along the road nearest the rails, and the loop position there
  function railSpot(pts, id) {
    const seg = segs[id], n = Math.ceil(seg.len / .05), sp = []; for (let i = 0; i <= n; i++) sp.push(seg.curve.getPointAt(Math.min(1, i / n)));
    for (let i = 0; i < pts.length; i++) { let bd = 9, bs = 0; for (let k = 0; k < sp.length; k++) { const p = sp[k]; if (Math.abs(p.x - pts[i].x) > .2 || Math.abs(p.z - pts[i].z) > .2) continue; const d = Math.hypot(p.x - pts[i].x, p.z - pts[i].z); if (d < bd) { bd = d; bs = k; } }
      if (bd < .06) return {i, s: bs * seg.len / n}; }
    return null;
  }
  function planTrip(dry = !snowbound()) {   // dry: no lap of a loop that may still be under snow
    if (T.round >= ROUND.length) { if (T.again) { T.again = false; T.round = 0; } else { T.round = null; T.trip = T.after; } }   // the winter round is over: on with the trip that leaves from here, or once more round if it has snowed again meanwhile
    const winter = T.round !== null, [from, to, roadFn] = winter ? ROUND[(T.start + T.round++) % ROUND.length] : ROUTE[T.trip % ROUTE.length], A = place(from), B = place(to);
    const road = roadFn(); T.dry = dry; const lapOn = !dry || winter ? null : T.trip % 8 === 0 ? 'inner' : T.trip % 8 === 7 ? 'outer' : null;   // a lap of the inner loop leaving the Hill House, the outer coming home
    const [back, off] = A.door ? doorOut(A) : A.stand ? callOut(A) : padOut(A), into = B.door ? doorIn(B) : B.stand ? callIn(B) : padIn(B), says = {off: 'leaving ' + A.name, msg: 'to ' + B.name, to: B.door ? 'pulling up at ' + B.name : 'parking at ' + B.name};
    const moves = [{...path(back, true, back.length), ...says}], spot = lapOn && railSpot(road, lapOn);
    if (spot) {
      const a = joined(off, road.slice(0, spot.i + 1)), b = joined(road.slice(spot.i), into);
      moves.push({...path(a.pts, false, a.starts[1] + 10), ...says}, {k: 'rail', seg: lapOn, s0: spot.s, ph: 'wait', t: 0}, {...path(b.pts, false, 0, b.starts[1]), ...says});
    } else { const a = joined(off, road, into); moves.push({...path(a.pts, false, a.starts[1] + 10, a.starts[2]), ...says}); }
    moves.push({k: 'park', t: PARK[to], at: to});
    T.moves = moves; T.mi = 0; T.d = 0; if (!winter) T.trip++;
  }
  const CRUISE = {road: () => Math.min(30, state.speed * .65) * KMH, pad: () => 5 * KMH, rail: () => Math.min(40, state.speed * .8) * KMH};
  const TACC = .8, TDEC = 1.1, SOFT = .3, GEAR = .5, OFF_PLANKS = .42 + .5,   // half the pickup, and half a unit more
     pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3();
  const pose = (x, y, z, h) => { T.g.position.set(x, y, z); T.g.rotation.set(0, -h, 0); };
  const spin = ds => T.wheels.forEach(w => w.rotation.z -= ds / .09);
  // it turns with the distance driven, never on the spot, so what is left of a kink is spread out
  const turnTo = (h, ds) => lerpAng(-T.g.rotation.y, h, 1 - Math.exp(-ds / .06));
  const inPad = (m, d) => d < m.padA || d > m.padB;
  const headOf = (P, d) => { const w = Math.max(.012, Math.min(.15, d, P.L - d)); d = Math.max(w, Math.min(P.L - w, d)); at(P, d + w, pa); at(P, d - w, pb); return Math.atan2(pa.z - pb.z, pa.x - pb.x) + (P.rev ? Math.PI : 0); };
  // a train that could reach this spot soon: any car close by, or a train heading for it within a few car lengths
  const head = new THREE.Vector3(), tail = new THREE.Vector3();
  function trainNear(p, r1 = 2.4, r2 = 8) {
    for (const tr of trains) {
      if (tr.cars.some(c => Math.hypot(c.position.x - p.x, c.position.z - p.z) < r1)) return tr;
      if (tr.vel < .02) continue;
      posAt(tr, tr.T.odo + .6, head); posAt(tr, tr.T.odo - .6, tail);
      const dx = p.x - head.x, dz = p.z - head.z, dist = Math.hypot(dx, dz);
      if (dist < r2 && dx * (head.x - tail.x) + dz * (head.z - tail.z) > 0) return tr;
    }
    return null;
  }
  // a lap: the pickup's spot on its loop, and the first train car within `dist` ahead of it along the loop
  const railPos = (id, s, out) => { const sg = segs[id]; return out.copy(sg.curve.getPointAt(wrap(s / sg.len))); };
  const railHead = (id, s) => { const sg = segs[id], t = sg.curve.getTangentAt(wrap(s / sg.len)); return Math.atan2(t.z, t.x); };
  function railBlock(id, s, dist) {
    for (let d = .5; d <= dist; d += .5) { railPos(id, s + d, pc); for (const tr of trains) for (const c of tr.cars) if (Math.hypot(c.position.x - pc.x, c.position.z - pc.z) < 1.05) return {d, tr}; }
    return null;
  }
  const lerpAng = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
  function step(dt) {
    if (!T.moves.length || T.mi >= T.moves.length) planTrip();
    const m = T.moves[T.mi], next = T.moves[T.mi + 1];
    T.onTrack = T.onRail = false; T.holdAt = null; T.crossing = [];   // each is true only while it holds: on a crossing, and on a rail move
    if (T.gear > 0) { T.gear -= dt; T.vel = 0; return; }   // a moment to change gear between backing out and driving off
    if (m.k === 'park') {
      const P = place(m.at); T.status = 'parked at ' + P.name; T.at = m.at;
      const p = P.door ? V(...P.stop) : P.stand ? V(...P.stand) : P.w(...BAY); pose(p.x, .014, p.z, lerpAng(-T.g.rotation.y, P.ang, T.placed ? 1 - Math.exp(-dt * 4) : 1)); T.placed = true; T.vel = 0;
      if (!T.stay && (m.t -= dt) <= 0) { T.mi++; T.d = 0; }   // stay: called home for the evening
      return;
    }
    if (m.k === 'rail') return stepRail(m, dt);
    // along a path: ease to the cruise, slow for what follows, and give way at level crossings
    const slow = inPad(m, T.d), cruise = CRUISE[slow ? 'pad' : 'road'](), pad = CRUISE.pad();
    let stopAt = m.L, msg = T.d < m.padA ? m.off : T.d > m.padB ? m.to : m.msg;
    for (const z of m.zones) {
      if (m.rev) break;   // reversing in a car park never meets the railway
      if (T.d > z.ds + .01 || z.go) continue;
      const brake = T.vel * T.vel / (2 * TDEC) + .3;
      if (z.ds - T.d > brake + 1.5) break;
      // look both ways: wait for any train close by or heading this way to pass, then a moment more before going
      if (trainNear(z.p, 3, 14) || heldOver(z.p)) z.clearT = 0; else z.clearT += dt;
      if (z.clearT > 0 && (z.clearT > 1.2 || (z.clearT === dt && T.vel > cruise * .5))) { z.go = true; sigT = 0; continue; }
      stopAt = z.ds; msg = 'waiting at the crossing'; break;
    }
    const room = Math.max(0, stopAt - T.d);
    const want = Math.min(cruise, Math.sqrt(2 * (slow ? SOFT : TDEC) * room), T.d < m.padB ? Math.sqrt(pad * pad + 2 * TDEC * (m.padB - T.d)) : Infinity);
    T.vel = want > T.vel ? Math.min(want, T.vel + (slow ? SOFT : TACC) * dt) : want;
    let ds = Math.min(T.vel * dt, room); if (room < .002) { ds = room; T.vel = 0; }
    T.d += ds; spin(m.rev ? -ds : ds);
    at(m, T.d, pa); pc.copy(pa); pose(pc.x, pc.y, pc.z, turnTo(headOf(m, T.d), ds));
    // on a crossing from the first step of a path that starts on the rails, and until the rear bumper is well past the planks;
    // all that time its signal is held from the crossing itself, not from wherever the body has got to
    const zone = m.zones.find(z => (z.d0 < .02 || T.d > z.d0 + .01) && T.d < z.d1 + OFF_PLANKS);
    T.crossing = m.zones.filter(z => z.go && T.d < z.d1 + OFF_PLANKS).map(z => z.p);   // the crossings it has the right to, from the moment it stops looking out for trains
    T.onTrack = !!zone; T.holdAt = zone ? zone.p : null;
    T.status = msg;
    if (T.d >= m.L - .002) { T.mi++; T.d = 0; if (next && next.k === 'path' && next.rev !== m.rev) T.gear = GEAR; }
  }
  function stepRail(m, dt) {
    const sg = segs[m.seg], name = m.seg === 'inner' ? 'the inner loop' : 'the outer loop', guide = y => T.guides.forEach(g => g.position.y = y);
    T.onTrack = true;
    if (m.ph === 'wait') {   // standing on the crossing; trains behind are held by its signal, so only wait for one right ahead to clear
      T.status = 'onto ' + name; railPos(m.seg, m.s0, pa);
      if (!railBlock(m.seg, m.s0, 3)) { m.ph = 'down'; m.t = 0; m.from = {p: T.g.position.clone(), h: -T.g.rotation.y}; }
      return;
    }
    if (m.ph === 'down' || m.ph === 'up') {   // turn on the crossing, guide wheels down (or up again), 1.6 s
      m.t += dt; const f = Math.min(1, m.t / 1.6), e = f * f * (3 - 2 * f);
      const rp = railPos(m.seg, m.s0, pa), rh = railHead(m.seg, m.s0);
      if (m.ph === 'down') { pose(m.from.p.x + (rp.x - m.from.p.x) * e, m.from.p.y + (.158 - m.from.p.y) * e, m.from.p.z + (rp.z - m.from.p.z) * e, lerpAng(m.from.h, rh, e)); guide(.07 * (1 - e)); T.status = 'onto ' + name; }
      else { const nx = T.moves[T.mi + 1], qh = headOf(nx, 0), q = at(nx, 0, pb); railPos(m.seg, m.s0, pa); pose(rp.x + (q.x - rp.x) * e, .158 + (q.y - .158) * e, rp.z + (q.z - rp.z) * e, lerpAng(rh, qh, e)); guide(.07 * e); T.status = 'off ' + name; }
      T.onRail = !(f >= 1 && m.ph === 'up');   // off the rails with the last step of the lift
      if (f >= 1) { if (m.ph === 'down') { m.ph = 'run'; m.s = 0; T.vel = 0; } else { T.mi++; T.d = 0; } }
      return;
    }
    // the lap itself: like a train, keep a safe gap behind whatever is ahead, and come to a stand back on the crossing
    const cruise = CRUISE.rail(), blk = railBlock(m.seg, m.s0 + m.s, Math.max(SAFE_GAP + 4, T.vel * T.vel / (2 * TDEC) + SAFE_GAP + 3));
    const room = Math.max(0, sg.len - m.s);
    let want = Math.min(cruise, Math.sqrt(2 * TDEC * room)), msg = 'lap of ' + name;
    T.railAt = {seg: m.seg, s: (m.s0 + m.s) % sg.len};
    { const P = railTruck.proxy; let g = null, far = Infinity; for (const [s, k] of lightsOn[m.seg]) { const q = wrap((s - T.railAt.s) / sg.len) * sg.len - noseHalf(P); if (q >= 0 && q < far) { far = q; g = k; } }
      // it goes straight on at every switch, and has them set that way like the trains do
      P.turns = []; for (const l of links) { if (l.from !== m.seg || l.road > 1) continue; const d = wrap((l.sFrom - T.railAt.s) / sg.len) * sg.len, sw = l.sw || l; if (d <= 8) claim(P, l, null, d); if (d < 20 && !sw.manual && sw.cross) P.turns.push(d - noseHalf(P)); }
      P.lights = [{g, far}]; const q = facing(P, g, far, TDEC) - RED_STOP; if (q < 12 && !tooLate(T.vel, q, TDEC)) { const w = Math.sqrt(2 * TDEC * Math.max(0, q)); if (w < want) { want = w; if (want < cruise * .7) msg = 'waiting at a red signal'; } } }
    if (blk) { want = Math.min(want, Math.sqrt(2 * TDEC * Math.max(0, blk.d - SAFE_GAP))); if (want < cruise * .7) msg = 'waiting for ' + blk.tr.name; }
    T.vel = want > T.vel ? Math.min(want, T.vel + TACC * dt) : want;
    const ds = Math.min(T.vel * dt, room); m.s += ds; spin(ds);
    railPos(m.seg, m.s0 + m.s, pa); pose(pa.x, .158, pa.z, railHead(m.seg, m.s0 + m.s));
    T.status = msg; T.onRail = true;
    if (room - ds < .003) { m.ph = 'up'; m.t = 0; T.vel = 0; T.railAt = null; }
  }
  // where the pickup should be over the coming seconds, one point every AHEAD_STEP; past the end of this trip it is taken to stand still
  T.ahead = n => { const out = [], dt = AHEAD_STEP / 2; let mi = T.mi, d = T.d, v = T.vel, wait = null, s = T.moves[mi]?.s || 0; const here = T.g.position.clone();
    for (let i = 0; i <= n * 2; i++) { if (i % 2 === 0) out.push(here.clone());
      const m = T.moves[mi]; if (!m) continue; const on = () => { mi++; d = 0; s = 0; wait = null; };
      if (m.k === 'park') { if (T.stay) continue; wait = (wait ?? m.t) - dt; if (wait <= 0) on(); }
      else if (m.k === 'rail') { if (wait === null) wait = m.ph === 'run' && mi === T.mi ? 0 : 1.6; if (wait > 0) { wait -= dt; continue; }
        v = Math.min(CRUISE.rail(), v + TACC * dt); s += v * dt; railPos(m.seg, m.s0 + s, here); if (s >= segs[m.seg].len) { on(); v = 0; } }
      else { const left = m.L - d; v = Math.min(CRUISE[inPad(m, d) ? 'pad' : 'road'](), v + TACC * dt, Math.sqrt(2 * TDEC * left) + .05); d += v * dt; at(m, d, here); if (d >= m.L) on(); } }
    return out; };
  T.step = step; T.moves = [{k: 'park', t: 6, at: 'hill'}]; T.round = null; T.start = 0; T.after = ROUTE.length;   // round: how many trips of the winter round have been planned, or null when there is none; start: the trip of the round it began with; after: the trip to go on with
  // the round goes once round every road and ends where it began. A fresh start begins it at the Hill House door; after a shower it begins where the trip under way ends
  T.goRound = () => { if (T.round > 0) { T.again = true; return; } const here = T.moves[T.moves.length - 1]?.at; T.again = false; T.round = 0; T.start = Math.max(0, ROUND.findIndex(r => r[0] === here)); T.after = ROUTE.length + Math.max(0, ROUTE.findIndex(r => r[0] === here)); };
  const ROAD_KEY = 'joined ' + JSON.stringify(Object.values(ROADS).map(r => +r.L.toFixed(2)));   // 'joined': how a trip is split into moves; change it when that changes
  // the pickup's place, for coming back later: its trip is planned again from its number, then it goes on from where it was
  T.save = () => { const m = T.moves[T.mi]; return {roads: ROAD_KEY, trip: T.trip, dry: T.dry, round: T.round, start: T.start || undefined, after: T.round === null ? undefined : T.after, again: T.again || undefined, mi: T.mi, d: T.d, vel: T.vel, onRail: T.onRail, onTrack: T.onTrack, h: -T.g.rotation.y, guide: T.guides[0].position.y, wheel: T.wheels[0].rotation.z,
    m: m && {t: m.t, ph: m.ph, s: m.s, from: m.from && {p: m.from.p.toArray(), h: m.from.h}, zones: m.zones && m.zones.map(z => [z.clearT, !!z.go])}}; };
  T.load = o => {
    if (o.roads !== ROAD_KEY) o = {trip: 0, mi: 0, d: 0, vel: 0, onRail: false, onTrack: false, guide: .07, wheel: 0};   // the roads have changed since: start again from the Hill House
    T.round = null; T.start = o.start || 0; T.after = o.after ?? ROUTE.length; T.again = !!o.again;
    if (o.round > 0) { T.trip = o.trip; T.round = o.round - 1; planTrip(); }
    else if (o.round === 0 && o.after !== undefined && o.trip) { T.trip = o.trip - 1; planTrip(o.dry ?? true); T.round = 0; }   // a round that waits for the trip under way to end
    else if (o.round === 0) { T.moves = [{k: 'park', t: 6, at: 'hill'}]; T.goRound(); }
    else if (o.trip) { T.trip = o.trip - 1; planTrip(o.dry ?? true); } else { T.trip = 0; T.moves = [{k: 'park', t: 6, at: 'hill'}]; }
    Object.assign(T, {mi: o.mi, d: o.d, vel: o.vel, onRail: o.onRail, onTrack: o.onTrack, gear: 0, placed: o.h !== undefined}); if (o.h !== undefined) T.g.rotation.y = -o.h; T.guides.forEach(g => g.position.y = o.guide); T.wheels.forEach(w => w.rotation.z = o.wheel);
    const m = T.moves[T.mi]; if (!m || !o.m) return;
    for (const k of ['t', 'ph', 's']) if (o.m[k] !== undefined) m[k] = o.m[k];
    if (o.m.from) m.from = {p: new THREE.Vector3(...o.m.from.p), h: o.m.from.h};
    if (o.m.zones && m.zones) o.m.zones.forEach(([clearT, go], i) => { if (m.zones[i]) Object.assign(m.zones[i], {clearT, go}); });
  };
}
function stepTruck(dt) {
  truck.step(dt);
  if (railTruck.on !== truck.onTrack) sigT = 0;   // joining or leaving the rails: the lamps are worked out in this same step
  railTruck.on = truck.onTrack; railTruck.at = truck.holdAt; railTruck.proxy.vel = truck.vel;
  truck.beaconM.color.setHex(truck.onRail && Math.floor(clock * 3) % 2 ? 0xffb020 : 0x6b4a1c);
}
stepTruck(0);
