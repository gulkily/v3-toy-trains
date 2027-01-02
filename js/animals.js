// The town's animals that move: the fox and the ducks. Their homes are in nature.js.
'use strict';

// ---------- may an animal cross here? Sure only when nothing could get near before it is well over: every train is taken to run at top speed from
// this moment on, whatever its own speed and however the switches are set, so a train standing at a platform counts as coming. The answer
// is no when that can't be worked out. Reads where things are and changes nothing ----------
const WARY = {rail: 1.5, near: 3, trot: 1, spare: 1.5,   // rail: an animal keeps this far from every rail unless it is crossing; near: nothing on wheels may come this close to it meanwhile; trot: its speed across; spare: seconds on top
  train: 100 * KMH * 1.25, truck: 40 * KMH, road: 30 * KMH};   // the most a train (the works train on its way to a job), and the pickup on the rails and on a road, ever do
// the places to cross, from one waiting spot to the other. Nobody waits in between
const CROSSINGS = {
  lake: [[-5.6, -32], [-2.4, -32]],
  outer: [[-17.1, 2.5], [-13.9, 2.5]],
  inner: [[-12.6, 1.5], [-9.4, 1.5]],
  bridge: [[-17.3, -18.9], [-17.3, -10.6]]   // the pickup's wooden one
};
for (const k in CROSSINGS) { const [a, b] = CROSSINGS[k].map(v3), long = a.distanceTo(b), pts = []; for (let d = 0; d <= long + .1; d += .25) pts.push(a.clone().lerp(b, Math.min(1, d / long)));
  const rails = {}; for (const S of Object.values(segs)) for (let s = 0; s <= S.len; s += .25) { const p = S.curve.getPointAt(Math.min(1, s / S.len)); if (pts.some(q => Math.hypot(q.x - p.x, q.z - p.z) < WARY.rail)) (rails[S.id] = rails[S.id] || []).push(s); }
  const risky = pts.filter(q => trackDist(q.x, q.z) < WARY.rail);   // where it is too near the rails to be met by anything; on a road, all of it
  CROSSINGS[k] = {a, b, long, pts: risky.length ? risky : pts, rails, on: risky.length ? 'rails' : 'road', secs: long / WARY.trot + WARY.spare}; }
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
  const gap = (w, p) => Math.min(...w.pts.map(q => Math.hypot(q.x - p.x, q.z - p.z)));
  return w => {
    if (gap(w, truck.g.position) < WARY.near + (w.on === 'road' ? WARY.road : WARY.truck) * w.secs) return false;
    const far = WARY.near + WARY.train * w.secs;
    return trains.every(t => t.cars.every(c => gap(w, c.position) > WARY.near) && reach(t.T.seg, t.T.s + CAR_LEN / 2, far, w.rails) >= far);
  };
})();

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

// ---------- the ducks (made with the lake in town.js): each swims a lap of its own round the lake, by the layout's clock, so they stop
// with Pause and nothing needs keeping. Both laps take as long, so the two always pass each other in the same places ----------
const stepDucks = (() => {
  const LAP = 300, CALL = 14, EASE = 3;   // seconds: once round, of which at the duck house, and to get going or stop
  // round the jetty, the rowboat and the reeds; each lap begins and ends at the foot of the duck house's ramp
  const laps = [
    [[3.95, -31.9], [5.6, -30.7], [5.2, -29.6], [3.2, -29.2], [1.1, -30], [.4, -31.4], [1.2, -33], [3.4, -34.1], [6.2, -34.4], [9.3, -34], [11.9, -32.9], [12.6, -31.2], [11.4, -29.6], [9.2, -29], [8, -30.2], [6.4, -31.6], [5, -32.1]],
    [[4, -32.5], [5.6, -33.3], [7.8, -32.8], [10, -31.5], [12, -30.6], [12.3, -31.8], [10.6, -33.3], [8, -33.5], [5.8, -34], [3.6, -33.5], [1.9, -33.2], [1.5, -31.5], [2.5, -30.3], [4.6, -30.4], [7, -30], [6.2, -31.2], [4.9, -32.2]]
  ].map(pts => { const c = new THREE.CatmullRomCurve3(pts.map(v3), true, 'centripetal'); return {c, L: c.getLength()}; });
  const tn = new THREE.Vector3();
  return () => ducks.forEach((d, i) => {
    const q = d.userData.duck; d.position.y = .02 + Math.sin(clock * 2 + q.ph) * .01;
    if (winterOn) { const a = clock * .25 + q.ph; d.position.x = q.x + Math.sin(a) * .5; d.position.z = q.z + Math.sin(a * 2) * .22; d.rotation.y = Math.atan2(-Math.sin(a * 2) * .44, Math.cos(a) * .5); return; }   // the open patch in the ice
    const {c, L} = laps[i], t = (clock + i * LAP / 2) % LAP - CALL, T = LAP - CALL, pace = L / (T - EASE), left = T - t;
    const s = t <= 0 ? 0 : t < EASE ? pace * t * t / EASE / 2 : left < EASE ? L - pace * left * left / EASE / 2 : pace * (t - EASE / 2), u = Math.min(1, s / L);
    c.getPointAt(u, tn); d.position.x = tn.x; d.position.z = tn.z; c.getTangentAt(u, tn); d.rotation.y = Math.atan2(-tn.z, tn.x);
  });
})();
