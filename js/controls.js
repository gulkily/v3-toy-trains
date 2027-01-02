// The vehicle buttons and Watch, the controls and the signal box.
'use strict';

// ---------- views: a button for each vehicle follows it (again: back to the whole layout), and Watch is a setting of its own.
// VIEWS lists every way of looking: the overview, Watch, follow (and cab, when CABS is on) for each vehicle, a portrait of each
// station, and a few scenic places. Watch picks its places from it, and tools/stills.py takes a picture of each ----------
const FOLLOWED = [...trains, truckRider];   // the vehicles that have a button
const rideBtns = document.getElementById('rides'), watchBox = document.getElementById('watch');
const riding = r => !watching() && state.mode !== 'overview' && rider() === r;
FOLLOWED.forEach(r => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.name; b.setAttribute('aria-label', 'Follow ' + (r.isTruck ? 'the pickup' : 'the ' + r.name + ' train'));
  b.onclick = () => { if (riding(r)) { VIEWS[0].go(); syncRide(); } else rideOn(r); }; rideBtns.append(b); });
// during the highlights tour they stay as they are in the visitor's own town: pressing one goes back there first
syncRide = () => { if (touring()) return; FOLLOWED.forEach((r, i) => rideBtns.children[i].setAttribute('aria-pressed', riding(r))); watchBox.checked = watching(); };
const WATCHED = ['Overview', 'The Lake', FOX, 'The Church'];   // the places Watch shows, besides the stations
const spotView = (name, x, z, dx, dz, r, pol, py) => ({label: name, at: [x, z], inWatch: WATCHED.includes(name), set: () => Object.assign(views.overview, {az: Math.atan2(dx, dz), pol, zoom: r / baseR, px: x - target.x, pz: z - target.z, py}), go() { state.spot = name; this.set(); setMode('overview'); }});
const VIEWS = [{label: 'Overview', inWatch: true, set: () => Object.assign(views.overview, HOMES.overview), go() { state.spot = null; this.set(); setMode('overview'); }},
  {label: WATCH, go: () => change('dissolve', () => { state.spot = WATCH; frame(); nextUp(); })}];
FOLLOWED.forEach(r => {
  VIEWS.push({label: 'Follow · ' + r.name, go: () => { state.spot = null; state.ride = r.idx; setMode('follow'); }});
  if (CABS) VIEWS.push({label: 'Cab · ' + r.name, go: () => { state.spot = null; state.ride = r.idx; setMode('cab'); }});
});
// station portraits: from across the track, a little to one side, looking at the building and its name. The first of these places where
// nothing covers the name is used, which can depend on the shape of the window
for (const s of stationViews) {
  const dep = s.name === 'Depot', a0 = .35, r = dep ? 10 : portrait ? 8 : 6.2;
  const tries = dep ? [[a0, 1.12]] : s.name === 'East End' ? [[.6, .9], [-.6, .9], [.9, 1.1]] : [[a0, 1.22], [a0, 1.28], [.5, .88], [-.5, .88], [.3, .78], [.1, 1.2]];
  const angles = tries.map(([a, pol]) => spotView(s.name + (s.name.includes('Halt') || dep ? '' : ' station'), s.x, s.z, -s.nx * Math.cos(a) + s.tx * Math.sin(a), -s.nz * Math.cos(a) + s.tz * Math.sin(a), r, pol, .6)), v = angles[0], {overview} = state.views;
  const sets = angles.map(q => q.set), trouble = () => { const o = overview; probe.copy(camera, false); lookFrom(probe, new THREE.Vector3(target.x + o.px, target.y + o.py, target.z + o.pz), o.az, o.pol, baseR * o.zoom); return signTrouble(probe); };
  v.set = () => { let best = 0, low = 9; for (let k = 0; k < sets.length && low > 0; k++) { sets[k](); const t = trouble(); if (t < low) { low = t; best = k; } } sets[best](); };
  v.inWatch = !dep; VIEWS.push(v);
}
VIEWS.push(
  spotView('The Stones', 0, 3.3, .55, .84, 4.6, 1.18, .35),
  spotView('The Lake', 6.5, -31, 0, -1, 15, 1.12, 0),
  spotView('The Bridge', 25.5, 0, -.6, .8, 8, 1.25, .4),
  spotView('East End Store', 42.4, -4, 1, -.35, 7, 1.25, .7),
  spotView('The Grove Pods', -13.3, -38.6, .75, .66, 7.5, 1.02, .4),
  spotView('The Apartments', 31.3, 5.6, .7, .71, 11, 1.08, .6),
  spotView('Ranger\'s Cabin', -11.4, -26.4, .72, .69, 7.5, 1.17, .35),
  {...spotView(FOX, ...DEN), set: frameFox, go() { foxShot = null; state.spot = FOX; frameFox(); setMode('overview'); }},
  spotView('The Church', 41.3, 5.2, -.2, .98, 10, 1.2, 1.25));
