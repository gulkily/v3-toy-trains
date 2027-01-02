// What the signals show: the track ahead of a post, and the lamps.
'use strict';

// ---------- lights where two lines meet ----------
// Just before a join, or just after a switch, two lines run over the same rails, so a light there is for both: `also` says where it stands on the
// other line. A train waiting close to a join would be in the way of the other line, so by some lights it waits `back` from the post
const SAME_RAILS = .3, JOIN_CLEAR = 1.2, lightsOn = {};
for (const g of signals) { g.also = {}; g.back = 0;
  const L = segs[g.seg], on = x => L.curve.getPointAt(L.loop ? wrap(x / L.len) : Math.max(0, Math.min(L.len, x)) / L.len), post = on(g.s);
  for (const S of Object.values(segs)) { if (S.loop) continue;
    const l = links.find(l => l.id === S.id), off = l && l.from === g.seg ? (L.loop ? wrap((g.s - l.sFrom) / L.len) * L.len : g.s - l.sFrom) : -1;   // how far the light is past the switch where this line leaves
    if (off > 0 && off < 3 && S.curve.getPointAt(off / S.len).distanceTo(post) < SAME_RAILS) g.also[S.id] = off;
    const to = S.to !== g.seg ? -1 : L.loop ? wrap((S.sTo - g.s) / L.len) * L.len : S.sTo - g.s; if (to <= 0 || to > 8) continue;   // how far it is before the join where this line comes in
    if (S.curve.getPointAt((S.len - to) / S.len).distanceTo(post) < SAME_RAILS) g.also[S.id] = S.len - to;
    const other = []; for (let d = 0; d < 9; d += .15) other.push(S.curve.getPointAt(Math.max(0, S.len - d) / S.len));
    let d = 0; while (d < 8 && other.some(o => o.distanceTo(on(S.sTo - d)) < JOIN_CLEAR)) d += .1;   // how far before the join the lines are clear of each other
    g.back = Math.max(g.back, d - noseHalf({isTruck: true}) - to); }
  for (const [id, s] of [[g.seg, g.s], ...Object.entries(g.also)]) (lightsOn[id] ||= []).push([s, g]); }

// ---------- blocks: a light speaks for the track from its post to the next light, the way the switches are set ----------
const IN_DEPOT = 7;   // how far into a depot road the block of the light before the Depot switch runs, so a train standing there doesn't hold it
// walk the track ahead of a light. Gives the next light (or null at the end of the line), a point every half unit, the stretches
// of each line on the way as [line, from, to], and the joins it runs through as [from line, onto line, where]
// The walk starts on `line`, if a vehicle is on that one already.
// The pickup on a lap keeps to its loop whatever the switches say: `straight` walks its way
function blockOf(g, line, straight) {
  if (!line) { const l = links.find(l => l.from === g.seg && l.id in g.also && (l.sw || l).cross); line = l && !straight ? l.id : g.seg; }
  let seg = segs[line], s = line === g.seg ? g.s : g.also[line], from = s, depot = 0, next = null; const pts = [], parts = [], joins = [], close = to => { if (to > from) parts.push([seg.id, from, to]); };
  for (let d = .5; d <= 90; d += .5) {
    let ns = s + .5, to = null;
    for (const l of links) {
      if (l.from !== seg.id || l.road > 1) continue;
      let j = l.sFrom; if (seg.loop && j < s) j += seg.len;
      if (j >= s && j < ns && !straight && (l.sw || l).cross) { close(j); to = segs[l.id]; ns -= j; from = 0; break; }
    }
    if (!to) {
      const n = (lightsOn[seg.id] || []).find(([x, o]) => o !== g && (x > s && x <= ns || seg.loop && x + seg.len > s && x + seg.len <= ns));
      if (n) { next = n[1]; if (n[0] < s) { close(seg.len); from = 0; } close(n[0]); break; }
      if (ns >= seg.len) { close(seg.len);
        if (seg.loop) { ns -= seg.len; from = 0; } else { to = segs[seg.to]; joins.push([seg.id, to.id, seg.sTo]); from = seg.sTo; ns = (seg.sTo + ns - seg.len) % to.len; } }
    }
    if (to) seg = to; s = ns;
    if (seg.id.startsWith('depot') && (depot += .5) > IN_DEPOT) { close(s); break; }
    pts.push(seg.curve.getPointAt(seg.loop ? wrap(s / seg.len) : Math.min(1, s / seg.len)));
  }
  return {next, pts, parts, joins};
}
// the blocks change only when a switch does, so each setting of the switches is worked out once
const blockSets = new Map();
const lapBlocks = signals.map(g => segs[g.seg].loop ? blockOf(g, null, true) : null);
function blocks() { const k = switches.map(l => +l.cross).join(''); if (!blockSets.has(k)) blockSets.set(k, signals.map(g => ({...blockOf(g), on: Object.fromEntries(Object.keys(g.also).map(id => [id, blockOf(g, id)]))}))); return blockSets.get(k); }

