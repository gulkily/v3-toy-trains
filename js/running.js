// How the trains run: station stops, the first day, the pickup arm, driving, track wear and signal posts.
'use strict';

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

// ---------- the first day: from a first visit or Start over (begin) until the trains set out again after the evening. A visitor who changes
// how the trains run ends it at once, and so does coming back to a kept layout ----------
let day = null;   // {part: 'day', 'home' (called home) or 'still' (all in), at: when that part began}
const startDay = () => { day = DAY.evening || DAY.scenes ? {part: 'day', at: clock} : null; for (const k in told) delete told[k]; };
const told = {};   // how many scenes Watch has given each turning point of the day
const evening = () => !!day && day.part !== 'day';
function endDay(stay) {   // stay: leave the trains in the depot, if the evening has called them there
  const out = evening() && !stay; day = null; truck.stay = false; if (out && state.park) togglePark();
}
function stepDay() {
  if (!day) return;
  const go = part => { day = {part, at: clock}; };
  if (day.part === 'day') { if (clock < EVENING.at) return; if (!DAY.evening) day = null; else { go('home'); truck.stay = true; if (!state.park) togglePark(); } }
  else if (day.part === 'home') { if (!trains.every(t => t.parked) || truck.moves[truck.mi]?.k !== 'park') day.in = clock; else if (clock - day.in > EVENING.settle) go('still'); }
  else if (clock - day.at > EVENING.still) endDay();
}
// every train starts standing on its own depot road, gate shut. A first visit then opens as if Run had just been pressed, so the trains leave one by one
if (state.park) {
  holdAll(false);
  setSwitches(PARK_SET, true);
  trains.forEach(t => {
    const road = depotRoads[t.home - 1], st = stops.find(x => x.seg === road.id);
    t.T = {seg: road.id, s: st.s, odo: 0, hist: [{seg: road.id, odo: -1e5, s: st.s - 1e5}]};
    Object.assign(t, {vel: 0, parked: true, dwell: Infinity, atStop: st, parkMsg: 'parked in the depot', status: 'parked in the depot', elec: 0, pk: 0, arm: null});
    if (t.panto) setPanto(t.panto, 0);
  });
}
if (saved.park === undefined) togglePark();
syncPark();
const SERVICE_STOP = 'East End';   // the works train's one call: the station by its depot, whenever it runs past
function nextStop(tr) {
  const T = tr.T, seg = segs[T.seg]; let best = null;
  for (const st of stops) {
    if (st.seg !== T.seg || st === tr.skip || (state.park ? (tr.service ? !parksAt(tr, st) : !parksAt(tr, st) && !state.stops) : tr.service ? (tr.job === 'rest' ? !st.depot : !state.stops || st.name !== SERVICE_STOP) : !state.stops && !st.depot)) continue;   // while parking, passenger trains still call at stations they pass on their way to the depot; the works train runs straight there; the works train calls only at East End
    const d = seg.loop ? ((st.s - T.s) % seg.len + seg.len) % seg.len : st.s - T.s;
    if (d >= 0 && d < 40 && (!best || d < best.d)) best = {st, d};
  }
  return best;
}
// Hillside Halt is the interchange: a passenger train standing there holds (up to CONNECT_WAIT seconds) while the other
// passenger train is pulling in at the other platform, or has just pulled in, so the two leave together
const CONNECT = 'Hillside Halt', CONNECT_WAIT = 15, CONNECT_NEAR = 14;
function connection(tr) {
  if (tr.service || tr.parked || state.park || !state.stops || tr.atStop?.name !== CONNECT) return null;
  return trains.find(o => o !== tr && !o.service && !o.parked && (o.dwell > 0
    ? o.atStop?.name === CONNECT && o.atStop.seg !== tr.atStop.seg && o.arrivedAt > tr.arrivedAt
    : (n => !!n && n.st.name === CONNECT && n.st.seg !== tr.atStop.seg && n.d < CONNECT_NEAR)(nextStop(o)))) || null;
}
function depart(tr) { tr.dwell = 0; tr.skip = tr.atStop; tr.skipOdo = tr.T.odo; tr.atStop = null; tr.status = ''; }
// a signal can change in a train's face; then it would have to brake more than twice as hard as usual, and runs past that one instead
const tooLate = (vel, d, dec) => vel * vel > 4 * dec * Math.max(d, .02);
// where a line joins a loop: how far along it a train can stand without being in the loop's way
for (const l of links) { const S = segs[l.id], to = S && segs[S.to]; if (!to || !to.loop) continue;
  const pts = to.curve.getSpacedPoints(Math.ceil(to.len / .15)); S.hold = 0;
  for (let s = S.len; s > 0; s -= .1) { const a = S.curve.getPointAt(s / S.len); if (pts.every(p => Math.hypot(p.x - a.x, p.z - a.z) > 1.4)) { S.hold = s; break; } } }