if (UNDERS) VIEWS.push(spotView(UNDER.name, -1.8, -1.2, .12, 1, 9.5, 2.2, 0));
// Watch on: it takes over from wherever the view is. Watch off: the view stays where Watch left it (following, if it was following)
watchBox.onchange = () => { if (watchBox.checked) VIEWS.find(v => v.label === WATCH).go(); else state.spot = null; syncRide(); };
syncRide();

// ---------- controls ----------
const playBtn = document.getElementById('play'), speed = document.getElementById('speed'), out = document.getElementById('spdOut');
const syncUI = () => { const word = state.running ? 'Pause' : 'Play'; playBtn.setAttribute('aria-label', word); playBtn.querySelector('.word').textContent = word; playBtn.querySelector('path').setAttribute('d', state.running ? 'M3 2h4v14H3zM11 2h4v14h-4z' : 'M4 1l12 8-12 8z'); playBtn.setAttribute('aria-pressed', state.running);
  speed.value = state.speed; out.textContent = state.speed + ' km/h'; };
playBtn.onclick = () => { state.running = !state.running; syncUI(); };
speed.oninput = () => { endDay(); state.speed = +speed.value; syncUI(); };
syncUI();
// on phones: fold the bar open, or hide both panels (the styles do the rest; on larger screens neither button shows)
const moreBtn = document.getElementById('more'), panelsBtn = document.getElementById('panels');
moreBtn.onclick = () => { moreBtn.setAttribute('aria-expanded', document.body.classList.toggle('more')); frame(); };
const syncPanels = () => { document.body.classList.toggle('bare', state.bare); panelsBtn.setAttribute('aria-label', state.bare ? 'Show controls' : 'Hide controls');
  panelsBtn.querySelector('path').setAttribute('d', state.bare ? 'M1 3h16v2H1zM1 8h16v2H1zM1 13h16v2H1z' : 'M3.4 2L9 7.6 14.6 2 16 3.4 10.4 9 16 14.6 14.6 16 9 10.4 3.4 16 2 14.6 7.6 9 2 3.4z'); frame(); };
panelsBtn.onclick = () => { state.bare = !state.bare; syncPanels(); };
syncPanels();
if (matchMedia('(prefers-reduced-motion: reduce)').matches && saved.running === undefined) { state.running = false; syncUI(); }


