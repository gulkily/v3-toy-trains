#!/usr/bin/env python3
"""Play the train set's first hour without drawing, and write down what happened.

The page moves in fixed steps and takes every random choice from one seed, so two runs must give the
same file. This script feeds the page its frame times, so an hour takes a couple of minutes.

    python3 tools/hour.py out.json                  # the first hour, computer-sized window
    python3 tools/hour.py out.json --minutes 10 --size 390x844 --seed 7 --uneven
    python3 tools/hour.py b.json --compare a.json   # also say where the two runs part

The file holds: scenes (what Watch showed, and when), events (each change of a vehicle's status), slips
(each time a pickup arm moved on a moving train; there should be none), faults (each time a signal rule
was broken: a red light passed, on any line; a yellow or green light with something before the next light; a green
light with the next one red; a lamp not red with the pickup on the rails; a train held at a signal behind its nose;
the pickup's rail flag on while on a road; there should be none), turns (the turning
points of the first day: rests, slow stretches, everyone called home and setting out), wear (each line's, once a
minute), and marks (one fingerprint a minute, made from every vehicle's position, the scene, the number of plants and
the generator's state). Not part of the toy. Needs Python, Playwright and Chrome or Chromium.
"""
import argparse, hashlib, json, pathlib, sys

PAGE = pathlib.Path(__file__).resolve().parent.parent / 'index.html'

