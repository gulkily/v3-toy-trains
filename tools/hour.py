#!/usr/bin/env python3
"""Play the train set's first hour without drawing, and write down what happened.

The page moves in fixed steps and takes every random choice from one seed, so two runs must give the
same file. This script feeds the page its frame times, so an hour takes a couple of minutes.

    python3 tools/hour.py out.json                  # the first hour, computer-sized window
    python3 tools/hour.py out.json --minutes 10 --size 390x844 --seed 7 --uneven
    python3 tools/hour.py b.json --compare a.json   # also say where the two runs part

The file holds: scenes (what Watch showed, and when), events (each change of a vehicle's status), slips
(each time a pickup arm moved on a moving train; there should be none), and
marks (one fingerprint a minute, made from every vehicle's position, the scene, the number of plants and
the generator's state). Not part of the toy. Needs Python, Playwright and Chrome or Chromium.
"""
import argparse, hashlib, json, pathlib, sys

PAGE = pathlib.Path(__file__).resolve().parent.parent / 'index.html'

# runs in the page before its own script: frame times come from here, not from the clock or the screen
INIT = """
(() => { const o = %s; if (o.seed !== null) window.trainSeed = o.seed; window.trainNoDraw = !o.draw;
  let now = 0, cb = null, j = 12345; performance.now = () => now; Date.now = () => 1700000000000 + now; window.requestAnimationFrame = f => { cb = f; return 1; };
  let even = false;   // even frames at the end of each minute, so every run stops on the same step
  const gap = () => { if (!o.uneven || even) return 1000 / 60; j = Math.imul(j, 1103515245) + 12345 >>> 0; const r = j / 4294967296; return r < .05 ? 33 + r * 300 : r < .1 ? 4 : 13 + r * 8; };   // frames as a real screen gives them
  let sceneAt = null; const status = {}, arm = {};
  window.hourRun = secs => { const scenes = [], events = [], slips = [], end = window.trainProbe().clock + secs - 1e-6; let p = window.trainProbe(), stuck = 0;
    while (p.clock < end && stuck < 100000) { const was = p.clock; even = p.clock > end - .5; now += gap(); const f = cb; cb = null; f(now); p = window.trainProbe(); stuck = p.clock === was ? stuck + 1 : 0;
      if (p.scene && p.scene.at !== sceneAt) { sceneAt = p.scene.at; scenes.push({...p.scene, at: +p.scene.at.toFixed(2)}); }
      for (const v of p.vehicles) { if (status[v.name] !== v.status) { status[v.name] = v.status; events.push([+p.clock.toFixed(2), v.name, v.status]); }
        if (v.arm != null) { const was = arm[v.name]; if (was && was.arm !== v.arm && v.vel > 0) slips.push([+p.clock.toFixed(2), v.name]); arm[v.name] = {arm: v.arm, vel: v.vel}; } } }   // a pickup arm that moved on a moving train
    return {scenes, events, slips, probe: p, stuck: stuck >= 100000}; };
})();
"""

def mark(p):
    """One short code for the whole layout at this moment."""
    text = json.dumps([round(p['clock'], 3), p['chance'], p['plants'], p['scene'] and [p['scene']['name'], round(p['scene']['at'], 3)],
                       [[v['name'], v['status'], round(v['vel'], 4)] + [round(x, 4) for x in v['at']] for v in p['vehicles']]], separators=(',', ':'))
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def run(a):
    from playwright.sync_api import sync_playwright
    w, h = map(int, a.size.split('x'))
    with sync_playwright() as pw:
        kind = {'executable_path': a.chrome} if a.chrome else {}
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'], **kind)
        pg = b.new_page(viewport={'width': w, 'height': h}); errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.add_init_script(INIT % json.dumps({'seed': a.seed, 'uneven': a.uneven, 'draw': a.draw}))
        pg.goto(PAGE.as_uri()); pg.wait_for_function('window.trainProbe')
        out = {'page': hashlib.sha256(PAGE.read_bytes()).hexdigest()[:12], 'seed': a.seed, 'size': a.size, 'uneven': a.uneven, 'minutes': a.minutes, 'scenes': [], 'events': [], 'marks': [], 'slips': []}
        for m in range(a.minutes):
            r = pg.evaluate('s => window.hourRun(s)', 60)
            if r['stuck']: sys.exit('The layout stopped running at minute %d (paused?).' % m)
            out['scenes'] += r['scenes']; out['events'] += r['events']; out['slips'] += r['slips']; out['marks'].append(mark(r['probe']))
        if a.start_over:   # press Start over twice, then play the same minutes again: 'again' must equal the first run
            pg.evaluate("() => { const b = document.getElementById('startOver'); b.click(); b.click(); }")
            out['again'] = {'scenes': [], 'events': [], 'marks': []}
            for m in range(a.minutes):
                r = pg.evaluate('s => window.hourRun(s)', 60)
                out['again']['scenes'] += r['scenes']; out['again']['events'] += r['events']; out['again']['marks'].append(mark(r['probe']))
        out['errors'] = errors; b.close()
    return out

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
    ap.add_argument('--compare', help='an earlier file to compare with'); ap.add_argument('--chrome', default=None, help='path to Chrome, if Playwright has no browser of its own')
    a = ap.parse_args(); out = run(a); json.dump(out, open(a.out, 'w'))
    print('%d minutes, %d scenes, %d events, last fingerprint %s%s' % (a.minutes, len(out['scenes']), len(out['events']), out['marks'][-1], '; page errors: %s' % out['errors'][:3] if out['errors'] else ''))
    ok = not out['slips']
    if out['slips']: print('A pickup arm moved on a moving train %d times, first at %s.' % (len(out['slips']), out['slips'][0]))
    if a.start_over: ok = part(out, out['again'], 'plays (first visit, after Start over)') and ok
    if a.compare: ok = part(json.load(open(a.compare)), out) and ok
    sys.exit(0 if ok and not out['errors'] else 1)