// the block of a light for a vehicle that is on one of its lines already
const blockFor = (o, i, all) => all[i].on[placeOf(o).seg] || all[i];

// where a vehicle is on the rails, or null while the pickup is only on a crossing
const placeOf = o => o.isTruck ? truck.railAt : o.T;
// how far a vehicle's nose is past a light: negative while it is still coming, null on another line
function pastLight(o, g) { const at = placeOf(o), S = segs[g.seg]; if (!at) return null; if (at.seg !== g.seg) return at.seg in g.also ? at.s + noseHalf(o) - g.also[at.seg] : null; const q = at.s + noseHalf(o) - g.s; return S.loop ? wrap(q / S.len + .5) * S.len - S.len / 2 : q; }
// a vehicle on another line and still short of the join isn't in the block yet, however near its cars are
const BY_JOIN = 6;
function shortOf(o, B) {
  const at = placeOf(o); if (!at) return false;
  const nose = at.s + noseHalf(o), S = segs[at.seg];
  for (const [, onto, where] of B.joins) if (at.seg === onto) { const L = segs[onto], d = L.loop ? wrap((where - nose) / L.len + .5) * L.len - L.len / 2 : where - nose; if (d > 0 && d < BY_JOIN) return true; }
  return !S.loop && nose < S.len && S.len - nose < BY_JOIN && !B.parts.some(q => q[0] === at.seg) && B.parts.some(([id, a, b]) => id === S.to && S.sTo > a && S.sTo <= b);
}
// a level crossing in this block, by any of its points
const runsOver = (B, spot) => B.pts.some(p => Math.hypot(p.x - spot.x, p.z - spot.z) < .75);
// does a train hold the track over this crossing? Then the pickup waits at the road
function heldOver(spot) { const all = blocks(); return trains.some(o => o.holds.some(h => runsOver(blockFor(o, signals.indexOf(h.g), all), spot))); }
function taken(g, B, asker = holder(g)) {   // for a vehicle that has the block, or asks for it, its own cars are not in the way
  if (truck.crossing.some(spot => runsOver(B, spot))) return true;   // the pickup is about to cross, or crossing
  // a nose just past the light takes the block in that same step, before the body is near enough to be seen
  if (railUsers().some(o => { const q = o !== asker && pastLight(o, g); return q > 0 && q <= 2 * noseHalf(o); })) return true;
  // a vehicle still on its way to this light isn't past it, though its nose is already close
  // once a vehicle has this block, one coming close on another line, or on another stretch of the same one, is only a neighbour: it has a light of its own to stop at,
  // and nothing was in this block when it was given
  const held = holder(g), beside = o => { const at = held && placeOf(o); return at && !B.parts.some(([id, a, b]) => id === at.seg && at.s + noseHalf(o) > a && at.s < b); };
  const there = railUsers().filter(o => { if (o === asker || beside(o)) return false; const q = pastLight(o, g); return !(q !== null && q <= 0 && q > -3) && !shortOf(o, B); });
  // the pickup crossing a road counts where the road meets the track, for as long as it is on the crossing
  // a train counts from its first car to its last, with the couplings between them: where two lines part, a light would else flash as each car goes by
  return B.pts.some(p => there.some(o => o.cars.some((c, i) => { const q = o.isTruck && railTruck.at || c.position, n = o.isTruck ? q : (o.cars[i + 1] || c).position; return fromLine(p.x, p.z, q.x, q.z, n.x, n.z) < 1.05; })));
}
const ASPECT = [0x46c46a, 0xf0c040, 0xff3b30];
let lampChecks = 0;   // how often the lamps were worked out, for tests