# runs in the page before its own script: frame times come from here, not from the clock or the screen
INIT = """
(() => { const o = %s; if (o.winter != null) window.trainWinter = o.winter; if (o.off) window.trainDay = Object.fromEntries(o.off.map(k => [k, false])); if (o.seed !== null) window.trainSeed = o.seed; window.trainNoDraw = !o.draw; if (o.layout) window.toyState = o.layout;   // a kept layout to open with
  let now = 0, cb = null, j = 12345; performance.now = () => now; Date.now = () => 1700000000000 + now; window.requestAnimationFrame = f => { cb = f; return 1; };
  let even = false;   // even frames at the end of each minute, so every run stops on the same step
  const gap = () => { if (!o.uneven || even) return 1000 / 60; j = Math.imul(j, 1103515245) + 12345 >>> 0; const r = j / 4294967296; return r < .05 ? 33 + r * 300 : r < .1 ? 4 : 13 + r * 8; };   // frames as a real screen gives them
  let sceneAt = null; const status = {}, arm = {}, up = {}, since = {}, before = {}; let passed = 0, lampsWere = '', map = null, posts = null; const lights = {passed: 0, early: 0, green: 0}, along = {}, redSince = {};
  // the lights are judged from the track plan and where the cars are, not from the page's own answer. A nose passes a light when it crosses the
  // light's spot on the rails going the light's way, whichever line it is counted on: a train leaving the depot runs over the balloon's rails
  const spot = (seg, s) => { const P = map.points[seg], len = p0.tracks[seg][0], x = (p0.tracks[seg][1] ? ((s %% len) + len) %% len : Math.max(0, Math.min(len, s))) * 4, i = Math.min(P.length - 2, Math.floor(x)), f = x - i; const [a, b] = [P[i], P[i + 1]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  let p0 = null, lightsOn = null;
  const findLights = p => { lightsOn = {}; for (const seg in map.points) { lightsOn[seg] = []; posts.forEach((g, i) => { let at = 9, best = 0; const n = map.points[seg].length; for (let k = 0; k < n; k++) { const q = map.points[seg][k], d = Math.hypot(q[0] - g[0], q[1] - g[1]); if (d < at) { at = d; best = k; } }
      if (seg === p.posts[i][0]) lightsOn[seg].push([p.posts[i][1], i]); else if (at < .3) { const q = spot(seg, best / 4); if (q[2] * g[2] + q[3] * g[3] > .7) lightsOn[seg].push([best / 4, i]); } }); } };   // which lights stand by each line's rails: where two lines meet, a light can be by both
  const block = (p, i, line) => { let [seg, s] = line === p.posts[i][0] ? p.posts[i] : [line, lightsOn[line].find(q => q[1] === i)[0]]; const pts = []; for (let d = 0; d < 70; d += .25) { const [len, loop] = p.tracks[seg]; let ns = s + .25, to = null;   // from a light to the next one, the way the switches are set
      for (const [id, from, at, sw] of map.links) { if (from !== seg || !p.across[sw]) continue; let j = at; if (loop && j < s) j += len; if (j >= s && j < ns) { to = id; ns -= j; break; } }
      if (!to) { const n = lightsOn[seg].find(([x, k]) => k !== i && (x > s && x <= ns || loop && x + len > s && x + len <= ns)); if (n) return {pts, next: n[1]}; if (loop) ns %%= len; else if (ns >= len) { to = map.to[seg][0]; ns = map.to[seg][1] + ns - len; } }
      if (to) { if (to.startsWith('depot')) return {pts, next: -1}; seg = to; ns %%= p.tracks[to][1] ? p.tracks[to][0] : Infinity; } s = ns; pts.push(spot(seg, s)); }
    return {pts, next: -1}; };
  const meet = (p, v, faults, t) => { if (!map) { map = window.trainMap(); } p0 = p; if (!posts) { posts = p.posts.map(q => spot(q[0], q[1])); findLights(p); } const n = spot(v.seg, v.s + v.half);
    if (!p.tracks[v.seg][1] && v.s + v.half > p.tracks[v.seg][0]) { const o = map.to[v.seg]; const q = spot(o[0], o[1] + v.s + v.half - p.tracks[v.seg][0]); n.splice(0, 4, ...q); }
    posts.forEach((g, i) => { const k = v.name + i, dx = n[0] - g[0], dz = n[1] - g[1], a = dx * g[2] + dz * g[3], was = along[k]; along[k] = Math.hypot(dx, dz) < 1.2 && Math.abs(dx * g[3] - dz * g[2]) < .3 && n[2] * g[2] + n[3] * g[3] > .7 ? a : null;
      if (was == null || was >= 0 || along[k] === null || a < 0) return; lights.passed++; const lamp = lampsWere[i], where = v.name + ' at ' + p.posts[i][0] + ' ' + p.posts[i][1].toFixed(1);
      if (lamp === '2' && t - redSince[i] < .05) return;   // the train itself turned it red, a step before the rails say that its nose is past
      if (lamp === '2') { passed++; faults.push([t, 'a red light passed', where]); return; }
      const b = block(p, i, lightsOn[v.seg].some(q => q[1] === i) ? v.seg : p.posts[i][0]), taken = p.vehicles.some(o => o.name !== v.name && o.cars.some(c => b.pts.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < .6)));
      if (taken) { lights.early++; faults.push([t, 'yellow or green with something before the next light', where]); } else if (lamp === '0' && lampsWere[b.next] === '2') { lights.green++; faults.push([t, 'green with the next light red', where]); } }); };
  // faults are read from where things are, not from the page's own flags. Each is written down once, when it begins
  const check = (p, faults) => { const t = +p.clock.toFixed(2), rise = (key, on, what, who) => { if (on && !up[key]) faults.push([t, what, who]); up[key] = on; };
    const gap = (v, i) => { const [len, loop] = p.tracks[v.seg]; let d = p.posts[i][1] - v.s; if (loop) { d = ((d %% len) + len) %% len; if (d > len / 2) d -= len; } return d - v.half; };   // from the nose to post i; negative once the nose is past it
    for (const v of p.vehicles) {
      if (v.name === 'Pickup') { rise('rail', v.onRail && v.kind !== 'rail', 'rail flag on while off the rails', v.name);
        const open = v.seg === null && v.near ? v.near.filter(i => p.lamps[i] !== '2') : []; rise('lamp', open.length > 0, 'lamp not red with the pickup on the rails', open.map(i => p.posts[i].join(' ')).join(', ')); }
      if (v.seg === null || !p.tracks[v.seg]) continue;
      const mine = p.posts.map((q, i) => q[0] === v.seg ? i : -1).filter(i => i >= 0), red = i => p.lamps[i] === '2', still = v.vel < 1e-4, waits = still && /red signal/.test(v.status);
      meet(p, v, faults, t);
      const inside = mine.filter(i => gap(v, i) >= -v.half && gap(v, i) < -1e-6);   // posts between the middle of the lead car and its nose
      rise('past:' + v.name, waits && inside.some(i => red(i) && gap(v, i) < -.01), 'standing at a red signal with the nose past the post', v.name);
      rise('late:' + v.name, inside.some(i => !red(i)), 'nose past a post whose lamp is not red', v.name);
      const k = 'wait:' + v.name; if (!(still && /^waiting/.test(v.status))) since[k] = t;
      const h = 'held:' + v.name; if (!(waits && !mine.some(i => red(i) && gap(v, i) >= 0 && gap(v, i) < 5))) since[h] = t;   // waiting at a red signal with no red post ahead of its nose (by a join it waits a few units back)
      rise(h, t - since[h] > 60, 'held over 60 s at a signal its nose has passed', v.name);
      rise('stuck:' + v.name, t - since[k] > 600, 'waiting over 600 s', v.name + ': ' + v.status); }   /* with the dispatcher off, trains queue for six minutes behind the electric train on a flat battery: slow, not a jam */ [...p.lamps].forEach((a, i) => { if (a !== '2') redSince[i] = Infinity; else if (!(redSince[i] <= t)) redSince[i] = t; }); lampsWere = p.lamps; };
  let wasRough = [], wasRest = false, wasPark = null, wasHome = null;
  const turn = (p, turns) => { const t = +p.clock.toFixed(2), rest = p.vehicles.some(v => v.status === 'resting in the depot');   // the turning points of the day
    for (const n of p.rough) if (!wasRough.includes(n)) turns.push([t, 'slow', n]); for (const n of wasRough) if (!p.rough.includes(n)) turns.push([t, 'full speed', n]); wasRough = p.rough;
    if (rest !== wasRest) turns.push([t, rest ? 'rest' : 'back to work', 'Service']); wasRest = rest;
    if (wasPark !== null && p.park !== wasPark) turns.push([t, p.park ? 'called home' : 'sets out', 'everyone']); wasPark = p.park;
    if (wasHome !== null && p.home && !wasHome) turns.push([t, 'all home', 'everyone']); wasHome = p.home; };
  window.hourSet = o => { const q = id => document.getElementById(id);   // the page's own controls, as a visitor would use them
    if (o.speed != null) { q('speed').value = o.speed; q('speed').dispatchEvent(new Event('input')); }
    if (o.park) document.querySelector('[data-park="1"]').click();
    if (o.noStops && q('stops').checked) q('stops').click();
    if (o.noAuto && q('auto').checked) q('auto').click(); };
  window.hourRun = secs => { const scenes = [], events = [], slips = [], faults = [], turns = [], end = window.trainProbe().clock + secs - 1e-6; let p = window.trainProbe(), stuck = 0;
    while (p.clock < end && stuck < 100000) { const was = p.clock; even = p.clock > end - .5; now += gap(); const f = cb; cb = null; f(now); p = window.trainProbe(); stuck = p.clock === was ? stuck + 1 : 0;
      check(p, faults); turn(p, turns);
      if (p.scene && p.scene.at !== sceneAt) { sceneAt = p.scene.at; scenes.push({...p.scene, at: +p.scene.at.toFixed(2)}); }
      for (const v of p.vehicles) { if (status[v.name] !== v.status) { status[v.name] = v.status; events.push([+p.clock.toFixed(2), v.name, v.status]); }
        if (v.arm != null) { const was = arm[v.name]; if (was && was.arm !== v.arm && v.vel > 0) slips.push([+p.clock.toFixed(2), v.name]); arm[v.name] = {arm: v.arm, vel: v.vel}; } } }   // a pickup arm that moved on a moving train
    return {scenes, events, slips, faults, turns, passed, lights, probe: p, stuck: stuck >= 100000}; };
})();
"""

