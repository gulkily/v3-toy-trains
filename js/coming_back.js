// Keeping and restoring the layout, and the loop that steps everything.
'use strict';

// ---------- coming back: the whole layout as text, written every second and put back when the page opens ----------
// Everything the trains, the pickup, the track, the flowers and the camera go by. New state that should survive a visit
// belongs in snapshot() and restore(). When the track plan has changed since, only the settings and the camera come back.
const TRACK = JSON.stringify([Object.values(segs).map(S => [S.id, +S.len.toFixed(2)]), stops.map(st => [st.name, st.seg]), trains.map(t => [t.name, t.cars.length])]);
const TRAIN_KEYS = ['vel', 'parked', 'resting', 'skipOdo', 'status', 'parkMsg', 'batt', 'hyb', 'vPrev', 'lastBin', 'skips', 'rough', 'arrivedAt', 'held', 'job', 'next', 'jobsDone', 'jobDist', 'jobSeen', 'jobOdo', 'working', 'cruiseNow', 'elec', 'pk', 'arm', 'modeMsg', 'modeT', 'puffClock', 'T', 'lean'];
const SETTINGS = ['ride', 'mode', 'running', 'speed', 'stops', 'wobble', 'park', 'spot', 'bare'];
const r2 = x => Math.round(x * 100) / 100;
function snapshot(now) {
  return {v: 1, track: TRACK, winter: state.winter, snow: keepSnow(), clock, visited, learned, dirt, ageAcc, gateK, flowers: keepFlowers(now), truck: truck.save(), lamps: [sigT, signals.map(g => g.aspect).join('')], holds: railTruck.both.map(o => [o.inside, ...o.holds].map(h => h && [signals.indexOf(h.g), h.parts])), evening: evening(),
    state: Object.fromEntries(SETTINGS.map(k => [k, state[k]])), views: {overview: views.overview, follow: views.follow, cab: views.cab},
    switches: Object.fromEntries(switches.map(l => [l.id, [l.cross, !!l.manual]])),
    trains: trains.map(t => ({...Object.fromEntries(TRAIN_KEYS.map(k => [k, t[k]])), dwell: t.dwell === Infinity ? 'held' : t.dwell, at: stops.indexOf(t.atStop), skipAt: stops.indexOf(t.skip)}))};
}
function restore(o) {
  const same = o.track === TRACK; day = null; truck.stay = false;
  for (const k of SETTINGS) if (o.state[k] !== undefined && (same || k !== 'park')) state[k] = o.state[k];
  if (same) {
    clock = o.clock; ageAcc = o.ageAcc; gateK = o.gateK; Object.assign(visited, o.visited); learned = {...o.learned};   // a layout kept before there were lessons has none
    for (const k in dirt) delete dirt[k]; Object.assign(dirt, o.dirt);
    for (const l of switches) { const [cross, manual] = o.switches[l.id] || [l.cross, l.manual]; Object.assign(l, {cross, manual}); syncSwitch(l); }
    claims.clear();
    trains.forEach((t, i) => { const q = o.trains[i]; for (const k of TRAIN_KEYS) t[k] = q[k];
      Object.assign(t, {dwell: q.dwell === 'held' ? Infinity : q.dwell, atStop: stops[q.at] || null, skip: stops[q.skipAt] || null, sownLast: null});
      if (t.panto) setPanto(t.panto, t.pk); placeTrain(t); });
    bringFlowers(o.flowers, o.sown); bringSnow(o.snow); truck.load(o.truck); stepTruck(0); paintWear(); updateSignals();
    if (o.lamps && o.lamps[1].length === signals.length) { sigT = o.lamps[0]; signals.forEach((g, i) => showAspect(g, +o.lamps[1][i])); }   // the trains obey the lamps, so they come back exactly as they were
    // what each vehicle holds comes back too; in a layout kept before there was anything to hold, each has the block it stands in
    const known = o.holds && o.lamps[1].length === signals.length;
    railTruck.both.forEach((u, i) => { const at = placeOf(u), held = h => h && {g: signals[h[0]], parts: h[1]}; u.lights = []; u.noseAt = at && {seg: at.seg, s: at.s + noseHalf(u)};
      u.holds = known ? o.holds[i].slice(1).map(held) : []; u.inside = known ? held(o.holds[i][0]) : at && !u.parked ? blockAround(u) : null; });
    if (o.evening && state.park) togglePark();   // kept in the evening of the first day: the trains are let out, not left in the depot
  }
  syncAuto(); syncPark(); syncUI(); syncPanels(); stopsBox.checked = state.stops; wobBox.checked = state.wobble;
  const {mode, spot} = state; setMode(mode, true); state.spot = (!UNDERS && spot === UNDER.name ? null : spot) || null;   // a visit kept under the tables comes back above them
  for (const k in views) Object.assign(views[k], o.views[k]);
  if (watching()) { frame(); nextUp(); }
  syncRide(); placeCamera(); if (diag.classList.contains('open')) drawDiagram();
}
// ---------- setting the whole layout aside for the highlights tour (tour.js), and bringing it back as if nothing had happened. What a visit keeps is
// not quite enough for that: it leaves out the evening and the order in which the flowers are tended, and forgets what Watch was doing and how the snow was cut ----------
const copied = o => o && {...o};
function setAside() {
  return {kept: JSON.stringify(snapshot(true)), chanceAt, day: copied(day), sown: trains.map(t => t.sownLast), told: {...told}, dusk, stay: truck.stay, flowers: flowers.map(p => [p.i, p.kind, p.born, p.done, p.next]), air: seeds.map(n => n.age < 99 && {...n}), seeds: [seedDue, seedNext, tended],
    snow: {leftAt: lying.leftAt.slice(), runAt: lying.runAt.slice(), fell: lying.fell, astray: lying.astray, was: cutters.map(c => c.was)},
    watch: {place: copied(place), shot: copied(shot), ball: copied(ball), upNow: copied(upNow), shown: {...shown}, blend: copied(blend), glide: copied(glide), at: camera.position.clone(), look: curLook.clone(), paths, wasAt: new Map([...wasAt].map(([o, p]) => [o, p.clone()])),
      plain: [rest, lastHigh, lastUp, turn, sinceFlight, quietFor, askedAt, answer]}};
}
function bringBack(own) {
  const o = JSON.parse(own.kept), {bare} = state, w = own.watch; while (puffs.length) { const p = puffs.pop(); scene.remove(p); p.material.dispose(); p.geometry.dispose(); }
  for (const k in visited) delete visited[k]; restore({...o, flowers: null, evening: false}); state.bare = bare; syncPanels();
  for (const [i, kind, born, done, next] of own.flowers) { const p = plantOn(i, kind, born, done); drawFlower(p); p.next = next; } keptList = null; own.air.forEach((n, i) => { if (n) Object.assign(seeds[i], n, {still: false}); }); [seedDue, seedNext, tended] = own.seeds;
  lying.leftAt.set(own.snow.leftAt); lying.runAt.set(own.snow.runAt); lying.pieces.forEach(settle); lying.astray = own.snow.astray; cutters.forEach((c, i) => c.was = own.snow.was[i]);
  trains.forEach((t, i) => t.sownLast = own.sown[i]); day = own.day; for (const k in told) delete told[k]; Object.assign(told, own.told); truck.stay = own.stay; setDusk(own.dusk);
  for (const k in shown) delete shown[k]; Object.assign(shown, w.shown); ({place, shot, ball, upNow, blend, glide, paths} = w); [rest, lastHigh, lastUp, turn, sinceFlight, quietFor, askedAt, answer] = w.plain; wasAt.clear(); for (const [q, p] of w.wasAt) wasAt.set(q, p);
  Object.assign(state, {mode: o.state.mode, ride: o.state.ride, spot: o.state.spot}); if (glide) glide.v = V(); for (const k in views) Object.assign(views[k], o.views[k]); camera.position.copy(w.at); curLook.copy(w.look); syncRide(); frame(); chanceAt = own.chanceAt;
}
const fresh = JSON.stringify(snapshot());
// a first visit and Start over begin the same way, with the same seed and from the same kept text, so they play the same hour.
// The seed comes first: bringing the flowers back already takes choices
const begin = () => { syncSeason(); setDusk(0); reseed(); restore(JSON.parse(fresh)); freshSnow(); startDay(); opening(); };
{ const text = loadKept(); if (text) try { const o = JSON.parse(text); if (o.v === 1) { if (window.trainWinter === undefined) state.winter = o.winter ?? null; syncSeason(); restore(o); } else begin(); } catch (e) { console.warn('The kept layout could not be used.', e); begin(); } else begin(); }
let kept = '';
const keepNow = now => { if (touring()) return; const text = JSON.stringify(snapshot(now === true)); if (text !== kept) keep(kept = text); };
setInterval(keepNow, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) keepNow(true); }); addEventListener('pagehide', () => keepNow(true));
// the first tap asks, the second within 3 seconds puts everything back to the beginning
{ const b = document.getElementById('startOver'); let asked = 0; const ask = on => { clearTimeout(asked); asked = on ? setTimeout(() => ask(false), 3000) : 0; b.textContent = on ? 'Sure?' : 'Start over'; };
  b.onclick = () => { if (!asked) { ask(true); return; } ask(false); begin(); keepNow(); }; }

