// The town's animals that move: the fox and the ducks. Their homes are in nature.js.
'use strict';

// ---------- may an animal cross here? Sure only when nothing could get near before it is well over: every train is taken to run at top speed from
// this moment on, whatever its own speed and however the switches are set, so a train standing at a platform counts as coming. The answer
// is no when that can't be worked out. Reads where things are and changes nothing ----------
const WARY = {rail: 1.5, road: .8, near: 3, trot: 1, spare: 1.5,   // rail, road: an animal keeps this far from every rail, and from the middle of every road, unless it is crossing; near: nothing on wheels may come this close to it meanwhile; trot: its speed across; spare: seconds on top
  train: 100 * KMH * 1.25, truck: 40 * KMH, drive: 30 * KMH};   // the most a train (the works train on its way to a job), and the pickup on the rails and on a road, ever do
const gently = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };   // from 0 to 1 with a soft start and end
const pathOf = (pts, closed = false) => Object.assign(new THREE.CatmullRomCurve3(pts.map(v3), closed, 'centripetal'), {arcLengthDivisions: 2000});   // fine enough for an even pace
// the places to cross, from one waiting spot to the other, both well off the rails and the roads. Nobody waits in between
const CROSSINGS = {
  lake: [[-5.6, -32], [-2.4, -32]],
  outer: [[-17.1, 2.5], [-13.9, 2.5]],
  inner: [[-12.6, 1.5], [-10.2, 1.45], [-8.5, .3]],   // and the end of the dirt road, right behind it
  bridge: [[-15.8, -20.3], [-17.1, -19.1], [-17.3, -18], [-17.3, -11.2], [-17.6, -9.5], [-18.1, -8], [-18.2, -3.6]]   // the pickup's wooden one, and along the road until that turns away
};
const roadDist = (() => { const on = Object.values(ROADS).flatMap(r => r.curve.getSpacedPoints(Math.ceil(r.L / .2))); return (x, z) => Math.min(...on.map(q => Math.hypot(q.x - x, q.z - z))); })();
for (const k in CROSSINGS) { const way = CROSSINGS[k], path = pathOf(way), home = pathOf([...way].reverse()), long = path.getLength(), all = [];
  for (let d = 0; d <= long + .1; d += .25) { const q = path.getPointAt(Math.min(1, d / long)); q.out = d / WARY.trot; q.back = (long - d) / WARY.trot; all.push(q); }   // and how long he needs to get there, either way
  const pts = all.filter(q => trackDist(q.x, q.z) < WARY.rail);   // the part of it that a train could come near
  const rails = {}; for (const S of Object.values(segs)) for (let s = 0; s <= S.len; s += .25) { const p = S.curve.getPointAt(Math.min(1, s / S.len)); if (pts.some(q => Math.hypot(q.x - p.x, q.z - p.z) < WARY.rail)) (rails[S.id] = rails[S.id] || []).push(s); }
  const road = all.filter(q => pts.includes(q) || roadDist(q.x, q.z) < WARY.road);   // the part that the pickup could
  const over = way => Math.max(0, ...pts.map(q => q[way])) + WARY.spare;   // seconds until he has the rails behind him
  CROSSINGS[k] = {path, home, long, pts, road, rails, secs: {out: over('out'), back: over('back')}}; }
const clearToCross = (() => {
  // how far a nose at s on this line is from the crossing, by the shortest way any switch could send it; `far` is far enough
  const reach = (id, s, far, rails, n = 0) => {
    if (far <= 0) return Infinity; if (n > 12) return 0;
    const S = segs[id], on = at => S.loop ? wrap((at - s) / S.len) * S.len : at - s; let best = Infinity;
    for (const at of rails[id] || []) { const d = on(at); if (d >= 0) best = Math.min(best, d); }
    for (const l of links) if (l.from === id) { const d = on(l.sFrom); if (d >= 0 && d < far) best = Math.min(best, d + reach(l.id, 0, far - d, rails, n + 1)); }
    if (!S.loop && S.len - s < far) best = Math.min(best, S.len - s + reach(S.to, S.sTo + Math.max(0, s - S.len), far - (S.len - s), rails, n + 1));
    return best;
  };
  const gap = (q, p) => Math.hypot(q.x - p.x, q.z - p.z);
  return (w, way) => {   // way: 'out', or 'back' for home again
    const p = truck.g.position, v = w.pts.length ? WARY.truck : WARY.drive; if (!w.road.every(q => gap(q, p) >= WARY.near + v * (q[way] + WARY.spare))) return false;   // straight at every place on his way, before he has passed it
    const far = WARY.near + WARY.train * w.secs[way];
    return trains.every(t => t.cars.every(c => w.pts.every(q => gap(q, c.position) > WARY.near)) && reach(t.T.seg, t.T.s + CAR_LEN / 2, far, w.rails) >= far);
  };
})();

