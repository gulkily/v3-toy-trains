// What the signals show: the track ahead of a post, and the lamps.
'use strict';

// distance from a point along the track, following the switches as set, to the first train in the way (or Infinity)
function trainAhead(segId, s0, dist) {
  // how far a vehicle's nose is past this spot: negative while it is still coming, null on another track
  const S = segs[segId], past = o => { const at = o.isTruck ? truck.railAt : o.T; if (!at || at.seg !== segId) return null; const q = at.s + noseHalf(o) - s0; return S.loop ? wrap(q / S.len + .5) * S.len - S.len / 2 : q; };
  // a vehicle still on its way to this spot isn't ahead of it yet, though its nose is already close
  const coming = o => { const q = past(o); return q !== null && q <= 0 && q > -3; };
  // a nose just past the spot takes the block in that same step, before the body is near enough to be seen
  if (railUsers().some(o => { const q = past(o); return q > 0 && q <= 2 * noseHalf(o); })) return .5;
  const users = railUsers().filter(o => !coming(o));
  // the pickup crossing a road counts where the road meets the track, for as long as it is on the crossing
  return aheadOf(segId, s0, dist, p => users.some(o => o.cars.some(c => { const q = o.isTruck && railTruck.at || c.position; return Math.hypot(q.x - p.x, q.z - p.z) < 1.05; })));
}
// walk the track ahead of a spot, following the switches as set, a point every half unit; stops where `hit` says so and gives the distance
function aheadOf(segId, s0, dist, hit) {
  let seg = segs[segId], s = s0;
  for (let d = .5; d <= dist; d += .5) {
    let ns = s + .5;
    for (const l of links) {
      if (l.from !== seg.id || l.road > 1) continue;
      let j = l.sFrom; if (seg.loop && j < s) j += seg.len;
      if (j >= s && j < ns && (l.sw || l).cross) { seg = segs[l.road ? l.id : l.id]; ns -= j; break; }
    }
    if (seg.loop) ns %= seg.len; else if (ns >= seg.len) { const to = segs[seg.to]; ns = (seg.sTo + ns - seg.len) % to.len; seg = to; }
    s = ns;
    const p = seg.curve.getPointAt(seg.loop ? wrap(s / seg.len) : Math.min(1, s / seg.len));
    if (hit(p)) return d;
  }
  return Infinity;
}
const ASPECT = [0x46c46a, 0xf0c040, 0xff3b30];
let lampChecks = 0;   // how often the lamps were worked out, for tests
function updateSignals() { lampChecks++; for (const g of signals) { const d = trainAhead(g.seg, g.s, BLOCK * 2), a = d <= BLOCK ? 2 : d <= BLOCK * 2 ? 1 : 0; if (a !== g.aspect) showAspect(g, a); } }
function showAspect(g, a) { g.aspect = a; g.m.color.setHex(ASPECT[a]); }
let sigT = 0;
// a nose passing a signal's post: the lamps are worked out in that same step, not at the next timed check
function nosePast(o, at) {
  const was = o.noseAt; o.noseAt = at && {seg: at.seg, s: at.s + noseHalf(o)};
  if (!was || !at || was.seg !== at.seg || o.noseAt.s === was.s) return;
  const S = segs[at.seg], run = S.loop ? wrap((o.noseAt.s - was.s) / S.len) * S.len : o.noseAt.s - was.s;
  if (signals.some(g => g.seg === at.seg && (S.loop ? wrap((g.s - was.s) / S.len) * S.len : g.s - was.s) < run && (S.loop || g.s >= was.s))) sigT = 0;
}
