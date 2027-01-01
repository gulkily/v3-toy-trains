// Winter: the season, the snow, and what the town puts up for New Year's.
'use strict';

// ---------- the season: on from December through February by the visitor's calendar, until the visitor uses the Winter switch. The choice
// is kept, also through Start over. A test may set window.trainWinter before the page loads ----------
state.winter = window.trainWinter ?? null;   // null: nobody has chosen
const calendarWinter = () => [11, 0, 1].includes(new Date().getMonth());
let winterOn = false;   // looked up when the page opens, at Start over and at the switch, so it never changes in the middle of a visit by itself
const winterBox = document.getElementById('winter');

// ---------- the look: anything standing on the tables takes snow on whatever of it faces up. Each material is changed only while it is
// winter, so summer is drawn exactly as before ----------
const winterThings = new THREE.Group(); scene.add(winterThings);   // what is there only in winter. Watch and the plants' places leave it out (findSolids, findBoards)
const SNOW = {color: [.80, .85, .92], from: .25, to: .6, most: .95};   // from, to: how far a face must turn up (1 is flat) for the first snow and for a full cover
const LIGHT = {summer: {sun: [0xfff1d6, 1.05], sky: [0xdfe8ff, .55]}, winter: {sun: [0xfff0dc, .8], sky: [0xdbe6ff, .46]}};   // white ground gives back far more light than grass
const seen = m => m && m.isMeshStandardMaterial;
const snowy = new Map();   // material: {from, to, most}
{ const bare = new Set([...wayM, ballast, steel, tieM, birch, legM, crownM, lineM, floor.material, ...Object.values(roadM)]);   // the way is cleared (or lies under snow of its own), the tables' frames and the room stay as they are
  for (const g of [...trains.flatMap(t => t.cars), truck.g, underThings, winterThings, stepFox.g, ...ducks, ...puffs]) g.traverse(o => { if (o.material) bare.add(o.material); });   // nor does anything that moves
  scene.traverse(o => { const m = o.material; if (seen(m) && !bare.has(m) && !snowy.has(m)) snowy.set(m, SNOW); });
  for (const m of leaf) snowy.set(m, {...SNOW, from: .05, to: .6, most: .7});   // the trees are steep, and still hold it
  for (const m of [pond.material, lakeWater.material]) snowy.set(m, {...SNOW, most: .3});   // ice, with a dusting
}
const dress = (m, {color, from, to, most}) => { const n = x => x.toFixed(3);
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFacesUp;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvFacesUp = normalize(inverseTransformDirection(transformedNormal, viewMatrix)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFacesUp;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat snow = smoothstep(${n(from)}, ${n(to)}, vFacesUp) * ${n(most)};\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(${color.map(n)}), snow);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1., snow);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - snow;');
  };
  m.customProgramCacheKey = () => 'snow' + [from, to, most]; };
const plain = {before: THREE.Material.prototype.onBeforeCompile, key: THREE.Material.prototype.customProgramCacheKey};
// what grows, and the seed in the air, is out of sight under the snow. It goes on growing there, so nothing else on the layout notices
const summerOnly = [...Object.values(PLANTS).map(p => p.m), ...Object.values(PARTS).map(p => p.im.material), seedMesh.material, tuftMesh.material];
const water = [pond.material, lakeWater.material].map(m => [m, m.color.getHex(), m.roughness]);
{ // the ducks keep a patch of the lake open
  const d = ducks.map(q => q.userData.duck), x = d.reduce((t, q) => t + q.x, 0) / d.length, z = d.reduce((t, q) => t + q.z, 0) / d.length;
  const open = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({color: 0x2a5f85, roughness: .12, metalness: .25})); open.rotation.x = -Math.PI / 2; open.scale.set(1.25, .75, 1); open.position.set(x, .032, z); open.receiveShadow = true; winterThings.add(open);
}

// ---------- for New Year's: a tree on the lawn by the East End Store, and a string of lights under each station's roof ----------
const PARTY = [0xff5a4a, 0xffc44d, 0x58c7ff, 0x6fe08a, 0xff8fd0], glowGeo = new THREE.SphereGeometry(1, 8, 6);
const bulbs = [];   // {im, base}: strings of small lights, brighter in the dark (dim)
function bulbString(at, size) {   // at: [x, y, z] each
  const im = new THREE.InstancedMesh(glowGeo, new THREE.MeshBasicMaterial({color: 0xffffff}), at.length), o = new THREE.Object3D(), c = new THREE.Color();
  at.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.scale.setScalar(size); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHex(PARTY[i % PARTY.length])); });
  im.frustumCulled = false; bulbs.push(im); return im;
}
const FIR = [42.7, -.85];   // clear of the plaques, the sign and the picnic tables
{ const g = new THREE.Group(), green = mat(0x24552f, {flatShading: true}); g.position.set(FIR[0], 0, FIR[1]); winterThings.add(g);
  const stem = cyl(.09, .5, trunk, 8); stem.position.y = .25; g.add(stem);
  const tiers = [[.82, 1.0, .85], [.64, .9, 1.4], [.44, .8, 1.95]], at = [];
  tiers.forEach(([r, h, y], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 11), green); c.position.y = y; c.rotation.y = k; c.castShadow = c.receiveShadow = true; g.add(c);
    const n = 13 - k * 3; for (let i = 0; i < n; i++) { const a = (i + k * .4) / n * Math.PI * 2, f = .12 + .42 * ((i * 2) % n) / n; at.push([Math.cos(a) * r * (1 - f) * 1.04, y - h / 2 + h * f, Math.sin(a) * r * (1 - f) * 1.04]); } });
  snowy.set(green, {...SNOW, from: .1, to: .8, most: .6}); g.add(bulbString(at, .042));
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({color: 0xffe9a8})); top.position.y = 2.42; g.add(top);
}
for (const s of stationViews) { const L = LAYOUT.stations.find(q => q.name === s.name); if (!L) continue;
  const g = new THREE.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = Math.atan2(s.nx, s.nz); winterThings.add(g);
  const at = [], half = L.len * .4, n = Math.round(L.len * 4); for (let i = 1; i < n; i++) { const u = i / n * 2 - 1; at.push([u * half, 1.17 - .16 * (1 - (u * 2 % 1 + 1) % 1) * ((u * 2 % 1 + 1) % 1) * 4, -.25]); }   // from lamp to lamp, held up in the middle and halfway
  g.add(bulbString(at, .032)); }

