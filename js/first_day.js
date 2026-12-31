// The first day.
'use strict';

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