solids = findSolids(); boards = findBoards();   // now, not in the middle of the first change of scene
let diagT = 0;
// for tests (tools/hour.py): what the layout is doing now. Reads only
const POSTS = signals.map(g => [g.seg, g.s]), TRACKS = Object.fromEntries(Object.values(segs).map(S => [S.id, [S.len, !!S.loop]]));
// the signals whose block runs within `r` of a spot: the lamps that should be red while something stands there
const guards = (x, z, r) => blocks().map((B, i) => B.pts.some(p => Math.hypot(p.x - x, p.z - z) < r) ? i : -1).filter(i => i >= 0);
// the track plan, for a test that walks it by itself: each line's points every quarter unit, where it leads, and the switches along it
window.trainMap = () => ({points: Object.fromEntries(Object.values(segs).map(S => [S.id, Array.from({length: Math.floor(S.len * 4) + 1}, (_, i) => { const p = S.curve.getPointAt(Math.min(1, i / 4 / S.len)); return [p.x, p.z]; })])),
  to: Object.fromEntries(Object.values(segs).filter(S => !S.loop).map(S => [S.id, [S.to, S.sTo]])), links: links.filter(l => !(l.road > 1)).map(l => [l.id, l.from, l.sFrom, (l.sw || l).id])});
window.trainProbe = () => ({clock, posts: POSTS, tracks: TRACKS, lamps: signals.map(g => g.aspect).join(''), lampChecks, running: state.running, chance: chanceAt, plants: flowers.length, opening: !!place?.opening, az: V().az, pol: V().pol,
  get wear() { return Object.fromEntries(JOBS.map(j => [j, jobDirt(j)])); }, job: trains.find(t => t.service).job, rough: trains.filter(t => t.rough).map(t => t.name), park: state.park, snow: {left: lying.left, main: lying.main, rails: lying.rails, waited: lying.waited, astray: lying.astray}, day: day && day.part, home: trains.every(t => t.parked), across: Object.fromEntries(switches.map(l => [l.id, l.cross])), ran: Object.fromEntries(trains.map(t => [t.name, t.T.odo])),
  scene: upNow && {at: upNow.t, name: upNow.name, level: upNow.level, story: upNow.story?.name || null, who: (upNow.story?.who || []).map(q => q.name), mode: state.mode},
  vehicles: [...trains.map(t => ({name: t.name, status: t.status || '', vel: t.vel, at: t.cars[t.loco].position.toArray(), arm: t.panto ? t.pk : null, seg: t.T.seg, s: t.T.s, half: noseHalf(t), cars: t.cars.map(c => [c.position.x, c.position.z])})),
    {name: 'Pickup', status: truck.status || '', vel: truck.vel, at: truck.g.position.toArray(), seg: truck.railAt?.seg ?? null, s: truck.railAt?.s ?? null, half: noseHalf(railTruck.proxy), cars: railTruck.on ? [[(railTruck.at || truck.g.position).x, (railTruck.at || truck.g.position).z]] : [], onTrack: truck.onTrack, onRail: truck.onRail, kind: truck.moves[truck.mi]?.k || null,
      near: trackDist(truck.g.position.x, truck.g.position.z) < .67 ? guards(truck.g.position.x, truck.g.position.z, .75) : null}]});
