// The central switcher, its buttons, and station stops and spacing.
'use strict';

// ---------- the central switcher ----------
// One controller sets every switch. Each train's duty says which way it wants to go at each junction; the controller sets
// each switch for the nearest train coming up to it, a few lengths ahead, and lets only one train at a time onto the bridge
// block (a train that needs the bridge while it's busy waits at the junction). A switch tapped by hand is held where you put it,
// and trains follow it, until Auto switching is turned back on.
//   Red: the outer loop, over to East End every other time it passes the Bridge switch
//   Green: the wired inner loop
//   Service: one job at a time, picked by wear plus time since its last visit, so every part of the layout comes up in turn
//   Park all: everyone to the depot, inner-loop trains crossing out at the Front switch
// In Run only the works train uses the depot roads; the passenger trains call at East End.
const eastIds = () => ['east', 'loop', ...depotRoads.map(r => r.id)];
const JOBS = ['outer', 'inner', 'east', 'lake'], SERVICE_AGE = 300;   // 300 s without a visit weighs as much as fully worn track
const JOB_SHORT = {outer: 'outer', inner: 'inner', east: 'depot', lake: 'lake'};
const JOB_MSG = {outer: 'working outer loop', inner: 'working inner loop', east: 'working depot table', lake: 'working lake line', rest: 'off to the depot to rest'};
// when all the track is in good shape the works train rests on its depot road, and heads out again once wear builds up
const REST = {mean: .3, bin: .55}, WAKE = {mean: .5, bin: .85}, MIN_REST = 120;   // seconds
function needsWork(lim) {
  if (JOBS.some(j => jobDirt(j) > lim.mean)) return true;
  for (const id in segs) for (let b = 0, n = binCount(id); b < n; b++) if (wearOf(id + ':' + b) > lim.bin) return true;
  return false;
}
const visited = {outer: 0, inner: 0, east: 0, lake: 0};
const jobDirt = j => j === 'east' ? regionDirt(eastIds()) : segDirt(j);
let learned = {};   // the lines where a passenger train has had to slow down: from then on their wear counts twice
const learn = id => { const j = JOBS.includes(id) ? id : eastIds().includes(id) ? 'east' : null; if (DAY.lesson && j) learned[j] = true; };   // the crossovers between the loops are nobody's line
const jobScore = j => jobDirt(j) * (learned[j] ? 2 : 1) + (clock - visited[j]) / SERVICE_AGE;
// the works train plans one job ahead: it commits to its next job when it starts the current one, so the plan doesn't flicker
const bestJob = except => JOBS.filter(j => j !== except).sort((a, b) => jobScore(b) - jobScore(a))[0];
// every third job is also a sowing lap: the works train sows the verges of that job's own line as it cleans. Only finished
// jobs count, so a sowing lap cut short by Park all is taken up again on the next run
const SOW_EVERY = 3;
const sowing = tr => tr.service && !tr.parked && !state.park && !!tr.job && tr.job !== 'rest' && (tr.jobsDone || 0) % SOW_EVERY === SOW_EVERY - 1;
const endJob = tr => { visited[tr.job] = clock; tr.jobsDone = (tr.jobsDone || 0) + 1; nextJob(tr); };
// the verge beside the back of the repair car, if this lap sows it
const vergeAt = tr => { const {seg, s} = tr.T, S = segs[seg], at = s - CAR_LEN; return sowing(tr) && seg === tr.job && (S.loop || at >= 0) ? verges[seg + ':' + Math.floor((S.loop ? wrap(at / S.len) * S.len : at) / VERGE)] : null; };
function sowAsYouGo(tr) { const V = vergeAt(tr); if (V && V !== tr.sownLast) { tr.sownLast = V; sowVerge(V); } }
function nextJob(tr) {
  tr.job = !needsWork(REST) ? 'rest' : tr.next && tr.next !== tr.job ? tr.next : bestJob();
  tr.next = tr.job === 'rest' ? null : bestJob(tr.job);
  tr.jobDist = 0; tr.jobSeen = false; tr.jobOdo = tr.T.odo;
}
// a job is a full lap of its loop, or a visit to the east table that works every depot road and the balloon's far end that
// needs it (coming round again through the turn-back) before heading back over the bridge
function stepJob(tr) {
  if (!tr.service || state.park) return;
  if (tr.parked) { if (tr.resting && clock - tr.arrivedAt > MIN_REST && needsWork(WAKE)) Object.assign(tr, {parked: false, resting: false, dwell: 1, job: null, parkMsg: '', status: 'leaving the depot'}); return; }
  if (!tr.job) nextJob(tr);
  if (tr.job === 'rest') { if (needsWork(WAKE)) nextJob(tr); return; }
  const moved = tr.T.odo - tr.jobOdo; tr.jobOdo = tr.T.odo;
  if (tr.job === 'east' || tr.job === 'lake') { const L = tr.job === 'east' ? eastLink : lakeLink; if (inBlock(tr, L)) tr.jobSeen = true; else if (tr.jobSeen) endJob(tr); }
  else if (tr.T.seg === tr.job && (tr.jobDist += moved) >= segs[tr.job].len) endJob(tr);
}
function serviceWant(tr, l) {
  if (l.road || l.id === 'loop') {
    if (tr.job !== 'east') return tr.job === 'rest' && l.road ? freeRoad(tr) : null;
    const r = depotRoads.filter(r => roadFree(tr, r)).sort((a, b) => segDirt(b.id) - segDirt(a.id))[0], rd = r ? segDirt(r.id) : 0;
    const r1 = depotRoads[0], far = ahead('east', r1.sFrom + 1, segs[r1.id].sTo - r1.sFrom - 2);   // the balloon's far end, past East End
    if (l.road) return r && rd > NEED && rd >= far ? r : null;
    return rd > NEED || far > NEED ? l : null;
  }
  if (l.J) return l.id === (tr.job === 'rest' ? 'east' : tr.job) && !blockBusy(tr, l) ? l : null;
  if (l.id === 'back') return tr.job === 'inner' ? l : null;
  if (l.id === 'front') return tr.job !== 'inner' ? l : null;
  return null;
}
function want(tr, l) {
  if (state.park) return l.id === 'front' ? l : l === eastLink ? (blockBusy(tr, l) ? null : l) : l.road ? freeRoad(tr) : null;
  if (tr.service) return serviceWant(tr, l);
  if (tr.electric) return l.id === 'back' ? l : null;
  if (tr.outer) return l.id === 'front' ? l : l.J && (tr.skips[l.id] || 0) >= 1 && !blockBusy(tr, l) ? l : null;   // each branch every other time round
  return null;
}
const wantsBranch = (tr, l) => state.park ? l === eastLink : tr.service && l.id === (tr.job === 'rest' ? 'east' : tr.job);
// a switch held by hand: trains follow it, but never onto a busy bridge, and in Run only the works train uses the depot roads
function follow(tr, l) { const sw = l.sw || l; if (!sw.cross) return null; if (l.road) return tr.service || state.park ? freeRoad(tr) : null; return l.J && blockBusy(tr, l) ? null : l; }
const route = (tr, l) => (l.sw || l).manual ? follow(tr, l) : want(tr, l);
// trains coming up to a switch claim it; the nearest claim wins and the controller sets the switch for it
const claims = new Map();
function claim(tr, l, go, d) { const sw = l.sw || l, c = claims.get(sw); if (!c || d < c.d) claims.set(sw, {d, cross: !!go, tr}); }
function applyClaims() {
  for (const sw of switches) { const c = claims.get(sw); sw.claim = c ? c.tr : null; if (c && !sw.manual && sw.cross !== c.cross) { sw.cross = c.cross; syncSwitch(sw); dispatchFlash = 1; } }
  claims.clear();
}
function enter(tr, seg, s, over) { const T = tr.T; T.seg = seg; T.s = s + over; T.hist.push({seg, odo: T.odo - over, s}); }
function advance(tr, ds) {
  const T = tr.T, seg = segs[T.seg];
  T.odo += ds;
  const s = T.s + ds;
  for (const l of links) {
    if (l.from !== seg.id || l.road > 1) continue;   // the depot roads share one branch point; road 1 stands for them
    let j = l.sFrom; if (seg.loop && j < T.s) j += seg.len;
    if (j >= T.s && j < s) {
      const go = route(tr, l), sw = l.sw || l;
      if (!sw.manual && sw.cross !== !!go) { sw.cross = !!go; syncSwitch(sw); }   // normally the controller has set it already
      if (tr.outer && l.J && !state.park) tr.skips[l.id] = go ? 0 : (tr.skips[l.id] || 0) + 1;
      if (go) { enter(tr, go.id, 0, s - j); return prune(tr); }
    }
  }
  if (seg.loop) T.s = s % seg.len;
  else if (s >= seg.len) {
    enter(tr, seg.to, seg.sTo, s - seg.len);
    T.s %= segs[seg.to].len;
  } else T.s = s;
  prune(tr);
}
// the service train notes each 2-unit stretch once its last car has passed over it
let clock = 0;
const binOf = (id, s) => { const S = segs[id]; return id + ':' + Math.min(Math.ceil(S.len / WEAR_BIN) - 1, Math.floor((S.loop ? wrap(s / S.len) * S.len : Math.max(0, Math.min(S.len, s))) / WEAR_BIN)); };
function tailBin(tr) { const h = tr.T.hist, x = tr.T.odo - tr.LEN; let e = h[0]; for (let i = h.length - 1; i >= 0; i--) if (h[i].odo <= x) { e = h[i]; break; } return binOf(e.seg, e.s + (x - e.odo)); }
const dirt = {}, wearOf = k => dirt[k] ?? START_WEAR;
const binCount = id => Math.ceil(segs[id].len / WEAR_BIN);
// Where routes lie on top of each other (the legs of a junction, a bridge line used both ways) they share the same ballast,
// so their stretches wear and come clean together. `near` lists the stretches whose middle is within r of a point.
const bins = [], binGrid = new Map(), cell = (x, z) => Math.floor(x) + ',' + Math.floor(z);
for (const id in segs) for (let b = 0, n = binCount(id); b < n; b++) {
  const S = segs[id], p = S.curve.getPointAt((b * WEAR_BIN + Math.min(S.len, (b + 1) * WEAR_BIN)) / 2 / S.len), c = cell(p.x, p.z), o = {k: id + ':' + b, i: bins.length, x: p.x, z: p.z};
  bins.push(o); if (!binGrid.has(c)) binGrid.set(c, []); binGrid.get(c).push(o);
}
const near = (x, z, r) => { const out = [];   // r up to 1, the size of a grid cell
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of binGrid.get(cell(x + i, z + j)) || []) { const d = Math.hypot(o.x - x, o.z - z); if (d < r) out.push({o, d}); }
  return out; };
