// The picture, lights and camera, the tables, and what is under the tables.
'use strict';

if (window.THREE && !window.trainMissing) document.getElementById('msg').hidden = true;   // the loading line stays when the library or a file did not arrive
const state = {ride: saved.ride || 0, mode: saved.mode || 'overview', running: saved.running ?? true, speed: saved.speed ?? 45, auto: saved.auto ?? true, stops: saved.stops ?? true, wobble: saved.wobble ?? true, park: saved.park ?? true, spot: null, bare: false, switches: saved.switches || {}};
window.claude?.hot?.snapshot?.(() => state);

const renderer = new THREE.WebGLRenderer({antialias:true}); if (window.trainNoDraw) renderer.render = () => {};   // a test plays the hour without drawing (tools/hour.py)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14202e);
scene.fog = new THREE.Fog(0x14202e, 70, 150);
const camera = new THREE.PerspectiveCamera(38, 1, .05, 500);
const target = new THREE.Vector3(16.75, 0, -11);

const skyLight = new THREE.HemisphereLight(0xdfe8ff, 0x2a3a22, .55); scene.add(skyLight);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.05);
sun.position.set(4.75, 26, 1); sun.target.position.set(16.75, 0, -14); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, {left:-42, right:42, top:36, bottom:-36, near:1, far:110});
scene.add(sun, sun.target);

const mat = (c, o={}) => new THREE.MeshStandardMaterial({color:c, roughness:.75, metalness:0, ...o});
const box = (w,h,d,m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), m); g.castShadow = g.receiveShadow = true; return g; };
const cyl = (r,h,m,seg=20) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg), m); g.castShadow = true; return g; };
const v3 = ([x,z]) => new THREE.Vector3(x, 0, z);
const up = new THREE.Vector3(0,1,0);
const wrap = x => ((x % 1) + 1) % 1;

// ---------- baseboards ----------
const felt = mat(0x4f7d3a, {roughness:1}), birch = mat(0xd7b98a, {roughness:.6}), legM = mat(0x8a6a44);
for (const {cx, cz, w, d} of LAYOUT.tables) {
  const top = box(w, .5, d, felt); top.position.set(cx, -.25, cz); scene.add(top);
  [-1,1].forEach(sg => { const a = box(w+.4,.8,.2,birch); a.position.set(cx,-.3,cz+sg*(d/2+.1)); scene.add(a);
    const b = box(.2,.8,d+.4,birch); b.position.set(cx+sg*(w/2+.1),-.3,cz); scene.add(b); });
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b]) => { const l = box(.7,7,.7,legM); l.position.set(cx+a*(w/2-1.2),-4,cz+b*(d/2-1.2)); scene.add(l); });
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(320,320), mat(0x1b2735, {roughness:1}));
floor.rotation.x = -Math.PI/2; floor.position.y = -7.5; floor.receiveShadow = true; scene.add(floor);
const onTable = (x, z, m = .8) => LAYOUT.tables.some(t => Math.abs(x - t.cx) < t.w/2 - m && Math.abs(z - t.cz) < t.d/2 - m);