// ---------- the evening of the first day: it gets dark once everyone is called home, and light again as the trains set out. The windows and
// the lamps glow by themselves; no light is added, so a dark picture takes no longer to draw than a bright one ----------
const DUSK = {sun: [0x9db8ff, .2], sky: [0x9db2ea, .38], fall: 60, rise: 25};   // fall, rise: seconds from day to dark, and back
const LAMPS = {first: .15, last: .85, warm: .02};   // how dark it is when the first and the last lamp come on, and how much darker until one is fully on
let dusk = 0;   // 0 by day, 1 when it is dark
const softDot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const nightly = new THREE.Group(); winterThings.add(nightly); nightly.visible = false;   // what is there only in the dark
let lightLamps = () => {};
const windows = [], shine = [];   // windows: [material, its own emissive, how strong, the glow, how strong]; shine: [material, opacity in the dark]
scene.traverse(o => { const m = o.material; if (!seen(m) || windows.some(w => w[0] === m)) return; const c = m.color.getHex(), was = [m, m.emissive.getHex(), m.emissiveIntensity];
  if (c === 0x24425e) windows.push([...was, 0xffb650, .95]); else if (c === 0xf4e7c4) windows.push([...was, 0xffc566, .8]); else if (Math.abs(m.emissiveIntensity - .18) < 1e-6) windows.push([...was, was[1], .85]); });
{ const glow = (o = {}) => { const m = new THREE.MeshBasicMaterial({map: softDot, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o}); return m; };
  // the station halls have no windows by day. At night there are lit ones, on both sides
  const lit = new THREE.MeshBasicMaterial({color: 0xffc56a, transparent: true, opacity: 0}), panes = [], o = new THREE.Object3D(); shine.push([lit, 1]);
  const lamps = [], globes = [], w = new THREE.Vector3();
  for (const s of stationViews) { const L = LAYOUT.stations.find(q => q.name === s.name); if (!L) continue; const a = Math.atan2(s.nx, s.nz), n = Math.max(3, Math.round(L.len * .52 / .42));
    for (const [z, turn] of [[.142, Math.PI], [1.058, 0]]) for (let i = 0; i < n; i++) { o.position.set(((i + .5) / n - .5) * L.len * .5, .84, z).applyAxisAngle(up, a).add(w.set(s.x, 0, s.z)); o.rotation.set(0, a + turn, 0); o.updateMatrix(); panes.push(o.matrix.clone()); } }
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.19, .3), lit, panes.length); panes.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; nightly.add(im);
  scene.updateMatrixWorld(); scene.traverse(q => { if (q.isMesh && q.material.isMeshBasicMaterial && q.material.color.getHex() === 0xffd27a) { lamps.push(q.getWorldPosition(new THREE.Vector3())); globes.push(q.material); } });
  // and lamps under the depot's roof, for the trains coming home
  const S = D.shed, hung = [-.25, .25].flatMap(a => [-.33, 0, .33].map(b => new THREE.Vector3(S.x + a * S.w, 1.62, S.z + b * S.d))), bulb = new THREE.InstancedMesh(glowGeo, new THREE.MeshBasicMaterial({color: 0xffffff}), hung.length);
  hung.forEach((p, i) => { o.position.copy(p); o.rotation.set(0, 0, 0); o.scale.setScalar(.07); o.updateMatrix(); bulb.setMatrixAt(i, o.matrix); }); bulb.frustumCulled = false; nightly.add(bulb);
  // a glow round each lamp, and light on the snow below it
  const halo = new THREE.PointsMaterial({map: softDot, vertexColors: true, size: .9, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false});
  const pts3 = new THREE.Points(new THREE.BufferGeometry().setFromPoints([...lamps, ...hung, w.set(FIR[0], 1.2, FIR[1]).clone(), w.set(FIR[0], 2.42, FIR[1]).clone()]), halo); pts3.frustumCulled = false; nightly.add(pts3);
  const pool = glow({opacity: .42});
  const at = [...lamps.map(p => [p.x, .262, p.z, 1.5]), ...hung.map(p => [p.x, .17, p.z, 3]), [FIR[0], .03, FIR[1], 2.6]], pim = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pool, at.length);
  at.forEach(([x, y, z, q], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(q); o.updateMatrix(); pim.setMatrixAt(i, o.matrix); }); pim.frustumCulled = false; nightly.add(pim);
  // one after the other as it gets dark: those at the depot first, the furthest station last
  const spots = [...lamps, ...hung, w.set(FIR[0], 0, FIR[1]).clone()], far = spots.map(p => Math.hypot(p.x - S.x, p.z - S.z)), turn = spots.map((_, i) => far.filter((d, k) => d < far[i] || d === far[i] && k < i).length / (spots.length - 1));
  const N = spots.length, colors = new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 3), 3), c = new THREE.Color(); pts3.geometry.setAttribute('color', colors);
  lightLamps = k => { for (let i = 0; i < N; i++) { const on = Math.max(0, Math.min(1, (k - LAMPS.first - (LAMPS.last - LAMPS.first) * turn[i]) / LAMPS.warm)), much = on * (.5 + .5 * k);
      c.setHex(0xffc46b).multiplyScalar(much); colors.setXYZ(i, c.r, c.g, c.b); if (i === N - 1) colors.setXYZ(N, c.r, c.g, c.b);   // the fir has two
      pim.setColorAt(i, c.setHex(0xffa84a).multiplyScalar(much)); c.setHex(0xffd27a).multiplyScalar(k ? 1 - .6 * (1 - on) * Math.min(1, k * 6) : 1); if (globes[i]) globes[i].color.copy(c); else if (i < N - 1) bulb.setColorAt(i - lamps.length, c); }
    colors.needsUpdate = pim.instanceColor.needsUpdate = bulb.instanceColor.needsUpdate = true; }; lightLamps(0);
}
// the Apartments: each window comes on at its own moment as it gets dark, about half are lit at a time, and now and then one goes on or off. All of it
// follows from the clock, so there is nothing to keep with the layout
const stepFlats = (() => { const luck = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, o = new THREE.Object3D(), N = flats.win.length, was = new Array(N).fill(false);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.21, .25, .06), new THREE.MeshBasicMaterial({color: 0xffffff}), N), c = new THREE.Color(), LAMP = [0xffc56a, 0xffc56a, 0xffc56a, 0xffd896, 0xffd896, 0xf0a04e, 0xc9853f, 0x7396c4];   // the last: a television
  flats.day = flats.panes.material; flats.night = flats.day.clone();   // the same glass, but it doesn't glow with the other windows
  im.frustumCulled = false; const g = new THREE.Group(); g.position.copy(flats.g.position); g.rotation.copy(flats.g.rotation); g.add(im); nightly.add(g);
  const set = (i, on, k) => { const [x, y, z, ry = 0] = flats.win[i]; was[i] = on; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(on ? 1 : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.instanceMatrix.needsUpdate = true;
    if (on) { im.setColorAt(i, c.setHex(LAMP[Math.floor(luck(i, k + 50) * LAMP.length)])); im.instanceColor.needsUpdate = true; } };
  for (let i = 0; i < N; i++) { im.setColorAt(i, c.setHex(LAMP[0])); set(i, false, 0); }
  return () => { for (let i = 0; i < N; i++) { const k = Math.floor(clock / (45 + 110 * luck(i, 1)) + luck(i, 2)), on = dusk > .15 + .7 * luck(i, 3) && luck(i, k + 10) < .5; if (on !== was[i]) set(i, on, k); } }; })();
function setDusk(k) {
  if (k === dusk) return; dusk = k; nightly.visible = k > 0; flats.panes.material = k > 0 ? flats.night : flats.day;
  for (const [m, c, i, glow, most] of windows) { m.emissive.setHex(c).lerp(tint.setHex(glow), k); m.emissiveIntensity = i + (most - i) * k; }
  for (const [m, o] of shine) m.opacity = o * k;
  lightLamps(k);
  setLight();
}
const stepDusk = dt => { const to = winterOn && evening() ? 1 : 0; if (dusk !== to) setDusk(to ? Math.min(1, dusk + dt / DUSK.fall) : Math.max(0, dusk - dt / DUSK.rise)); if (dusk) stepFlats(); };

