// The trains.
'use strict';

// ---------- train ----------
const black = mat(0x1d1f22, {roughness:.5}), brass = mat(0xd4a548, {metalness:.7, roughness:.3});
const wheels = (g, xs) => xs.forEach(x => [-.24,.24].forEach(z => {
  const w = cyl(.13, .06, black, 14); w.rotation.x = Math.PI/2; w.position.set(x,.25,z); g.add(w); }));
function addPanto(g) {
  const pg = new THREE.Group(); pg.position.set(.12,.88,0); g.add(pg);
  const pm = mat(0x9aa0a8, {metalness:.6, roughness:.4});
  const ins = box(.14,.05,.14, mat(0x8c2f39)); ins.position.y = -.01; pg.add(ins);
  const lo = box(.5,.035,.035, pm), hi = box(.5,.035,.035, pm), head = box(.08,.03,.44, pm);
  pg.add(lo, hi, head); g.userData.panto = {lo, hi, head, pg}; setPanto(g.userData.panto, 0);
}
function makeCar({kind, color}) {
  const g = new THREE.Group(), c = mat(color);
  const base = box(CAR_LEN, .1, .5, black); base.position.y = .36; g.add(base);
  if (kind === 'loco') {
    const boiler = cyl(.24, .75, c); boiler.rotation.z = Math.PI/2; boiler.position.set(.15,.66,0); g.add(boiler);
    const cab = box(.4, .62, .52, c); cab.position.set(-.35,.72,0); g.add(cab);
    const cabRoof = box(.5,.06,.6, black); cabRoof.position.set(-.35,1.06,0); g.add(cabRoof);
    const stack = cyl(.08,.3,black,10); stack.position.set(.38,1,0); g.add(stack);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.1,12,8), brass); dome.position.set(.08,.9,0); g.add(dome);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.06,10,8), new THREE.MeshBasicMaterial({color:0xfff2b0})); lamp.position.set(.54,.72,0); g.add(lamp);
    wheels(g, [-.35,0,.3]);
  } else if (kind === 'diesel') {   // child 4 is the exhaust, like the steam loco's stack
    const hood = box(.75, .5, .4, c); hood.position.set(.15,.62,0); g.add(hood);
    const cab = box(.4, .66, .52, c); cab.position.set(-.35,.74,0); g.add(cab);
    const cabRoof = box(.5,.06,.6, black); cabRoof.position.set(-.35,1.1,0); g.add(cabRoof);
    const stack = cyl(.05,.16,black,8); stack.position.set(.3,.95,0); g.add(stack);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.06,10,8), new THREE.MeshBasicMaterial({color:0xfff2b0})); lamp.position.set(.54,.7,0); g.add(lamp);
    const stripe = box(.06, .08, .42, black); stripe.position.set(.53,.5,0); g.add(stripe);
    // single-arm pantograph on the hood: folded flat on diesel, raised to the wire on electric
    addPanto(g);
    wheels(g, [-.35,.35]);
  } else if (kind === 'electric') {   // a box-cab electric: cabs at both ends, pantograph on the roof
    const body = box(CAR_LEN*.92, .46, .5, c); body.position.y = .64; g.add(body);
    const band = box(CAR_LEN*.7, .1, .52, mat(0x26323d, {roughness:.3})); band.position.y = .74; g.add(band);
    g.userData.blockers = []; [-1, 1].forEach(sg => { const ws = box(.04, .14, .4, mat(0x26323d, {roughness:.3})); ws.position.set(sg * .53, .76, 0); g.add(ws); g.userData.blockers.push(ws); });
    const stripe = box(CAR_LEN*.93, .04, .51, brass); stripe.position.y = .5; g.add(stripe);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.06,10,8), new THREE.MeshBasicMaterial({color:0xfff2b0})); lamp.position.set(.55,.6,0); g.add(lamp);
    addPanto(g);
    wheels(g, [-.42,-.17,.17,.42]);
  } else if (kind === 'plow') {   // track repair and clearing car: a V plough at the front, a rotary broom under it, a repair cabin with a beacon, a seed hopper at the back
    const deck = box(CAR_LEN*.95, .08, .52, mat(0x5a5f66)); deck.position.y = .45; g.add(deck);
    const cab = box(.38, .42, .48, c); cab.position.set(-.1, .7, 0); g.add(cab);
    const win = box(.4, .12, .5, mat(0x26323d, {roughness:.3})); win.position.set(-.1, .78, 0); g.add(win);
    const roofP = box(.44, .05, .54, black); roofP.position.set(-.1, .93, 0); g.add(roofP);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(.08, .07, .14), new THREE.MeshBasicMaterial({color: 0x6b4a1c})); beacon.position.set(-.1, .99, 0); g.add(beacon);
    const bladeM = mat(0x2a2e33, {metalness:.4, roughness:.5}), edgeM = mat(0xe8762a);
    [1, -1].forEach(sg => { const b = box(.42, .32, .04, bladeM); b.position.set(.52, .33, sg * .135); b.rotation.y = sg * .73; g.add(b);
      const e = box(.42, .04, .05, edgeM); e.position.set(.52, .5, sg * .135); e.rotation.y = sg * .73; g.add(e); });
    const broom = cyl(.11, .5, mat(0x8a6a3a, {roughness:1}), 10); broom.rotation.x = Math.PI / 2; const bp = new THREE.Group(); bp.position.set(.2, .24, 0); bp.add(broom); g.add(bp);
    for (let k = 0; k < 6; k++) { const st = box(.025, .23, .5, mat(0x5a4426)); st.rotation.z = k * Math.PI / 6; bp.add(st); }   // bristle tufts, so it reads as turning
    const tool = box(.3, .1, .3, mat(0xb8bcc2, {metalness:.6, roughness:.4})); tool.position.set(.18, .54, 0); g.add(tool);   // rail grinder head
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.05,10,8), new THREE.MeshBasicMaterial({color:0xfff2b0})); lamp.position.set(.1,.6,.2); g.add(lamp);
    // the seed hopper: a green bin, wider at the top, with a spinning spreader on each side at deck height
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(.19, .1, .26, 4, 1), mat(0x3f7a4a, {flatShading: true})); bin.rotation.y = Math.PI / 4; bin.position.set(-.43, .63, 0); bin.castShadow = true; g.add(bin);
    const seed = box(.2, .02, .2, mat(0xc9a45c)); seed.position.set(-.43, .755, 0); g.add(seed);
    const spreaders = [-1, 1].map(sg => { const d = box(.15, .02, .05, mat(0xb8bcc2, {metalness: .6, roughness: .4})); d.position.set(-.43, .42, sg * .3); g.add(d); return d; });
    g.userData.broom = bp; g.userData.beacon = beacon; g.userData.spreaders = spreaders;
    wheels(g, [-.35,.35]);
  } else if (kind === 'flat') {
    const deck = box(CAR_LEN*.95, .08, .52, c); deck.position.y = .45; g.add(deck);
    const load = box(CAR_LEN*.75, .18, .42, mat(0x5a3e2b)); load.position.y = .58; g.add(load);
    [-.13,.13].forEach(z => { const r = box(CAR_LEN*.8, .05, .05, mat(0xb8bcc2, {metalness:.8, roughness:.35})); r.position.set(0,.7,z); g.add(r); });
    wheels(g, [-.35,.35]);
  } else if (kind === 'crane') {
    const deck = box(CAR_LEN*.95, .08, .52, mat(0x5a5f66)); deck.position.y = .45; g.add(deck);
    const house = box(.5, .42, .46, c); house.position.set(-.2,.7,0); g.add(house);
    const boom = box(.95, .08, .08, black); boom.position.set(.3,.98,0); boom.rotation.z = .4; g.add(boom);
    const hook = box(.03, .4, .03, black); hook.position.set(.72,.96,0); g.add(hook);
    wheels(g, [-.35,.35]);
  } else if (kind === 'coach') {
    const b = box(CAR_LEN*.95, .56, .52, c); b.position.y = .69; g.add(b);
    const win = box(CAR_LEN*.8, .16, .54, mat(0xf4e7c4, {roughness:.4})); win.position.y = .78; g.add(win);
    const roofC = cyl(.27, CAR_LEN*.97, mat(0x4a4d52), 12); roofC.rotation.z = Math.PI/2; roofC.scale.set(.42, 1, 1.02); roofC.position.y = .97; g.add(roofC);   // after the z-rotation, local x is vertical: a low curved roof
    wheels(g, [-.35,.35]);
  } else if (kind === 'tank') {
    const t = cyl(.24, CAR_LEN*.85, c); t.rotation.z = Math.PI/2; t.position.y = .66; g.add(t);
    wheels(g, [-.35,.35]);
  } else {
    const h = kind === 'tender' ? .42 : .56;
    const b = box(CAR_LEN*.95, h, .52, c); b.position.y = .41 + h/2; g.add(b);
    if (kind === 'caboose') { const cu = box(.35,.25,.4,c); cu.position.set(0,1.1,0); g.add(cu); }
    const r = box(CAR_LEN*.98, .05, .58, black); r.position.y = .43 + h; g.add(r);
    wheels(g, [-.35,.35]);
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(g); return g;
}
const KMH = .045;
function setPanto({lo, hi, head}, k) {
  const a = .5, th = .12 + k * .896, c = a * Math.cos(th), s = a * Math.sin(th);
  lo.position.set(-c/2, s/2, 0); lo.rotation.z = Math.PI - th;
  hi.position.set(-c/2, 1.5*s, 0); hi.rotation.z = th;
  head.position.set(0, 2*s, 0);
}