// the first moving train (or the pickup) on the loop that will reach the join about when this one would
function comingAt(tr) {
  const S = segs[tr.T.seg]; if (!S.hold || tr.T.s > S.hold + .01) return null;
  const L = segs[S.to].len;
  return railUsers().find(o => { const at = o.isTruck ? truck.railAt : o.T; return o !== tr && o.vel > .02 && at && at.seg === S.to && wrap((S.sTo - at.s) / L) * L < SAFE_GAP + 2 + o.vel * o.vel / (2 * DEC); });
}

// ---------- the pickup arm moves only while its train stands ----------
// A train coming onto the wired loop stops just inside it and raises the arm; one about to leave stops just before the
// switch, still under the wire, and lowers it. `arm` is that stop: the odometer reading to stand at, and where the arm goes.
// An arm found in the wrong place (a route that changed late, an older saved visit) is put right at the first comfortable stop.
const ARM_CLEAR = .8;   // how far inside the wire's end the loco stands
function setArm(tr, to) {
  if (to === tr.elec) return;
  tr.elec = to; tr.modeMsg = tr.electric ? (to ? 'pantograph up' : 'pantograph down, battery') : to ? 'pantograph up, electric' : 'pantograph down, diesel'; tr.modeT = 3;
}
function armPlan(tr) {
  const T = tr.T, S = segs[T.seg], brake = tr.vel * tr.vel / (2 * DEC);
  if (T.seg === 'inner') {
    const out = links.filter(l => l.from === 'inner' && !(l.road > 1)).map(l => ({l, d: wrap((l.sFrom - T.s) / S.len) * S.len})).find(q => q.d < brake + ARM_CLEAR + 3 && route(tr, q.l));
    if (out) return tr.elec ? {at: T.odo + Math.max(out.d - ARM_CLEAR, brake), to: 0} : null;
    return tr.elec ? null : {at: T.odo + brake, to: 1};
  }
  if (!S.loop && S.to === 'inner' && !tr.elec) return {at: T.odo + Math.max(S.len - T.s + ARM_CLEAR + tr.loco * (CAR_LEN + GAP), brake), to: 1};
  return tr.elec ? {at: T.odo + brake, to: 0} : null;
}
const paceOf = tr => tr.service ? tr.cruiseNow || state.speed * KMH : state.speed * KMH * (tr.rough ? ROUGH.pace : 1);   // the speed it runs at with nothing in its way
function drive(tr, dt) {
  if (tr.panto && (tr.parked || tr.dwell > 0)) setArm(tr, tr.T.seg === 'inner' ? 1 : 0);   // standing anyway: the arm goes where it belongs
  if (tr.parked) { tr.vel = 0; tr.status = onCharger(tr) && tr.batt < 1 ? 'charging in the depot, ' + pct(tr) : tr.parkMsg || 'parked in the depot'; return; }   // held on its road until Release, whatever else changes
  if (tr.skip && tr.T.odo - tr.skipOdo > 3) tr.skip = null;
  if (tr.panto && tr.pk !== tr.elec && !(tr.dwell > 0)) { tr.vel = 0; tr.status = 'stopped to ' + (tr.elec ? 'raise' : 'lower') + ' the pantograph'; return; }   // it does not move while the arm does
  if (tr.dwell > 0) { tr.vel = 0; tr.dwell -= dt;
    if (tr.dwell <= 0 && tr.electric && tr.T.seg === chargeRoad.id && tr.atStop?.depot && tr.batt < LEAVE_CHARGE && !state.park) { tr.dwell = dt; tr.status = 'charging before leaving, ' + pct(tr); }
    else if (tr.dwell <= 0) { const o = connection(tr); if (o && (tr.held += dt) < CONNECT_WAIT) { tr.dwell = dt; tr.status = 'holding at ' + CONNECT + ' for the ' + o.name + ' train'; } else depart(tr); }
    return; }
  // the works train keeps a steady, slower pace over worn track it is servicing, and runs at full speed over clean track
  // while Park all is on it stops maintaining and heads straight for the depot; off-duty it runs a quarter faster than the passenger trains
  // the works train runs either at full speed or at working speed, nothing in between: it drops to working speed only for
  // track that needs immediate work (seen far enough ahead to brake for it), and stays there until the track ahead no longer does
  if (tr.service) {
    const on = !state.park, full = state.speed * 1.25 * KMH, slow = Math.min(25, state.speed * .6) * KMH;
    const worst = (a, b) => { let w = 0; for (let x = a; x <= b; x += WEAR_BIN) w = Math.max(w, wearOf(binOf(tr.T.seg, tr.T.s + x))); return w; };
    if (!on) tr.working = false;
    else if (tr.working) { if (worst(.5, 4) < WORK_STAY) tr.working = false; }
    else if (worst(.5, Math.max(1, (tr.vel * tr.vel - slow * slow) / (2 * DEC)) + 1.5) >= WORK_AT) tr.working = true;
    tr.cruiseNow = tr.working ? slow : full;
  }
  const snow = tr.service ? 1 : snowPace(tr.T.seg, tr.T.s);
  if (lying.rails) tr.rough = false;   // snow is what slows it
  else if (DAY.slow && !tr.service) { const w = wearOf(binOf(tr.T.seg, tr.T.s + 1)); tr.rough = !state.park && w > (tr.rough ? ROUGH.until : ROUGH.at); if (tr.rough) learn(tr.T.seg); }
  const cruise = paceOf(tr) * snow;
  let want = cruise, msg = '';
  if (tr.electric && tr.batt <= .02 && tr.T.seg !== 'inner') { want = Math.min(want, 6 * KMH); msg = 'battery flat, creeping on reserve'; }
  const blk = blockAhead(tr, Math.max(SAFE_GAP + 4, tr.vel * tr.vel / (2 * DEC) * 1.2 + SAFE_GAP + 3));
  tr.red = Math.min(Infinity, ...tr.lights.map(({g, far}) => facing(tr, g, far, DEC)).filter(d => !tooLate(tr.vel, d - RED_STOP, DEC)));   // the nearest place where it has to stop for a light
  const room = blk ? blk.d - (blk.o.parked || blk.o.T.seg.startsWith('depot') ? 1.4 : SAFE_GAP) : Infinity;   // keep a safe distance behind the train ahead (closer in the depot)
  // it stops for a red signal, unless that turned red too late to stop for; and before a join it lets whatever is coming along the main line go first
  const seg = segs[tr.T.seg], short = blk && seg.hold && tr.T.s <= seg.hold + .01 && room < seg.len - tr.T.s + 2;   // no room to get clear of the join: wait before it, not in it
  const join = comingAt(tr) || (short ? blk.o : null), stopAt = Math.min(tr.red - RED_STOP, join ? seg.hold - tr.T.s : Infinity);
  tr.kept = tr.vel < .01 && Math.min(room, join ? seg.hold - tr.T.s : Infinity) < (tr.lights[0]?.far ?? 0);   // standing for another train, short of its next light: it has no use for the block behind that yet
  if (blk) { want = Math.min(want, Math.sqrt(2 * DEC * Math.max(0, room))); if (want < cruise * .7) msg = blk.o.isTruck ? 'waiting for the pickup' : 'waiting for the ' + blk.o.name + ' train'; }
  if (stopAt < room) { want = Math.min(want, Math.sqrt(2 * DEC * Math.max(0, stopAt))); if (want < cruise * .7) msg = join && stopAt < tr.red - RED_STOP ? (join.isTruck ? 'waiting for the pickup' : 'waiting for the ' + join.name + ' train') : 'waiting at a red signal'; }
  const nx = (state.stops || state.park || (tr.service && tr.job === 'rest')) ? nextStop(tr) : null;
  if (tr.panto && (tr.arm ||= armPlan(tr))) {
    const d = Math.max(0, tr.arm.at - tr.T.odo);
    if (d < Math.min(room, stopAt)) {
      want = Math.min(want, Math.sqrt(2 * DEC * d));
      if (!msg && !(nx && nx.d < d) && (tr.vel < cruise * .95 || d < 6)) msg = 'stopping to ' + (tr.arm.to ? 'raise' : 'lower') + ' the pantograph';
      if (d <= Math.max(tr.vel * dt, .004) && cruise > 0) {
        advance(tr, d); tr.vel = 0; setArm(tr, tr.arm.to); tr.arm = null; tr.status = 'stopped to ' + (tr.elec ? 'raise' : 'lower') + ' the pantograph'; return;
      }
    }
  }
  if (nx && nx.d < Math.min(room, stopAt)) {
    want = Math.min(want, Math.sqrt(2 * DEC * nx.d));
    if (!msg && (tr.vel < cruise * .95 || nx.d < 6)) msg = 'arriving at ' + nx.st.name;
    if (nx.d <= Math.max(tr.vel * dt, .004) && cruise > 0) {
      advance(tr, nx.d); tr.vel = 0; tr.atStop = nx.st; tr.arrivedAt = clock; tr.held = 0; tr.parked = (state.park || (tr.service && tr.job === 'rest')) && parksAt(tr, nx.st); tr.resting = tr.parked && !state.park; tr.parkMsg = tr.parked ? (tr.resting ? 'resting in the depot' : 'parked in the depot') : '';
      tr.dwell = tr.parked ? Infinity : nx.st.depot ? DWELL * 2 : DWELL; tr.status = tr.parked ? tr.parkMsg : 'stopped at ' + nx.st.name; return;
    }
  }
  tr.status = msg || (snow < 1 ? 'slow through the snow' : tr.rough ? 'slow over worn track' : '');
  tr.vel = want > tr.vel ? Math.min(want, tr.vel + ACC * dt) : want < cruise ? want : Math.max(want, tr.vel - DEC * dt);   // ease down to a lower cruise
  advance(tr, tr.vel * dt);
}