// ---------- fireworks: from one spot by the lake, for most of the minute the town stands still. What is in the sky follows from the layout's clock alone, so they
// stop with Pause, and they take no choices from the trains. None for a visitor who has asked for less motion ----------
const SHOW = {at: [19, -32.3], high: [11, 16.5], aside: 6.5, from: 1.5, to: 51, sparks: 110, life: 3.2, climb: .9, wide: 5.6, live: 8};   // at: where they all go up, on open ground east of the lake; high: how high they burst; aside: how far from straight up; from, to: seconds after everyone is in; climb: from the first light to the burst; live: the most in the air at once
// where to look from: over the dark town to the lake, with room above it. Further off in an upright window
const seeShow = () => spotView('', ...(portrait ? [20, -20, .25, .97, 70, 1.27, 8] : [15, -18, .15, .99, 46, 1.27, 8])).set();
const stepFireworks = (() => {
  let q = 7; const pick = () => (q = q * 16807 % 2147483647) / 2147483647, dot = new THREE.Color(), {sparks: N} = SHOW;   // a sequence of their own
  const plan = []; let at = SHOW.from, last = -1;
  while (at < SHOW.to) { let i; do i = Math.floor(pick() * PARTY.length); while (i === last); last = i;
    plan.push({at, x: SHOW.at[0] + (pick() * 2 - 1) * SHOW.aside, y: SHOW.high[0] + pick() * (SHOW.high[1] - SHOW.high[0]), z: SHOW.at[1] + (pick() * 2 - 1) * SHOW.aside * .6, wide: SHOW.wide * (.75 + .4 * pick()), color: PARTY[i], turn: pick() * 6});
    at += at < 40 ? 1.1 + pick() * .9 : .55 + pick() * .35; }   // a few more at the end; never three within a second
  const pos = new Float32Array(SHOW.live * N * 3), col = new Float32Array(pos.length), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const sky = new THREE.Points(geo, new THREE.PointsMaterial({map: softDot, size: 2.3, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); sky.frustumCulled = false; sky.visible = false; winterThings.add(sky);
  const ball = Array.from({length: N}, (_, i) => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, .82 + .18 * ((i * 7) % 5) / 4]; });
  return () => {
    const t = winterOn && day && day.part === 'still' && !calm.matches ? clock - day.at : -1, up = plan.filter(b => t > b.at - SHOW.climb && t < b.at + SHOW.life); sky.visible = up.length > 0; if (!up.length) return;
    col.fill(0);
    up.slice(0, SHOW.live).forEach((b, k) => { const s = t - b.at;
      ball.forEach(([x, y, z, far], i) => { const j = (k * N + i) * 3; let X = b.x, Y = b.y, Z = b.z, glow = 0;
        if (s < 0) { const u = 1 + s / SHOW.climb - i * .012; if (i < 14 && u > 0) { Y = b.y * (1 - (1 - u) ** 2); X = SHOW.at[0] + (b.x - SHOW.at[0]) * u; Z = SHOW.at[1] + (b.z - SHOW.at[1]) * u; glow = .8 * (1 - i / 14) * Math.min(1, u * 5); } dot.setHex(0xffd9a0); }   // climbing, with a short tail
        else { const out = b.wide * far * (1 - Math.exp(-2 * s)), a = b.turn; X += (x * Math.cos(a) + z * Math.sin(a)) * out; Z += (z * Math.cos(a) - x * Math.sin(a)) * out; Y += y * out - .42 * s * s;
          glow = 1.7 * Math.min(1, s * 9) * (1 - s / SHOW.life) ** 1.3 * (s > 1.3 ? .7 + .3 * Math.sin(i * 5 + s * 14) : 1); dot.setHex(b.color).lerp(tint.setHex(0xffffff), .5 * Math.max(0, 1 - s * 2.5)); }
        pos[j] = X; pos[j + 1] = Y; pos[j + 2] = Z; col[j] = dot.r * glow; col[j + 1] = dot.g * glow; col[j + 2] = dot.b * glow; }); });
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
})();

// ---------- snow on the line and the roads: a first visit and Start over in winter begin with everything buried, but for the depot's own roads.
// It lies in short pieces. The works train's plough takes those on the track and the pickup those on the roads, each as it passes. Until the main line is clear the passenger trains wait in the depot,
// though never longer than `patience` ----------
const DRIFT = {step: .25, reach: .5, patience: 15 * 60, wait: 'waiting for the snowplough', road: .36, shovel: .07, low: .6, deep: .35, packed: .6};   // reach, road: how near a train's nose and the pickup have to come; shovel: seconds for each piece the driver clears by hand, once parked. low: how high the snow still lies, as a share, where a passenger train has run over it; deep, packed: its share of its speed through fresh snow and through snow run over before
// showers: after the first day it snows now and then. Seconds on the layout's clock. first: from the end of the first day to the first one; every: from one start to the next, and 0 for none;
// in, out: how long the flakes take to come and go; top: how high they start; dim: how much of the light the grey sky takes
const SHOWER = {first: 15 * 60, every: 30 * 60, lasts: 120, in: 10, out: 12, flakes: innerWidth < 700 ? 2200 : 5000, top: 9, dim: .3};
const shower = {next: null, fill: 0, k: 0, ended: -1e9};   // next: when the next one starts, or when the one that is falling started; fill: how far what was cleared has filled up again, 0 to 1; k: how much of it is in the air; ended: when the last one stopped
const lying = {pieces: [], grid: new Map(), left: 0, main: 0, rails: 0, waited: 0, astray: 0, dig: 0, on: {}, cuts: new Set()};   // left: pieces still there; rails: those of them on track; main: those outside the depot; on: the piece over each stretch of track; cuts: pieces a front is going through; waited: seconds; astray: pieces a passenger train has run over
// what is seen of it follows the fronts themselves. `left` says for every corner of the mesh how much a plough has left there, from less than nothing along its path to all (1 and more) a little aside from it, and `run` the
// same for a passenger train. Pieces that a front is going through (`cut` says whose) are drawn twice: as they were ahead of it, and as they will be (`after`) behind it.
// at: middle of the vehicle and the way it points; shape: its tip, how fast the edge falls back to the sides, and 1 for a blade set at a slant (back on the right, forward on the left); aside: how far from its path all is gone, and from where all is left
const CUT = {works: 1, pickup: 2, red: 3, green: 4}, GONE = -1, cutters = [[.71, 1.117, 0], [.62, .2, 1], [.5, 0, 0], [.5, 0, 0]].map((q, i) => ({at: new THREE.Vector4(0, 0, 1, 0), shape: new THREE.Vector3(...q), aside: i === 1 ? [.38, .6] : [.46, .7], was: null}));
const cutSnow = kind => s => { const behind = kind !== 'ahead'; s.uniforms.cutAt = {value: cutters.map(c => c.at)}; s.uniforms.cutShape = {value: cutters.map(c => c.shape)};
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cut, after, left, leftAfter; varying float vLeft; uniform vec4 cutAt[4]; uniform vec3 cutShape[4]; varying vec4 vEdge;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
vLeft = ${{ahead: 'left', under: 'leftAfter', banks: '1.'}[kind]}; vEdge = vec4(1., 0., 0., 0.); if (cut > .5) { int c = int(cut + .5) - 1; vec2 d = transformed.xz - cutAt[c].xy, h = cutAt[c].zw;
vEdge = vec4(dot(d, h) - cutShape[c].x, d.y * h.x - d.x * h.y, cutShape[c].y, cutShape[c].z); ${{ahead: '} else if (cut < -.5) transformed *= 0.;', under: 'transformed.y = after; } else transformed *= 0.;', banks: '} else if (cut < -.5) transformed *= 0.; else vEdge.x = -1.;'}[kind]}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vEdge; varying float vLeft;')
    .replace('void main() {', `void main() {\nif (vLeft < 0. || vEdge.x + clamp(vEdge.w > .5 ? vEdge.y : abs(vEdge.y), -.8, .8) * vEdge.z ${behind ? '>' : '<'} 0.) discard;`); };
const bankM = (off, kind = 'ahead') => Object.assign(new THREE.MeshStandardMaterial({color: new THREE.Color(...SNOW.color), roughness: 1, flatShading: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -4 * off}), {onBeforeCompile: cutSnow(kind), customProgramCacheKey: () => 'snow ' + kind});
const snowBank = new THREE.Mesh(new THREE.BufferGeometry(), [bankM(1), bankM(5)]);   // on track, and on roads, which are themselves drawn a little forward (layerMat): without this they show through from far off. On track that much would hide the rails where the snow is run over
snowBank.receiveShadow = true; snowBank.frustumCulled = false; winterThings.add(snowBank);
const snowUnder = new THREE.Mesh(snowBank.geometry, bankM(1, 'under')); snowUnder.receiveShadow = true; snowUnder.frustumCulled = false; snowUnder.visible = false; winterThings.add(snowUnder);   // what a passenger train leaves of the pieces it is going over, behind its front
{ const pos = [], idx = [], bump = (x, z) => .014 * Math.sin(x * 3.1 + z * 1.7) + .01 * Math.sin(z * 4.3 - x * 2.3), key = (x, z) => Math.floor(x) + ',' + Math.floor(z);
  // a strip along a curve: each piece has a flat top and a slope to either side. aside: its corners from left to right
  const strip = (curve, len, aside, top, kind, keep = () => true) => { const n = Math.ceil(len / DRIFT.step), m = aside.length, mid = i => curve.getPointAt((i + .5) / n), kept = Array.from({length: n}, (_, i) => keep(mid(i)));
    const row = (i, flat) => { const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), q = Math.hypot(t.x, t.z); return aside.map((o, k) => { const x = p.x - t.z / q * o, z = p.z + t.x / q * o; return [x, flat || !k || k === m - 1 ? .004 : top + bump(x, z) * top / .195, z]; }); };
    for (let i = 0; i < n; i++) { if (!kept[i]) continue; const v = pos.length / 3, w = mid(i), t = curve.getTangentAt((i + .5) / n), q = Math.hypot(t.x, t.z);
      for (const c of [...row(i, kind === 'depot' && i && !kept[i - 1]), ...row(i + .5), ...row(i + 1, kind === 'depot' && i < n - 1 && !kept[i + 1])]) pos.push(...c);   // at the shed's roof it slopes down to the ground
      for (const b of [v, v + m]) for (let k = 0; k < m - 1; k++) { const q = b + k; idx.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
      const o = Object.assign(add(w.x, w.z, v, 3 * m, kind), {tx: t.x / q, tz: t.z / q, aside, top}), ends = [i, i + 1].map(j => curve.getPointAt(j / n)); o.ends = ends.map(p => [p.x, p.z]);
      o.rows = [0, .5, 1].map(f => { const p = curve.getPointAt((i + f) / n), t = curve.getTangentAt((i + f) / n), q = Math.hypot(t.x, t.z); return [p.x, p.z, t.x / q, t.z / q]; }); } };
  const add = (x, z, v, n, kind) => { const o = {x, z, v, n, kind, there: false}, k = key(x, z); lying.pieces.push(o); if (!lying.grid.has(k)) lying.grid.set(k, []); lying.grid.get(k).push(o); return o; };
  const roof = p => Math.abs(p.x - D.shed.x) < D.shed.w / 2 && Math.abs(p.z - D.shed.z) < D.shed.d / 2;
  drawList.forEach((seg, i) => strip(seg.curve, seg.len, [-.62, -.42, -.21, 0, .21, .42, .62], .195, i < drawList.length - D.roads - 2 ? 'line' : 'depot', p => !roof(p)));   // the depot's lead, its roads and the way out come last in the list; no snow falls under the shed's roof
  for (const b of bins) { let best = null, bd = .5; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of lying.grid.get(key(b.x + i, b.z + j)) || []) { const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < bd) { bd = d; best = o; } } lying.on[b.k] = best; }
  const onTrack = idx.length;
  for (const r of Object.values(ROADS)) strip(r.curve, r.L, [-.46, -.34, -.11, .11, .34, .46], .05, 'road', p => trackDist(p.x, p.z) > .5);
  // open ground, where the pickup parks or turns: small squares, let into the snow around them
  const corners = new Map(), field = (at, w, d, to) => { for (let i = 0; i < Math.round(w / .2); i++) for (let j = 0; j < Math.round(d / .2); j++) { const m = to(i * .2 + .1, j * .2 + .1); if (trackDist(m.x, m.z) < .6) continue;
      const v = pos.length / 3, four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => { const p = to((i + a) * .2, (j + b) * .2), k = at + (i + a) + ',' + (j + b), c = corners.get(k) || {y: .05 + bump(p.x, p.z) * .05 / .195, round: []}; corners.set(k, c); pos.push(p.x, .004, p.z); return c; });
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); const o = add(m.x, m.z, v, 4, 'yard'); o.at = at; o.four = four; o.top = .05; four.forEach(c => c.round.push(o)); } }, plot = (x, z) => (a, b) => new THREE.Vector3(x + a, 0, z + b);
  for (const at of ['hall', 'store', 'pods']) field(at, 2.2, 1.8, (a, b) => PADS[at].w(a - .1, b - .9));
  field('hill', 2, 1.6, plot(-7.1, 2.1)); field('homes', 3.2, 2, plot(31.4, 5.8)); field('cabin', 1.8, 1.6, plot(-13.95, -26.95));
  for (const o of lying.pieces) o.four?.forEach((c, k) => { if (c.round.length === 4) pos[(o.v + k) * 3 + 1] = c.y; });   // down to the ground round the outside
  const geo = snowBank.geometry; geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); for (const k of ['cut', 'after', 'left', 'leftAfter']) geo.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); geo.setIndex(idx); geo.addGroup(0, onTrack, 0); geo.addGroup(onTrack, idx.length - onTrack, 1); lying.full = Float32Array.from(pos); lying.leftAt = new Float32Array(pos.length / 3); lying.runAt = new Float32Array(pos.length / 3);
  lying.near = (x, z, far = 1) => { const out = []; for (let i = -far; i <= far; i++) for (let j = -far; j <= far; j++) out.push(...(lying.grid.get(key(x + i, z + j)) || [])); return out; };
}
const NONE = -2, ALL = 4, ramp = ([a, b], d) => Math.max(NONE, Math.min(ALL, (d - a) / (b - a)));   // it goes on past nothing and past all, so that the edge that is seen (where it is 0) runs straight across the mesh
const fromLine = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz, k = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0; return Math.hypot(x - ax - dx * k, z - az - dz * k); };
const snowHigh = i => lying.full[i * 3 + 1] * Math.max(0, Math.min(1, lying.leftAt[i], DRIFT.low + (1 - DRIFT.low) * Math.max(0, lying.runAt[i])));
// something goes along this line: lower the snow beside it. Gives back whether anything changed
function lowerSnow(o, run, aside, ax, az, bx, bz) { const to = run ? lying.runAt : lying.leftAt; let some = false;
  for (let i = o.v; i < o.v + o.n; i++) { if (lying.leftAt[i] === NONE) continue; const k = ramp(aside, fromLine(lying.full[i * 3], lying.full[i * 3 + 2], ax, az, bx, bz)); if (k < to[i]) { to[i] = k; some = true; } } return some; }