// ---------- under the tables: bare boards, beams and wiring, and the things that end up down there. All of it stands still
// and carries a little light of its own (no lamp shines under here); the eyes blink in the loop ----------
// hidden from every view above the tables, where the gaps between them would give it away (see placeCamera)
const underEyes = [], underThings = new THREE.Group(); scene.add(underThings);
{ const low = (c, k = .4, o = {}) => mat(c, {emissive: c, emissiveIntensity: k, roughness: 1, ...o}), still = m => { m.traverse(o => { o.castShadow = o.receiveShadow = false; }); underThings.add(m); return m; };
  const board = low(0xc49a68, .62), beam = low(0xa57c48, .5), T = LAYOUT.tables;
  for (const {cx, cz, w, d} of T) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), board); q.rotation.x = Math.PI / 2; q.position.set(cx, -.505, cz); still(q);
    for (let x = -w / 2 + 3; x < w / 2 - 1; x += (w - 6) / Math.round((w - 6) / 6)) { const b = box(.3, .38, d, beam); b.position.set(cx + x, -.69, cz); still(b); } }
  // facing down, with the top edge toward the front, so it reads the right way up from below
  const pinned = (W, H, draw, x, z, w, turn) => { const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * H / W), new THREE.MeshBasicMaterial({map: t, transparent: true})); m.rotation.set(Math.PI / 2, 0, turn); m.position.set(x, -.52, z); return still(m); };
  pinned(640, 440, g => { g.fillStyle = '#f4efdf'; g.fillRect(0, 0, 640, 440); g.lineCap = g.lineJoin = 'round';   // a child's drawing, taped up
    const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, ring = (c, w, x, y, q) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, q, q * .93, .3, 0, 6.6); g.stroke(); };
    ring('#eab22e', 9, 555, 78, 36); [[555, 22, 556, 6], [600, 45, 616, 32], [612, 90, 634, 95], [508, 50, 492, 38]].forEach(([a, b, c, d]) => line('#eab22e', 8, [a, b], [c, d]));
    line('#3d8a46', 13, [14, 372], [120, 380], [260, 371], [420, 381], [626, 370]); line('#3a3a3a', 6, [30, 348], [230, 352], [430, 346], [612, 351]);
    line('#cc3a2c', 11, [70, 292], [72, 208], [232, 204], [236, 290], [70, 294]); line('#cc3a2c', 11, [72, 206], [74, 142], [136, 140], [138, 205]); line('#cc3a2c', 10, [196, 202], [194, 158], [224, 157], [222, 202]);
    for (let i = 0; i < 9; i++) line('#cc3a2c', 5, [84 + i * 17, 284 - i % 2 * 4], [94 + i * 16, 218 + i % 3 * 4]);
    line('#2f66b8', 11, [286, 290], [288, 222], [408, 226], [406, 292], [284, 290]); line('#3d8a46', 11, [452, 290], [450, 224], [574, 222], [578, 289], [450, 291]); line('#3a3a3a', 6, [236, 280], [286, 281]); line('#3a3a3a', 6, [408, 280], [452, 280]);
    [[104, 318], [200, 320], [318, 318], [380, 320], [482, 319], [548, 318]].forEach(([x, y]) => ring('#3a3a3a', 8, x, y, 23)); [[214, 128, 17], [244, 98, 23], [288, 66, 30]].forEach(([x, y, q]) => ring('#8b8f98', 7, x, y, q));
    g.fillStyle = 'rgba(214,205,170,.95)'; [[-14, 0, -.7], [586, 6, .7], [2, 410, .7], [580, 408, -.6]].forEach(([x, y, a]) => { g.save(); g.translate(x + 30, y + 14); g.rotate(a); g.fillRect(-46, -16, 92, 32); g.restore(); });
  }, .3, -1.5, 2.5, .07);
  pinned(520, 200, g => { g.fillStyle = 'rgba(52,44,36,.85)'; g.font = 'italic 44px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'; g.fillText('first rail laid', 40, 76); g.fillText('1796791597', 74, 136); g.fillRect(70, 152, 262, 3); }, -5.1, -.6, 2.3, -.05);   // the first second of the Record, in pencil
  // gum: each piece pressed on with a thumb
  [[-3.3, -2.5, .3, 0xf08ab0], [-2.72, -2.15, .24, 0xf4a3c0], [-3.0, -1.55, .2, 0x8fd0b8], [-1.95, -2.75, .27, 0xe9e6dc], [-2.2, -1.75, .22, 0xf08ab0], [4.1, -.6, .3, 0x9fc4ea], [-7.2, -3.2, .26, 0xf08ab0], [38, 2, .3, 0xf4a3c0], [6, -27, .3, 0x8fd0b8]].forEach(([x, z, q, c], i) => {
    const geo = new THREE.SphereGeometry(q, 20, 14), a = geo.attributes.position; for (let k = 0; k < a.count; k++) { const X = a.getX(k), Y = a.getY(k), Z = a.getZ(k), n = 1 + .13 * Math.sin(X * 17 / q * .3 + i) * Math.cos(Z * 13 / q * .3 + i * 2), dent = Y < 0 ? Math.exp(-(X * X + Z * Z) / (q * q * .16)) * .5 : 0; a.setXYZ(k, X * n, Y * (.5 - dent * .5), Z * n); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, low(c, .6, {roughness: .35})); m.position.set(x, -.52, z); m.rotation.y = i; still(m); });
  { const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2.05, -.6, -2.75], [-2.0, -1.1, -2.72], [-1.98, -1.75, -2.75], [-1.99, -1.95, -2.75]].map(q => new THREE.Vector3(...q))), 12, .02, 5), low(0xe9e6dc)); still(s); const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), low(0xe9e6dc)); b.position.set(-1.99, -1.97, -2.75); still(b); }   // one that is slowly letting go
  // the layout's wiring, stapled from beam to beam to a transformer by the front leg
  [[0xb5302a, 3.1], [0x23272d, 3.3], [0x2f6fb3, 3.5], [0xd8b23a, 3.72]].forEach(([c, z], i) => { const pts = []; for (let x = -17; x <= 21; x += 1.5) pts.push(new THREE.Vector3(x, -.93 - (Math.round((x + 17) / 1.5) % 4 === 2 ? .3 + i * .06 : .02), z + Math.sin(x * .9 + i) * .05)); pts.push(new THREE.Vector3(21.6, -1.6, z + 1), new THREE.Vector3(21.7, -3, 7 + i * .16)); still(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .045, 5), low(c, .3))); });
  { const g = new THREE.Group(); g.position.set(21.7, -3.5, 7.25); g.add(box(1, 1.1, 1.3, low(0x3a4048, .3))); const l = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({color: 0xff5a3c})); l.position.set(-.52, .25, .3); g.add(l); still(g); }
  // on the floor: a tree and a wagon that fell off years ago, a pencil, and dust
  const F = -7.5, floorAt = (x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, F, z); g.rotation.y = ry; return g; };
  { const g = floorAt(1.6, -9, .5), c = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.7, 7), low(0x3c7334, .3, {flatShading: true})); c.rotation.z = Math.PI / 2 - .33; c.position.set(-.3, .52, 0); const t = cyl(.1, .6, low(0x6b4a2f), 6); t.rotation.z = Math.PI / 2 - .33; t.position.set(.75, .16, 0); g.add(c, t); still(g); }
  { const g = floorAt(5.2, -8, -.5), b = box(1.3, .52, .6, low(0xc8622c, .35)); b.position.y = .3; g.add(b); [[-.4, .14], [.4, .14], [-.4, .5], [.4, .5]].forEach(([x, y]) => { const w = cyl(.14, .06, low(0x2a2d31, .3), 14); w.rotation.x = Math.PI / 2; w.position.set(x, y, .4); g.add(w); }); const a = box(1.2, .5, .1, low(0x2a2d31, .3)); a.position.set(0, .3, .33); g.add(a); still(g); }
  { const g = floorAt(-1.2, -6.5, .4), b = cyl(.06, 1.7, low(0xe8b23a), 6); b.rotation.z = Math.PI / 2; b.position.y = .06; const t = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 6), low(0xe6cfa0)); t.rotation.z = -Math.PI / 2; t.position.set(.95, .06, 0); g.add(b, t); still(g); }
  [[-4.5, -12, .4], [3, -13, .55], [9, -10, .35], [-12, -6, .5], [12, -7, .45], [0, -24, .6]].forEach(([x, z, q], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(q, 1), low(0x6d7078, .25, {flatShading: true})); m.scale.y = .55; m.position.set(x, F + q * .4, z); m.rotation.y = i; still(m); });
  // an old mine, boarded up. Nobody has said what it was for
  { const g = floorAt(-6.4, -8.5, .22), rock = low(0x4a4f57, .22, {flatShading: true}), wood = low(0x7a5836, .35), dark = new THREE.MeshBasicMaterial({color: 0x050608});
    [[-1.9, .7, -.5, 1.15], [1.95, .75, -.5, 1.2], [0, 2.7, -.9, 1.35], [-1.3, 2.1, -.7, 1.05], [1.35, 2.15, -.7, 1.05], [-2.7, .35, -.2, .75], [2.8, .35, -.3, .8], [0, 1.4, -2, 1.9]].forEach(([x, y, z, q], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(q, 0), rock); m.position.set(x, y, z); m.rotation.set(i, i * 2, 0); g.add(m); });
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2), dark); hole.position.set(0, 1, .5); g.add(hole);
    [-1, 1].forEach(k => { const post = box(.24, 2.2, .3, wood); post.position.set(k * 1, 1.1, .6); post.rotation.z = -k * .04; g.add(post); }); const top = box(2.7, .28, .36, wood); top.position.set(0, 2.2, .6); top.rotation.z = .03; g.add(top);
    [[.62, .1], [1.12, -.16], [1.6, .07]].forEach(([y, a]) => { const b = box(2.35, .24, .07, low(0xa07a4c, .35)); b.position.set(0, y, .82); b.rotation.z = a; g.add(b); });
    [-.32, .32].forEach(x => { const b = box(.07, .08, 3.4, low(0x7b6a5c, .3)); b.position.set(x, .12, 2.4); g.add(b); }); for (let z = 1; z < 4.2; z += .55) { const b = box(1.1, .08, .2, wood); b.position.set(0, .05, z); b.rotation.y = Math.sin(z * 9) * .12; g.add(b); }
    still(g); }
  // something lives at the back, and shuts its eyes when you come close
  { const g = new THREE.Group(); g.position.set(2.5, -6.1, -33); [-.42, .42].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.27, 14, 10), new THREE.MeshBasicMaterial({color: 0xd6e64a, fog: false})); e.position.x = x; e.scale.z = .4; const p = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({color: 0x08090a, fog: false})); p.scale.set(.3, 1.15, .5); p.position.z = .2; e.add(p); g.add(e); underEyes.push(e); }); still(g); }
}