// ---------- track wear: the ballast is light where the works train has been, and darkens where trains have worn it ----------
// each point of a bed takes its colour from the stretches around it, whichever route they belong to, so beds that overlap match
const dirty = new THREE.Color(0x3b352f), clean = new THREE.Color(0x92897a);   // worn ballast goes dark; serviced ballast is light
const SPREAD = .65;   // reaches from a bed's edge to its own stretches, but not to the next depot road
const paints = beds.map(geo => { const pos = geo.attributes.position, from = [0], bin = [], part = [];
  for (let i = 0; i < pos.count; i++) {
    const by = near(pos.getX(i), pos.getZ(i), SPREAD).map(({o, d}) => [o.i, (1 - (d / SPREAD) ** 2) ** 2]), sum = by.reduce((t, q) => t + q[1], 0);
    for (const [b, w] of by) { bin.push(b); part.push(w / sum); }
    from.push(bin.length);
  }
  return {col: geo.attributes.color, from: Uint32Array.from(from), bin: Uint16Array.from(bin), part: Float32Array.from(part)}; });
const binWear = new Float32Array(bins.length);
function paintWear() {
  bins.forEach(o => binWear[o.i] = wearOf(o.k));
  for (const {col, from, bin, part} of paints) {
    for (let i = 0; i < col.count; i++) { let w = 0; for (let j = from[i]; j < from[i + 1]; j++) w += binWear[bin[j]] * part[j];
      col.setXYZ(i, clean.r + (dirty.r - clean.r) * w, clean.g + (dirty.g - clean.g) * w, clean.b + (dirty.b - clean.b) * w); }
    col.needsUpdate = true;
  }
}
paintWear();
let wearT = 0;