// what the ploughs have put aside: a low, uneven ridge along each side of what they have cleared. It is there only to be seen
const BANK = {line: [[.47, 0], [.6, .15], [.73, .17], [1, 0]], road: [[.37, 0], [.45, .07], [.53, .08], [.7, 0]], out: 4, grows: 3};   // from the inside out: how far from the middle, how high. grows: how much of its height in a second
const banks = new THREE.Mesh(new THREE.BufferGeometry(), bankM(1, 'banks')); banks.receiveShadow = true; banks.frustumCulled = false; winterThings.add(banks); banks.visible = false;
{ const pos = [], idx = [], joins = new Map(), spot = ([x, z]) => Math.round(x * 20) + ',' + Math.round(z * 20), clear = (d, a, b) => Math.max(0, Math.min(1, (d - a) / (b - a)));
  const noise = (x, z) => .5 + .5 * Math.sin(x * 5.3 + 2 * Math.sin(z * 2.9)) * Math.sin(z * 4.7 + 2 * Math.sin(x * 3.7)), roadAt = new Map();
  for (const o of lying.pieces) if (o.ends) o.ends.forEach(e => { const k = spot(e); if (!joins.has(k)) joins.set(k, []); joins.get(k).push(o); });
  const cell = (x, z) => Math.floor(x) + ',' + Math.floor(z); for (const p of [...roadPts, ...laterRoadPts]) { const k = cell(p.x, p.z); if (!roadAt.has(k)) roadAt.set(k, []); roadAt.get(k).push(p); }
  const roadDist = (x, z) => { let d = 1; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of roadAt.get(cell(x + i, z + j)) || []) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };
  const room = (x, z, road) => { if (!onTable(x, z, .1)) return 0; let k = clear(trackDist(x, z), .44, road ? .8 : .58);
    for (const o of k ? lying.near(x, z) : []) if (o.kind === 'yard') k = Math.min(k, clear(Math.hypot(o.x - x, o.z - z), .2, .8));
    return k && Math.min(k, road ? clear(roadDist(x, z), .36, .44) : clear(roadDist(x, z), .46, .75)); };
  for (const o of lying.pieces) { if (!o.rows) continue; const road = o.kind === 'road', shape = BANK[road ? 'road' : 'line']; o.bank = pos.length / 3; o.high = [0, 0]; o.next = o.ends.map(e => joins.get(spot(e)).filter(q => q !== o));
    for (const [x, z, tx, tz] of o.rows) for (const side of [-1, 1]) { const at = w => [x - tz * w * side, z + tx * w * side], tall = shape.map(([w, h]) => h && room(...at(w), road) * h), some = tall.some(h => h) && onTable(...at(shape[3][0]), .02);
      shape.forEach(([w, h], k) => { const q = noise(...at(w)), [X, Z] = at(some ? w + (k === 3 ? (q - .5) * .12 : 0) : shape[0][0]); pos.push(X, some ? tall[k] * (.65 + .55 * q) : 0, Z); }); }
    for (let r = 0; r < 2; r++) for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) { const v = o.bank + r * 8 + s * 4 + k; idx.push(v, v + 8, v + 1, v + 1, v + 8, v + 9); } }
  const g = banks.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cut', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(GONE), 1)); g.setIndex(idx); lying.ridge = Float32Array.from(pos); }
