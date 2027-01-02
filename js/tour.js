// The highlights tour: the best moments of the winter hour in under three minutes.
'use strict';

// ---------- the highlights tour. The visitor's own hour is set aside, and short scenes are played instead. Each is set up from the layout that every
// visit starts with, so the tour is always the same. Then the visitor's hour goes on where it was ----------
const TOUR = 'Highlights', tourBtn = document.getElementById('tour');
let tour = null;   // {list: the scenes it plays, done: what else to put back at its end, own: what was set aside, scene, at: the scene now playing and its place in the list, t: seconds into it, next: how many of its later moments have come, held: whether the view was moved by hand, was: where the train it goes along with was}
const touring = () => !!tour, filming = () => watching() || touring();   // filming: the picture fills the window, and the controls go away when nobody touches anything
// the layout as it is when a winter visit begins. The visitor's panels and Pause stay as they are
function setStage() {
  const {bare, running} = state; for (const k in visited) visited[k] = 0; reseed(); restore({...JSON.parse(fresh), winter: state.winter}); Object.assign(state, {bare, running}); syncUI(); syncPanels();
  day = null; setDusk(0); freshSnow();
}
const showTown = () => { enterMode('overview', true); Object.assign(views.overview, HOMES.overview); };
const filmTrain = (name, opts, fly) => { state.ride = [...trains, truckRider].find(r => r.name === name).idx; enterMode('follow', !fly || calm.matches); (blend ? flyToScene : chooseScene)(opts); };
// a spot on the layout, the way to the camera from there, how far off, how steep and how high
const showSpot = (...at) => { showTown(); spotView(TOUR, ...at).set(); };
// a train already out on the line, with its own tracks in the snow behind it. behind: how far back they go. They begin at its nose, or a ridge would be left across them
function putTrain(name, seg, s, behind = 24) {
  const o = JSON.parse(JSON.stringify(snapshot(true))), i = trains.findIndex(t => t.name === name); delete o.holds;
  Object.assign(o.trains[i], {T: {seg, s, odo: 0, hist: [{seg, odo: -1e5, s: s - 1e5}]}, at: -1, dwell: 0, status: ''}); restore({...o, state: {...o.state, mode: 'overview'}});
  const run = new Set(); for (let d = -WEAR_BIN; d < behind; d += WEAR_BIN) run.add(lying.on[binOf(seg, s - d)]); laySnow(() => true, q => run.has(q));
}
// the pickup as it is some seconds after it leaves the Hill House
function driveTruck(secs) { truck.moves[0].t = .01; for (let i = 0; i < secs * 60; i++) { stepTruck(1 / 60); stepSnow(1 / 60); } }
// the evening: the snow is cleared and everyone is in. The Park all button and the switches keep looking as they do in the town that waits outside, so they can still be pressed. part: what the first day's evening has come to (stepDay, in running.js)
function setEvening(part) {
  setStage(); laySnow(() => false); for (const t of trains) Object.assign(t, {parked: true, dwell: Infinity, vel: 0, parkMsg: ''}); state.park = true; truck.stay = true; day = {part, at: clock, in: clock + 999}; }   // in: nightfall waits for the next scene, not for the last train
// someone who is looking around keeps the view until the next scene
const fly = act => () => { if (!tour.held) act(); };
// secs: how long it lasts. drift: how much nearer the picture comes each second. along: the train the picture goes along with. dusk: how much faster than in the first day night falls. show: left out for someone who asked for less motion. wait: it lasts until something else moves on (nextPart). on: it goes on from the picture before it, with no change between. each: called at every step with the seconds into it. set: puts the layout and the camera in place, unseen. then: what happens later in it, at [second, what]
const SCENES = [
  {name: 'Fresh snow', secs: 35, set() { setStage(); showTown(); }, then: [[4, fly(() => filmTrain('Service', {aim: 9}, true))]]},
  {name: 'The pickup', secs: 20, set() { setStage(); driveTruck(11); filmTrain('Pickup', {aim: 9}); }, then: [[11, fly(() => change('dissolve', () => filmTrain('Pickup', {aim: 9})))]]},
  {name: 'Deep snow', secs: 20, set() { setStage(); putTrain('Red', 'outer', 12); showSpot(1.4, -7.9, .8, .6, 8, 1.08, .3); }, along: 'Red'},
  {name: 'The cabin', secs: 15, set() { setStage(); showSpot(-11, -26.8, .72, .69, 8.8, 1.17, .8); }, drift: .985},
  {name: 'Nightfall', secs: 20, set() { setEvening('home'); showSpot(41, 1, .85, .53, portrait ? 36 : 25, 1.05, .6); }, drift: .99, dusk: 4},
  {name: 'The fireworks', secs: 30, set() { setEvening('still'); setDusk(1); showTown(); seeShow(); }, drift: .995, show: true}];
