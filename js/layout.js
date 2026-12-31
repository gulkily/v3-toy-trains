// The layout as data, the settings, the seed, the first day's settings, and keeping the layout between visits.
'use strict';

// ---------- Layout data (later: editable + saved) ----------
// Loops run the same way round (back straight heads +x). Links are one-way crossovers:
// they leave `from` at `at` and join `to` at `join`.
const LAYOUT = {
  loops: {
    // laid like sectional track, as the lake loop is: straights of any length and fixed-radius curves, turned as degrees (+ = right).
    // Radius 3.5 outside and on the branches, 2.5 inside; the odd lengths are the short pieces cut to close a gap
    outer: {at:[-12,-8], pieces:[['straight',24],['arc',3.5,90],['straight',9],['arc',3.5,90],['straight',24],['arc',3.5,90],['straight',9],['arc',3.5,90]]},
    inner: {at:[-8.5,-4], pieces:[['straight',17],['arc',2.5,90],['straight',3],['arc',2.5,90],['straight',3.9289],
      ['arc',2.5,45],['straight',1.4645],['arc',2.5,-90],['straight',1.4645],['arc',2.5,45],   // round the stones
      ['straight',3.9289],['arc',2.5,90],['straight',3],['arc',2.5,90]]}
  },
  links: [
    {id:'back',  name:'Back switch', short:'Back',  from:'outer', at:[-7,-8], to:'inner', join:[1.8038,-4], pieces:[['arc',3.5,30],['straight',6.1244],['arc',3.5,-30]], sets:{front:false}},   // coming in this way sets the front switch to Through, so the train runs round to Hillside Halt
    {id:'front', name:'Front switch', short:'Front', from:'inner', at:[7,4],   to:'outer', join:[-1.8038,8], pieces:[['arc',3.5,-30],['straight',6.1244],['arc',3.5,30]]},
    // the long way round, over a single-track bridge: off the outer loop's east curve, join the bridge line at J,
    // cross to K, run round the balloon on the east table, come back over the same track, and split off at J
    // toward the outer loop's front
    {id:'east', name:'Bridge switch', short:'Bridge', from:'outer', at:[14.6756,-6.7563], to:'outer', join:[14.6756,6.7563],
      J:[22,0], K:[32.5,0],
      out:[['straight',7.2111],['arc',3.5,-49.8595]],
      // the balloon, laid like sectional track from the bridge end at K: up the back leg, along the back straight, down East End's
      // straight, and home along the front. The neck and the near corners are radius 3.5; the far corners are wider, at 4.5.
      pieces:[['arc',3.5,-90],['straight',2],['arc',3.5,90],['straight',2],['arc',4.5,90],['straight',9],['arc',4.5,90],['straight',2],['arc',3.5,90],['straight',2],['arc',3.5,-90]],
      back:[['arc',3.5,-49.8595],['straight',7.2111]]},
    // the turn-back: a straight across the balloon's neck, from the front leg to the back leg, just past where the depot roads
    // rejoin. It leads a train coming off the depot to the depot entrance again without crossing the bridge, so the works train
    // can service the whole depot area in one visit; only the works train (or a hand-set switch) takes it
    {id:'loop', name:'Loop switch', short:'Loop', from:'east', at:[36,3.5], to:'east', join:[36,-3.5], pieces:[['straight',7]], service:true},
    // the lake line: a wye off the outer loop's back straight, a single-track bridge over to the lake table behind, and a
    // loop round the lake past Lakeside station; built the same way as the east route
    {id:'lake', name:'Lake switch', short:'Lake', from:'outer', at:[2,-8], to:'outer', join:[11,-8],
      J:[6.5,-11.5], K:[6.5,-20.5],
      out:[['straight',1],['arc',3.5,-90]],
      // laid like sectional track: straights of any length and radius-4 curves, turned as degrees (+ = toward the right of a train
      // heading away from the bridge at K, at first). A rounded rectangle round the lake with Lakeside on the far straight.
      pieces:[['arc',4,90],['straight',2.5],['arc',4,-90],['straight',5.5],['arc',4,-90],['straight',13],['arc',4,-90],['straight',5.5],['arc',4,-90],['straight',2.5],['arc',4,90]],
      back:[['arc',3.5,-90],['straight',1]]}
  ],
  trains: [
    {name:'Red', outer:true, home:1, start:['outer', .55], cars:[{kind:'loco',color:0xc8312b},{kind:'tender',color:0x23272d},{kind:'box',color:0x2f6fb3},{kind:'tank',color:0xe8b23a},{kind:'box',color:0x3f8a4a},{kind:'caboose',color:0xb5462a}]},
    {name:'Green', electric:true, home:3, start:['inner', .15], cars:[{kind:'electric',color:0x2f7a52},{kind:'coach',color:0x8c2f39},{kind:'coach',color:0x8c2f39},{kind:'coach',color:0x8c2f39}]},
    // a works train: a track repair and clearing car pushed ahead (plough for the snow, rotary broom, repair cabin), then the yellow
    // diesel, track-panel flat, crane and tool van; it carries no passengers, so it runs through stations
    {name:'Service', service:true, home:2, loco:1, start:['outer', .3], cars:[{kind:'plow',color:0xe8b23a},{kind:'diesel',color:0xe8b23a},{kind:'flat',color:0x5a5f66},{kind:'crane',color:0xe8b23a},{kind:'caboose',color:0x6b6f75}]}
  ],
  stations: [
    {name:'Central', loop:'outer', at:[-8,8], outward:true, roof:0x7c2f24, len:5},
    {name:'Hillside Halt', loop:'inner', at:[-7.6,-4], outward:true, roof:0x35577a, len:4, sets:{front:true}, island:'outer'},   // one platform on each side: the inner loop, and the outer loop ahead of the Back switch
    {name:'Pondside', loop:'inner', at:[11,0], outward:true, roof:0x3f6b4a, len:4},   // leaving here sets the front switch to lead back out to the outer loop
    {name:'East End', loop:'east', at:[46,0], outward:false, roof:0x5b4a86, len:4},
    {name:'Lakeside', loop:'lake', at:[6.5,-38], outward:false, roof:0x2f6f8f, len:4}   // platform on the lake side
  ],
  // a three-road depot yard on the east table, laid like sectional track. The lead leaves the balloon's back leg straight on at
  // `at`, turns along the back edge, and a ladder of two turnouts opens three roads. They take the two far corners side by side
  // round one centre (radius 3.5, 4.5, 5.5), run straight down the far edge through the engine shed, close through a second
  // ladder on the front edge, and rejoin the balloon's front leg at `join`. `lead` is the track every road shares on the way in;
  // the way out is the same pieces in reverse. `own` is each road's track between the two, road 1 nearest the balloon.
  depot: {name:'Depot', from:'east', at:[36,-5.5], join:[36,5.5], roads:3, spacing:1, roof:0x6b4a2f,
    lead:[['straight',3.1],['arc',3.5,90],['straight',.2]],
    own:[[['arc',3.5,30],['straight',2.1243556],['arc',3.5,-30],['straight',.660254],['arc',3.5,90],['straight',13.2],['arc',3.5,90],['straight',.660254],['arc',3.5,-30],['straight',2.1243556],['arc',3.5,30]],
      [['arc',3.5,30],['straight',0.1243556],['arc',3.5,-30],['straight',2.392305],['arc',4.5,90],['straight',13.2],['arc',4.5,90],['straight',2.392305],['arc',3.5,-30],['straight',0.1243556],['arc',3.5,30]],
      [['straight',6],['arc',5.5,90],['straight',13.2],['arc',5.5,90],['straight',6]]],
    shed:{x:50.2, z:0, w:3.2, d:9.5}},
  // the nine turnouts on the east table, for drawing their parts. `at` is the toe (the single end), `h` the way the turnout faces
  // from there in degrees, `branch` the diverging route's pieces. The main route runs straight on unless `main` gives its pieces.
  // The toes repeat points that the piece lists above already fix, so change both together.
  turnouts: [
    {at:[32.5,0], h:0, main:[['arc',3.5,-90]], branch:[['arc',3.5,90]]},   // the balloon's own points, at the bridge end
    {at:[36,-3.5], h:90, branch:[['arc',3.5,90]]},    // the turn-back joins the back leg
    {at:[36,-5.5], h:-90, branch:[['arc',3.5,90]]},   // the depot lead leaves the back leg
    {at:[39.7,-12.1], h:0, branch:[['arc',3.5,30],['straight',2.5]]},   // back ladder: road 3 straight on
    {at:[41.557695,-11.568911], h:30, branch:[['arc',3.5,-30],['straight',2.5]]},   // back ladder: road 1 straight on, road 2 off
    {at:[41.557695,11.568911], h:-30, branch:[['arc',3.5,30],['straight',2.5]]},    // front ladder
    {at:[39.7,12.1], h:0, branch:[['arc',3.5,-30],['straight',2.5]]},   // front ladder
    {at:[36,5.5], h:90, branch:[['arc',3.5,-90]]},    // the depot lead rejoins the front leg
    {at:[36,3.5], h:-90, branch:[['arc',3.5,-90]]}    // the turn-back leaves the front leg
  ],
  tables: [{cx:2, cz:0, w:42, d:24}, {cx:40.25, cz:0, w:24.5, d:27}, {cx:2, cz:-29.5, w:42, d:24}],   // main board; the east one, past a gap from x=23 to 28, bigger for the depot; the lake table behind, as big as the main one, past a gap from z=-12 to -17.5
  bridge: {x1:22.6, x2:28.4, halfW:.95},
  lakeBridge: {x:6.5, z1:-11.6, z2:-17.9, halfW:.95},
  lake: {x:6.5, z:-31.25, rx:8, rz:4.2},
  // the oldest thing on the layout: a stone circle that turned up when the inner loop was being laid, so the line bends round it
  monument: {x:0, z:3.3},
  store: {x:41, z:-3},   // the East End Store, inside the balloon by East End station
  trees: 140, seed: 7,
  // what the tree planting decided for each try on the east table before its track was relaid (1 = planted). The planting still
  // draws its numbers by this record, so the trees on the other tables stay where they were whatever the east table's track does.
  eastTreeRecord: '01000000100000000100011111101000000100011000000100010101000101010110111001000'
};
const CAR_LEN = 1.15, GAP = .18, ACC = 1.1, DEC = 1.3, DWELL = 3.5, STOP_AHEAD = 2;
// track wear, 0 = just serviced, 1 = filthy: every train running over a stretch wears it a little, and all track wears slowly
// with time; the works train cleans whatever it passes and goes looking for the dirtiest track
const WEAR_BIN = .5;   // track wear is kept per half-unit stretch
const WORK_AT = .5, WORK_STAY = .3;   // track this worn needs the works train's immediate attention; it keeps working while the track ahead is worse than WORK_STAY
const SAFE_GAP = 4;   // trains keep at least this far apart (a car is about 1.3)
const TRAIN_WEAR = .05, TIME_WEAR = 1 / 1500, START_WEAR = .5, WORN = .4, NEED = .35, LOOKAHEAD = 24, MARGIN = .05;