const SHARE = .3;   // a bed is .42 to each side, so this close most of it is the same ground
const shared = Object.fromEntries(bins.map(o => [o.k, near(o.x, o.z, SHARE).map(q => q.o.k)]));   // includes the stretch itself
const cleanBin = k => { for (const q of shared[k]) dirt[q] = 0; };
const wearBin = k => { const w = Math.min(1, wearOf(k) + TRAIN_WEAR); for (const q of shared[k]) dirt[q] = Math.max(wearOf(q), w); };
const segDirt = id => { let t = 0; const n = binCount(id); for (let b = 0; b < n; b++) t += wearOf(id + ':' + b); return t / n; };
const regionDirt = ids => { let t = 0, n = 0; for (const id of ids) { const c = binCount(id); t += segDirt(id) * c; n += c; } return t / n; };
// mean wear over the next `len` of track from (id, s), running straight on at every junction
function ahead(id, s, len) {
  let S = segs[id], x = s, t = 0, n = 0;
  for (let d = 0; d < len; d += 2, x += 2) { if (!S.loop && x >= S.len) { x = S.sTo + (x - S.len); S = segs[S.to]; } t += wearOf(binOf(S.id, x)); n++; }
  return t / n;
}
// each frame: track ages, trains wear the stretch their last car has just left, the works train cleans it
let ageAcc = 0;
function stepWear(dt) {
  if ((ageAcc += dt) > .5) { for (const id in segs) for (let b = 0, n = binCount(id); b < n; b++) { const k = id + ':' + b; dirt[k] = Math.min(1, wearOf(k) + ageAcc * TIME_WEAR); } ageAcc = 0; }
  for (const tr of trains) {
    if (tr.parked) continue;
    if (tr.service && !state.park) {   // the works train cleans the track under its leading car, where it is working
      const {seg, s} = tr.T; for (let d = 0; d <= CAR_LEN; d += WEAR_BIN) if (segs[seg].loop || s - d >= 0) cleanBin(binOf(seg, s - d));
      continue;
    }
    const k = tailBin(tr);   // other trains wear the stretch their last car has just left
    if (k !== tr.lastBin) wearBin(k);
    tr.lastBin = k;
  }
}
// Green's battery: it runs down off the wire, tops up slowly under the inner loop's wire, and charges at the post beside
// depot road 3. With too little charge to reach the wire, Green waits on the charger after Park all is released.
const BATT_RANGE = 450, CHARGE_TIME = 60, WIRE_TOPUP = 300, LEAVE_CHARGE = .45;
const onCharger = tr => tr.electric && tr.T.seg === chargeRoad.id && tr.vel === 0 && (tr.parked || tr.dwell > 0);
const onWire = tr => tr.T.seg === 'inner' && tr.pk > .5;   // under the wire with the arm on it; arm down, it is one more stretch of plain track
// the service train is a hybrid: electric under the wire, battery around the depot table and while standing (diesel off,
// no exhaust), diesel elsewhere; the wire, the running diesel and its own braking charge the battery
function stepHybrid(tr, dt) {
  const want = tr.T.seg !== 'inner' && tr.batt > .05 && (inEast(tr) || tr.dwell > 0 || tr.parked);
  if (want !== tr.hyb) { tr.hyb = want; tr.modeMsg = want ? 'diesel off, battery' : 'diesel on'; tr.modeT = 3; }
  if (onWire(tr)) tr.batt += dt / WIRE_TOPUP;
  else if (tr.hyb) tr.batt -= tr.vel * dt / BATT_RANGE;
  else if (tr.vel > 0) tr.batt += dt / 900;
  if (tr.vel < tr.vPrev) tr.batt += (tr.vPrev - tr.vel) * .03;   // braking puts a little back
  tr.vPrev = tr.vel; tr.batt = Math.max(0, Math.min(1, tr.batt));
}
function stepBattery(tr, dt) {
  if (tr.service) return stepHybrid(tr, dt);
  if (!tr.electric) return;
  if (onCharger(tr)) tr.batt += dt / CHARGE_TIME;
  else if (onWire(tr)) tr.batt += dt / WIRE_TOPUP;
  else tr.batt -= tr.vel * dt / BATT_RANGE;
  tr.batt = Math.max(0, Math.min(1, tr.batt));
}
const pct = tr => Math.round(tr.batt * 100) + '%';
function afterDrive(dt) { applyClaims(); stepWear(dt); trains.forEach(stepJob); trains.forEach(sowAsYouGo); trains.forEach(t => stepBattery(t, dt)); }
function prune(tr) { const h = tr.T.hist; while (h.length > 2 && h[1].odo < tr.T.odo - tr.LEN - 3) h.shift(); }