// girder bridge across a gap, built along x into group g: deck, two side trusses with diagonals, cross bracing overhead
function girderBridge(x1, x2, halfW, g) { const L_ = x2 - x1, cx = (x1 + x2) / 2, iron = mat(0x7a3326, {roughness:.55, metalness:.3});
  const deck = box(L_, .3, halfW*2 + .2, mat(0x3a3f45)); deck.position.set(cx, -.16, 0); g.add(deck);
  const H = 1.5, bays = 4, bw = L_ / bays;
  [-1, 1].forEach(sg => {
    const z = sg * halfW;
    const bot = box(L_, .16, .16, iron); bot.position.set(cx, .05, z); g.add(bot);
    const topc = box(L_ - bw, .16, .16, iron); topc.position.set(cx, H, z); g.add(topc);
    for (let i = 0; i <= bays; i++) {
      const x = x1 + i * bw;
      if (i > 0 && i < bays) { const v = box(.12, H, .12, iron); v.position.set(x, H/2 + .05, z); g.add(v); }
      if (i < bays) {   // diagonals lean toward the middle, end posts slope up to the top chord
        const xa = x, xb = x + bw, ya = (i === 0) ? .05 : (i < bays/2 ? .05 : H), yb = (i === bays - 1) ? .05 : (i < bays/2 ? H : .05);
        const dx = xb - xa, dy = yb - ya, len = Math.hypot(dx, dy);
        const dg = box(len, .12, .12, iron); dg.position.set((xa+xb)/2, (ya+yb)/2, z); dg.rotation.z = Math.atan2(dy, dx); g.add(dg);
      }
    }
  });
  for (let i = 1; i < bays; i++) { const cb = box(.1, .1, halfW*2, iron); cb.position.set(x1 + i*bw, H, 0); g.add(cb); }
}
{ const {x1, x2, halfW} = LAYOUT.bridge; girderBridge(x1, x2, halfW, scene); }
{ const {x, z1, z2, halfW} = LAYOUT.lakeBridge, g = new THREE.Group();   // the lake bridge runs along z: build it along x and turn it
  girderBridge(-z1, -z2, halfW, g); g.rotation.y = Math.PI / 2; g.position.x = x; scene.add(g); }
