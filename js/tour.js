// The highlights tour: the best moments of the winter hour in under three minutes.
'use strict';

// ---------- the highlights tour. The visitor's own hour is set aside, and short scenes are played instead. Each is set up from the layout that every
// visit starts with, so the tour is always the same. Then the visitor's hour goes on where it was ----------
const TOUR = 'Highlights', tourBtn = document.getElementById('tour');
let tour = null;   // {own: what was set aside, at: the scene now playing, t: seconds into it, next: how many of its later moments have come, held: whether the view was moved by hand}
const touring = () => !!tour, filming = () => watching() || touring();   // filming: the picture fills the window, and the controls go away when nobody touches anything
// the layout as it is when a winter visit begins. The visitor's panels and Pause stay as they are
function setStage() {
  const {bare, running} = state; for (const k in visited) visited[k] = 0; reseed(); restore({...JSON.parse(fresh), winter: state.winter}); Object.assign(state, {bare, running}); syncUI(); syncPanels();
  day = null; setDusk(0); freshSnow();
}
const showTown = () => { enterMode('overview', true); Object.assign(views.overview, HOMES.overview); };
const filmTrain = (name, opts, fly) => { state.ride = [...trains, truckRider].find(r => r.name === name).idx; enterMode('follow', !fly || calm.matches); (blend ? flyToScene : chooseScene)(opts); };
// someone who is looking around keeps the view until the next scene
const fly = act => () => { if (!tour.held) act(); };
// secs: how long it lasts. set: puts the layout and the camera in place, unseen. then: what happens later in it, at [second, what]
const SCENES = [
  {name: 'Fresh snow', secs: 35, set() { setStage(); showTown(); }, then: [[4, fly(() => filmTrain('Service', {aim: 9}, true))]]}];
const safely = act => { try { act(); } catch (e) { console.error(e); if (tour) endTour(); } };   // a scene that can't be played gives the visitor's hour back
function playScene(i) { change('dissolve', () => { Object.assign(tour, {at: i, t: 0, next: 0, held: false}); SCENES[i].set(); state.spot = TOUR; syncRide(); placeCamera(); }); }
function startTour() { keepNow(true); tour = {own: setAside(), at: 0, t: 0, next: 0}; [turn, ball] = [0, null]; state.running = true; syncTour(); safely(() => playScene(0)); }
function endTour() { const {own} = tour; change('dissolve', () => { tour = null; syncTour(); bringBack(own); }); }
function stepTour(dt) {
  if (!tour || !state.running) return; const s = SCENES[tour.at]; tour.t += dt;
  safely(() => {
    while (s.then && tour.next < s.then.length && tour.t >= s.then[tour.next][0]) { s.then[tour.next++][1](); state.spot = TOUR; syncRide(); }
    if (tour.t >= s.secs) { if (tour.at + 1 < SCENES.length) playScene(tour.at + 1); else endTour(); }
  });
}
// every control belongs to the visitor's own hour: pressing one ends the tour first, and then does what it always does. These only pause the tour,
// or show and hide the controls, and the picture itself can be turned and zoomed
const TOUR_KEEPS = '#tour, #play, #more, #panels, #diagHead, #swMore';
addEventListener('click', e => { const on = e.target.closest?.('button, canvas, #diagHead'); if (touring() && on && on !== cvs && !on.matches(TOUR_KEEPS)) endTour(); }, true);
for (const kind of ['input', 'change']) addEventListener(kind, e => { if (!touring()) return; const {checked, value} = e.target; endTour(); e.target.checked = checked; e.target.value = value; }, true);
for (const kind of ['pointermove', 'wheel', 'keydown']) cvs.addEventListener(kind, e => { if (touring() && (kind !== 'pointermove' || pts.size)) tour.held = true; });
function syncTour() { tourBtn.hidden = !winterOn; tourBtn.textContent = touring() ? 'Stop' : TOUR; }
tourBtn.onclick = () => touring() ? endTour() : startTour();
