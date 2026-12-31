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
{ const bare = new Set([ballast, steel, tieM, birch, legM, crownM, lineM, floor.material, ...Object.values(roadM)]);   // the way is cleared (or lies under snow of its own), the tables' frames and the room stay as they are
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

// ---------- putting it on and taking it off ----------
function syncSeason() {
  winterOn = state.winter ?? calendarWinter(); winterBox.checked = winterOn; winterThings.visible = winterOn;
  for (const [m, how] of snowy) { if (winterOn) dress(m, how); else Object.assign(m, {onBeforeCompile: plain.before, customProgramCacheKey: plain.key}); m.needsUpdate = true; }
  for (const m of summerOnly) m.visible = !winterOn;
  for (const [m, c, r] of water) { m.color.setHex(winterOn ? 0x9fc3d6 : c); m.roughness = winterOn ? .3 : r; }
  setLight();
}
function setLight() {
  const L = winterOn ? LIGHT.winter : LIGHT.summer; sun.color.setHex(L.sun[0]); sun.intensity = L.sun[1]; skyLight.color.setHex(L.sky[0]); skyLight.intensity = L.sky[1];
}
winterBox.onchange = () => { state.winter = winterBox.checked; syncSeason(); };
