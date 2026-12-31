// The opening.
'use strict';

// ---------- the opening: a first visit, and Start over, begin with the whole town until the trains are out of the depot building, then
// fly slowly down to Red, and Watch goes on from there ----------
const OPENING = {stay: 22, fly: 4};
function opening() {
  enterMode('overview', true); Object.assign(views.overview, HOMES.overview); state.spot = WATCH; frame();
  ball = upNow = null; rest = 1; lastHigh = -99; quietFor = 0; for (const k in shown) delete shown[k]; lastUp = 'Overview'; upNow = {level: 'low', story: null, name: lastUp, t: clock};
  const v = views.overview; place = {age: 0, stay: OPENING.stay, opening: true, touched: -9, was: [v.az, v.pol, v.zoom, v.px, v.pz].join()}; syncRide();
}
const inShed = tr => tr.cars.some(c => Math.abs(c.position.x - D.shed.x) < D.shed.w / 2 + .6 && Math.abs(c.position.z - D.shed.z) < D.shed.d / 2 + .6);
function toRed() {
  const go = () => { const red = trains.find(t => t.name === 'Red'); state.ride = red.idx; enterMode('follow', calm.matches); state.spot = WATCH; stories();
    chooseScene({lead: calm.matches ? 0 : OPENING.fly, aim: 9}); if (blend) Object.assign(blend, {dur: OPENING.fly, lift: 0, slow: true});
    lastUp = red.name; shown[lastUp] = clock; ball = {who: red, left: 2}; upNow = {level: 'mid', story: null, name: lastUp, t: clock}; };
  go(); syncRide();
}
function watchPlace(dt) {
  const v = views.overview, is = [v.az, v.pol, v.zoom, v.px, v.pz].join(); if (is !== place.was) { place.was = is; place.touched = place.age; }
  if (!state.running) return;
  place.age += dt;
  if (place.still) { if (allIn()) place.out = place.age; else if (!pts.size && place.age - (place.out || 0) >= LAST.after && place.age - place.touched >= SCENE.min) change(nextChange, nextUp); return; }
  if (allStill() && !pts.size) { toStill(); return; }
  if (place.opening) { if (!pts.size && place.age >= place.stay && place.age - place.touched >= SCENE.min && (!trains.some(inShed) || state.park && place.age > 60)) { if (state.park) change(nextChange, nextUp); else toRed(); } return; }
  const more = place.at && !place.told && !PEACEFUL.includes(lastUp) && place.age < SCENE.long && place.age >= place.stay && soon(3.5);   // whatever is passing through finishes first
  if (!pts.size && (place.age >= place.stay && !more || lull(dt)) && place.age - place.touched >= SCENE.min) changeScene();
}
// in Watch the controls and the pointer go away once nobody has touched anything for a while, and come back at any movement
const QUIET = 3000; let idleFrom = null, wasWatching = false, lock = null, mx, my;
const wake = () => { idleFrom = null; document.body.classList.remove('quiet'); };
const inUse = () => !state.running || pts.size > 0 || (matchMedia('(hover:hover)').matches && !!document.querySelector('.diag:hover,.bar:hover')) || !!document.querySelector('.diag :focus-visible,.bar :focus-visible');
const awakeScreen = async () => { const want = watching() && !document.hidden; if (!want) { lock?.release().catch(() => {}); lock = null; return; }
  try { lock = await navigator.wakeLock?.request('screen') || null; if (!watching()) awakeScreen(); } catch (e) { lock = null; } };   // not every browser or frame allows it
