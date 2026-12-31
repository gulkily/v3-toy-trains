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