// ---------- reserving: just before it would have to brake for a light, a vehicle asks for the block behind it. If nothing is in that block and
// nobody holds track in it, the vehicle holds the block until its nose is past the next light, and every other light that leads into the same
// track is red. So a light never turns red for a vehicle that has its block. A fast train needs more track to stop than there is between
// some lights, so it asks for as many blocks as it needs, one after the other ----------
// `lights` are those on a vehicle's way, nearest first, as far as it looks. What it holds is `holds`, the blocks ahead in the same order, and
// `inside`, the one it is in: each the light and the stretches of track behind it. `asks` is the light it was refused at
const meets = (p, q) => p.some(([a, from, to]) => q.some(([b, f, t]) => a === b && Math.min(to, t) - Math.max(from, f) > .1));
const holding = o => o.inside ? [...o.holds, o.inside] : o.holds, has = (o, g) => o.holds.some(h => h.g === g);
function holder(g) { return railUsers().find(o => has(o, g)); }
for (const o of trains) Object.assign(o, {lights: [], holds: [], inside: null, asks: null});
// does another vehicle hold this light, or track that its block runs over?
const heldFrom = (o, g, parts) => railUsers().some(u => u !== o && (has(u, g) || holding(u).some(h => h.g !== g && meets(h.parts, parts))));
// is another vehicle standing where it would be in the way at a join in this block?
const standsInWay = (o, g, parts, all) => signals.some((k, i) => k !== g && k.back > 0 && meets(all[i].parts, parts) && railUsers().some(u => { if (u === o) return false; const q = pastLight(u, k); return q !== null && q <= 0 && q > .2 - k.back; }));
// two lines can lead up to the same light. While one vehicle is about to run up to it, another isn't let past it from the other line, and the other
// way round: its train would be over the last bit of the first one's block
const crosses = (o, g, B, all) => railUsers().some(u => u !== o && u.holds.some(h => h.g === B.next || blockFor(u, signals.indexOf(h.g), all).next === g));
// a light is red for the vehicle that has to wait for that
const refused = (g, B, all) => railUsers().some(o => o.asks === g && crosses(o, g, B, all));
// the block a vehicle stands in, for one that didn't come in past its light: the pickup starting a lap, or a layout kept before there were blocks to hold
function blockAround(o) {
  let {seg, s} = placeOf(o), best = null; s += noseHalf(o);
  for (let n = 0; n < 2 && !best && segs[seg]; n++) { const S = segs[seg];
    for (const [x, g] of lightsOn[seg] || []) { const back = S.loop ? wrap((s - x) / S.len) * S.len : s - x; if (back > 0 && (!best || back < best.back)) best = {g, back}; }
    if (!best) { const l = links.find(l => l.id === seg); if (!l || l.road) break; seg = l.from; s = l.sFrom; } }   // no light behind it on this line: the last one before the switch
  if (!best) return null; const i = signals.indexOf(best.g); return {g: best.g, parts: o.isTruck ? lapBlocks[i].parts : blockFor(o, i, blocks()).parts};
}
function reserve(all) {
  for (const o of railUsers()) {
    const at = placeOf(o), S = at && segs[at.seg];
    o.asks = null; if (!at || o.parked) { o.holds = []; o.inside = null; continue; }
    if (o.isTruck && !o.inside) o.inside = blockAround(o);
    if (S.id.startsWith('depot') && at.s > IN_DEPOT && at.s < S.len / 2) o.inside = null;   // in the depot
    if (o.dwell > 0 || o.kept) { o.holds = []; continue; }   // standing at a station, or for another train: the others may go first
    const v = o.isTruck ? truck.vel : o.vel, dec = o.isTruck ? 1.1 : DEC, brake = v * v / (2 * dec), had = o.holds; o.holds = [];
    for (const [n, {g, far}] of o.lights.entries()) {
      const i = signals.indexOf(g), B = blockFor(o, i, all), h = had[n] && had[n].g === g ? had[n] : null; if (h && h.way === B) { o.holds.push(h); continue; }
      const parts = o.isTruck ? [...B.parts, ...lapBlocks[i].parts] : B.parts, end = o.lights[n + 1] ? o.lights[n + 1].far : Infinity;
      const free = () => !taken(g, B, o) && !(o.isTruck && taken(g, lapBlocks[i], o)) && !heldFrom(o, g, parts) && !standsInWay(o, g, parts, all) && !crosses(o, g, B, all);
      // a switch turned in a block it has: it needs the new way to be free as well, or gives the block back while it can still stop
      if (h ? tooLate(v, Math.max(0, far - g.back - RED_STOP), dec) || free() : far < brake * 1.2 + 2 + g.back && !(o.turns || []).some(x => x > far - 1 && x < end) && free()) { o.holds.push({g, parts, way: B}); continue; }
      if (far < brake * 1.2 + 2 + g.back) o.asks = g; break;
    }
  }
}
// must this vehicle stop at the light?
const redFor = (o, g) => g.aspect === 2 || !has(o, g) && !!holder(g);
// how far on a vehicle has to be able to stop for a light on its way, `far` from its nose
function facing(o, g, far, dec) {
  if (!redFor(o, g)) return Infinity;
  const room = far - g.back - RED_STOP;   // a light that turned red with no room to stop clear of the join: stop at the post, if there is room for that
  return room < -.2 || tooLate(o.isTruck ? truck.vel : o.vel, Math.max(0, room), dec) ? far : Math.max(far - g.back, RED_STOP);
}