def mark(p):
    """One short code for the whole layout at this moment."""
    text = json.dumps([round(p['clock'], 3), p['chance'], p['plants'], p['scene'] and [p['scene']['name'], round(p['scene']['at'], 3)],
                       [[v['name'], v['status'], round(v['vel'], 4)] + [round(x, 4) for x in v['at']] for v in p['vehicles']]], separators=(',', ':'))
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def page_print():
    """One short code for the page and the script files it names, so a run says which code it played."""
    import re
    html = PAGE.read_bytes(); files = re.findall(r'<script\s+src="([^"]+)"', html.decode())
    return hashlib.sha256(html + b''.join((PAGE.parent / f).read_bytes() for f in files)).hexdigest()[:12]

def run(a):
    from playwright.sync_api import sync_playwright
    w, h = map(int, a.size.split('x'))
    with sync_playwright() as pw:
        kind = {'executable_path': a.chrome} if a.chrome else {}
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'], **kind)
        pg = b.new_page(viewport={'width': w, 'height': h}); errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.add_init_script(INIT % json.dumps({'seed': a.seed, 'uneven': a.uneven, 'draw': a.draw, 'winter': a.winter, 'off': a.off.split(',') if a.off else None, 'layout': open(a.layout).read() if a.layout else None}))
        pg.goto(PAGE.as_uri()); pg.wait_for_function('window.trainProbe')
        pg.evaluate('o => window.hourSet(o)', {'speed': a.speed, 'park': a.park, 'noStops': a.no_stops, 'noAuto': a.no_auto})
        out = {'page': page_print(), 'seed': a.seed, 'winter': a.winter, 'size': a.size, 'uneven': a.uneven, 'minutes': a.minutes, 'scenes': [], 'events': [], 'marks': [], 'slips': [], 'faults': [], 'turns': [], 'wear': []}
        for m in range(a.minutes):
            r = pg.evaluate('s => window.hourRun(s)', 60)
            if r['stuck']: sys.exit('The layout stopped running at minute %d (paused?).' % m)
            out['scenes'] += r['scenes']; out['events'] += r['events']; out['slips'] += r['slips']; out['faults'] += r['faults']; out['turns'] += r['turns']; out['wear'].append({k: round(v, 3) for k, v in r['probe']['wear'].items()}); out['checks'] = r['probe']['lampChecks']; out['passed'] = r['passed']; out['lights'] = r['lights']; out['ran'] = {k: round(v) for k, v in r['probe']['ran'].items()}; out['marks'].append(mark(r['probe']))
        if a.start_over:   # press Start over twice, then play the same minutes again: 'again' must equal the first run
            pg.evaluate("() => { const b = document.getElementById('startOver'); b.click(); b.click(); }")
            out['again'] = {'scenes': [], 'events': [], 'marks': []}
            for m in range(a.minutes):
                r = pg.evaluate('s => window.hourRun(s)', 60)
                out['again']['scenes'] += r['scenes']; out['again']['events'] += r['events']; out['again']['marks'].append(mark(r['probe']))
        if a.keep: open(a.keep, 'w').write(pg.evaluate("() => { dispatchEvent(new Event('pagehide')); return localStorage.getItem('trainState'); }") or '')   # the layout as the page kept it
        out['errors'] = errors; b.close()
    return out