// a bank gets lower over the last BANK.out pieces before snow that is still there, and grows when that is cleared
const along = (o, e, n) => { let best = 0; if (n) for (const q of o.next[e]) if (!q.there) best = Math.max(best, 1 + along(q, q.next[0].includes(o) ? 1 : 0, n - 1)); return best; }, rising = new Set();
function bankTo(o, dt) { let still = true; const at = banks.geometry.attributes.position, k = [0, 1].map(e => { const to = Math.min(along(o, e, BANK.out), 1 + along(o, 1 - e, BANK.out - 1)) / BANK.out, v = o.high[e] + Math.min(dt * BANK.grows, to - o.high[e]); if (v < to) still = false; return o.high[e] = v; });
  for (let i = 0; i < 24; i++) { const j = (o.bank + i) * 3 + 1; at.array[j] = lying.ridge[j] * (i < 8 ? k[0] : i < 16 ? (k[0] + k[1]) / 2 : k[1]) * (1 - shower.fill); } at.needsUpdate = true; return still; }
function showBank(o) { if (!o.next) return; const cut = banks.geometry.attributes.cut, by = o.there || !lying.fell ? GONE : o.cut === CUT.works || o.cut === CUT.pickup ? o.cut : 0; cut.array.fill(by, o.bank, o.bank + 24); cut.needsUpdate = true; if (by !== GONE) rising.add(o); }
function setCut(o, by) { const at = snowBank.geometry.attributes.cut; if (by > 0) lying.cuts.add(o); else lying.cuts.delete(o); o.cut = by; at.array.fill(by, o.v, o.v + o.n); at.needsUpdate = true; showBank(o); }
// the piece as it is now, with nobody going through it
function settle(o) { const at = snowBank.geometry.attributes.position; let most = 0; for (let i = o.v; i < o.v + o.n; i++) most = Math.max(most, at.array[i * 3 + 1] = snowHigh(i)); at.needsUpdate = true; const was = snowBank.geometry.attributes.left; was.array.set(lying.leftAt.subarray(o.v, o.v + o.n), o.v); was.needsUpdate = true; setCut(o, most > .005 ? 0 : GONE); }
// put down the pieces for which `there` says so, and take up the rest. Only the pieces are kept with a layout, so how it lies beside what is gone is worked out from those
function laySnow(there, low = () => false, fell = true) {
  lying.fell = banks.visible = fell;
  lying.left = lying.main = lying.rails = 0; for (const c of cutters) c.was = null;
  lying.pieces.forEach((o, i) => { o.there = !!there(o, i); o.low = o.there && !!low(o, i); if (!o.there) return; lying.left++; if (o.kind === 'line') lying.main++; if (o.kind === 'line' || o.kind === 'depot') lying.rails++; });
  lying.leftAt.fill(lying.left ? ALL : NONE); lying.runAt.fill(ALL);
  if (lying.left) for (const o of lying.pieces) { if (o.there && !o.low) continue; if (o.four) { takeTile(o); continue; } const h = DRIFT.step / 2, [dx, dz] = [o.tx * h, o.tz * h];
    for (const q of lying.near(o.x, o.z, 2)) lowerSnow(q, o.low, cutters[o.kind === 'road' ? 1 : 0].aside, o.x - dx, o.z - dz, o.x + dx, o.z + dz); }
  rising.clear(); for (const o of lying.pieces) if (o.next) o.high.fill(0); lying.pieces.forEach(settle); for (const o of rising) bankTo(o, 9); rising.clear(); snowBank.visible = lying.left > 0;
}
function takeTile(o) { const near = new Set(); for (const c of o.four) for (const q of c.round) { lying.leftAt[q.v + q.four.indexOf(c)] = NONE; near.add(q); } return near; }   // a square in a yard, and with it the corners of those beside it
function plough(x, z, reach, who) { for (const o of lying.near(x, z)) if (o.there && Math.hypot(o.x - x, o.z - z) < reach) who && !who.service ? pressPiece(o) : clearPiece(o); }
function pressPiece(o) { if (!o.low) { o.low = true; lying.astray++; } }   // a passenger train has no plough: it pushes the top off, down to the rails, and leaves the rest to the works train
// how fast a passenger train may go at this place on its track, as a share of its speed: what lies under its nose, and a little way ahead
const snowPace = (seg, s) => { if (!lying.rails) return 1; let w = 1; for (const a of [0, 1]) { const o = lying.on[binOf(seg, s + a)]; if (o?.there) w = Math.min(w, o.low ? DRIFT.packed : DRIFT.deep); } return w; };
function clearPiece(o) { o.there = false; lying.left--; if (o.kind === 'line') lying.main--; if (o.kind === 'line' || o.kind === 'depot') lying.rails--;
  if (o.cut) showBank(o); if (o.next) { let ring = [o]; for (let i = 0; i < BANK.out; i++) for (const q of ring = ring.flatMap(q => q.next.flat())) if (!q.there) rising.add(q); } }
// how high the snow lies at a place ahead of whoever goes through it; on track, or on the roads
function snowAt(x, z, road) { const a = snowBank.geometry.attributes.position.array; let best = 0;
  for (const o of lying.near(x, z)) { if (o.cut === GONE || (o.kind === 'road' || o.kind === 'yard') !== road) continue; const dx = x - o.x, dz = z - o.z, y = k => a[(o.v + k) * 3 + 1];
    if (o.four) { if (Math.hypot(dx, dz) < .14) best = Math.max(best, (y(0) + y(1) + y(2) + y(3)) / 4); continue; }
    const on = dx * o.tx + dz * o.tz, off = dz * o.tx - dx * o.tz, m = o.aside.length; if (Math.abs(on) > DRIFT.step / 2 + .01 || Math.abs(off) >= o.aside[m - 1]) continue;
    const k = Math.max(0, Math.min(1, on / DRIFT.step + .5)), i = o.aside.findIndex(q => q > off) - 1, f = (off - o.aside[i]) / (o.aside[i + 1] - o.aside[i]);
    best = Math.max(best, (y(i) * (1 - f) + y(i + 1) * f) * (1 - k) + (y(2 * m + i) * (1 - f) + y(2 * m + i + 1) * f) * k); }
  return best; }
