#!/usr/bin/env python3
"""Check that the view stays put when a drag is let go, and that only a flick coasts.

Opens the page with a real clock and no drawing, drags the view with real mouse events, and compares the angle at the
release with the angle a second later.

    python3 tools/drag.py [--chrome /path/to/chrome]

    slow     drag slowly, let go while still moving slowly: the view must not turn further
    hold     drag fast, stop, wait, let go: the view must not turn further
    flick    let go while moving fast: the view coasts on, by less than 0.6 radians
    tap      press and let go in place: the view must not turn
    top      drag up far past the tabletop: the view must stay above the tables

Not part of the toy. Needs what tools/hour.py needs.
"""
import argparse, pathlib, sys

WATCH = "addEventListener('pointerup', () => { window.azUp = window.trainProbe().az; }, true);"   # runs before the page's own handler
PAGE = pathlib.Path(__file__).resolve().parent.parent / 'index.html'
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']

def drag(pg, x0, x1, y, step, wait, hold=0):
    """Press at x0, move to x1 in moves of `step` pixels with `wait` ms between them, hold, let go. Returns the turn after the release."""
    pg.mouse.move(x0, y); pg.mouse.down(); x = x0
    while x != x1:
        x = min(x1, x + step) if x1 > x0 else max(x1, x - step); pg.mouse.move(x, y)
        if wait: pg.wait_for_timeout(wait)
    if hold: pg.wait_for_timeout(hold)
    pg.mouse.up(); pg.wait_for_timeout(1000)   # the page notes its angle at the release (see WATCH)
    return pg.evaluate('window.trainProbe().az - window.azUp')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0]); ap.add_argument('--chrome', default=None); a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=ARGS, **({'executable_path': a.chrome} if a.chrome else {})); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.add_init_script('window.trainNoDraw = true')   # nothing is drawn, so a computer without a graphics card keeps up with the mouse
        pg.goto(PAGE.as_uri()); pg.wait_for_function('window.trainProbe'); pg.evaluate(WATCH); pg.wait_for_timeout(500)
        pg.click('#reset', force=True); pg.wait_for_timeout(2500)   # out of Watch and into the overview; let the camera settle
        got = {'slow': drag(pg, 500, 620, 300, 3, 16), 'hold': drag(pg, 500, 800, 300, 30, 8, 250),
               'flick': drag(pg, 500, 800, 300, 30, 8), 'tap': drag(pg, 640, 640, 60, 1, 0)}
        pg.click('#reset', force=True); pg.wait_for_timeout(2500)   # the tap may have picked something; back to the overview
        pg.mouse.move(640, 600); pg.mouse.down()
        for y in range(600, 200, -10): pg.mouse.move(640, y)
        pg.mouse.up(); pg.wait_for_timeout(500); under = pg.evaluate('window.trainProbe().pol') > 1.5708
        b.close()
    bad = [k for k in ('slow', 'hold', 'tap') if abs(got[k]) > 1e-6] + (['flick'] if not .02 < abs(got["flick"]) < .6 else [])
    for k, v in got.items(): print('%-6s turned %+.4f rad after the release%s' % (k, v, '   <-- wrong' if k in bad else ''))
    print('top    camera %s the tables after dragging up%s' % ('under' if under else 'above', '   <-- wrong' if under else '')); bad += ['top'] * under
    if errors: print('page errors:', errors)
    sys.exit(1 if bad or errors else 0)