addEventListener('pointermove', e => { if (e.screenX === mx && e.screenY === my) return; mx = e.screenX; my = e.screenY; wake(); });   // browsers also send this when only the page has changed
for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, wake, {passive: true});
document.addEventListener('visibilitychange', () => { if (watching()) awakeScreen(); });
function tickWatch(now) {
  if (watching() !== wasWatching) { wasWatching = watching(); wake(); frame(); awakeScreen(); }
  if (!wasWatching || document.body.classList.contains('quiet')) return;
  if (idleFrom === null || inUse()) idleFrom = now; else if (now - idleFrom > QUIET) document.body.classList.add('quiet');
}
function placeCamera(dt = 0) {
  const v = V(); clampView(v);
  if (state.mode === 'overview') {
    const r = baseR * v.zoom, sp = Math.sin(v.pol), tx = target.x + (v.px || 0), tz = target.z + (v.pz || 0), ty = lookY(v);
    desP.set(tx + r * sp * Math.sin(v.az), camY(v, ty + r * Math.cos(v.pol)), tz + r * sp * Math.cos(v.az));
    desL.set(tx, ty, tz);
  } else {
    if (state.mode === 'follow') {
      if (!shot) { chooseScene(); clampView(v); }
      const r = SCENE.r * v.zoom, sp = Math.sin(v.pol), at = shot.at;
      desP.set(at.x + r * sp * Math.sin(v.az), at.y + r * Math.cos(v.pol), at.z + r * sp * Math.cos(v.az)); desL.copy(at);
    } else {
      fol.h = lerpAngle(fol.h, locoHeading(), 1 - Math.exp(-dt * 8));
      const cab = rider().isTruck ? truck.cab : rider().cab; locoCar(rider()).localToWorld(cabEye.set(...(cab ? cab.eye : [-.25, 1.42, 0]))); desP.copy(cabEye);
      const a = fol.h + v.az, c = Math.cos(v.pol);
      desL.set(cabEye.x + Math.sin(a) * c * 6, cabEye.y + Math.sin(v.pol) * 6, cabEye.z + Math.cos(a) * c * 6);
    }
  }
  if (blend) {   // fly between views: up and over on a curve (higher the farther apart), easing in and out
    if (blend.dur == null) { const dist = blend.p.distanceTo(desP); blend.dur = Math.min(2.4, .8 + dist * .03); blend.lift = dist > 2 && desP.y > -.4 ? Math.min(18, dist * .3) : 0;
      if (blend.p.y < -.4 !== desP.y < -.4) {   // between above and below: round the front edge of the tables, never through one
        const x = (blend.p.x + desP.x) / 2, up = desP.y > -.4, W = [new THREE.Vector3(x, 4, 18.5), new THREE.Vector3(x, -3.5, 17.5)]; if (up) W.reverse();
        blend.way = new THREE.CatmullRomCurve3([blend.p.clone(), ...W, desP.clone()], false, 'centripetal'); blend.end = desP.clone(); blend.dur = 2.6; } }
    blend.t = Math.min(1, blend.t + dt / blend.dur);
    const t = blend.t, k = blend.slow ? t * t * (3 - 2 * t) : t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
    camera.position.set(a * blend.p.x + b * (blend.p.x + desP.x) / 2 + c * desP.x, a * blend.p.y + b * ((blend.p.y + desP.y) / 2 + blend.lift) + c * desP.y, a * blend.p.z + b * (blend.p.z + desP.z) / 2 + c * desP.z);
    if (blend.way) { blend.way.getPointAt(k, camera.position); camera.position.addScaledVector(h2.subVectors(desP, blend.end), k);
      if (camera.position.z < 14) camera.position.y = (k < .5 ? blend.p.y : desP.y) < -.4 ? Math.min(-1.2, camera.position.y) : Math.max(.8, camera.position.y); }   // stay clear of the tabletops until past the edge
    camera.position.y = Math.max(-6.9, camera.position.y);
    curLook.lerpVectors(blend.l, desL, k);
    if (blend.t >= 1) blend = null;
  } else { camera.position.copy(desP); curLook.copy(desL); }
  camera.lookAt(curLook);
  underThings.visible = camera.position.y < 0 || !!(blend && blend.way && camera.position.y < 4);   // on the way down, before they come into sight
  { const r = camera.position.distanceTo(curLook); scene.fog.near = Math.max(30, r * 1.4); scene.fog.far = Math.max(85, r * 2.8); }   // fog follows how far the camera is from what it looks at, also mid-flight
  const fovT = cabShown ? 64 : 38; if (Math.abs(camera.fov - fovT) > .05) { camera.fov += (fovT - camera.fov) * Math.min(1, dt * 4 || 1); camera.updateProjectionMatrix(); }
  if (state.mode === 'follow' && dt && !blend) { camera.updateMatrixWorld(); watchScene(dt); } else if (dt && place && watching()) watchPlace(dt);
}
const modeBtns = [...document.querySelectorAll('.seg button[data-mode]')];
function setMode(m, instant) {
  if (m === 'cab' && !CABS) m = 'follow';
  if (m === 'follow' && !instant) { change('dissolve', () => enterMode(m, true)); return; }   // no flight into Follow: the picture changes
  enterMode(m, instant);
}
function enterMode(m, instant) {
  if (m === 'cab') fol.h = locoHeading();
  shot = place = null; blend = instant ? null : {t: 0, p: camera.position.clone(), l: curLook.clone()};
  state.mode = m; spin = 0; glide = null; if (m !== 'overview') state.spot = null;
  puffs.forEach(p => p.visible = m !== 'cab');   // new puffs from the other train still show
  if (m === 'cab') Object.assign(views.cab, HOMES.cab, {pol: (rider().isTruck ? truck.cab : rider().cab)?.pol ?? HOMES.cab.pol});
  modeBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
}
modeBtns.forEach(b => b.onclick = () => setMode(b.dataset.mode));
const rideBtn = {querySelector: () => ({}), setAttribute() {}};   // replaced by the view stepper below
let syncRide = () => { rideBtn.querySelector('b').textContent = rider().name; rideBtn.setAttribute('aria-label', 'Camera rides the ' + (rider().isTruck ? 'pickup' : rider().name + ' train') + '; tap to switch'); };
syncRide();
setMode(state.mode, true);
function frame() {
  const W = stage.clientWidth, H = stage.clientHeight, a = W / H;
  renderer.setSize(W, H, false);
  camera.aspect = a;
  const all = watching(), barEl = document.querySelector('.bar'), top = document.getElementById('diag'), slim = document.getElementById('more').offsetWidth > 0;
  const tB = !all && slim && !top.classList.contains('open') ? top.getBoundingClientRect().bottom : 0, bT = !all && barEl.offsetHeight ? barEl.getBoundingClientRect().top : H;   // no bar while the panels are hidden; in Watch the picture fills the window, and the controls lie over it
  const shift = Math.round((H - bT - tB) / 2);   // positive when there is more below the scene than above it
  const side = !all && document.body.classList.contains('diag-open') && W > 600 ? Math.round((document.getElementById('diag').getBoundingClientRect().width + 18) / 2) : 0;   // make room for the open signal box
  if (shift || side) camera.setViewOffset(W, H, side, shift, W, H); else camera.clearViewOffset();
  free = {x0: -1, x1: 1 - 4 * side / W, y0: 1 - 2 * bT / H, y1: 1 - 2 * tB / H};
  baseR = a < .9 ? Math.max(108, 96 / a) : Math.max(84, (side ? 180 : 158) / a);   // keep all three tables in frame
  camera.updateProjectionMatrix(); placeCamera();
}
const ro = new ResizeObserver(frame); ro.observe(stage); frame();

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const pick = e => { if (camera.position.y < -.4) return null;   // from below, nothing on the tables is in reach
  const r = cvs.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera); const h = ray.intersectObjects([...hitTargets, ...trainHits])[0]; return h && h.object.userData; };