// walk this train's coming route (as the switches are set now) and report the first spot another train's car is on
// the hi-rail pickup joins the trains' view of the railway while it is on the rails or on a crossing
// where a train's loco should be over the coming n steps of AHEAD_STEP seconds: the way its switches are set for, at its own pace, with
// its station stops. A copy of the train is walked along, so nothing on the layout is touched. Other trains and signals are left out
const AHEAD_STEP = .5;
function trainAheadPath(tr, n) {
  const g = Object.assign(Object.create(tr), {T: {...tr.T, hist: [...tr.T.hist]}, skip: tr.dwell > 0 ? tr.atStop : tr.skip}), out = [], dt = AHEAD_STEP / 2, back = tr.loco * (CAR_LEN + GAP);
  let v = tr.vel, hold = tr.parked ? Infinity : Math.max(0, tr.dwell); const cruise = paceOf(tr);
  for (let i = 0; i <= n * 2; i++) {
    if (i % 2 === 0) out.push(posAt(g, g.T.odo - back, new THREE.Vector3()));
    if (hold > 0) { hold -= dt; continue; }
    const nx = state.stops || state.park || (tr.service && tr.job === 'rest') ? nextStop(g) : null;
    v = Math.min(cruise, v + ACC * dt); if (nx) v = Math.min(v, Math.sqrt(2 * DEC * nx.d));
    if (nx && nx.d < Math.max(.15, v * dt)) { hold = parksAt(tr, nx.st) && (state.park || tr.job === 'rest') ? Infinity : DWELL; g.skip = nx.st; v = 0; continue; }
    const T = g.T, seg = segs[T.seg], ds = v * dt, s = T.s + ds; T.odo += ds; let turned = false;
    for (const l of links) { if (l.from !== seg.id || l.road > 1) continue; let j = l.sFrom; if (seg.loop && j < T.s) j += seg.len;
      if (j >= T.s && j < s) { const go = route(tr, l); if (go) { enter(g, go.id, 0, s - j); turned = true; break; } } }
    if (turned) continue;
    if (seg.loop) T.s = s % seg.len; else if (s >= seg.len) { enter(g, seg.to, seg.sTo, s - seg.len); T.s %= segs[seg.to].len; } else T.s = s;
  }
  return out;
}
const noseHalf = o => o.isTruck ? .42 : CAR_LEN / 2;   // from a vehicle's place on its track to its nose
const railTruck = {on: false, at: null, proxy: null, both: null}, railUsers = () => railTruck.on ? railTruck.both : trains;
function blockAhead(tr, dist) {
  let seg = segs[tr.T.seg], s = tr.T.s; tr.red = Infinity;
  for (let d = .5; d <= dist; d += .5) {
    let ns = s + .5;
    if (tr.red === Infinity) for (const g of signals) if (g.seg === seg.id && g.aspect === 2) { const q = g.s + (seg.loop && g.s < s ? seg.len : 0); if (q >= s && q < ns) { const far = d - .5 + q - s - noseHalf(tr); if (far >= 0) tr.red = Math.min(tr.red, far); } }   // from the nose; a signal the nose has passed is no longer this train's to obey
    for (const l of links) {
      if (l.from !== seg.id || l.road > 1) continue;
      let j = l.sFrom; if (seg.loop && j < s) j += seg.len;
      if (j >= s && j < ns) {
        const go = route(tr, l);
        if (d <= 8) claim(tr, l, go, d);
        // a train that needs the single-track bridge while it's busy waits at the junction instead of running past it
        if (!go && l.J && (l.manual ? l.cross : wantsBranch(tr, l))) { const o = trains.find(o => o !== tr && !o.parked && inBlock(o, l)); if (o) return {d, o}; }
        if (go) { seg = segs[go.id]; ns -= j; break; }
      }
    }
    if (seg.loop) ns %= seg.len;
    else if (ns >= seg.len) { const to = segs[seg.to]; ns = (seg.sTo + ns - seg.len) % to.len; seg = to; }
    s = ns;
    const p = seg.curve.getPointAt(seg.loop ? wrap(s / seg.len) : Math.min(1, s / seg.len));
    for (const o of railUsers()) {
      if (o === tr) continue;
      // a train standing on another depot road is beside this one, not in its way
      if (o.vel === 0 && seg.id.startsWith('depot') && !occupies(o, seg.id) && depotRoads.some(r => occupies(o, r.id))) continue;
      for (const c of o.cars) if (Math.hypot(c.position.x - p.x, c.position.z - p.z) < 1.05) return {d, o};
    }
  }
  return null;
}

