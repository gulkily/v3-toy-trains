// Cab interiors and smoke.
'use strict';

// ---------- cab interiors: what you see riding in the cab. Each is built inside its vehicle, shown only while you ride there;
// the gauges and levers follow the vehicle (speed, throttle, battery, wire), and each cab has a few things its crew left lying about ----------
const cabs = new Map();   // vehicle group -> {group, eye, blockers, update}
{ const flat = (m, cast) => { m.traverse(o => { if (o.isMesh) { o.castShadow = !!cast; o.receiveShadow = false; } }); return m; };
  const M = {}; const cm = (c, o) => M[c + JSON.stringify(o || {})] ||= mat(c, {emissive: c, emissiveIntensity: .3, ...o});   // a little self-light, so a cab isn't black under its own roof
  const basic = c => new THREE.MeshBasicMaterial({color: c});
  function kit(g) {
    const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(flat(m)); return m; };
    const B = (w, h, d, c, x, y, z, o) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cm(c, o)), x, y, z);
    const C = (r, h, c, x, y, z, o, seg = 12) => add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), cm(c, o)), x, y, z);
    // a round gauge facing back toward the crew (-x); returns the needle pivot. value 0..1 sweeps from lower left to lower right
    const dial = (x, y, z, r, face = 0xf3efe4, tilt = 0) => {
      const d = new THREE.Group(); d.position.set(x, y, z); d.rotation.z = tilt; g.add(d);
      const bz = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.18, .006, 16), cm(0x2a2e33, {metalness: .5, roughness: .4})); bz.rotation.z = Math.PI / 2; bz.position.x = .002; d.add(flat(bz));
      const f = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .006, 16), basic(face)); f.rotation.z = Math.PI / 2; d.add(f);
      for (let k = 0; k <= 8; k++) { const a = -2.2 + 4.4 * k / 8, t = new THREE.Mesh(new THREE.BoxGeometry(.002, r * .22, r * .06), basic(0x23272d)); t.position.set(-.004, Math.cos(a) * r * .8, -Math.sin(a) * r * .8); t.rotation.x = a; d.add(t); }
      const pv = new THREE.Group(); pv.position.x = -.006; d.add(pv);
      const n = new THREE.Mesh(new THREE.BoxGeometry(.002, r * .85, r * .09), basic(0xc8312b)); n.position.y = r * .38; pv.add(n);
      pv.set = v => pv.rotation.x = -2.2 + 4.4 * Math.max(0, Math.min(1, v)); pv.set(0);
      return pv;
    };
    const lamp = (x, y, z, on, r = .008) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), basic(0x333333)); m.position.set(x, y, z); g.add(m); m.on = v => m.material.color.setHex(v ? on : 0x2b2b2b); return m; };
    // a wall with a window: solid below the sill and above the header, posts either side
    const sideWall = (x0, x1, y0, y1, z, sill, head, w0, w1, c, t = .012) => {
      B(x1 - x0, sill - y0, t, c, (x0 + x1) / 2, (y0 + sill) / 2, z); B(x1 - x0, y1 - head, t, c, (x0 + x1) / 2, (head + y1) / 2, z);
      B(w0 - x0, head - sill, t, c, (x0 + w0) / 2, (sill + head) / 2, z); B(x1 - w1, head - sill, t, c, (w1 + x1) / 2, (sill + head) / 2, z); };
    const frontWall = (x, z0, z1, y0, y1, sill, head, wins, c, t = .012) => {   // wins: [[za, zb], ...] openings between sill and head
      B(t, sill - y0, z1 - z0, c, x, (y0 + sill) / 2, (z0 + z1) / 2); B(t, y1 - head, z1 - z0, c, x, (head + y1) / 2, (z0 + z1) / 2);
      let z = z0; for (const [a, b] of [...wins, [z1, z1]]) { if (a - z > .001) B(t, head - sill, a - z, c, x, (sill + head) / 2, (z + a) / 2); z = b; } };
    return {add, B, C, dial, lamp, sideWall, frontWall};
  }
  const throttleOf = (v, cruise, acc) => Math.max(0, Math.min(1, acc > .02 ? .55 + acc : v / Math.max(.01, cruise) * .45));

  // Red's steam cab: open at the back to the tender, spectacle windows either side of the boiler, the backhead in front of you
  function steamCab(car) {
    const g = new THREE.Group(), k = kit(g), wood = 0x6b4a2f, iron = 0x2a2e33, brassC = 0xd4a548, red = 0x7d2420;
    k.B(.4, .02, .5, 0x3a2e24, -.35, .445, 0);   // floor boards
    k.B(.42, .012, .54, red, -.35, 1.015, 0);   // roof inside
    [-1, 1].forEach(sg => k.sideWall(-.55, -.16, .43, 1.02, sg * .245, .78, .96, -.47, -.25, red));
    k.frontWall(-.165, -.25, .25, .43, 1.02, .9, .99, [[-.22, -.12], [.12, .22]], red);
    // backhead fittings: firebox door with the fire showing round it, regulator, gauges, water glass, reverser
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(.13, .09), basic(0xff7a1a)); glow.position.set(-.229, .56, 0); glow.rotation.y = -Math.PI / 2; g.add(glow);
    const door = k.B(.012, .08, .11, iron, -.236, .56, .012); door.rotation.y = .35;
    k.B(.03, .02, .3, iron, -.24, .5, 0);   // foot plate edge
    const reg = new THREE.Group(); reg.position.set(-.245, .82, .02); g.add(reg); const rh = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, .12), cm(brassC, {metalness: .7, roughness: .3})); rh.position.z = .06; reg.add(flat(rh));
    const pressure = k.dial(-.232, .87, -.08, .035, 0xf3efe4), speed = k.dial(-.232, .87, .1, .03, 0xf3efe4);
    k.B(.012, .09, .012, 0x9fd8ff, -.24, .72, -.15); const water = k.B(.013, .05, .013, 0x2f6fb3, -.24, .7, -.15);   // water gauge glass
    const rev = new THREE.Group(); rev.position.set(-.3, .6, .19); g.add(rev); const rl = new THREE.Mesh(new THREE.BoxGeometry(.015, .2, .015), cm(iron)); rl.position.y = .1; rev.add(flat(rl)); rev.rotation.z = .35;
    // the crew's things: an enamel mug on the shelf, a lamp swinging from the roof, a cap on a hook, the shovel, spilled coal
    k.B(.06, .008, .14, wood, -.25, .99 - .06, -.15);   // shelf
    k.C(.014, .03, 0xe9e4d8, -.25, .95, -.15); k.B(.004, .016, .01, 0xe9e4d8, -.25, .95, -.133);   // mug
    const swing = new THREE.Group(); swing.position.set(-.4, 1.01, -.12); g.add(swing);
    const cord = new THREE.Mesh(new THREE.BoxGeometry(.003, .06, .003), cm(iron)); cord.position.y = -.03; swing.add(flat(cord));
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(.03, .04, .03), basic(0xffd98a)); lantern.position.y = -.08; swing.add(lantern);
    k.C(.02, .012, 0x23272d, -.52, .93, .23, {}, 10).rotation.x = Math.PI / 2; k.B(.05, .015, .04, 0x23272d, -.52, .945, .21);   // cap on its hook
    const shovel = k.B(.2, .008, .05, 0x55595f, -.45, .47, -.12); shovel.rotation.y = .4;
    for (let i = 0; i < 9; i++) { const c = k.B(.02, .015, .02, 0x15171a, -.52 + (i % 3) * .03, .462, -.02 + Math.floor(i / 3) * .035); c.rotation.y = i; }
    let ph = 0;
    return {group: g, eye: [-.46, .96, .12], pol: -.08, blockers: [], update(tr, dt, info) {
      const thr = throttleOf(tr.vel, state.speed * KMH, info.acc);
      reg.rotation.x = -thr * 1.1; speed.set(tr.vel / KMH / 100); ph += dt * (3 + thr * 9);
      pressure.set(.78 + Math.sin(ph * .3) * .03 - thr * .06); water.scale.y = .8 + Math.sin(ph * .05) * .1;
      glow.material.color.setRGB(1, .38 + .14 * Math.sin(ph) * (.4 + thr) + thr * .2, .08);
      rev.rotation.z = tr.vel > .02 ? .35 - thr * .25 : 0;
      swing.rotation.x = Math.sin(ph * .7) * .08 * Math.min(1, tr.vel); swing.rotation.z = -info.acc * .5;
    }};
  }
  // the Service diesel: a hood ahead of you, a control stand on the left, work orders on the clipboard
  function dieselCab(car) {
    const g = new THREE.Group(), k = kit(g), wall = 0x8f8a7c, desk = 0x3a3f45;
    k.B(.4, .02, .5, 0x4a4f55, -.35, .445, 0); k.B(.42, .012, .54, 0xd9d2c3, -.35, 1.055, 0);
    [-1, 1].forEach(sg => k.sideWall(-.55, -.16, .43, 1.06, sg * .245, .82, 1.0, -.48, -.24, wall));
    k.frontWall(-.165, -.25, .25, .43, 1.06, .88, 1.03, [[-.22, -.02], [.02, .22]], wall);
    k.B(.06, .16, .2, desk, -.2, .8, -.13).rotation.z = .25;   // control stand, sloping toward the driver
    const speed = k.dial(-.232, .86, -.18, .028, 0xf3efe4, .25), batt = k.dial(-.232, .86, -.11, .022, 0xe8f3e4, .25);
    const dsl = k.lamp(-.235, .9, -.21, 0xf0a030), bat = k.lamp(-.235, .9, -.15, 0x46c46a), wire = k.lamp(-.235, .9, -.09, 0x6aa8ff);
    const thr = new THREE.Group(); thr.position.set(-.25, .89, -.05); g.add(thr); const th = new THREE.Mesh(new THREE.BoxGeometry(.012, .08, .012), cm(0xc8312b)); th.position.y = .04; thr.add(flat(th));
    const brk = new THREE.Group(); brk.position.set(-.25, .88, -.22); g.add(brk); const bh = new THREE.Mesh(new THREE.BoxGeometry(.012, .07, .012), cm(0x23272d)); bh.position.y = .035; brk.add(flat(bh));
    const work = k.lamp(-.235, .94, -.05, 0xffb020, .01);
    // the crew's things: thermos, a clipboard of work orders, a hi-vis vest on its hook, the radio handset
    k.C(.016, .07, 0x2f7a52, -.3, .5, .19); k.C(.017, .012, 0x23272d, -.3, .54, .19);
    const clip = k.B(.07, .006, .09, 0x8a6a44, -.24, .885, .1); clip.rotation.z = .2; const paper = k.B(.06, .004, .08, 0xf7f3e8, -.239, .889, .1); paper.rotation.z = .2;
    for (let i = 0; i < 4; i++) { const ln = k.B(.002, .002, .05, 0x55595f, -.236 - i * .012, .893 + i * .0025, .1); ln.rotation.z = .2; }
    k.B(.06, .12, .012, 0xd8f04a, -.5, .85, .235); k.B(.062, .012, .013, 0xbfbfbf, -.5, .83, .236);   // vest
    k.B(.02, .035, .015, 0x23272d, -.2, .95, .2); const cord = k.B(.004, .06, .004, 0x23272d, -.2, .91, .2); cord.rotation.x = .3;
    return {group: g, eye: [-.42, .95, -.08], pol: -.22, blockers: [], update(tr, dt, info) {
      const t = throttleOf(tr.vel, tr.cruiseNow || state.speed * KMH, info.acc);
      speed.set(tr.vel / KMH / 100); batt.set(tr.batt ?? 0);
      thr.rotation.z = -t * 1.2; brk.rotation.z = info.acc < -.05 ? .9 : .2;
      const wired = onWire(tr); dsl.on(!tr.hyb && !wired); bat.on(tr.hyb); wire.on(wired);
      work.on(tr.working && !state.park && Math.floor(clock * 3) % 2);
    }};
  }
  // Green's electric: a desk under a wide windscreen, the master controller, a pot plant that has seen a lot of miles
  function electricCab(car) {
    const g = new THREE.Group(), k = kit(g), wall = 0xc9cdd2, desk = 0x26323d;
    k.B(.27, .015, .48, 0x3a3f45, .4, .535, 0); k.B(.27, .01, .48, 0xe4e2dc, .4, .855, 0);
    [-1, 1].forEach(sg => k.sideWall(.265, .52, .53, .86, sg * .238, .67, .82, .33, .46, wall));
    k.frontWall(.515, -.24, .24, .53, .86, .67, .84, [[-.22, -.012], [.012, .22]], wall);
    k.B(.012, .33, .48, wall, .268, .695, 0); k.B(.006, .2, .1, 0x8a96a3, .275, .66, .12);   // back partition and its door
    const top = k.B(.08, .012, .46, desk, .47, .64, 0); top.rotation.z = .3; k.B(.08, .1, .46, desk, .48, .58, 0);
    const speed = k.dial(.432, .665, -.08, .022, 0xf3efe4, .3), batt = k.dial(.432, .665, -.025, .018, 0xe8f3e4, .3), volts = k.dial(.432, .665, .03, .018, 0xf3efe4, .3), amps = k.dial(.432, .665, .085, .018, 0xf3efe4, .3);
    const panto = k.lamp(.44, .69, -.15, 0x6aa8ff), low = k.lamp(.44, .69, -.12, 0xff3b30), chg = k.lamp(.44, .69, -.18, 0x46c46a);
    const ctl = new THREE.Group(); ctl.position.set(.44, .66, -.19); g.add(ctl); const ch = new THREE.Mesh(new THREE.BoxGeometry(.05, .01, .012), cm(0xd4a548, {metalness: .7, roughness: .3})); ch.position.x = -.02; ctl.add(flat(ch));
    // the crew's things: a pot plant on the desk corner, a cup, a postcard taped to the partition, a sticky note on the glass edge
    k.C(.018, .03, 0xb5602a, .46, .665, .19); for (let i = 0; i < 5; i++) { const lf = k.B(.006, .04, .016, 0x3c7334, .46 + Math.cos(i) * .006, .7, .19 + Math.sin(i * 2) * .008); lf.rotation.set(Math.sin(i) * .5, i, Math.cos(i * 1.7) * .4); }
    k.C(.011, .022, 0xf3efe4, .455, .665, .15);
    k.B(.003, .05, .07, 0x9fd8ff, .272, .78, -.1); k.B(.0035, .02, .07, 0x3c7334, .272, .762, -.1);   // postcard: sky over hills
    k.B(.004, .025, .025, 0xf6e05e, .51, .7, .2);
    return {group: g, eye: [.3, .78, -.07], pol: -.32, blockers: car.userData.blockers || [], update(tr, dt, info) {
      const t = throttleOf(tr.vel, state.speed * KMH, info.acc), wired = onWire(tr);
      speed.set(tr.vel / KMH / 100); batt.set(tr.batt ?? 0); volts.set(wired ? .82 : .04); amps.set(tr.vel > .01 ? t * .9 : 0);
      ctl.rotation.y = -t * 1.3; panto.on(wired); low.on((tr.batt ?? 1) < .25 && Math.floor(clock * 2) % 2); chg.on(onCharger(tr) || wired);
    }};
  }
  // the pickup: bench seat, coffee in the holder, a pine freshener swinging off the mirror, a hard hat and clipboard riding shotgun
  function truckCab() {
    const g = new THREE.Group(), k = kit(g), trim = 0x55595f;
    k.B(.34, .012, .4, 0x2a2e33, .1, .185, 0); k.B(.34, .008, .4, 0xd9d2c3, .1, .415, 0);   // floor, headliner
    [-1, 1].forEach(sg => k.sideWall(-.07, .27, .18, .42, sg * .195, .31, .405, -.02, .23, 0xd9d6cc, .008));
    k.frontWall(.262, -.195, .195, .18, .42, .305, .41, [[-.18, .18]], 0xd9d6cc, .008);
    k.B(.012, .23, .39, 0xd9d6cc, -.065, .3, 0); k.B(.003, .06, .26, 0x9fb7c9, -.06, .35, 0);   // back wall with its little window
    k.B(.06, .045, .38, 0x2a2e33, .23, .285, 0);   // dashboard
    const seat = k.B(.1, .05, .36, 0x6b4a2f, .0, .23, 0); k.B(.03, .1, .36, 0x6b4a2f, -.045, .29, 0);
    for (let i = 0; i < 4; i++) k.B(.102, .052, .02, [0xc8312b, 0xe8b23a, 0x2f6fb3, 0xe8b23a][i], .0, .231, .07 + i * .03);   // a striped blanket over the passenger side
    const wheel = new THREE.Group(); wheel.position.set(.17, .315, -.09); wheel.rotation.set(0, Math.PI / 2, 0); wheel.rotation.order = 'YXZ'; g.add(wheel);
    wheel.rotation.x = -.5; const rim = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 6, 20), cm(0x1d1f22)); wheel.add(flat(rim));
    const spokeG = new THREE.Group(); wheel.add(spokeG); [0, 2.1, 4.2].forEach(a => { const s = new THREE.Mesh(new THREE.BoxGeometry(.004, .04, .004), cm(0x1d1f22)); s.position.set(Math.sin(a) * .02, Math.cos(a) * .02, 0); s.rotation.z = -a; spokeG.add(flat(s)); });
    k.C(.006, .07, 0x1d1f22, .2, .3, -.09).rotation.z = Math.PI / 2 + .5;   // column
    const speed = k.dial(.2, .3, -.09, .016, 0xf3efe4, .4);
    const rail = k.lamp(.2, .31, -.04, 0xffb020, .006), crossLamp = k.lamp(.2, .31, -.025, 0xff3b30, .006);
    // the lived-in bits
    k.C(.012, .03, 0xf3efe4, .19, .3, .02); k.C(.0125, .004, 0x23272d, .19, .317, .02);   // coffee, lid on
    const hat = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), cm(0xf0c020)); hat.position.set(.02, .255, .13); g.add(flat(hat)); k.C(.042, .004, 0xf0c020, .02, .256, .13, {}, 14);
    const clip = k.B(.07, .005, .05, 0x8a6a44, .03, .257, .05); clip.rotation.y = .3; k.B(.06, .004, .045, 0xf7f3e8, .03, .26, .05).rotation.y = .3;
    k.B(.006, .012, .05, 0x23272d, .24, .405, 0);   // rear-view mirror
    const fresh = new THREE.Group(); fresh.position.set(.24, .398, 0); g.add(fresh);
    const str = new THREE.Mesh(new THREE.BoxGeometry(.001, .02, .001), cm(0xf3efe4)); str.position.y = -.01; fresh.add(flat(str));
    const tree = new THREE.Mesh(new THREE.ConeGeometry(.008, .022, 3), basic(0x3c9a4a)); tree.position.y = -.03; fresh.add(tree);
    const visor = k.B(.07, .006, .1, 0x9a948a, .23, .405, -.1); visor.rotation.z = .25; k.B(.025, .003, .03, 0x6aa8ff, .23, .399, -.07).rotation.z = .25;   // a photo tucked in the visor
    const duck = new THREE.Group(); duck.position.set(.23, .312, .12); g.add(duck);
    const db = new THREE.Mesh(new THREE.SphereGeometry(.01, 8, 6), cm(0xf6d23a)); db.scale.set(1.3, 1, 1); duck.add(flat(db));
    const dh = new THREE.Mesh(new THREE.SphereGeometry(.0065, 8, 6), cm(0xf6d23a)); dh.position.set(-.006, .011, 0); duck.add(flat(dh));
    const bill = new THREE.Mesh(new THREE.BoxGeometry(.006, .002, .004), cm(0xe8762a)); bill.position.set(-.013, .01, 0); duck.add(flat(bill));
    for (let i = 0; i < 3; i++) { const w = k.B(.012, .006, .01, 0xf3efe4, .1 + i * .04, .192, .1 - i * .05); w.rotation.y = i * 1.3; }   // wrappers on the floor
    let sw = 0, swv = 0, hPrev = null, wh = 0;
    return {group: g, eye: [.06, .356, -.085], pol: -.14, blockers: truck.blockers, update(T, dt, info) {
      speed.set(T.vel / KMH / 60); rail.on(T.onRail); crossLamp.on(/crossing/.test(T.status) && Math.floor(clock * 3) % 2);
      const h = -truck.g.rotation.y; let yaw = 0; if (hPrev !== null && dt > 0) yaw = Math.atan2(Math.sin(h - hPrev), Math.cos(h - hPrev)) / dt; hPrev = h;
      const rev = T.moves[T.mi]?.rev ? -1 : 1, steer = T.onRail ? 0 : Math.max(-2.5, Math.min(2.5, yaw / Math.max(.15, T.vel) * .8 * rev));
      wh += (steer - wh) * Math.min(1, dt * 6); spokeG.rotation.z = -wh; rim.rotation.z = -wh;
      swv += (-(yaw * T.vel) * 2 - sw * 30 - swv * 1.5) * dt; sw += swv * dt; fresh.rotation.x = sw; fresh.rotation.z = info.acc * .6;
      duck.rotation.z = Math.sin(clock * 9) * .15 * Math.min(1, T.vel * 2);
    }};
  }
  const make = {loco: steamCab, diesel: dieselCab, electric: electricCab};
  trains.forEach(tr => { const car = tr.cars[tr.loco], kind = LAYOUT.trains[tr.idx].cars[tr.loco].kind; if (!make[kind]) return; const c = make[kind](car); c.group.visible = false; car.add(c.group); c.tr = tr; cabs.set(car, c); tr.cab = c; });
  { const c = truckCab(); c.group.visible = false; truck.g.add(c.group); c.tr = truck; cabs.set(truck.g, c); truck.cab = c; }
}
let cabShown = null;
const cabVel = new Map();
function updateCab(dt) {
  const want = state.mode === 'cab' ? (rider().isTruck ? truck.cab : rider().cab) : null;
  if (want !== cabShown) {
    if (cabShown) { cabShown.group.visible = false; cabShown.blockers.forEach(b => b.visible = true); }
    if (want) { want.group.visible = true; want.blockers.forEach(b => b.visible = false); }
    cabShown = want;
    camera.near = want ? .004 : .05; camera.updateProjectionMatrix();
  }
  if (!want || !dt) return;
  const v = want.tr.vel, pv = cabVel.get(want) ?? v, acc = (v - pv) / dt; cabVel.set(want, v);
  want.accS = (want.accS || 0) + (acc - (want.accS || 0)) * Math.min(1, dt * 4);
  want.update(want.tr, dt, {acc: want.accS});
}
// ---------- smoke puffs ----------
const puffs = [], puffM = new THREE.MeshStandardMaterial({color:0xeeeeee, transparent:true, opacity:.6, roughness:1});
const stackWorld = new THREE.Vector3();