// the snow in front of a blade or a train: the face where it is cut, and the heap that is pushed along. The heap begins with nothing and grows with the snow it meets, point by point,
// so none is there before the front is in the snow. runs: [how fast the edge falls back, its points: [how far to the right, how high the heap gets]]
const heapM = new THREE.MeshStandardMaterial({color: new THREE.Color(...SNOW.color), roughness: 1, flatShading: true, side: THREE.DoubleSide}), HEAP = {grows: 1.5, drops: .4};   // how far it goes until the heap is full, and until it has dropped off where there is no more snow
function heapOn(tip, thick, runs, road = false) { const spots = [], idx = [];
  for (const [back, along] of runs) along.forEach(([w, h], i) => { const n = Math.hypot(1, back), mid = runs.length > 1 && !w; spots.push({x: tip - w * back, w, h, nx: 1 / n, nw: mid ? 0 : back / n, full: 0});
    if (i) for (let v = (spots.length - 1) * 5, k = 0; k < 4; k++) idx.push(v - 5 + k, v + k, v - 4 + k, v - 4 + k, v + k, v + k + 1); });
  const pos = new Float32Array(spots.length * 15), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, heapM); m.receiveShadow = true; m.frustumCulled = false; m.visible = false; winterThings.add(m);
  let px = 0, pz = 0;
  m.userData.step = (on, busy) => { const P = on.position, c = Math.cos(on.rotation.y), s = -Math.sin(on.rotation.y), went = Math.hypot(P.x - px, P.z - pz); px = P.x; pz = P.z; if (went > 1) spots.forEach(q => q.full = 0);
    if (!busy && !m.visible) return; let any = false; m.position.copy(P); m.rotation.copy(on.rotation);
    spots.forEach((q, i) => { const ax = q.x + .03 * q.nx, aw = q.w * .97 + .03 * q.nw, low = busy ? snowAt(P.x + c * ax - s * aw, P.z + s * ax + c * aw, road) : 0;
      q.full = Math.max(0, Math.min(1, q.full + (low > .01 ? went / HEAP.grows : -went / HEAP.drops))); const y = Math.max(low, low + (q.h - low) * q.full), t = .012 + thick * Math.min(1, q.h / .1) * q.full; if (y > .006) any = true;
      [[0, .003], [.06, y * .7], [.2, y], [.5, low + (y - low) * .8], [1, low]].forEach(([out, h], k) => { const j = (i * 5 + k) * 3; pos[j] = q.x + out * t * q.nx; pos[j + 1] = h; pos[j + 2] = q.w + out * t * q.nw; }); });
    m.visible = any; g.attributes.position.needsUpdate = true; };
  return m; }
const trackHeap = [[0, .27], [.14, .29], [.28, .28], [.42, .25], [.52, .14], [.62, .01]], [TIP, BACK] = cutters[0].shape.toArray();
const heaps = [heapOn(TIP, .24, [[BACK, trackHeap], [-BACK, trackHeap.map(([w, ...q]) => [-w, ...q])]]), heapOn(cutters[1].shape.x, .16, [[cutters[1].shape.y, [[-.46, .01], [-.36, .07], [-.1, .1], [.15, .12], [.36, .13], [.46, .09], [.54, .01]]]], true)];
// the pickup's own plough for the winter: one slanted blade across the front, let down where there is snow and carried higher and close to the bumper, where there isn't
const blade = (() => { const g = new THREE.Group(), turn = new THREE.Group(), steelM = mat(0x8d949c, {metalness: .5, roughness: .45}), orangeM = mat(0xe8762a), put = (into, m, x, y, z, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; into.add(m); };
  turn.position.x = .585; turn.rotation.y = -Math.atan(cutters[1].shape.y); g.add(turn); put(turn, box(.025, .1, .62, orangeM), .004, .07, 0, .22); put(turn, box(.025, .07, .62, orangeM), .004, .145, 0, -.3); put(turn, box(.03, .03, .62, steelM), .018, .018, 0);
  [-.22, 0, .22].forEach(z => put(turn, box(.03, .13, .025, steelM), -.02, .09, z)); [-.12, .12].forEach(z => put(g, box(.2, .03, .03, steelM), .49, .1, z));
  g.userData = {up: 1, carry: () => { const k = g.userData.up; g.position.y = .1 * k; turn.position.x = .585 - .05 * k; turn.rotation.y = -.2 - .05 * k; }}; g.userData.carry(); g.visible = false; truck.g.add(g); return g; })();