const pa = new THREE.Vector3(), pb = new THREE.Vector3(), q1 = new THREE.Vector3(), q2 = new THREE.Vector3();
const headingAt = (tr, x) => { posAt(tr, x + .05, q1); posAt(tr, x - .05, q2); return Math.atan2(q1.x - q2.x, q1.z - q2.z); };
// cartoon lean: each car is a little spring that tips outward on curves.
// Only bends sharper than `thr` count; thr falls to 0 as the train gets really fast,
// so at normal speeds only the tight dip wobbles and the wide curves stay planted.
function placeTrain(tr, dt = 0) {
  const kmh = tr.vel / KMH;
  const fast = Math.max(0, Math.min(1, (kmh - 55) / 45));
  const gain = state.running && state.wobble ? Math.max(0, (kmh - 20) / 80) * .7 : 0;
  const thr = .7 * (1 - fast);
  tr.cars.forEach((g, i) => {
    const x = tr.T.odo - i * (CAR_LEN + GAP), half = CAR_LEN * .45;
    posAt(tr, x + half, pa); posAt(tr, x - half, pb);
    let dh = headingAt(tr, x + .7) - headingAt(tr, x - .7);
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const s = tr.lean[i];
    const sharp = Math.sign(dh) * Math.max(0, Math.abs(dh) - thr);
    const tgt = Math.max(-.42, Math.min(.42, sharp * gain));
    if (dt) { s.v += ((tgt - s.a) * 90 - s.v * 7) * dt; s.a += s.v * dt; s.ph += dt * (14 + i); }
    const wob = gain && fast;
    const roll = s.a + (wob ? Math.sin(s.ph) * .025 * fast : 0);
    g.position.copy(pa).add(pb).multiplyScalar(.5).setY(Math.abs(roll) * .32 + (wob ? Math.abs(Math.sin(s.ph * .5)) * .03 * fast : 0));
    g.rotation.set(roll, Math.atan2(pa.x - pb.x, pa.z - pb.z) - Math.PI/2, 0, 'YXZ');
    if (g.userData.broom) { g.userData.broom.rotation.z -= dt * (tr.working && !state.park ? 14 : tr.vel * 2); g.userData.beacon.material.color.setHex(tr.working && !state.park && Math.floor(clock * 3) % 2 ? 0xffb020 : 0x6b4a1c);
      castSeed(tr, g, state.running ? dt : 0); }
    if (i === tr.loco && tr.panto) {   // keep a raised pantograph upright and at wire height while the body leans and lifts; a lowered one rides with the body
      const Y = .88 - g.position.y, k = tr.pk;
      tr.panto.pg.position.set(.12, .88 + (Y * Math.cos(roll) - .88) * k, -Y * Math.sin(roll) * k); tr.panto.pg.rotation.x = -roll * k;
    }
  });
}