// ---------- the fox: out of his den, on one outing after another, and home again each time. He walks by steps of the layout's clock, so he stops
// with Pause; where he is, is kept with the layout. He takes no choices from chance(), so nothing else in the hour depends on him.
// An outing is a list of legs. A leg is a smooth path through its points; at a point with more than two numbers he stops: for how many
// seconds, doing what, and which way he turns to do it. Every path keeps WARY.rail from the rails. Between two legs he may go over one of CROSSINGS,
// and over it again on his way `back` ----------
const DEN = HOMES_AT.fox, OUT = [DEN, [-7.68, -25.95], [-7.56, -25.6]], IN = [...OUT].reverse();   // out through the mouth of the den, and in again
const OUTINGS = [
  {name: 'the clearing', legs: [
    {pts: [...OUT, [-7.35, -25.15, 9, 'sit'], [-6.2, -25.35], [-5.6, -26.2], [-5.4, -27.3, 16, 'sit', 0], [-5.75, -28.7], [-5.8, -29.85, 5, 'sniff'], [-6.7, -30.28], [-7.9, -30, 5, 'pounce'], [-9.1, -29.4], [-9.6, -28.2], [-9.35, -26.8], [-9.35, -25.6, 7, 'sit', 2.75], [-9.1, -24.7], [-8.2, -24.65], ...IN]}]},
  {name: 'the Grove Pods', legs: [
    {pts: [...OUT, [-7.35, -25.15, 5, 'sit'], [-6.2, -26.1], [-5.65, -28.3], [-5.65, -30], [-6, -31.2], [-6.7, -32.7], [-7, -35], [-7.6, -36.5], [-9.6, -36.9, 8, 'sniff']]},
    {pts: [[-9.6, -36.9], [-8.6, -38], [-8.5, -39.3], [-9.4, -40.4], [-11, -40.7, 7, 'sniff']]},
    {pts: [[-11, -40.7], [-9.6, -40.2], [-8.1, -39.2, 12, 'sit', 2.3], [-7.1, -37.2], [-7, -35.2], [-8.8, -31.9], [-9.6, -30.8], [-9.6, -28.6], [-9.4, -27], [-9.2, -24.9], [-8.2, -24.65], ...IN]}]},
  {name: 'the lake shore', legs: [
    {pts: [...OUT, [-7.35, -25.15, 5, 'sit'], [-6.2, -26.1], [-5.65, -28.3], [-5.65, -30], [-5.75, -31.3], [-5.6, -32]]},
    {over: 'lake'},
    {pts: [[-2.4, -32], [-1.85, -32, 9, 'sniff', 0]]},
    {pts: [[-1.85, -32], [-2.1, -32.8], [-1.6, -33.9], [-1.1, -34.5, 20, 'sit', -.4]]},
    {pts: [[-1.1, -34.5], [-1.7, -33.8], [-2.25, -32.8], [-2.4, -32]]},
    {over: 'lake', back: true},
    {pts: [[-5.6, -32], [-7.2, -32.1], [-8.8, -31.4], [-9.6, -30.2], [-9.6, -28.6], [-9.4, -27], [-9.2, -24.9], [-8.2, -24.65], ...IN]}]},
  {name: 'the Stones', legs: [
    {pts: [...OUT, [-7.35, -25.15, 5, 'sit']]},
    {pace: .8, pts: [[-7.35, -25.15], [-8.6, -24.9], [-11.8, -22.7], [-14, -20.6], [-15.8, -20.3]]},
    {over: 'bridge'},
    {pace: .8, pts: [[-18.2, -3.6], [-18.3, -.7], [-18, 1.4], [-17.1, 2.5]]},
    {over: 'outer'},
    {pace: .8, pts: [[-13.9, 2.5], [-12.9, 3.7], [-11, 5.2], [-7.6, 5.9], [-4, 5.7], [-3.4, 5.15], [-.5, 5.6, 25, 'sit', 1.36]]},
    {pace: .8, pts: [[-.5, 5.6], [-2, 5.5], [-3.6, 5.3], [-4.6, 5.85], [-8.6, 5.9, 6, 'sniff'], [-11.9, 4.6], [-13.2, 3], [-13.9, 2.5]]},
    {over: 'outer', back: true},
    {pace: .8, pts: [[-17.1, 2.5], [-18, 1.4], [-18.3, -.7], [-18.2, -3.6]]},
    {over: 'bridge', back: true},
    {pace: .8, pts: [[-15.8, -20.3], [-14, -20.6], [-11.8, -22.7], [-9.3, -24.6], [-8.2, -24.65]]},
    {pts: [[-8.2, -24.65], ...IN]}]},
  {name: 'behind the lake', legs: [
    {pts: [...OUT, [-7.35, -25.15, 5, 'sit']]},
    {pace: .8, pts: [[-7.35, -25.15], [-6.4, -26.1], [-6.8, -28.1], [-7.5, -30.1], [-7.1, -32.2], [-6.5, -33.4], [-6.1, -36.9], [-4.6, -38.8], [-2.8, -40], [.8, -40.1], [4.6, -40, 9, 'sit', -1.57]]},
    {pace: .8, pts: [[4.6, -40], [6.4, -40.7], [10.2, -40.8], [12.1, -39.75], [14, -40.1, 5, 'pounce']]},
    {pace: .8, pts: [[14, -40.1], [17, -39.8], [19, -38.4], [19.3, -34.3], [19.8, -30.4], [19.4, -26.3, 12, 'sit', 2.9]]},
    {pace: .8, pts: [[19.4, -26.3], [19.1, -24.3], [16.4, -23], [13, -21.2, 14, 'sit', -1.9]]},
    {pace: .8, pts: [[13, -21.2], [16.2, -23.5], [17.75, -24.85], [18.8, -25.4], [19, -28.9], [19.1, -33], [18.8, -36.6], [17.4, -39.5], [13.6, -40], [10.4, -40.7], [6.3, -40.8], [2.2, -40, 5, 'sniff']]},
    {pace: .8, pts: [[2.2, -40], [-1.6, -39.9], [-4.1, -39.4], [-5.8, -36.4], [-7, -34.1], [-8.5, -30.7], [-9.4, -27.1], [-9.2, -24.9, 4, 'sit']]},
    {pts: [[-9.2, -24.9], [-8.2, -24.65], ...IN]}]},
  {name: 'the hill and the pond', legs: [
    {pts: [...OUT, [-7.35, -25.15, 5, 'sit']]},
    {pace: .8, pts: [[-7.35, -25.15], [-8.6, -24.9], [-11.8, -22.7], [-14, -20.6], [-15.8, -20.3]]},
    {over: 'bridge'},
    {pace: .8, pts: [[-18.2, -3.6], [-18.3, -.7], [-18, 1.4], [-17.1, 2.5]]},
    {over: 'outer'},
    {pace: .8, pts: [[-13.9, 2.5], [-13.4, 1.9], [-12.6, 1.5]]},
    {over: 'inner'},
    {pts: [[-8.5, .3], [-7.6, .3], [-6.8, .25], [-6.05, -.05, 25, 'sit', -1.57]]},
    {pace: .8, pts: [[-6.05, -.05], [-5.45, -.15], [-4.6, -.5], [-3.4, -1], [-.2, -.7], [3, -.1], [4.1, 0, 9, 'sniff', 0]]},
    {pace: .8, pts: [[4.1, 0], [3.2, .05], [.2, -.85], [-2.7, -1.1], [-3.7, -1.9], [-6, -2.35], [-8.1, -1.5], [-8.8, -.5], [-8.5, .3]]},
    {over: 'inner', back: true},
    {pace: .8, pts: [[-12.6, 1.5], [-13.4, 1.9], [-13.9, 2.5]]},
    {over: 'outer', back: true},
    {pace: .8, pts: [[-17.1, 2.5], [-18, 1.4], [-18.3, -.7], [-18.2, -3.6]]},
    {over: 'bridge', back: true},
    {pace: .8, pts: [[-15.8, -20.3], [-14, -20.6], [-11.8, -22.7], [-9.3, -24.6], [-8.2, -24.65]]},
    {pts: [[-8.2, -24.65], ...IN]}]}
];
const AT_HOME = 35, WAKES = 25, SETTLE = 2.5, LOOK = 1.8, PATIENCE = 90;   // seconds: in the den between outings; from the very start until he first comes out; sitting at a crossing at least; looking both ways; and waiting there at most
const stepFox = (() => {
  const [hx, hz] = HOMES_AT.fox, fox = homeAt(hx, hz), coat = mat(0xc8642a), white = mat(0xf3ead9), sock = mat(0x2b211c), grow = 1.25;
  const ball = (m, a, b, c) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), m); q.scale.set(a, b, c); q.castShadow = true; return q; };
  const cone = (m, r, h) => { const q = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), m); q.castShadow = true; return q; };
  fox.scale.setScalar(grow);
  // he faces +x. The body turns about the hips, so that he can sit
  const body = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group(); fox.add(body);
  put(body, ball(coat, .15, .056, .05), .1, 0, 0); put(body, ball(coat, .066, .064, .053), .01, -.004, 0); put(body, ball(white, .06, .045, .04), .2, -.02, 0);
  body.add(head); head.position.set(.245, .065, 0);
  put(head, ball(coat, .05, .043, .046), 0, 0, 0); put(head, ball(white, .034, .024, .042), .018, -.018, 0); put(head, cone(coat, .026, .08), .068, -.008, 0, 0, 0, -Math.PI / 2); put(head, ball(sock, .009, .009, .009), .108, -.007, 0);
  for (const sg of [-1, 1]) { put(head, cone(coat, .019, .055), -.014, .056, sg * .027, sg * .2); put(head, cone(sock, .009, .02), -.014, .078, sg * .0315, sg * .2); put(head, ball(sock, .006, .007, .005), .036, .012, sg * .031); }
  body.add(tail); tail.position.set(-.045, .012, 0); put(tail, ball(coat, .11, .036, .036), -.1, 0, 0); put(tail, ball(white, .04, .025, .025), -.2, 0, 0);
  const legs = [[.2, .026, 0], [.2, -.026, Math.PI], [0, .03, Math.PI], [0, -.03, 0]].map(([x, z, ph]) => { const g = new THREE.Group(); put(fox, g, x, .12, z); put(g, cyl(.013, .12, sock, 6), 0, -.06, 0); return {g, x, ph}; });

  // each outing as a list of what he does, one thing after another, beginning with the rest at home
  const ground = (x, z) => Math.max(0, hillY(x, z));
  const PACE = .5, EASE = .5, heading = v => Math.atan2(-v.z, v.x), plans = OUTINGS.map(({legs}) => {
    const plan = [{what: 'home', t: AT_HOME}];
    for (const {pts, pace = PACE, over, back} of legs) {
      if (over) { const w = CROSSINGS[over], c = back ? w.home : w.path, L = w.long, face = heading(c.getTangentAt(0)), at = {over: w, c, L, a: 0, face, to: face};
        plan.push({...at, what: 'wait', t: Infinity, from: null, back}, {...at, what: 'look', t: LOOK, from: face, back}, {what: 'walk', on: w, t: L / WARY.trot + EASE, c, L, a: 0, b: L, pace: WARY.trot}); continue; }
      const c = pathOf(pts), L = c.getLength(), dirAt = s => heading(c.getTangentAt(Math.min(1, s / L))); let at = 0;
      for (const [x, z, t, what, face] of pts.filter(p => p.length > 2)) {
        let s = 0, best = 9; for (let i = 0; i <= 2000; i++) { const p = c.getPointAt(i / 2000), d = Math.hypot(p.x - x, p.z - z); if (d < best - 1e-9) { best = d; s = i / 2000 * L; } }
        plan.push({what: 'walk', t: (s - at) / pace + EASE, c, L, a: at, b: s, pace}, {what, t, c, L, a: s, face, from: dirAt(s), to: dirAt(s)}); at = s;
      }
      if (L - at > .01) plan.push({what: 'walk', t: (L - at) / pace + EASE, c, L, a: at, b: L, pace}); else plan[plan.length - 1].to = null;   // it stops at the end of a leg, and leaves the way the next one goes
    }
    plan.main = plan.length; plan.forEach((p, i) => { if (p.to === null) p.to = heading(plan[i + 1].c.getTangentAt(0)); if (p.from === null || i > 1 && p.what === 'walk' && plan[i - 1].what === 'walk') p.from = heading(plan[i - 1].c.getTangentAt(1)); });   // from one leg right into the next he turns as he sets off
    // turning back: from the crossing he gave up, straight to the leg that comes after it on the way home
    plan.slice().forEach((p, i) => { if (p.what !== 'wait' || p.back) return; const next = plan.findIndex((q, k) => k > i && q.back && q.over === p.over) + 3; p.home = plan.length; plan.push({what: 'turn', t: 1.3, c: p.c, L: p.L, a: 0, from: p.face, to: plan[next].from, next}); });
    return plan;
  });
  const inDen = () => ({n: 0, i: 0, k: AT_HOME - WAKES, look: 0, down: 0, was: 0, again: false}), turned = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // on by dt; gives what he is doing then. At a crossing he stays until `sure` says yes, looks both ways, and asks once more before he goes. When that
  // takes too long he turns back, if he isn't on his way home already, and tries the same outing again next time
  const step = (q, dt, sure) => { for (q.k += dt; ; ) { const plan = plans[q.n], p = plan[q.i];
    if (p.what === 'wait') {
      if (q.k >= SETTLE && sure(p, q)) { q.was = q.k; q.i++; q.k = 0; } else if (p.home && q.k >= PATIENCE) { q.i = p.home; q.k = 0; q.again = true; } else return p;
    } else if (q.k < p.t) return p;
    else if (p.what === 'look' && !sure(p, q)) { q.i--; q.k = q.was; return plan[q.i]; }
    else { q.k -= p.t; q.i = p.next ?? q.i + 1; if (q.i === plan.main) { q.i = 0; if (!q.again) q.n = (q.n + 1) % plans.length; q.again = false; } } } };
  const ask = p => clearToCross(p.over, p.back ? 'back' : 'out'), suppose = (p, q) => q.k >= 4 || p.what === 'look';   // suppose: for looking ahead, as if the way were soon clear
  // how far along his path he is: up to pace over EASE seconds, and down again at the end
  const along = (p, k) => p.what !== 'walk' ? p.a : k < EASE ? p.a + p.pace * k * k / EASE / 2 : p.t - k < EASE ? p.b - p.pace * (p.t - k) ** 2 / EASE / 2 : p.a + p.pace * (k - EASE / 2);
  let me = inDen();   // which outing, which part of it, for how long, where he looks, how far he has sat down at a crossing, how long he had waited there, and whether he gave up
  const tn = new THREE.Vector3(), near = new THREE.Vector3();
  return Object.assign(dt => {
    if (!state.running) dt = 0;
    const p = step(me, dt, p => p.what === 'look' || Math.floor(me.k * 4) !== Math.floor((me.k - dt) * 4) ? ask(p) : false), k = me.k, left = p.t - k, going = p.what === 'walk';
    fox.visible = p.what !== 'home'; if (!fox.visible) return;
    const s = along(p, k); me.down = Math.max(0, Math.min(1, me.down + (p.what === 'wait' && k > .6 ? dt : -dt) / .7));
    // at a stop he turns first, then settles, and before he goes on he turns the way he will go
    const speed = going ? Math.min(1, k / EASE, left / EASE) : 0, held = going ? 0 : gently((Math.min(k, left) - .6) / .7), sit = p.over ? gently(me.down) : p.what === 'sit' ? held : 0, sniff = p.what === 'sniff' ? held : 0;
    p.c.getPointAt(Math.min(1, s / p.L), fox.position); p.c.getTangentAt(Math.min(1, s / p.L), tn);
    const turn = going ? p.from === undefined ? heading(tn) : turned(p.from, heading(tn), gently(k / .6)) : left > 1.2 ? turned(p.from, p.face ?? p.from, gently(k / 1.2)) : turned(p.face ?? p.from, p.to, 1 - gently(left / 1.2));
    fox.rotation.y = turn;
    // the pounce: down low, a high leap nose first, then a rummage
    const leap = p.what === 'pounce' && k > 2 && k < 2.7 ? (k - 2) / .7 : 0, low = p.what === 'pounce' ? held : 0, up = 4 * leap * (1 - leap);
    const {x, z} = fox.position, cx = Math.cos(turn) * .16, cz = -Math.sin(turn) * .16;   // on the hill he leans with the slope
    fox.position.y = ground(x, z) + up * .22; fox.rotation.z = (leap ? .7 * Math.cos(leap * Math.PI) * up : 0) + Math.atan2(ground(x + cx, z + cz) - ground(x - cx, z - cz), .32);
    const stride = s / (.24 * grow) * Math.PI * 2, tilt = sit * .85, duck = 1 - gently((Math.hypot(fox.position.x - hx, fox.position.z - hz) - .95) / .45);   // he ducks to get through the mouth of the den
    fox.scale.setScalar(grow * (1 - .25 * duck));
    body.position.set(0, .13 - .07 * sit - .025 * low * (leap ? 0 : 1) - .06 * duck + Math.abs(Math.sin(stride)) * .006 * speed, 0); body.rotation.z = tilt - .12 * low;
    legs.forEach(({g, x, ph}, i) => { const fore = i < 2; g.rotation.z = Math.sin(stride + ph) * .5 * speed + (fore ? up * .9 : -up * .9) + (fore ? 0 : sit * 1.35);
      g.position.x = fore ? x * Math.cos(tilt) - .01 * sit : x - .02 * sit; g.position.y = fore ? .12 + .075 * sit - .055 * duck : .12 - .095 * sit - .055 * duck; g.scale.y = fore ? g.position.y / .12 : 1 - .3 * sit - .45 * duck; });
    // sitting, he watches the nearest train go by, or looks about
    let want = going ? 0 : Math.sin(clock * .8) * .35 * (sit + sniff);
    if (sit) { let best = 5; for (const tr of trains) { const c = tr.cars[tr.loco].getWorldPosition(near), d = Math.hypot(c.x - fox.position.x, c.z - fox.position.z); if (d < best) { best = d; const a = Math.atan2(-(c.z - fox.position.z), c.x - fox.position.x) - turn; want = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(a), Math.cos(a)))); } } }
    if (p.what === 'look') want = 1.1 * Math.sin(k / LOOK * Math.PI * 2);
    me.look += (want - me.look) * Math.min(1, dt * (p.what === 'look' ? 12 : 4));
    head.rotation.set(0, me.look, -tilt - .95 * sniff - .5 * low, 'ZYX'); head.position.y = .065 - .07 * sniff - .04 * low - .05 * duck; head.scale.y = 1 - .35 * duck;
    tail.rotation.set(0, Math.sin(clock * 1.7) * .12 * (1 - speed) + Math.sin(stride) * .06 * speed + sit * .9, .28 - .5 * speed * .3 - tilt * 1.25);
  }, {g: fox,
    doing: () => plans[me.n][me.i],
    // seconds until he is home, if he has to wait for nothing; 0 while he is in
    left: () => { const plan = plans[me.n]; let t = -me.k; if (!me.i) return 0; for (let i = me.i, next; ; i = next) { next = plan[i].next ?? i + 1; t += plan[i].what === 'wait' ? i === me.i ? me.k : SETTLE : plan[i].t; if (next === plan.main) return t; } },
    // where he will be from `lead` seconds from now on, a point a second; in his den, that is its mouth
    ahead: (lead, secs) => { const q = {...me}, out = []; let p = step(q, lead, suppose); for (let i = 0; i <= secs; i++, p = step(q, 1, suppose)) { const at = p.what === 'home' ? v3(OUT[2]) : p.c.getPointAt(Math.min(1, along(p, q.k) / p.L)); at.y = ground(at.x, at.z); out.push(at); } return out; },
    save: () => ({...me}),
    // a layout that can't say where he was has him in his den
    load: o => { const p = o && plans[o.n]?.[o.i]; me = p && Number.isFinite(o.k) && o.k >= 0 && o.k <= p.t ? {n: o.n, i: o.i, k: o.k, look: +o.look || 0, down: +o.down || 0, was: +o.was || 0, again: !!o.again} : inDen(); }});
})();