const scenes = () => tour.list.filter(s => !(s.show && calm.matches));
const safely = act => { try { act(); } catch (e) { console.error(e); if (tour) endTour(); } };   // a scene that can't be played gives the visitor's hour back
function playScene(i) { const s = scenes()[i], go = () => { Object.assign(tour, {scene: s, at: i, t: 0, next: 0, held: false, was: null}); s.set?.(); s.each?.(0); state.spot = TOUR; syncRide(); placeCamera(); }; if (s.on) go(); else change('dissolve', go); }
const nextPart = () => { if (tour.at + 1 < scenes().length) playScene(tour.at + 1); else endTour(); };
// list: the tour's own scenes, or those of a greeting card (cards.js)
function startTour(list = SCENES, done = () => {}) { keepNow(true); tour = {list, done, own: setAside(), scene: list[0], at: 0, t: 0, next: 0}; [turn, ball] = [0, null]; state.running = true; syncTour(); safely(() => playScene(0)); }
function endTour() { const {own, done} = tour; change('dissolve', () => { tour = null; done(); syncTour(); bringBack(own); }); }
function stepTour(dt) {
  if (!tour || !state.running) return; const s = tour.scene; tour.t += dt;
  if (s.drift && !tour.held && !calm.matches) views.overview.zoom *= s.drift ** dt;
  if (s.dusk) stepDusk(dt * (s.dusk - 1));
  if (s.along) { const {x, z} = trains.find(t => t.name === s.along).cars[0].position, [x0, z0] = tour.was || [x, z], v = views.overview; if (!tour.was || !calm.matches || Math.hypot(x - x0, z - z0) > 5) { v.px += x - x0; v.pz += z - z0; tour.was = [x, z]; } }   // with reduced motion it keeps still, and then cuts to where the train is
  safely(() => {
    while (s.then && tour.next < s.then.length && tour.t >= s.then[tour.next][0]) { s.then[tour.next++][1](); state.spot = TOUR; syncRide(); }
    s.each?.(tour.t); if (!s.wait && tour.t >= s.secs) nextPart();
  });
}
// every control belongs to the visitor's own hour: pressing one ends the tour first, and then does what it always does. These only pause the tour,
// or show and hide the controls, and the picture itself can be turned and zoomed
const TOUR_KEEPS = '#tour, #play, #more, #panels, #diagHead, #swMore, #card button';   // a card's own buttons: see cards.js
addEventListener('click', e => { const on = e.target.closest?.('button, canvas, #diagHead'); if (touring() && on && on !== cvs && !on.matches(TOUR_KEEPS)) endTour(); }, true);
for (const kind of ['input', 'change']) addEventListener(kind, e => { if (!touring()) return; const {checked, value} = e.target; endTour(); e.target.checked = checked; e.target.value = value; }, true);
for (const kind of ['pointermove', 'wheel', 'keydown']) cvs.addEventListener(kind, e => { if (touring() && (kind !== 'pointermove' || pts.size)) tour.held = true; });
function syncTour() { tourBtn.hidden = !winterOn; tourBtn.textContent = touring() ? 'Stop' : TOUR; syncShower(); }
tourBtn.onclick = () => touring() ? endTour() : startTour();