// ---------- switches UI: hardware buttons in a panel under the signal box's controls ----------
const swBox = document.getElementById('switches'), swMore = document.getElementById('swMore');
swMore.onclick = () => { const open = swBox.hidden; swBox.hidden = !open; swMore.setAttribute('aria-expanded', open); dW = 0; if (typeof drawDiagram === 'function') drawDiagram(); };
switches.forEach(l => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sw'; b.id = 'sw-' + l.id;
  b.innerHTML = '<i></i><span class="long"></span><span class="short"></span><b></b>';
  b.querySelector('.long').textContent = l.name; b.querySelector('.short').textContent = l.short;
  b.setAttribute('aria-label', l.name);
  b.onclick = () => flip(l);
  l.btn = b; swBox.appendChild(b); syncSwitch(l);
});
function syncSwitch(l) {
  state.switches[l.id] = l.cross;
  l.lamp.material.color.set(l.cross ? 0xf0a030 : 0x46c46a);
  l.lever.rotation.y = l.cross ? -.6 : .6;
  if (l.btn) { l.btn.setAttribute('aria-pressed', l.cross); l.btn.querySelector('b').textContent = (l.cross ? 'Cross' : 'Thru') + (l.manual ? ' · held' : ''); }
}
const autoBox = document.getElementById('auto');
// Auto switching on = the central switcher sets every switch; tapping a switch holds it by hand (Auto shows off) until Auto is turned back on
const syncAuto = () => { state.auto = autoBox.checked = !switches.some(l => l.manual); };
const holdAll = on => { switches.forEach(l => { l.manual = on; syncSwitch(l); }); syncAuto(); };
holdAll(!state.auto);
autoBox.onchange = () => { endDay(); holdAll(!autoBox.checked); };
function flip(l) { if (state.park) return; endDay(); l.cross = !l.cross; l.manual = true; syncSwitch(l); syncAuto(); }
function setSwitches(map, force) { if (state.park && !force) return; for (const [id, cross] of Object.entries(map)) { const l = switches.find(k => k.id === id); if (l && !l.manual && l.cross !== cross) { l.cross = cross; syncSwitch(l); } } }