// red: something is before the next light, or has the right to go there. Yellow: the next light is red. Green: two blocks are clear
function updateSignals() {
  lampChecks++; const all = blocks(); reserve(all);
  const red = new Map(signals.map((g, i) => [g, taken(g, all[i]) || !holder(g) && (heldFrom(null, g, all[i].parts) || refused(g, all[i], all))]));
  signals.forEach((g, i) => { const a = red.get(g) ? 2 : red.get(all[i].next) ? 1 : 0; if (a !== g.aspect) showAspect(g, a); });
}
function showAspect(g, a) { g.aspect = a; g.m.color.setHex(ASPECT[a]); }
let sigT = 0;
// a nose passing a light: the vehicle is in the block it held, and the lamps are worked out in that same step, not at the next timed check
function nosePast(o) {
  const at = placeOf(o), nose = at && at.s + noseHalf(o), was = o.noseAt; o.noseAt = at && {seg: at.seg, s: nose};
  if (!was || !at || was.seg !== at.seg || nose === was.s) return;
  const S = segs[at.seg], on = x => S.loop ? wrap((x - was.s) / S.len) * S.len : x - was.s, run = on(nose);
  for (const [s, g] of lightsOn[at.seg] || []) if (on(s) >= 0 && on(s) < run) {
    const n = o.holds.findIndex(h => h.g === g); o.inside = {g, parts: n >= 0 ? o.holds[n].parts : blockFor(o, signals.indexOf(g), blocks()).parts}; o.holds = n >= 0 ? o.holds.slice(n + 1) : []; o.lights = o.lights.slice(o.lights.findIndex(l => l.g === g) + 1); sigT = 0; }
}