function readPlaque(p) {
  if (state.mode !== 'overview') setMode('overview');
  if (watching()) { state.spot = null; syncRide(); }
  const v = V(); spin = 0;
  const az = p.az ?? Math.PI / 2; glide = {v, from: {...v}, to: {az: az + Math.round((v.az - az) / (2 * Math.PI)) * 2 * Math.PI, pol: p.pol ?? 1.4, zoom: (p.r ?? 3.1) / baseR, px: p.x - target.x, pz: p.z - target.z, py: p.py ?? 1.05}, t: 0};
}
function rideOn(tr) { if (!watching() && state.mode === 'follow' && state.ride % (trains.length + 1) === tr.idx) { if (CABS) setMode('cab'); } else { state.ride = tr.idx; setMode('follow'); } syncRide(); }   // tap a train to follow it, tap it again to ride in the cab, when CABS is on
let pinch0 = 0, zoom0 = 1, cen = null;
const pinchDist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
const centroid = () => { const [a, b] = [...pts.values()]; return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}; };
// pan the overview: the layout follows the pointer across the table (right-drag, Shift-drag, two fingers, or Shift + arrow keys)
function panBy(dx, dy) {
  const v = V(); if (state.mode !== 'overview') return;
  const k = baseR * v.zoom * 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(300, stage.clientHeight), ca = Math.cos(v.az), sa = Math.sin(v.az), f = (isUnder(v) ? -1 : 1) / Math.max(.45, Math.abs(Math.cos(v.pol)));
  v.px = Math.max(-40, Math.min(40, (v.px || 0) - (ca * dx + sa * dy * f) * k));
  v.pz = Math.max(-34, Math.min(26, (v.pz || 0) + (sa * dx - ca * dy * f) * k));
  v.py = 0; glide = null; spin = 0;
}
cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('pointerdown', e => {
  past = 0; cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, vx: 0, pan: e.button === 1 || e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey});
  cvs.classList.add('drag'); spin = 0;
  if (pts.size === 2) { pinch0 = pinchDist(); zoom0 = V().zoom; cen = centroid(); }
});
cvs.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse') cvs.classList.toggle('over', !!pick(e)); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y, ms = e.timeStamp - p.t;
  p.x = e.clientX; p.y = e.clientY;
  if (ms > 0) { p.vx = ms > FLICK_MS ? dx / ms : p.vx + (dx / ms - p.vx) * Math.min(1, ms / 30); p.t = e.timeStamp; }   // the pointer's speed across the screen, pixels per millisecond, evened out over the last few moves
  const v = V(), cab = state.mode === 'cab';
  if (pts.size === 1 && p.pan && state.mode === 'overview') panBy(dx, dy);
  else if (pts.size === 1) { v.az -= dx * (cab ? .004 : .006); tilt(v, dy * (cab ? .003 : -.005)); }
  else if (pts.size === 2 && pinch0 && !cab) { v.zoom = zoom0 * pinch0 / pinchDist(); const c = centroid(); if (cen) panBy(c.x - cen.x, c.y - cen.y); cen = c; }
  placeCamera();
});
// letting go leaves the view where it is. Only a flick, a release while the pointer is still moving fast, lets the view coast on a little
const FLICK_MS = 50, FLICK_MIN = .3, FLICK_MOST = .04;   // moved within the last 50 ms; faster than .3 pixels a millisecond; at most .04 radians in the first frame (about half a radian in all)
const release = e => {
  const p = pts.get(e.pointerId);
  if (p && e.type === 'pointerup' && pts.size === 1 && !p.pan && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 6) { spin = 0; const h = pick(e); if (h?.link) flip(h.link); else if (h?.plaque) readPlaque(h.plaque); else if (h?.train) rideOn(h.train); }
  else if (p && e.type === 'pointerup' && pts.size === 1 && !p.pan && state.mode !== 'cab' && e.timeStamp - p.t < FLICK_MS && Math.abs(p.vx) > FLICK_MIN) spin = Math.max(-FLICK_MOST, Math.min(FLICK_MOST, -p.vx * 1000 / 60 * .006));
  pts.delete(e.pointerId); if (!pts.size) cvs.classList.remove('drag'); if (pts.size < 2) { pinch0 = 0; cen = null; }
};
cvs.addEventListener('pointerup', release); cvs.addEventListener('pointercancel', release);
// the wheel zooms toward the point under the cursor: scale the view about that point on the board, so it stays put on screen
const zoomCam = new THREE.PerspectiveCamera(), groundHit = new THREE.Vector3(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
cvs.addEventListener('wheel', e => {
  e.preventDefault(); spin = 0; glide = null;
  const v = V(), z0 = v.zoom; v.zoom *= Math.exp(e.deltaY * .0012); clampView(v);
  if (state.mode === 'overview' && v.zoom !== z0) {
    const r = baseR * z0, sp = Math.sin(v.pol), tx = target.x + (v.px || 0), tz = target.z + (v.pz || 0), ty = lookY(v);
    zoomCam.copy(camera); zoomCam.position.set(tx + r * sp * Math.sin(v.az), camY(v, ty + r * Math.cos(v.pol)), tz + r * sp * Math.cos(v.az)); zoomCam.lookAt(tx, ty, tz); zoomCam.updateMatrixWorld();
    const rc = cvs.getBoundingClientRect(); ndc.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1);
    ray.setFromCamera(ndc, zoomCam);
    if (ray.ray.intersectPlane(groundPlane, groundHit)) {
      const k = v.zoom / z0;
      v.px = Math.max(-40, Math.min(40, groundHit.x + k * (tx - groundHit.x) - target.x));
      v.pz = Math.max(-34, Math.min(26, groundHit.z + k * (tz - groundHit.z) - target.z));
    }
  }
  placeCamera();
}, {passive: false});
cvs.tabIndex = 0;
cvs.setAttribute('aria-label', 'Train layout. Arrow keys rotate, Shift and arrow keys pan, plus and minus zoom.');
cvs.addEventListener('keydown', e => {
  const v = V(), sg = state.mode === 'cab' ? -1 : 1;
  const pan = e.shiftKey && {ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40]}[e.key];
  if (pan && state.mode === 'overview') { e.preventDefault(); panBy(...pan); placeCamera(); return; }
  const k = {ArrowLeft: () => v.az += .1, ArrowRight: () => v.az -= .1, ArrowUp: () => tilt(v, -.08 * sg), ArrowDown: () => tilt(v, .08 * sg), '+': () => v.zoom *= .9, '=': () => v.zoom *= .9, '-': () => v.zoom *= 1.1}[e.key];
  if (k) { e.preventDefault(); k(); placeCamera(); }
});
document.getElementById('reset').onclick = () => {
  spin = 0;   // always back to the whole layout: fly there from any view, or ease home if already in the overview
  if (state.mode !== 'overview' || state.spot) { VIEWS[0].go(); syncRide(); return; }
  const v = V(), home = HOMES.overview, turns = Math.round((v.az - home.az) / (2 * Math.PI)) * 2 * Math.PI;
  glide = {v, from: {...v}, to: {...home, az: home.az + turns}, t: 0};
};