// Each train's loco drives an odometer; `hist` records which segment it entered at which odometer reading,
// so every car simply looks up "where was the loco N units ago" and follows the same route.
function makeTrain(def, idx) {
  const cars = def.cars.map(makeCar), S0 = segs[def.start[0]], s0 = def.start[1] * S0.len;
  return {idx, name: def.name, service: !!def.service, electric: !!def.electric, outer: !!def.outer, home: def.home || idx + 1, batt: def.electric ? .55 : def.service ? .8 : null, hyb: false, vPrev: 0, cars, LEN: cars.length * (CAR_LEN + GAP), vel: 0, dwell: 0, lastBin: null, skips: {}, skip: null, skipOdo: 0, atStop: null, puffClock: 0, status: '',
    T: {seg: S0.id, s: s0, odo: 0, hist: [{seg: S0.id, odo: -1e5, s: s0 - 1e5}]},
    loco: def.loco || 0, panto: cars[def.loco || 0].userData.panto || null, elec: def.start[0] === 'inner' ? 1 : 0, pk: def.start[0] === 'inner' ? 1 : 0, modeMsg: '', modeT: 0,
    lean: cars.map(() => ({a: 0, v: 0, ph: chance() * 6}))};
}
const trains = LAYOUT.trains.map(makeTrain);
// generous invisible boxes around each car so a train is easy to tap even from the overview
const trainHits = [];
trains.forEach(tr => tr.cars.forEach(g => {
  const h = new THREE.Mesh(new THREE.BoxGeometry(CAR_LEN + .3, 1.6, 1.3), new THREE.MeshBasicMaterial({visible: false}));
  h.position.y = .7; h.userData.train = tr; g.add(h); trainHits.push(h);
}));

