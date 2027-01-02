// The greeting cards: the list, each card's scenes in the town, and the dawn of Fresh Tracks.
'use strict';

// ---------- daybreak, for a card: the lamps go out, and a low sun comes up over the far end of the town. It changes the light, the sky, the haze and the floor of
// the room, and endDawn puts them back. Nothing here is there outside a card ----------
const DAWN = {toSun: [1, -.1], rise: [-6, 6.5], low: 6.5};   // toSun: the way to the sun along the ground, [x, z]; rise: how high it stands in degrees, at first and in the end; low: its light never comes from lower than this, or the shadows would reach across everything
const dawnSky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {k: {value: 0}, sunAt: {value: new THREE.Vector3()}, haze: {value: new THREE.Color()}},
  vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 way; uniform float k; uniform vec3 sunAt, haze;
void main() { vec3 d = normalize(way); float h = max(0., d.y), near = max(0., dot(normalize(d.xz), normalize(sunAt.xz))), to = max(0., dot(d, sunAt));
vec3 top = mix(vec3(.05, .08, .20), vec3(.38, .55, .80), k), mid = mix(vec3(.14, .18, .38), vec3(.84, .76, .80), k), low = mix(mix(vec3(.20, .22, .42), vec3(.86, .69, .69), k), mix(vec3(.60, .36, .42), vec3(1., .76, .54), k), near * near);
vec3 c = mix(haze, mix(mix(low, mid, smoothstep(0., .22, h)), top, smoothstep(.12, .75, h)), smoothstep(-.11, -.03, d.y));
c += vec3(1., .66, .38) * (.12 * pow(to, 24.) + .3 * pow(to, 260.)) * (.25 + .75 * k); c = mix(c, vec3(1., 1., .94), smoothstep(.99945, .9997, to) * smoothstep(-.1, -.07, d.y));
gl_FragColor = vec4(c, 1.); }`}));
dawnSky.frustumCulled = false; dawnSky.renderOrder = -1;
let byDay = null;   // what the light was before
const brighten = (k, a, b) => { const x = Math.max(0, Math.min(1, (k - a) / (b - a))); return x * x * (3 - 2 * x); };
function setDawn(k) {   // 0: before first light; 1: the sun is up
  byDay = byDay || {at: sun.position.clone(), bias: sun.shadow.normalBias, haze: scene.fog.color.getHex(), floor: floor.material.color.getHex()};
  setDusk(1 - brighten(k, .2, .75));
  const from = high => { const a = high * Math.PI / 180, [x, z] = DAWN.toSun, n = Math.hypot(x, z); return new THREE.Vector3(x / n * Math.cos(a), Math.sin(a), z / n * Math.cos(a)); }, high = DAWN.rise[0] + (DAWN.rise[1] - DAWN.rise[0]) * k, mixed = (l, a, b, q) => l.setHex(a).lerp(tint.setHex(b), q);
  sun.position.copy(sun.target.position).addScaledVector(from(Math.max(DAWN.low, high)), 55); mixed(sun.color, 0xff9a62, 0xffc890, brighten(k, .5, 1)); sun.intensity = 2.1 * brighten(k, .3, .8); sun.shadow.normalBias = .03;   // so low a sun would else draw stripes on the snow
  mixed(skyLight.color, 0x7f93d8, 0xb4bff0, k); skyLight.intensity = .5 + .16 * k;
  const u = dawnSky.material.uniforms; u.k.value = k; u.sunAt.value.copy(from(high)); mixed(u.haze.value, 0x2c3358, 0xd9b3b4, brighten(k, .1, 1)); scene.fog.color.copy(u.haze.value); mixed(floor.material.color, 0x3a4468, 0xc8cfe6, k); scene.add(dawnSky);
}
function endDawn() {
  if (!byDay) return; scene.remove(dawnSky); sun.position.copy(byDay.at); sun.shadow.normalBias = byDay.bias; scene.fog.color.setHex(byDay.haze); floor.material.color.setHex(byDay.floor); byDay = null; setLight();
}

// ---------- the cards. Each is played in the town itself, by the highlights tour's way of playing scenes (SCENES, in tour.js), so the visitor's own town waits and goes on untouched.
// To add one: an entry here, and a button with the same id in the list (#cardList in index.html).
// title, greeting: what its front and its end say. front: the picture on the front, which waits for a click. scenes: what is played then, 30 to 45 seconds in all; the
// greeting comes over the last of them. done: puts back what the card has changed besides the layout ----------
// the town on a winter's morning with nobody out: fresh snow on everything, and no train, no pickup
function stillMorning() {
  state.winter = true; if (!winterOn) syncSeason(); setStage();
  for (const t of trains) Object.assign(t, {parked: true, dwell: Infinity, vel: 0, parkMsg: ''}); truck.stay = true; state.stops = false;
  for (const l of switches) { Object.assign(l, {cross: false, manual: true}); syncSwitch(l); }   // whoever runs stays on its loop
}
// Red, already under way in snow nobody has touched. behind: how long the two lines behind it are. It has no plough: it only presses the snow down to the rails
function redOut(s, behind) { stillMorning(); state.speed = 90; putTrain('Red', 'outer', s, behind); Object.assign(trains.find(t => t.name === 'Red'), {parked: false, dwell: 0, atStop: null, vel: state.speed * KMH * DRIFT.deep}); }
const dawnFrom = (a, b, secs) => t => setDawn(a + (b - a) * Math.min(1, t / secs));
const CARDS = [
  {id: 'fresh-tracks', title: 'Fresh Tracks', greeting: 'A whole new year, and nobody\u2019s stepped in it yet.', done: endDawn,
    front: {set() { stillMorning(); showSpot(...(portrait ? [4, -8, -.97, .22, 30, 1.34, .6] : [0, -8, -.93, .36, 20, 1.36, 1.2])); }, each: () => setDawn(.06)},
    scenes: [
      {name: 'First light', secs: 10, on: true, each: dawnFrom(.06, .62, 10), drift: .985},
      {name: 'The first train', secs: 8, set() { redOut(portrait ? 1.5 : 3, 40); showSpot(...(portrait ? [-.5, -8, .9, -.36, 8, 1.3, .7] : [1, -8, .75, -.5, 5.2, 1.36, .65])); }, each: dawnFrom(.66, .74, 8)},
      {name: 'Two lines', secs: 8, set() { redOut(12, 50); showSpot(-7.5, -8, -1, -.07, portrait ? 12 : 8.5, 1.27, .3); }, along: 'Red', each: dawnFrom(.74, .82, 8)},
      {name: 'All across the snow', secs: 7, set() { redOut(36, 80); showSpot(2, -3, -.85, .5, portrait ? 44 : 27, 1.03, 0); }, drift: 1.035, each: dawnFrom(.82, .9, 7)},
      {name: 'Into the morning', secs: 5, set() { redOut(20, 60); showSpot(5, -8, -1, -.03, portrait ? 13 : 11.5, 1.36, portrait ? .9 : 1); }, each: dawnFrom(.92, 1, 5)}]}];

// ---------- the card as it is seen: a paper mount round the picture, with the words on its lower edge. It opens when the card begins and closes again for the greeting ----------
const cardBox = document.getElementById('card'), cardList = document.getElementById('cardList'), cardsBtn = document.getElementById('cards'), cardText = document.getElementById('cardText'), cardBtns = [...cardBox.querySelectorAll('.caption button')];
let card = null;   // the one being played
const cardPage = part => {   // 'front', 'scenes' or 'greeting'
  cardBox.hidden = false; cardBox.dataset.part = part; document.body.classList.add('carding'); stage.inert = true;   // the picture is not to be turned, by the keys either
  if (part !== 'scenes') cardText.textContent = part === 'front' ? card.title : card.greeting;
  for (const b of cardBtns) b.hidden = b.dataset.on !== part; (cardBtns.find(b => !b.hidden) || document.getElementById('cardClose')).focus({preventScroll: true});
};
// the controls take a moment to come back into sight, and can't have the focus before that. Not if the visitor has gone elsewhere meanwhile
const focusBack = tries => setTimeout(() => { const at = document.activeElement; if (card || at && at !== document.body) return; cardsBtn.focus({preventScroll: true}); if (document.activeElement !== cardsBtn && tries) focusBack(tries - 1); }, 200);
const withPage = (s, part) => ({...s, set() { s.set?.(); cardPage(part); }});
function playCard(c) {
  if (touring()) return; card = c; const [first, ...rest] = c.scenes, {winter} = state, was = winterOn;
  startTour([withPage({name: 'Front', wait: true, ...c.front}, 'front'), withPage(first, 'scenes'), ...rest, withPage({name: 'Greeting', wait: true, on: true}, 'greeting')], () => {
    card = null; document.activeElement?.blur(); cardBox.hidden = true; document.body.classList.remove('carding'); stage.inert = false; c.done?.(); state.winter = winter; if (winterOn !== was) syncSeason();
    focusBack(8); });
}
const beginCard = () => { if (cardBox.dataset.part === 'greeting') playScene(0); nextPart(); };   // from the greeting: again, from the first picture
cardBox.onclick = e => { const b = e.target.closest('button'); if (b?.matches('#cardClose, #cardBack')) endTour(); else if (b || cardBox.dataset.part === 'front') safely(beginCard); };   // the front opens wherever it is clicked
addEventListener('keydown', e => { if (card && e.key === 'Escape') { e.preventDefault(); endTour(); } });
cardsBtn.onclick = () => cardList.showModal();
cardList.onclick = e => { const b = e.target.closest('[data-card]'); if (b || e.target === cardList || e.target.closest('#cardListClose')) cardList.close(); if (b) playCard(CARDS.find(c => c.id === b.dataset.card)); };   // a click beside the list closes it