// ---------- station stops and spacing ----------
const stopsBox = document.getElementById('stops');
stopsBox.checked = state.stops;
const wobBox = document.getElementById('wobble'); wobBox.checked = state.wobble; wobBox.onchange = () => { state.wobble = wobBox.checked; };
stopsBox.onchange = () => { endDay(); state.stops = stopsBox.checked; if (!state.stops) trains.forEach(t => { if (t.dwell > 0 && !t.parked) depart(t); }); };
// Park all: set every switch toward the depot and hold each train on its own road until released
const parkBtns = [...document.querySelectorAll('[data-park]')];
parkBtns.forEach(b => b.onclick = () => { const park = b.dataset.park === '1'; if (park !== state.park || evening()) endDay(park); if (park !== state.park) togglePark(); });
// while parking, every train heads for the depot and stops nowhere else
const parksAt = (tr, st) => st.depot;
const PARK_SET = {back: false, front: true, east: true, depot: true, loop: false};   // outer trains head for the bridge, inner ones cross back out
const syncPark = () => { parkBtns.forEach(b => b.setAttribute('aria-pressed', (b.dataset.park === '1') === state.park)); switches.forEach(l => { if (l.btn) l.btn.disabled = state.park; }); };
const togglePark = () => {
  state.park = !state.park;
  if (state.park) {
    holdAll(false);   // the switcher takes every switch back while parking
    setSwitches(PARK_SET, true);
    trains.forEach(t => { if (t.dwell > 0 && t.atStop && parksAt(t, t.atStop)) { t.parked = true; t.dwell = Infinity; t.parkMsg = t.status = 'parked in the depot'; } });
  } else {
    setSwitches({depot: false, loop: false}, true);
    trains.forEach(t => { t.job = null; t.next = null; t.resting = false; });   // nobody heads back into the depot by accident
    trains.filter(t => t.parked).sort((a, b) => (b.name === 'Green') - (a.name === 'Green')).forEach((t, k) => { t.parked = false; t.dwell = 1 + k * 5; t.status = 'stopped at Depot'; t.parkMsg = ''; });   // leave one at a time, Green first
  }
  syncPark();
};