// ---------- signals: a lamp post every so often along the running lines, and one before every switch. Each speaks for
// the track up to the next one (js/signals.js) ----------
const RED_STOP = .3;   // the gap a train leaves between its nose and a red signal's post
const signals = [];
{ const postM = mat(0x2a2e33), headM = mat(0x15181c), lampGeo = new THREE.CircleGeometry(.1, 18), hoodGeo = new THREE.CylinderGeometry(.11, .11, .05, 14, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), hoodM = mat(0x15181c, {side: THREE.DoubleSide});
  const place = (segId, s) => {
    const S = segs[segId], u = S.loop ? wrap(s / S.len) : Math.min(1, Math.max(0, s / S.len)), p = S.curve.getPointAt(u), tg = S.curve.getTangentAt(u);
    const side = new THREE.Vector3().crossVectors(tg, up).normalize(), base = p.clone().addScaledVector(side, .62);   // on the train's right,
    if (trackDist(base.x, base.z) < .55) base.addScaledVector(side, -1.24);   // or on its left where another line runs too close on the right
    if (!onTable(base.x, base.z, .3) || signals.some(g => Math.hypot(g.x - base.x, g.z - base.z) < 2.2)) return;
    if (keepOut.some(([a, b, r]) => r <= 1.5 && Math.hypot(base.x - a, base.z - b) < r + .15)) return;   // not in a road, nor in front of a plaque
    const pole = cyl(.03, .95, postM, 6); pole.position.set(base.x, .47, base.z); scene.add(pole);
    const head = box(.24, .32, .12, headM); head.position.set(base.x, .98, base.z); head.rotation.y = Math.atan2(tg.x, tg.z); scene.add(head);
    const m = new THREE.MeshBasicMaterial({color: 0x46c46a}), lamp = new THREE.Mesh(lampGeo, m), hood = new THREE.Mesh(hoodGeo, hoodM), back = Math.atan2(-tg.x, -tg.z);   // the lamp faces the trains it is for, and only them
    lamp.position.set(base.x, 1.02, base.z).addScaledVector(tg, -.062); lamp.rotation.y = back; scene.add(lamp); hood.position.set(base.x, 1.02, base.z).addScaledVector(tg, -.084); hood.rotation.y = back; scene.add(hood);
    signals.push({seg: segId, s, x: base.x, z: base.z, m, aspect: 0});
  };
  for (const l of links) if (!l.road || l.road === 1) place(l.from, l.sFrom - 2.2);   // ahead of every switch
  for (const id of ['outer', 'inner', ...links.filter(l => l.J).map(l => l.id)]) { const S = segs[id]; for (let s = 3; s < S.len - 2; s += 9) place(id, s); }
  // the wire masts are in the way of three posts on the inner loop: those stand as near to their spots as they fit
  for (const s of [3, 21, 39]) { const n = signals.length; for (const by of [0, .5, -.5, 1, -1]) if (signals.length === n) place('inner', s + by); }
}