// ---------- the ducks (made with the lake in town.js): each swims a lap of its own round the lake, by the layout's clock, so they stop
// with Pause and nothing needs keeping. Both laps take as long, so the two always pass each other in the same places. In winter it is
// a shorter one, in the PATCH of water they keep open and out over the ice ----------
const PATCH = (() => { const d = ducks.map(q => q.userData.duck); return {x: (d[0].x + d[1].x) / 2, z: (d[0].z + d[1].z) / 2, rx: 1.25, rz: .75}; })();
const stepDucks = (() => {
  const LAP = 300, WINTER = 120, CALL = 14, EASE = 3;   // seconds: once round in summer and in winter, of which at the duck house, and to get going or stop
  // round the jetty, the rowboat and the reeds; each lap begins and ends at the foot of the duck house's ramp
  const laps = [
    [[3.95, -31.9], [5.6, -30.7], [5.2, -29.6], [3.2, -29.2], [1.1, -30], [.4, -31.4], [1.2, -33], [3.4, -34.1], [6.2, -34.4], [9.3, -34], [11.9, -32.9], [12.6, -31.2], [11.4, -29.6], [9.2, -29], [8, -30.2], [6.4, -31.6], [5, -32.1]],
    [[4, -32.5], [5.6, -33.3], [7.8, -32.8], [10, -31.5], [12, -30.6], [12.3, -31.8], [10.6, -33.3], [8, -33.5], [5.8, -34], [3.6, -33.5], [1.9, -33.2], [1.5, -31.5], [2.5, -30.3], [4.6, -30.4], [7, -30], [6.2, -31.2], [4.9, -32.2]]
  ];
  // in winter: round the open patch, out over the ice and in again; one goes east, the other round their house. One is out while the other swims
  const iced = [
    [[4.05, -31.95], [4.6, -31.65], [5.3, -31.55], [5.95, -31.8], [5.85, -32.25], [5.2, -32.4], [4.7, -32.15], [5, -31.85], [5.7, -31.95], [6.3, -32.15], [7.1, -32.6], [8.4, -32.7], [8.9, -31.9], [8.1, -31.2], [6.6, -30.85], [5.2, -30.8], [4.3, -31.15]],
    [[4.05, -32.05], [4.6, -32.35], [5.3, -32.4], [5.9, -32.15], [5.8, -31.75], [5.1, -31.6], [4.7, -31.85], [5.1, -32.15], [5, -32.7], [4.6, -33.4], [3.6, -33.8], [2.4, -33.3], [1.9, -32.2], [2.3, -31], [3.3, -30.6], [4, -31.1]]
  ];
  const [swims, walks] = [laps, iced].map(l => l.map(pts => { const c = pathOf(pts, true); return {c, L: c.getLength()}; }));
  // feet, for the ice
  const orange = mat(0xe8903a), feet = ducks.map(d => [-1, 1].map(sg => { const g = new THREE.Group(), leg = cyl(.01, .07, orange, 5), web = box(.07, .012, .05, orange); leg.position.y = .035; web.position.set(.02, .006, 0); g.add(leg, web); g.position.set(-.01, 0, sg * .05); g.visible = false; d.add(g); return g; }));
  const tn = new THREE.Vector3();
  return () => ducks.forEach((d, i) => {
    const {c, L} = (winterOn ? walks : swims)[i], lap = winterOn ? WINTER : LAP, t = (clock + i * lap / 2) % lap - CALL, T = lap - CALL, pace = L / (T - EASE), left = T - t;
    const s = t <= 0 ? 0 : t < EASE ? pace * t * t / EASE / 2 : left < EASE ? L - pace * left * left / EASE / 2 : pace * (t - EASE / 2), u = Math.min(1, s / L);
    c.getPointAt(u, tn); d.position.x = tn.x; d.position.z = tn.z; c.getTangentAt(u, tn); d.rotation.y = Math.atan2(-tn.z, tn.x);
    // on the ice it stands on its feet and waddles
    const {x, z} = d.position, up = winterOn ? gently((Math.hypot((x - PATCH.x) / PATCH.rx, (z - PATCH.z) / PATCH.rz) - .95) / .2) : 0, going = t > 0 ? Math.min(1, t / EASE, left / EASE) : 0, step = s / .07 * Math.PI;
    d.position.y = .02 + (1 - up) * Math.sin(clock * 2 + d.userData.duck.ph) * .01 + up * (.06 + Math.abs(Math.sin(step)) * .006 * going);
    d.rotation.x = up * going * Math.sin(step) * .16;
    feet[i].forEach((f, k) => { const a = step + k * Math.PI; f.visible = up > 0; f.position.set(-.01 + Math.cos(a) * .035 * going * up, -.055 * up + Math.max(0, -Math.sin(a)) * .02 * going, f.position.z); });
  });
})();