// every choice left to chance comes from chance(), never from Math.random(), so the same seed gives the same hour (docs/concepts: Repeatable runs).
// A first visit and Start over set the seed again (begin); a test may set window.trainSeed before the page loads.
// (rnd and vrnd, further down, are older fixed sequences that only place the scenery.)
const SEED = 20261228; let chanceAt = 0;
const reseed = () => { chanceAt = (window.trainSeed ?? SEED) >>> 0; }; reseed();
function chance() { chanceAt = chanceAt + 0x6D2B79F5 | 0; let t = Math.imul(chanceAt ^ chanceAt >>> 15, 1 | chanceAt); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }   // mulberry32

// the first day (docs/concepts: The first day): the plot of the first hour, one constant for each part. With one off, that part is as it was
// before there was a day. A test may set window.trainDay before the page loads
const DAY = {
  slow: true,      // passenger trains slow down on badly worn track
  lesson: true,    // the works train then keeps a closer eye on that line; needs `slow`
  evening: true,   // after 57 minutes everyone comes home, the town stands still for a minute, and they set out again
  scenes: true,    // Watch goes to the turning points of the day
  ...window.trainDay};
const ROUGH = {at: .85, until: .7, pace: .5};   // on track this worn a passenger train drops to this share of its speed, until the track is better than `until`
const EVENING = {at: 57 * 60, settle: 2.5, still: 60};   // seconds: when they are called home; then, once all are in, a moment more, and how long the town stands still

