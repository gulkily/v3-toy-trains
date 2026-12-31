// What the signals show: the track ahead of a post, and the lamps.
'use strict';

// ---------- blocks: a light speaks for the track from its post to the next light, the way the switches are set ----------
const IN_DEPOT = 7;   // how far into a depot road the block of the light before the Depot switch runs, so a train standing there doesn't hold it
// walk the track ahead of a light. Gives the next light (or null at the end of the line), a point every half unit, the stretches
// of each line on the way as [line, from, to], and the joins it runs through as [from line, onto line, where]
function blockOf(g) {
  let seg = segs[g.seg], s = g.s, from = s, depot = 0, next = null; const pts = [], parts = [], joins = [], close = to => { if (to > from) parts.push([seg.id, from, to]); };
  for (let d = .5; d <= 90; d += .5) {
    let ns = s + .5, to = null;
    for (const l of links) {
      if (l.from !== seg.id || l.road > 1) continue;
      let j = l.sFrom; if (seg.loop && j < s) j += seg.len;
      if (j >= s && j < ns && (l.sw || l).cross) { close(j); to = segs[l.id]; ns -= j; from = 0; break; }
    }
    if (!to) {
      next = signals.find(o => o !== g && o.seg === seg.id && (o.s > s && o.s <= ns || seg.loop && o.s + seg.len > s && o.s + seg.len <= ns)) || null;
      if (next) { if (next.s < s) { close(seg.len); from = 0; } close(next.s); break; }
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
function blocks() { const k = switches.map(l => +l.cross).join(''); if (!blockSets.has(k)) blockSets.set(k, signals.map(blockOf)); return blockSets.get(k); }

// where a vehicle is on the rails, or null while the pickup is only on a crossing
const placeOf = o => o.isTruck ? truck.railAt : o.T;
// how far a vehicle's nose is past a light: negative while it is still coming, null on another line
function pastLight(o, g) { const at = placeOf(o), S = segs[g.seg]; if (!at || at.seg !== g.seg) return null; const q = at.s + noseHalf(o) - g.s; return S.loop ? wrap(q / S.len + .5) * S.len - S.len / 2 : q; }
// a vehicle on another line and still short of the join isn't in the block yet, however near its cars are
const BY_JOIN = 6;
function shortOf(o, B) {
  const at = placeOf(o); if (!at) return false;
  const nose = at.s + noseHalf(o), S = segs[at.seg];
  for (const [, onto, where] of B.joins) if (at.seg === onto) { const L = segs[onto], d = L.loop ? wrap((where - nose) / L.len + .5) * L.len - L.len / 2 : where - nose; if (d > 0 && d < BY_JOIN) return true; }
  return !S.loop && nose < S.len && S.len - nose < BY_JOIN && !B.parts.some(q => q[0] === at.seg) && B.parts.some(([id, a, b]) => id === S.to && S.sTo > a && S.sTo <= b);
}
function taken(g, B) {
  // a nose just past the light takes the block in that same step, before the body is near enough to be seen
  if (railUsers().some(o => { const q = pastLight(o, g); return q > 0 && q <= 2 * noseHalf(o); })) return true;
  // a vehicle still on its way to this light isn't past it, though its nose is already close
  const there = railUsers().filter(o => { const q = pastLight(o, g); return !(q !== null && q <= 0 && q > -3) && !shortOf(o, B); });
  // the pickup crossing a road counts where the road meets the track, for as long as it is on the crossing
  return B.pts.some(p => there.some(o => o.cars.some(c => { const q = o.isTruck && railTruck.at || c.position; return Math.hypot(q.x - p.x, q.z - p.z) < 1.05; })));
}
const ASPECT = [0x46c46a, 0xf0c040, 0xff3b30];
let lampChecks = 0;   // how often the lamps were worked out, for tests
// red: something is before the next light. Yellow: the next light is red. Green: two blocks are clear
function updateSignals() {
  lampChecks++; const all = blocks(), red = new Map(signals.map((g, i) => [g, taken(g, all[i])]));
  signals.forEach((g, i) => { const a = red.get(g) ? 2 : red.get(all[i].next) ? 1 : 0; if (a !== g.aspect) showAspect(g, a); });
}
function showAspect(g, a) { g.aspect = a; g.m.color.setHex(ASPECT[a]); }
let sigT = 0;
// a nose passing a signal's post: the lamps are worked out in that same step, not at the next timed check
function nosePast(o, at) {
  const was = o.noseAt; o.noseAt = at && {seg: at.seg, s: at.s + noseHalf(o)};
  if (!was || !at || was.seg !== at.seg || o.noseAt.s === was.s) return;
  const S = segs[at.seg], run = S.loop ? wrap((o.noseAt.s - was.s) / S.len) * S.len : o.noseAt.s - was.s;
  if (signals.some(g => g.seg === at.seg && (S.loop ? wrap((g.s - was.s) / S.len) * S.len : g.s - was.s) < run && (S.loop || g.s >= was.s))) sigT = 0;
}
