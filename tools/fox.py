#!/usr/bin/env python3
"""Is the fox safe? Plays the layout without drawing, and watches him and the places where he crosses.

After every moment at which the page says that a crossing is clear (clearToCross in js/animals.js), nothing on wheels
may come within 3 units of where he would be, until he is over. And while he himself is within 1.5 units of a rail or on a road,
nothing on wheels may come within 3 units of him, and he may not stop there. With --tricks the controls are worked at the worst moment, just
after such a yes: the speed slider, the switches, Stops, the dispatcher and Park all.

    python3 tools/fox.py                          # an hour at 45 km/h in summer
    python3 tools/fox.py --speed 100 --winter --minutes 30 --tricks

It prints, for each crossing, how much of the time it is clear, the longest wait, and what went wrong; then how often
he went out and where, crossed, waited and gave up; and fails if anything went wrong. Not part of the toy. Needs Python, Playwright and Chrome or Chromium.
"""
import argparse, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from hour import INIT, PAGE

# runs in the page, after its own scripts
SCRIPT = """
window.foxCheck = (() => {
  const seen = Object.fromEntries(Object.keys(CROSSINGS).flatMap(k => [k + ' out', k + ' back']).map(k => [k, {asked: 0, clear: 0, wait: 0, longest: 0, yes: [], wrong: []}]));
  const fox = {outings: {}, crossed: {}, waits: [], gaveUp: 0, closest: 99, wrong: []}; let was = '', on0 = null, waited = 0, name = '';
  let steps = 0, seed = 1; const pick = n => (seed = seed * 16807 % 2147483647) % n, click = id => document.getElementById(id).click();
  // each trick is undone after 6 to 20 seconds, so that the trains keep running
  let undo = null; const set = v => { const s = document.getElementById('speed'); s.value = v; s.dispatchEvent(new Event('input')); };
  let START = null;
  const twice = f => { f(); return f; }, leversOf = () => document.querySelectorAll('#switches button');
  const trick = () => { const n = pick(leversOf().length); const back = [() => { set([0, 20, 80, 100][pick(4)]); return () => set(START); }, () => twice(() => click('stops')), () => twice(() => click('auto')),
    () => { const park = on => document.querySelector(`[data-park="${on}"]`).click(); park(1); return () => park(0); }, () => twice(() => leversOf()[n]?.click())][pick(5)](); undo = {back, at: clock + 6 + pick(15)}; };
  const wheels = () => [...trains.flatMap(t => t.cars.map(c => [t.name, c.position])), ['Pickup', truck.g.position]];
  return (secs, tricks) => {
    START ??= document.getElementById('speed').value;
    for (let i = Math.round(secs * 60); i > 0; i--) {
      stepAll(1 / 60, performance.now()); if (++steps % 15) continue;
      const on = wheels(); let now = false;
      { const me = stepFox.save(), p = stepFox.doing(), f = stepFox.g, at = f.position, id = me.n + '.' + me.i, k = p.over || p.on ? Object.keys(CROSSINGS).find(k => CROSSINGS[k] === (p.over || p.on)) : '';
        if (p.what === 'wait') waited = me.k; else if (waited && id !== was) { fox.waits.push([k || name, +waited.toFixed(1), p.what === 'turn' ? 'gave up' : '']); if (p.what === 'turn') fox.gaveUp++; waited = 0; }
        if (id !== was && p.on) fox.crossed[k] = (fox.crossed[k] || 0) + 1; if (k) name = k;
        if (id !== was && me.i === 1) { const o = OUTINGS[me.n].name; (fox.outings[o] ??= []).push(+(clock / 60).toFixed(1)); } was = id;
        const near = Math.min(...on.map(([, q]) => Math.hypot(q.x - at.x, q.z - at.z))), risky = f.visible && (trackDist(at.x, at.z) < WARY.rail || roadDist(at.x, at.z) < WARY.road);
        if (risky) { fox.closest = Math.min(fox.closest, near); if (near < WARY.near || !p.on) fox.wrong.push([+clock.toFixed(1), p.what, +near.toFixed(2)]); } }
      for (const k in seen) { const [name, way] = k.split(' '), w = CROSSINGS[name], q = seen[k];
        q.yes = q.yes.filter(t => clock - t < w.long / WARY.trot + WARY.spare);
        // where he could be by now, had he set off at one of those moments: as he should, or up to `spare` late
        const close = on.find(([name, p]) => (name === 'Pickup' ? w.road : w.pts).some(c => Math.hypot(c.x - p.x, c.z - p.z) < WARY.near && q.yes.some(t => clock - t >= c[way] && clock - t <= c[way] + WARY.spare)));
        if (close && q.yes.length) { q.wrong.push([+clock.toFixed(1), close[0]]); q.yes = []; }
        const ok = clearToCross(w, way); q.asked++; if (ok) { q.clear++; if (q.wait) now = true; q.wait = 0; q.yes.push(clock); } else q.longest = Math.max(q.longest, q.wait += .25); }
      if (undo && clock >= undo.at) { undo.back(); undo = null; } else if (tricks && now && !undo && pick(3) === 0) trick();
    }
    return {clock, seen, fox};
  };
})();
"""

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--minutes', type=float, default=60); ap.add_argument('--speed', type=int, help='km/h on the speed slider'); ap.add_argument('--winter', action='store_true')
    ap.add_argument('--tricks', action='store_true', help='work the controls at the worst moments'); ap.add_argument('--size', default='1280x800'); ap.add_argument('--chrome', default=None, help='path to Chrome, if Playwright has no browser of its own')
    a = ap.parse_args(); w, h = map(int, a.size.split('x')); errors = []
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'], **({'executable_path': a.chrome} if a.chrome else {}))
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.add_init_script(INIT % json.dumps({'seed': None, 'uneven': False, 'draw': False, 'winter': a.winter, 'off': None, 'layout': None}))
        pg.goto(PAGE.as_uri()); pg.wait_for_function('window.trainProbe'); pg.evaluate(SCRIPT)
        if a.speed is not None: pg.evaluate('hourSet(%s)' % json.dumps({'speed': a.speed}))
        for _ in range(max(1, round(a.minutes))): r = pg.evaluate('foxCheck(60, %s)' % json.dumps(a.tricks))
        b.close()
    bad = len(errors)
    for k, q in r['seen'].items():
        bad += len(q['wrong']); print('%-11s clear %3d%% of the time, longest wait %5.1f s, wrong %d %s' % (k, round(100 * q['clear'] / q['asked']), q['longest'], len(q['wrong']), q['wrong'][:5] or ''))
    f = r['fox']; bad += len(f['wrong']); waits = sorted(w[1] for w in f['waits'])
    for k, at in f['outings'].items(): print('%-20s %2d times, first at %s min' % (k, len(at), at[0]))
    print('crossed', f['crossed'], '- gave up', f['gaveUp'], '- waited', len(waits), 'times, longest', waits[-1] if waits else 0, 's - nearest thing on wheels while on the rails %.1f' % f['closest'], '- wrong', len(f['wrong']), f['wrong'][:5] or '')
    print('page errors:', errors or 'none'); sys.exit(1 if bad else 0)