function posAt(tr, x, out) {
  const h = tr.T.hist; let e = h[0];
  for (let i = h.length - 1; i >= 0; i--) if (h[i].odo <= x) { e = h[i]; break; }
  let seg = segs[e.seg], ls = e.s + (x - e.odo);
  // just ahead of the train the route runs on past the end of a link, onto the track it joins; stopping at the end gives the front car no heading, and it leaps
  while (!seg.loop && ls > seg.len) { ls += seg.sTo - seg.len; seg = segs[seg.to]; }
  const u = seg.loop ? wrap(ls / seg.len) : Math.max(0, Math.min(1, ls / seg.len));
  const r = seg.curve.getPointAt(u, out);   // CurvePath ignores the target vector and returns a new one
  if (out && r !== out) out.copy(r);
  return out || r;
}
// is any part of this train on segment `id`?
function occupies(tr, id) {
  const h = tr.T.hist, tail = tr.T.odo - tr.LEN - 1;
  for (let i = 0; i < h.length; i++) { const end = i + 1 < h.length ? h[i+1].odo : tr.T.odo; if (h[i].seg === id && end > tail) return true; }
  return false;
}
// the far side of the single-track bridge (the balloon, the turn-back and the depot roads) is one block: one train at a time
// each single-track branch (the bridge to the east table, the lake line) is one block: one train at a time
const blockIds = l => l.id === 'east' ? ['east', 'loop', ...depotRoads.map(r => r.id)] : [l.id];
const inBlock = (o, l) => blockIds(l).some(id => occupies(o, id));
const eastLink = links.find(l => l.id === 'east'), lakeLink = links.find(l => l.id === 'lake'), branches = links.filter(l => l.J);
const inEast = o => inBlock(o, eastLink);
const blockBusy = (tr, l) => trains.some(o => o !== tr && !o.parked && inBlock(o, l));   // a parked train no longer holds a block
// each train has a home road (Red 1, Service 2, Green 3 beside the charger) and takes another free one if its own is taken
const roadFree = (tr, r) => !trains.some(o => o !== tr && occupies(o, r.id));
const freeRoad = tr => { const home = depotRoads[tr.home - 1]; return roadFree(tr, home) ? home : depotRoads.find(r => roadFree(tr, r)) || null; };