const stage = document.getElementById('stage');
if (!window.THREE) { document.getElementById('msg').textContent = 'Could not load the 3D library.'; }
const saved = window.claude?.hot?.data ?? {};

// where the layout is kept between visits: inside v3 the site keeps one text per toy and hands it back as window.toyState
// (v3's docs/reference/toy_pack.md); anywhere else, this page's own storage, if it has any
function loadKept() { if ('toyState' in window) return window.toyState; try { return localStorage.getItem('trainState'); } catch (e) { return null; } }
function keep(text) { if ('toyState' in window) { parent.postMessage({type: 'toy-state', state: text}, '*'); return; } try { localStorage.setItem('trainState', text); } catch (e) {} }

// a picture of the town, for someone writing about it on a v3 site (v3's docs/reference/toy_pack.md, "Give a picture of itself"):
// the site asks with an id, and the draw loop answers right after its next frame, the only moment the canvas holds one
let pictureAsked = null;
if ('toyState' in window) {
  addEventListener('message', e => { if (e.source === parent && e.data && e.data.type === 'toy-picture') pictureAsked = e.data.id; });
  parent.postMessage({type: 'toy-can', picture: true}, '*');
}
function givePicture(canvas) {
  if (pictureAsked === null) return;
  const id = pictureAsked; pictureAsked = null;
  canvas.toBlob(async blob => { if (!blob) return; const bytes = await blob.arrayBuffer(); parent.postMessage({type: 'toy-picture', id, bytes}, '*', [bytes]); }, 'image/jpeg', .85);
}