// the layout moves in steps of exactly 1/60 s, however fast the screen draws, so every device plays the same hour. A frame runs as many
// steps as its time rounds to (one on a 60 Hz screen, none or one on a 120 Hz screen) and draws once; a slow device gets at most 3, and
// the layout runs slower rather than jumping
const STEP = 1 / 60, MOST = 3;
let last = performance.now(), owed = 0;
function loop(now) {
  owed += Math.min(.25, (now - last) / 1000); last = now;
  let n = Math.round(owed / STEP); if (n > MOST) { n = MOST; owed = 0; } else owed -= n * STEP;
  while (n-- > 0) stepAll(STEP, now);
  tickWatch(now);
  drawLeaving(); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true;
  givePicture(cvs);
  requestAnimationFrame(loop);
}
function stepAll(dt, now) {   // not "step": the pickup has a step of its own
  if (state.running) clock += dt;
  if (state.running) {
    for (const tr of trains) drive(tr, dt);
    afterDrive(dt);
    stepTruck(dt); stepSnow(dt);
    stepDay(); stepDusk(dt); stepFireworks(); stepHearth();
    for (const o of railTruck.both) nosePast(o);
    for (const tr of trains) {
      if (tr.panto) {   // electric under the wire on the inner loop, diesel everywhere else; drive() says where the arm should be, and it moves only on a standing train
        if (tr.vel === 0) { tr.pk += Math.max(-dt * .8, Math.min(dt * .8, tr.elec - tr.pk)); if (Math.abs(tr.elec - tr.pk) < 1e-9) tr.pk = tr.elec; }
        setPanto(tr.panto, tr.pk);
        tr.modeT -= dt;
      }
      tr.puffClock += tr.parked ? 0 : dt * (tr.vel / KMH + (tr.dwell > 0 ? 6 : 0)) / 40;   // no steam once parked   // a lazy puff or two while standing
      if (tr.puffClock > .25) {
        tr.puffClock = 0;
        if (tr.pk > .5 || tr.electric || tr.hyb) continue;   // no exhaust while running electric or on battery
        tr.cars[tr.loco].children[4].getWorldPosition(stackWorld);
        const p = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), puffM.clone());
        p.position.copy(stackWorld).setY(stackWorld.y + .2); p.userData.age = 0;
        p.visible = !(state.mode === 'cab' && tr === rider()); scene.add(p); puffs.push(p);
      }
    }
  }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]; p.userData.age += dt;
    const a = p.userData.age; p.position.y += dt * .6;
    { // under the depot roof, steam spreads out under it and escapes past the nearest open side
      const sh = D.shed, lx = p.position.x - sh.x, lz = p.position.z - sh.z, hx = sh.w / 2 + .3, hz = sh.d / 2 + .3;
      if (Math.abs(lx) < hx && Math.abs(lz) < hz && p.position.y > 1.3) {
        p.position.y = Math.min(p.position.y, 1.6);
        if (hx - Math.abs(lx) < hz - Math.abs(lz)) p.position.x += Math.sign(lx || 1) * dt * 1.4; else p.position.z += Math.sign(lz || 1) * dt * 1.4;
      }
    } p.scale.setScalar(1 + a * 2.2); p.material.opacity = Math.max(0, .55 - a * .35);
    if (a > 1.6) { scene.remove(p); p.material.dispose(); p.geometry.dispose(); puffs.splice(i, 1); }
  }
  if (glide) {
    glide.t = Math.min(1, glide.t + dt * 1.6);
    const k = 1 - (1 - glide.t) ** 3;
    for (const key of ['az', 'pol', 'zoom', 'px', 'pz', 'py']) if (key in glide.to) glide.v[key] = (glide.from[key] || 0) + (glide.to[key] - (glide.from[key] || 0)) * k;
    if (glide.t >= 1) glide = null;
  } else if (Math.abs(spin) > .0004 && !pts.size) { V().az += spin; spin *= .92; }
  gateK += Math.max(-dt * 1.2, Math.min(dt * 1.2, (state.park ? 1 : 0) - gateK));
  gateLeaves.forEach(g => g.rotation.y = g.userData.open * (1 - gateK));
  if ((wearT -= dt) < 0) { wearT = .2; paintWear(); }
  if ((sigT -= dt) < 0) { sigT = .15; updateSignals(); }
  if (state.running) { flySeeds(dt); tendFlowers(dt); }
  if (camera.position.y < 0) { const t = now / 1000 % 7.3, near = camera.position.distanceTo(underEyes[0].getWorldPosition(stackWorld)) < 15, k = near || t < .16 || (t > .5 && t < .62) ? .06 : 1; underEyes.forEach(e => e.scale.y += (k - e.scale.y) * .5); }
  { const L = fibre.getLength(); for (const f of fibreLights) { f.u = ((f.u + f.dir * dt * 7 / L) % 1 + 1) % 1; fibre.getPointAt(f.u, f.m.position); f.m.position.y = .14; } }
  dispatchFlash = Math.max(0, dispatchFlash - dt * 1.5);
  for (const m of thinkLamps) m.color.setRGB(.27 + .73 * dispatchFlash, .77 + .23 * dispatchFlash, .42 + .58 * dispatchFlash);   // green, flashing white when a switch is set
  if (charger.lamp) { const g = trains.find(t => t.electric), on = g && onCharger(g); charger.lamp.color.setHex(!on ? 0x333333 : g.batt >= 1 ? 0x46c46a : (performance.now() % 1000 < 550 ? 0xf0a030 : 0x5a3a10)); }   // amber blinking while charging, green when full
  { const tt = performance.now() / 1000; for (const d of ducks) { const u = d.userData.duck, a = tt * .25 + u.ph; d.position.x = u.x + Math.sin(a) * .5; d.position.z = u.z + Math.sin(a * 2) * .22; d.rotation.y = Math.atan2(-Math.sin(a * 2) * .44, Math.cos(a) * .5); d.position.y = .02 + Math.sin(tt * 2 + u.ph) * .01; } }
  if (diag.classList.contains('open') && (diagT -= dt) < 0) { diagT = .1; drawDiagram(); }
  for (const tr of trains) placeTrain(tr, dt);
  stepFox(dt);
  updateCab(state.running ? dt : 0);
  placeCamera(dt);
  stepTour(dt);
}
requestAnimationFrame(loop);
