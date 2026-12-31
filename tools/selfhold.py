#!/usr/bin/env python3
"""Check the rule that a vehicle never obeys a signal its own nose has passed.

Plays the layout until a train stands at a red signal, keeps the layout, moves that train forward in the
kept text until its nose is past the post, opens the page again with it, and requires the train to leave
within two minutes. A train that held itself at its own signal would stand there for good.

    python3 tools/selfhold.py [--chrome /path/to/chrome]

Not part of the toy. Needs what tools/hour.py needs.
"""
import argparse, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import hour

ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
FIND = """() => { for (let i = 0; i < 20000; i++) { const r = window.hourRun(.05), v = r.probe.vehicles.find(v => v.name !== 'Pickup' && v.vel < 1e-4 && /red signal/.test(v.status));
  const near = v && r.probe.posts.some(q => { const [len, loop] = r.probe.tracks[v.seg], d = q[1] - v.s; return q[0] === v.seg && (loop ? ((d % len) + len) % len : d) >= 0 && (loop ? ((d % len) + len) % len : d) < 5; });   // the light is on its own line, not one it shares by a join
  if (near) { dispatchEvent(new Event('pagehide'));   // the page keeps its layout when it is left
    return {name: v.name, seg: v.seg, clock: r.probe.clock, text: localStorage.getItem('trainState'), posts: r.probe.posts, tracks: r.probe.tracks}; } } return null; }"""
WATCH = """([name, seg, post, secs]) => { let left = false, t = 0; while (t < secs && !left) { const p = window.hourRun(.5).probe, v = p.vehicles.find(v => v.name === name), [len, loop] = p.tracks[v.seg];
  let d = v.s - post; if (loop) { d = ((d % len) + len) % len; if (d > len / 2) d -= len; } left = v.seg !== seg || d > 1.5; t += .5; }
  return {left, after: t}; }"""

def page(pw, chrome, layout=None):
    b = pw.chromium.launch(args=ARGS, **({'executable_path': chrome} if chrome else {})); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    pg.add_init_script(hour.INIT % json.dumps({'seed': None, 'uneven': False, 'draw': False, 'layout': layout}))
    pg.goto(hour.PAGE.as_uri()); pg.wait_for_function('window.trainProbe'); return b, pg

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0]); ap.add_argument('--chrome', default=None); a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b, pg = page(pw, a.chrome); found = pg.evaluate(FIND); b.close()
        if not found: sys.exit('No train stood at a red signal, so there was nothing to test.')
        o = json.loads(found['text']); i = [t[0] for t in json.loads(o['track'])[2]].index(found['name']); T = o['trains'][i]['T']
        length, loop = found['tracks'][T['seg']]
        ahead = lambda s: (s - T['s']) % length if loop else s - T['s']
        post = min((q[1] for q in found['posts'] if q[0] == T['seg'] and 0 <= ahead(q[1]) < 5), key=ahead)   # the post it stands at
        move = ahead(post) - .275; T['s'] += move; T['odo'] += move; o['trains'][i]['vel'] = 0   # its middle .275 before the post, so its nose is .3 past it
        if loop: T['s'] %= length
        b, pg = page(pw, a.chrome, json.dumps(o)); r = pg.evaluate(WATCH, [found['name'], T['seg'], post, 120]); b.close()
    print('%s stood at the red signal at %s %.2f after %.1f s and was moved %.2f on, nose past the post.' % (found['name'], T['seg'], post, found['clock'], move))
    print('It left after %.1f s. Passed.' % r['after'] if r['left'] else 'It was still there after 120 s: it holds itself at its own signal. Failed.')
    sys.exit(0 if r['left'] else 1)