heaps.push(...[2, 3].map(i => heapOn(cutters[i].shape.x, .11, [[0, [[-.62, .01], [-.5, .15], [-.38, .21], [-.12, .23], [.14, .22], [.4, .21], [.5, .14], [.62, .01]]]])));   // no plough: just what the front pushes along
const cutting = [false, false, false, false], fronts = [trains.find(t => t.service).cars[0], truck.g, ...['Red', 'Green'].map(n => trains.find(t => t.name === n).cars[0])];
function stepCuts(dt) {   // what is seen of the clearing; nothing on the layout goes by it
  for (const t of trains) { const c = cutters[t.service ? 0 : t.name === 'Green' ? 3 : 2].at, g = t.cars[0]; c.set(g.position.x, g.position.z, Math.cos(g.rotation.y), -Math.sin(g.rotation.y)); }
  const c = cutters[1], g = truck.g, hx = Math.cos(g.rotation.y), hz = -Math.sin(g.rotation.y), on = (g.position.x - c.at.x) * hx + (g.position.z - c.at.y) * hz, way = Math.abs(on) < 1e-5 ? Math.sign(c.at.z * hx + c.at.w * hz) || 1 : Math.sign(on);
  c.at.set(g.position.x, g.position.z, hx * way, hz * way); if (way > 0) c.shape.set(.62, .2, 1); else c.shape.set(.44, 0, 0);   // it backs out of places, and then clears with its tail
  cutting.fill(false);
  cutters.forEach((c, i) => { const x = c.at.x + c.at.z * c.shape.x, z = c.at.y + c.at.w * c.shape.x, w = c.was; c.was = [x, z]; if (!w || Math.hypot(x - w[0], z - w[1]) > 1 || x === w[0] && z === w[1]) return;
    for (const o of lying.near(x, z, 2)) if (o.cut !== GONE && Math.hypot(o.x - x, o.z - z) < 1.6 && lowerSnow(o, i > 1, c.aside, ...w, x, z)) { if (o.cut !== i + 1) setCut(o, i + 1); const {after, leftAfter} = snowBank.geometry.attributes; for (let k = o.v; k < o.v + o.n; k++) { after.array[k] = snowHigh(k); leftAfter.array[k] = lying.leftAt[k]; } after.needsUpdate = leftAfter.needsUpdate = true; } });
  for (const o of lying.cuts) { const {at, shape} = cutters[o.cut - 1], u = (o.x - at.x) * at.z + (o.z - at.y) * at.w - shape.x; if (u > -.9 && u < .6) cutting[o.cut - 1] = true; if (u < -.8 * shape.y - .7) settle(o); }
  if (way < 0) cutting[1] = false; const ease = (v, to, by) => v + Math.max(-dt * by, Math.min(dt * by, to - v));
  heaps.forEach((h, i) => h.userData.step(fronts[i], cutting[i]));
  snowUnder.visible = lying.cuts.size > 0;
  for (const o of rising) if (banks.geometry.attributes.cut.array[o.bank] !== GONE && bankTo(o, dt)) rising.delete(o);
  blade.userData.up = ease(blade.userData.up, cutting[1] ? 0 : 1, 3); blade.userData.carry();
}
const snowbound = () => winterOn && lying.main > 0 && lying.waited < DRIFT.patience;
// Red and Green stay in while their own loop is snowed in, and the works train goes first. Once that loop is clear they set out, slowly where there is still snow: over their depot road, and on the branches
const snowed = id => { for (let b = 0, n = binCount(id); b < n; b++) if (lying.on[id + ':' + b]?.there) return true; return false; };
const leaveToPlough = l => lying.main > 0 && trains.some(t => t.service && t.job === l.id) && snowed(l.id);   // a branch still under snow that the works train is about to plough: a passenger train would only creep along in front of it
const waits = t => snowbound() && (t.service || snowed(t.electric ? 'inner' : 'outer'));
// everything under snow: the track, the roads and the yards. there: the pieces it lies on, all of them unless told otherwise
function burySnow(there = () => true) {
  shower.fill = 0; laySnow(there); lying.waited = lying.astray = lying.dig = 0;
  for (const o of bins) dirt[o.k] = 1; paintWear();   // buried track is for the works train what fully worn track is, so it picks its jobs as ever
  truck.goRound();
}
function freshSnow() { if (winterOn) burySnow(); }   // after begin has put everything back to the start
function stepSnow(dt) {
  if (lying.left) {
    if (!state.park && lying.main) lying.waited += dt;
    for (const t of trains) { if (t.parked || !t.vel) continue; const a = t.cars[0].position, b = t.cars[1].position, d = Math.hypot(a.x - b.x, a.z - b.z) || 1; plough(a.x + (a.x - b.x) / d * CAR_LEN / 2, a.z + (a.z - b.z) / d * CAR_LEN / 2, DRIFT.reach, t); }
    { const p = truck.g.position, h = -truck.g.rotation.y, m = truck.moves[truck.mi]; for (const d of [-.42, 0, .42]) plough(p.x + Math.cos(h) * d, p.z + Math.sin(h) * d, DRIFT.road);
      if (m?.k === 'park' && (lying.dig += dt) > DRIFT.shovel) { lying.dig = 0; let best = null, bd = 9, rest = null, rd = 9;   // rest: a square that counts as cleared, with some snow still to be seen on it
        for (const o of lying.pieces) if (o.at === m.at && (o.there || o.cut !== GONE)) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (o.there) { if (d < bd) { bd = d; best = o; } } else if (d < rd) { rd = d; rest = o; } }
        if (best) clearPiece(best); for (const o of [best, rest]) if (o) takeTile(o).forEach(settle); } }
  }
  if (winterOn) stepCuts(dt);
  if (state.park) return;
  for (const t of trains) { if (t.parked || !(t.dwell > 0) || !t.atStop?.depot || !waits(t)) continue;
    if (t.service) t.dwell = Math.min(t.dwell, 1); else Object.assign(t, {parked: true, dwell: Infinity, parkMsg: DRIFT.wait}); }   // the works train goes out first
  trains.filter(t => t.parked && t.parkMsg === DRIFT.wait && !waits(t)).sort((a, b) => (b.name === 'Green') - (a.name === 'Green')).forEach((t, k) => Object.assign(t, {parked: false, dwell: 1 + k * 5, status: 'stopped at Depot', parkMsg: ''}));   // one at a time, as after Park all
}
// kept with the layout: which pieces are still there and which of those were run over, four to a letter
const keepSnow = () => { const next = shower.next ?? undefined; if (!lying.left) return lying.fell ? {ploughed: true, shower: next} : next === undefined ? undefined : {shower: next}; const bits = f => { let t = ''; for (let i = 0; i < lying.pieces.length; i += 4) { let v = 0; for (let k = 0; k < 4; k++) if (lying.pieces[i + k]?.[f]) v |= 1 << k; t += v.toString(16); } return t; }; return {there: bits('there'), low: bits('low'), waited: lying.waited, dig: lying.dig, shower: next}; };
function bringSnow(o) {
  const on = winterOn && o && typeof o.there === 'string' && o.there.length === Math.ceil(lying.pieces.length / 4); lying.waited = on ? o.waited || 0 : 0; lying.dig = on ? o.dig || 0 : 0; lying.astray = 0;
  Object.assign(shower, {next: winterOn && typeof o?.shower === 'number' ? o.shower : null, fill: 0, k: 0, ended: -1e9});
  const bit = t => (_, i) => on && parseInt(t?.[i >> 2] || 0, 16) >> (i & 3) & 1; laySnow(bit(o?.there), bit(o?.low), !!on || !!(winterOn && o?.ploughed));
  const t = shower.next === null ? -1 : clock - shower.next;   // a shower that was falling: how far it has got follows from the clock, also while the layout is paused
  if (t > 0 && t < SHOWER.lasts) { fillTo(t / SHOWER.lasts); shower.k = Math.min(1, t / SHOWER.in); }
  setLight(); drawFlakes(calm.matches ? 0 : shower.k); syncShower();
}

// the snow as it is at this moment, also where a front is in the middle of it, for the highlights tour; snowBack comes after bringSnow
const snowLook = () => [snowBank, banks].flatMap(m => Object.values(m.geometry.attributes));
const snowAside = () => ({shower: {...shower}, look: snowLook().map(a => a.array.slice()), leftAt: lying.leftAt.slice(), runAt: lying.runAt.slice(), astray: lying.astray, cuts: lying.pieces.map(o => o.cut), low: lying.pieces.map(o => o.low), high: lying.pieces.map(o => o.high?.slice()), rising: [...rising], fronts: cutters.map(c => [c.at.clone(), c.shape.clone(), c.was])});
function snowBack(s) {
  Object.assign(shower, s.shower); setLight(); syncShower();
  snowLook().forEach((a, i) => { a.array.set(s.look[i]); a.needsUpdate = true; }); lying.leftAt.set(s.leftAt); lying.runAt.set(s.runAt); lying.astray = s.astray; lying.cuts.clear(); rising.clear(); for (const o of s.rising) rising.add(o);
  lying.pieces.forEach((o, i) => { o.cut = s.cuts[i]; o.low = s.low[i]; if (o.cut > 0) lying.cuts.add(o); if (o.high) s.high[i].forEach((h, k) => o.high[k] = h); }); cutters.forEach((c, i) => { c.at.copy(s.fronts[i][0]); c.shape.copy(s.fronts[i][1]); c.was = s.fronts[i][2]; });
}

// ---------- snow showers. None in the first day, so that stays as it is; the first comes SHOWER.first after it ends, then one every SHOWER.every. While one falls, whatever has been
// cleared fills up again, evenly, and the banks go under. When it stops, the track and the roads lie buried as after a fresh snowfall, except under whatever stands on them,
// and the town clears them with the rules it has. Only when the next one starts is kept with the layout; the rest follows from the clock, so a shower stops with Pause ----------
const flakeAt = new Float32Array(SHOWER.flakes * 3), flakeOwn = [];   // each flake has a column of its own over a table and falls through it again and again
{ const area = LAYOUT.tables.map(t => t.w * t.d), all = area.reduce((a, b) => a + b, 0); let q = 12345; const pick = () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296;   // a sequence of their own
  for (let i = 0; i < SHOWER.flakes; i++) { let r = pick() * all, k = 0; while (r > area[k]) r -= area[k++]; const t = LAYOUT.tables[k];
    flakeOwn.push({x: t.cx + (pick() - .5) * (t.w + 1.5), z: t.cz + (pick() - .5) * (t.d + 1.5), ph: pick(), v: .55 + pick() * .5, sway: .15 + pick() * .35, a: pick() * 6.28}); } }