// ---------- signal box: a lit track diagram of the whole layout ----------
// dim lines are the track; a lit red strip with a describer tag marks each train; each switch lamp shows how the switcher has
// set it (green through, amber cross over, white ring when held by hand) and lights the first stretch of the route it leads to
const diag = document.getElementById('diag'), diagHead = document.getElementById('diagHead'), dcv = document.getElementById('diagCv'), dctx = dcv.getContext('2d'), dRows = document.getElementById('diagRows');
const TAG = {Red: ['#c8312b', '#fff'], Green: ['#2f7a52', '#fff'], Service: ['#e8b23a', '#1a1408']};
const dLines = drawList.map(seg => { const pts = [], n = Math.max(6, Math.round(seg.len * 2)); for (let i = 0; i <= n; i++) { const p = seg.curve.getPointAt(Math.min(1, i / n)); pts.push([p.x, p.z]); } return pts; });
const dB = dLines.flat().reduce((b, [x, z]) => [Math.min(b[0], x), Math.max(b[1], x), Math.min(b[2], z), Math.max(b[3], z)], [1e9, -1e9, 1e9, -1e9]);
let dSc = 1, dPad = 14, dOx = 14, dW = 0, dH = 0;
const dX = x => dOx + (x - dB[0]) * dSc, dY = z => dPad + (z - dB[2]) * dSc;
function sizeDiagram() {
  const W = dcv.clientWidth; if (!W) return;
  const below = diag.getBoundingClientRect().bottom - dcv.getBoundingClientRect().bottom;   // rows, controls and the switch panel under the map
  const room = document.querySelector('.bar').getBoundingClientRect().top - dcv.getBoundingClientRect().top - below - 12;
  const maxH = Math.max(110, Math.min(340, innerHeight * .34, room));   // keep the panel short enough to leave the layout and controls in view
  dSc = Math.min((W - 2 * dPad) / (dB[1] - dB[0]), (maxH - 2 * dPad) / (dB[3] - dB[2])); const H = Math.round((dB[3] - dB[2]) * dSc + 2 * dPad); dOx = (W - (dB[1] - dB[0]) * dSc) / 2;
  const r = Math.min(2, devicePixelRatio || 1); dcv.height = H * r; dcv.width = W * r; dcv.style.height = H + 'px'; dctx.setTransform(r, 0, 0, r, 0, 0); dW = W; dH = H;
}
const routeLeg = sw => {   // the first few units of the way a switch is set
  const l = sw === dsw ? depotRoads[0] : sw, pts = [];
  if (sw.cross) { const S = segs[l.road ? (freeRoadShown(sw) || l).id : l.id]; for (let d = 0; d <= 3.5; d += .5) { const p = S.curve.getPointAt(Math.min(1, d / S.len)); pts.push([p.x, p.z]); } }
  else { const S = segs[l.from]; for (let d = 0; d <= 3.5; d += .5) { const u = S.loop ? wrap((l.sFrom + d) / S.len) : Math.min(1, (l.sFrom + d) / S.len); const p = S.curve.getPointAt(u); pts.push([p.x, p.z]); } }
  return pts;
};
const freeRoadShown = sw => sw.claim ? freeRoad(sw.claim) : null;
const stroke = (pts, w, c) => { dctx.beginPath(); pts.forEach(([x, z], i) => i ? dctx.lineTo(dX(x), dY(z)) : dctx.moveTo(dX(x), dY(z))); dctx.lineWidth = w; dctx.strokeStyle = c; dctx.stroke(); };
const pq = new THREE.Vector3();
function drawDiagram() {
  if (!dW) sizeDiagram(); if (!dW) return;
  dctx.clearRect(0, 0, dW, dH); dctx.lineCap = dctx.lineJoin = 'round';
  dLines.forEach(pts => stroke(pts, 3, '#4a5869'));
  for (const st of stops) { const p = segs[st.seg].curve.getPointAt(segs[st.seg].loop ? wrap(st.s / segs[st.seg].len) : Math.min(1, st.s / segs[st.seg].len)); dctx.fillStyle = '#8a96a3'; dctx.fillRect(dX(p.x) - 3, dY(p.z) - 3, 6, 6); }
  for (const sw of switches) stroke(routeLeg(sw), 3, '#f3efe4');
  for (const g of signals) { dctx.fillStyle = '#' + ASPECT[g.aspect].toString(16).padStart(6, '0'); dctx.beginPath(); dctx.arc(dX(g.x), dY(g.z), 2.2, 0, 7); dctx.fill(); }
  for (const tr of trains) {   // occupied track
    const pts = []; for (let x = tr.T.odo; x >= tr.T.odo - tr.LEN; x -= .4) { posAt(tr, x, pq); pts.push([pq.x, pq.z]); }
    dctx.shadowColor = '#ff4d3d'; dctx.shadowBlur = 8; stroke(pts, 5, '#ff4d3d'); dctx.shadowBlur = 0;
  }
  if (railTruck.on) { const p = truck.g.position; dctx.beginPath(); dctx.arc(dX(p.x), dY(p.z), 4, 0, 7); dctx.fillStyle = '#ffb020'; dctx.shadowColor = '#ffb020'; dctx.shadowBlur = 8; dctx.fill(); dctx.shadowBlur = 0; }
  { const cx = camera.position.x, cz = camera.position.z, lx = curLook.x - cx, lz = curLook.z - cz, ll = Math.hypot(lx, lz);   // you are here: where the camera stands and which way it looks
    if (cx > dB[0] - 3 && cx < dB[1] + 3 && cz > dB[2] - 3 && cz < dB[3] + 3 && ll > 1e-3) { const x = dX(cx), y = dY(cz), a = Math.atan2(lz, lx);
      dctx.beginPath(); dctx.moveTo(x, y); dctx.arc(x, y, 16, a - .45, a + .45); dctx.closePath(); dctx.fillStyle = 'rgba(255,255,255,.22)'; dctx.fill();
      dctx.beginPath(); dctx.arc(x, y, 3.5, 0, 7); dctx.fillStyle = '#fff'; dctx.fill(); dctx.lineWidth = 1.5; dctx.strokeStyle = '#0b121b'; dctx.stroke(); } }
  for (const sw of switches) {
    const x = dX(sw.p0.x), y = dY(sw.p0.z);
    dctx.beginPath(); dctx.arc(x, y, 5.5, 0, 7); dctx.fillStyle = sw.cross ? '#f0a030' : '#46c46a'; dctx.shadowColor = dctx.fillStyle; dctx.shadowBlur = 10; dctx.fill(); dctx.shadowBlur = 0;
    dctx.lineWidth = sw.manual ? 2.5 : 1.5; dctx.strokeStyle = sw.manual ? '#fff' : '#0b121b'; dctx.stroke();
  }
  dctx.font = '800 13px system-ui, sans-serif'; dctx.textBaseline = 'middle';
  for (const tr of trains) {   // describer tags beside each loco, kept inside the panel
    const p = tr.cars[0].position, [bg, fg] = TAG[tr.name] || ['#888', '#fff'], t = tr.name, w = dctx.measureText(t).width + 10;
    let x = dX(p.x) - w / 2, y = dY(p.z) - 18; x = Math.max(2, Math.min(dW - w - 2, x)); if (y < 2) y = dY(p.z) + 6; y = Math.min(dH - 18, y);
    dctx.fillStyle = bg; dctx.beginPath(); dctx.roundRect ? dctx.roundRect(x, y, w, 16, 4) : dctx.rect(x, y, w, 16); dctx.fill();
    dctx.fillStyle = fg; dctx.fillText(t, x + 5, y + 8.5);
  }
  if (watching()) { const p = place ? place.at && {x: place.at[0], z: place.at[1]} : locoCar(rider()).position;   // a ring round what Watch is showing
    if (p) { dctx.beginPath(); dctx.arc(dX(p.x), dY(p.z), 9, 0, 7); dctx.lineWidth = 2; dctx.strokeStyle = '#fff'; dctx.stroke(); } }
  // describer rows: what each train is doing, and the bridge block

  const duty = tr => tr.parked ? (onCharger(tr) && tr.batt < 1 ? 'charging in the depot' : tr.resting ? 'resting · track in good shape' : tr.parkMsg === DRIFT.wait ? DRIFT.wait : 'parked in the depot') : state.park ? 'heading for the depot' : tr.service ? (tr.job === 'rest' ? 'off to rest' : (lying.rails ? 'ploughs ' : sowing(tr) ? 'sowing ' : 'works ') + (JOB_SHORT[tr.job] || '…')) + (tr.next ? ' · then ' + JOB_SHORT[tr.next] : '') : tr.electric ? (inEast(tr) ? 'to or from the depot' : 'inner loop') : inEast(tr) ? 'out to East End' : inBlock(tr, lakeLink) ? 'out to Lakeside' : 'outer loop';
  // a train's live message shows under its line only when it says something the line doesn't already
  const extra = tr => { const m = (tr.status || (tr.modeT > 0 ? tr.modeMsg : '')).replace(/(?:for )?the (\w+) train/, 'for $1').replace('for for', 'for'), d = duty(tr); return !m || tr.parked || d.includes(m.split(',')[0]) ? '' : m; };
  const rows = trains.map(tr => [TAG[tr.name][0], tr.name, duty(tr), extra(tr), tr.batt]);
  { const held = switches.filter(l => l.manual).length;   // the dispatcher: the Thinking Houses set the switches
    rows.push(['#9fd8ff', 'Dispatch', held === switches.length ? 'by hand · AI standing by' : 'AI · Hill, Pods, Hall' + (held ? ' · ' + held + ' held' : ''), '']); }
  for (const l of branches) {   // one row per single-track block
    const busy = trains.find(o => !o.parked && inBlock(o, l)), waiting = trains.find(o => o !== busy && /waiting for/.test(o.status || '') && o.T.seg === l.from && (l.manual ? l.cross : wantsBranch(o, l)));
    rows.push([busy ? '#ff4d3d' : '#46c46a', l === eastLink ? 'Bridge' : 'Lake line', busy ? busy.name + ' on it' + (waiting ? ' · ' + waiting.name + ' waits' : '') : 'free']);
  }
  rows.push([truck.onRail ? '#ffb020' : '#d9d2c3', 'Pickup', truck.status]);
  // every row keeps a fixed height (trains get a second line for their live message, held empty when there is none),
  // so the panel never changes size; the battery trains get a little meter
  const html = rows.map((r, i) => '<li class="' + (i < trains.length ? 'tr' : 'blk') + '"><i></i><b></b><span><span class="d"></span><span class="m"></span></span><span class="meter"><s></s></span></li>').join('');
  if (dRows.childElementCount !== rows.length) { dRows.innerHTML = html; dW = 0; }   // re-fit once the rows have their height
  rows.forEach((r, i) => { const li = dRows.children[i], c = li.children[2], led = li.firstChild, mt = li.children[3];
    if (led.dataset.c !== r[0]) { led.dataset.c = r[0]; led.style.background = r[0]; led.style.boxShadow = '0 0 6px ' + r[0]; }
    li.children[1].textContent = r[1]; if (c.firstChild.textContent !== r[2]) c.firstChild.textContent = r[2];
    const m = r[3] || ''; if (c.lastChild.textContent !== m) c.lastChild.textContent = m;
    const b = r[4]; mt.className = 'meter' + (b == null ? ' off' : b < .25 ? ' low' : ''); if (b != null) { mt.firstChild.style.width = Math.round(b * 100) + '%'; mt.title = 'battery ' + Math.round(b * 100) + '%'; } });
}
const setDiag = open => { diag.classList.toggle('open', open); document.body.classList.toggle('diag-open', open); diagHead.setAttribute('aria-expanded', open); if (open) { dW = 0; drawDiagram(); } if (typeof frame === 'function') frame(); try { localStorage.setItem('trainDiag', open ? '1' : '0'); } catch (e) {} };
diagHead.onclick = () => setDiag(!diag.classList.contains('open'));
{ let pref = null; try { pref = localStorage.getItem('trainDiag'); } catch (e) {} setDiag(pref ? pref === '1' : innerWidth > 900); }
const dro = new ResizeObserver(() => { dW = 0; if (diag.classList.contains('open')) drawDiagram(); }); dro.observe(dcv);
dcv.addEventListener('click', e => {   // a lamp flips its switch; a train is followed; track flies the camera there; anywhere else shows the whole layout
  const r = dcv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 16; for (const sw of switches) { const d = Math.hypot(dX(sw.p0.x) - x, dY(sw.p0.z) - y); if (d < bd) { bd = d; best = sw; } }
  if (best) { flip(best); drawDiagram(); return; }
  let tr = null, td = 16; for (const t of trains) for (const c of t.cars) { const d = Math.hypot(dX(c.position.x) - x, dY(c.position.z) - y); if (d < td) { td = d; tr = t; } }
  if (!tr && railTruck.on && Math.hypot(dX(truck.g.position.x) - x, dY(truck.g.position.z) - y) < 16) tr = truckRider;
  if (tr) { rideOn(tr); return; }
  let spot = null, sd = 9; for (const pts of dLines) for (const [px, pz] of pts) { const d = Math.hypot(dX(px) - x, dY(pz) - y); if (d < sd) { sd = d; spot = [px, pz]; } }
  if (state.mode !== 'overview') setMode('overview');
  if (isUnder(V())) { VIEWS[0].go(); syncRide(); if (!spot) return; const v = V(); Object.assign(v, {pol: .82, zoom: .3, px: spot[0] - target.x, pz: spot[1] - target.z, py: 0}); return; }   // back up first
  if (watching()) { state.spot = null; syncRide(); }
  const v = V(); spin = 0;
  if (spot) glide = {v, from: {...v}, to: {az: v.az, pol: Math.min(v.pol, 1.05), zoom: .3, px: spot[0] - target.x, pz: spot[1] - target.z, py: 0}, t: 0};
  else { state.spot = null; syncRide(); document.getElementById('reset').click(); }
});