def told(turns):
    """The turning points in words, with a train's short slow stretches told as one."""
    at = lambda t: '%d:%02d' % divmod(int(t), 60); out, slow = [], {}   # slow: each train's latest slow stretch
    for t, what, who in turns:
        if what == 'slow' and not (who in slow and slow[who]['to'] and t - slow[who]['to'] < 90):
            slow[who] = {'who': who, 'from': t}; out.append(slow[who])
        if what in ('slow', 'full speed'): slow[who]['to'] = t if what == 'full speed' else None
        else: out.append('%s %s %s' % (at(t), who, what))
    return [o if isinstance(o, str) else '%s to %s %s slow over worn track' % (at(o['from']), at(o['to']) if o['to'] else 'the end', o['who']) for o in out]

def part(a, b, what='runs'):
    """Say where two runs part, or that they don't."""
    n = next((i for i, (x, y) in enumerate(zip(a['marks'], b['marks'])) if x != y), None)
    seen = a.get('uneven') == b.get('uneven')   # with uneven frames a status that lasts under one frame can be missed, so events are compared only between like runs
    if n is None and a['scenes'] == b['scenes'] and (not seen or a['events'] == b['events']) and len(a['marks']) == len(b['marks']):
        print('The two %s are identical: %d minutes, %d scenes, %d events.' % (what, len(a['marks']), len(a['scenes']), len(a['events']))); return True
    k = next((i for i, (x, y) in enumerate(zip(a['scenes'], b['scenes'])) if x != y), None)
    print('The two %s differ. First minute with another fingerprint: %s. First scene that differs: %s' % (what, 'none' if n is None else n + 1, 'none' if k is None else '#%d, %s / %s' % (k + 1, a['scenes'][k], b['scenes'][k])))
    return False

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('out'); ap.add_argument('--minutes', type=int, default=60); ap.add_argument('--size', default='1280x800')
    ap.add_argument('--seed', type=int, default=None, help="another seed than the page's own")
    ap.add_argument('--uneven', action='store_true', help='uneven frame times, as a real screen gives')
    ap.add_argument('--draw', action='store_true', help='draw every frame (slow)')
    ap.add_argument('--start-over', action='store_true', help='then press Start over and play the same minutes again')
    ap.add_argument('--speed', type=int, default=None, help='km/h on the speed slider'); ap.add_argument('--park', action='store_true', help='press Park all first')
    ap.add_argument('--no-stops', action='store_true', help='untick Stops'); ap.add_argument('--no-auto', action='store_true', help='untick the automatic dispatcher')
    ap.add_argument('--off', help='parts of the first day to turn off, with commas between: the names in DAY in js/layout.js')
    ap.add_argument('--winter', action='store_true', help='play it in winter (otherwise summer, whatever the calendar says)')
    ap.add_argument('--day', action='store_true', help='fail if a turning point of the first day is missing (give it 64 minutes)')
    ap.add_argument('--layout', help='open with this kept layout (a file written by --keep)'); ap.add_argument('--keep', help='write the kept layout here at the end')
    ap.add_argument('--compare', help='an earlier file to compare with'); ap.add_argument('--chrome', default=None, help='path to Chrome, if Playwright has no browser of its own')
    a = ap.parse_args(); out = run(a); json.dump(out, open(a.out, 'w'))
    print('%d minutes, %d scenes, %d events, last fingerprint %s%s' % (a.minutes, len(out['scenes']), len(out['events']), out['marks'][-1], '; page errors: %s' % out['errors'][:3] if out['errors'] else ''))
    ok = not out['slips'] and not out['faults']
    kinds = {}
    for f in out['faults']: kinds.setdefault(f[1], []).append(f)
    for k, v in kinds.items(): print('Fault, %d times, first at %s s (%s): %s.' % (len(v), v[0][0], v[0][2], k))
    L = out.get('lights', {}); print('Lamp checks: %d. Lights passed: %d, of them red: %d. Yellow or green with something before the next light: %d. Green with the next light red: %d.' % (out.get('checks', 0), L.get('passed', 0), out.get('passed', 0), L.get('early', 0), L.get('green', 0)))
    print('Distance: %s.' % ', '.join('%s %d' % q for q in out.get('ran', {}).items()))
    if out['slips']: print('A pickup arm moved on a moving train %d times, first at %s.' % (len(out['slips']), out['slips'][0]))
    T = out['turns']; print('Turning points: ' + ('; '.join(told(T)) or 'none') + '.')
    if a.day:
        missing = [w for w in ('rest', 'slow', 'full speed', 'called home', 'all home', 'sets out') if not any(t[1] == w for t in T)]
        if missing: print('Missing from the day: %s.' % ', '.join(missing)); ok = False
    if a.start_over: ok = part(out, out['again'], 'plays (first visit, after Start over)') and ok
    if a.compare: ok = part(json.load(open(a.compare)), out) and ok
    sys.exit(0 if ok and not out['errors'] else 1)