// softDot is too faint against snow, so the flakes have a dot with a firm middle. They are never smaller than about two points of the screen, or there would be none to see from the Overview
const flakeDot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff'); g.addColorStop(.55, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const flakeM = new THREE.PointsMaterial({map: flakeDot, color: 0xffffff, size: .16, transparent: true, opacity: 0, depthWrite: false, fog: false});
flakeM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = max(gl_PointSize, ' + (2.4 * Math.min(2, devicePixelRatio)).toFixed(2) + ');\n#include <logdepthbuf_vertex>'); };
const flakes = new THREE.Points(new THREE.BufferGeometry(), flakeM); flakes.geometry.setAttribute('position', new THREE.BufferAttribute(flakeAt, 3)); flakes.frustumCulled = false; flakes.visible = false; winterThings.add(flakes);
function drawFlakes(k) {
  flakes.visible = k > 0; if (!k) return; flakeM.opacity = .95 * k;
  flakeOwn.forEach((f, i) => { const u = (f.ph + clock * f.v / SHOWER.top) % 1, y = SHOWER.top * (1 - u);
    flakeAt[i * 3] = f.x + Math.sin(clock * .7 + f.a) * f.sway + y * .12; flakeAt[i * 3 + 1] = y; flakeAt[i * 3 + 2] = f.z + Math.cos(clock * .5 + f.a * 1.7) * f.sway; });
  flakes.geometry.attributes.position.needsUpdate = true;
}
// everything that was cleared is at least this full again. A piece that a front is going through is left to it
function fillTo(p) {
  shower.fill = p;
  for (let i = 0; i < lying.leftAt.length; i++) { if (lying.leftAt[i] < p) lying.leftAt[i] = p; if (lying.runAt[i] < p) lying.runAt[i] = p; }
  for (const o of lying.pieces) if (!lying.cuts.has(o)) settle(o);
  snowBank.visible = true;
}
// no snow falls under a train or the pickup, so what stands on the line when a shower ends has clear ground under it
function sheltered(o) {
  for (const t of trains) for (const c of t.cars) if (Math.hypot(c.position.x - o.x, c.position.z - o.z) < CAR_LEN / 2 + .15) return true;
  return Math.hypot(truck.g.position.x - o.x, truck.g.position.z - o.z) < .5;
}
// the Snow shower button, there in winter: one starts at once. Like the other controls that change what the town does, it ends the first day.
// The showers after it keep their half hours from this one. Not while one is falling, and not during the highlights tour, which has a town of its own
const showerBtn = document.getElementById('shower'), showering = () => shower.next !== null && clock >= shower.next;
function syncShower() { showerBtn.hidden = !winterOn || !SHOWER.every; showerBtn.disabled = showering() || touring(); }
showerBtn.onclick = () => { if (showerBtn.disabled) return; endDay(); shower.next = clock; syncShower(); };
function stepShower() {
  let k = 0;
  if (winterOn && SHOWER.every && !touring()) {
    if (day) shower.next = null;
    else {
      if (shower.next === null) shower.next = clock + SHOWER.first;
      const t = clock - shower.next, since = clock - shower.ended;
      if (t >= SHOWER.lasts) { burySnow(o => !sheltered(o)); shower.next += SHOWER.every; shower.ended = clock; k = 1; }
      else if (t >= 0) { k = Math.min(1, t / SHOWER.in); const p = t / SHOWER.lasts; if (p - shower.fill >= .01) fillTo(p); }
      else if (since >= 0 && since < SHOWER.out) k = 1 - since / SHOWER.out;
    }
  }
  if (k !== shower.k) { shower.k = k; setLight(); }   // a grey sky while it snows
  drawFlakes(calm.matches ? 0 : k);   // none for a visitor who has asked for less motion; the snow still comes back
  if (showerBtn.disabled !== (showering() || touring())) syncShower();
}

// ---------- the fireplace at the Ranger's Cabin: a thin column of smoke that widens, leans with the air and fades. It follows from the clock alone ----------
const HEARTH = {puffs: 30, life: 8, rise: 2.3, lean: .9};   // life: seconds from the chimney until it is gone; rise, lean: how far up and aside it gets by then
const smoke = Array.from({length: HEARTH.puffs}, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: softDot, transparent: true, opacity: 0, depthWrite: false})); winterThings.add(m); return m; });
function stepHearth() {
  if (!winterOn) return;
  smoke.forEach((m, i) => { const t = clock / HEARTH.life + i / HEARTH.puffs, u = t % 1, a = (Math.floor(t) * HEARTH.puffs - i) * 2.4, wide = .2 + .75 * u;   // a: each puff wanders off a little its own way
    m.position.set(cabinFlue.x + HEARTH.lean * u ** 1.6 * (1 + .25 * Math.sin(clock * .13)) + Math.sin(a) * .1 * u, cabinFlue.y + HEARTH.rise * u ** .85, cabinFlue.z + .25 * u * Math.sin(clock * .21) + Math.cos(a) * .1 * u);
    m.scale.setScalar(wide); m.material.opacity = .8 * Math.min(1, u * 16) * (1 - u) ** 1.2; m.material.color.setHex(0x8f95a1).multiplyScalar(1 - .55 * dusk); });
}

// ---------- a snowman in front of the cabin ----------
{ const g = new THREE.Group(); g.position.set(-10, 0, -25.2); g.rotation.y = .25; winterThings.add(g);
  const snow = new THREE.MeshStandardMaterial({color: 0xe9f0ff, emissive: 0x2c3648, emissiveIntensity: .5, roughness: 1, flatShading: true}), coal = mat(0x22252b), stick = mat(0x5a3d28), red = mat(0xc0392b), put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); }, ball = (r, n = 10) => new THREE.SphereGeometry(r, n, 8);
  put(ball(.17), snow, 0, .13, 0); put(ball(.125), snow, 0, .36, 0); put(ball(.09), snow, 0, .54, 0);
  for (const x of [-.032, .032]) put(ball(.012, 6), coal, x, .565, .083); for (const y of [.33, .38, .43]) put(ball(.013, 6), coal, 0, y, .122 - Math.abs(y - .36) * .25);
  put(new THREE.ConeGeometry(.016, .1, 7), mat(0xe8762a), 0, .54, .13, Math.PI / 2);
  put(new THREE.CylinderGeometry(.088, .095, .035, 12), red, 0, .467, 0); put(new THREE.BoxGeometry(.035, .12, .015), red, .055, .41, .115, -.15, 0, .1);
  put(new THREE.CylinderGeometry(.1, .1, .014, 14), coal, 0, .612, 0, .06); put(new THREE.CylinderGeometry(.062, .066, .09, 12), coal, 0, .66, -.003, .06); put(new THREE.CylinderGeometry(.068, .068, .02, 12), red, 0, .628, 0, .06);
  for (const k of [-1, 1]) { put(new THREE.CylinderGeometry(.008, .011, .22, 5), stick, k * .2, .43, 0, 0, 0, -k * 1.05); put(new THREE.CylinderGeometry(.006, .006, .07, 5), stick, k * .275, .5, 0, 0, 0, -k * .3); }
}

// ---------- putting it on and taking it off ----------
const tint = new THREE.Color();
function syncSeason() {
  winterOn = state.winter ?? calendarWinter(); winterBox.checked = winterOn; winterThings.visible = blade.visible = winterOn;
  for (const [m, how] of snowy) { if (winterOn) dress(m, how); else Object.assign(m, {onBeforeCompile: plain.before, customProgramCacheKey: plain.key}); m.needsUpdate = true; }
  for (const m of summerOnly) m.visible = !winterOn;
  for (const [m, c, r] of water) { m.color.setHex(winterOn ? 0x9fc3d6 : c); m.roughness = winterOn ? .3 : r; }
  if (!winterOn) { setDusk(0); const filled = shower.fill > 0; Object.assign(shower, {next: null, fill: 0, k: 0, ended: -1e9}); drawFlakes(0); if (lying.fell || filled) laySnow(() => false, undefined, false); }   // a shower ends with the winter
  stepHearth(); setLight(); syncTour();
}
function setLight() {
  const L = winterOn ? LIGHT.winter : LIGHT.summer;
  for (const [l, [c, i], [dark, low], grey] of [[sun, L.sun, DUSK.sun, 1], [skyLight, L.sky, DUSK.sky, .5]]) { l.color.setHex(c).lerp(tint.setHex(dark), dusk); l.intensity = (i + (low - i) * dusk) * (1 - SHOWER.dim * grey * shower.k); }   // grey: how much of a shower's grey sky this light takes
  for (const b of bulbs) b.material.color.setScalar(.72 + .28 * dusk);
}
winterBox.onchange = () => { state.winter = winterBox.checked; syncSeason(); };
