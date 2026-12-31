#!/usr/bin/env python3
"""Take pictures of the train set at fixed moments, and compare two sets of them point by point.

The page moves in fixed steps from one seed (see tools/hour.py), so the same moment gives the same
picture every time. That makes a picture a check: change the code without changing the town, and
every picture must come out as the same file.

    python3 tools/stills.py before/                      # this folder's page, computer-sized window
    python3 tools/stills.py after/ --compare before/     # also say which pictures differ
    python3 tools/stills.py out/ --size 390x844 --page ../other/index.html

The pictures are: the first hour at 4 seconds and at minutes 1, 12, 28 and 58, as Watch shows it,
then every view the view arrows step through, each after 8 seconds in it. Only the 3D picture is
taken, not the panels over it. Each folder gets a list, stills.json, with one fingerprint a picture.

Drawing a frame takes about a third of a second without a graphics card, so the layout is played
without drawing and only the frame of each picture is drawn. Not part of the toy. Needs Python,
Playwright and Chrome or Chromium; counting the points that differ also needs Pillow.
"""
import argparse, base64, hashlib, importlib.util, io, json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
MOMENTS = [('opening', 4), ('minute_01', 60), ('minute_12', 12 * 60), ('minute_28', 28 * 60), ('minute_58', 58 * 60)]   # name, seconds on the clock
VIEW_SECS = 8   # long enough for the flight into a view to end
FLAGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

# runs in the page before its own script. The page draws every frame; this lets a frame through only when
# trainDraw is set, without the page knowing. It works by handing the page a renderer whose render() asks first.
GATE = """
(() => {
  window.trainDraw = false;
  let three;
  Object.defineProperty(window, 'THREE', {configurable: true, get: () => three, set: lib => {
    three = lib;
    let Real;
    const Gated = function (options) {
      const renderer = new Real(options), render = renderer.render;
      renderer.render = function () { if (window.trainDraw) render.apply(renderer, arguments); };
      return renderer;
    };
    Object.defineProperty(lib, 'WebGLRenderer', {configurable: true, enumerable: true, get: () => Real && Gated, set: r => { Real = r; }});
  }});
  // play without drawing, then draw one frame and hand back the picture. The canvas holds a picture only right after a draw
  window.stillAfter = secs => {
    if (secs > 0) window.hourRun(secs);
    window.trainDraw = true; window.hourRun(.02); window.trainDraw = false;
    return document.querySelector('#stage canvas').toDataURL('image/png');
  };
})();
"""


def hour_tool():
    """tools/hour.py as a module: its INIT gives the page its frame times and hourRun."""
    spec = importlib.util.spec_from_file_location('hour', HERE / 'hour.py')
    hour = importlib.util.module_from_spec(spec); spec.loader.exec_module(hour)
    return hour


def open_page(browser, page_file, size, hour, winter=False):
    width, height = (int(n) for n in size.split('x'))
    page = browser.new_page(viewport={'width': width, 'height': height})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(GATE)
    page.add_init_script(hour.INIT % json.dumps({'seed': None, 'uneven': False, 'draw': True, 'winter': winter, 'layout': None}))
    page.goto(page_file.as_uri()); page.wait_for_function('window.trainProbe')
    return page, errors


def save(folder, name, data_url, prints):
    png = base64.b64decode(data_url.split(',')[1])
    (folder / (name + '.png')).write_bytes(png)
    prints[name] = hashlib.sha1(png).hexdigest()[:12]
    print(f'  {name}  {prints[name]}', flush=True)


def take(args):
    from playwright.sync_api import sync_playwright
    hour = hour_tool()
    page_file = pathlib.Path(args.page).resolve()
    folder = pathlib.Path(args.out); folder.mkdir(parents=True, exist_ok=True)
    prints, errors = {}, []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chrome, args=FLAGS)

        # the first hour, left alone in Watch
        page, errs = open_page(browser, page_file, args.size, hour, args.winter); errors += errs
        clock = 0
        for name, at in MOMENTS:
            if at > args.minutes * 60: break
            save(folder, name, page.evaluate('s => window.stillAfter(s)', at - clock), prints)
            clock = page.evaluate('window.trainProbe().clock')
        page.close()

        # every view, from a fresh start
        if not args.no_views:
            page, errs = open_page(browser, page_file, args.size, hour, args.winter); errors += errs
            page.evaluate('window.hourRun(30)')
            first = page.evaluate("document.getElementById('vName').textContent")
            for n in range(60):
                name = page.evaluate("document.getElementById('vName').textContent")
                if n and name == first: break
                slug = ''.join(c if c.isalnum() else '_' for c in name.lower()).strip('_')
                save(folder, f'view_{n:02d}_{slug}', page.evaluate('s => window.stillAfter(s)', VIEW_SECS), prints)
                page.evaluate("document.getElementById('vNext').click()")
            page.close()
        browser.close()
    (folder / 'stills.json').write_text(json.dumps({'size': args.size, 'page': str(page_file), 'stills': prints}, indent=1) + '\n')
    for e in errors: print('page error:', e)
    return prints, errors


def points_apart(a, b):
    """How many points of two pictures differ, or None without Pillow."""
    try:
        from PIL import Image, ImageChops
    except ImportError:
        return None
    one, two = Image.open(io.BytesIO(a)).convert('RGB'), Image.open(io.BytesIO(b)).convert('RGB')
    if one.size != two.size: return one.size[0] * one.size[1]
    return sum(1 for p in ImageChops.difference(one, two).getdata() if p != (0, 0, 0))


def compare(folder, other, prints):
    theirs = json.loads((other / 'stills.json').read_text())['stills']
    apart = 0
    for name in sorted(set(prints) | set(theirs)):
        if name not in prints or name not in theirs:
            print(f'only in {"the other folder" if name in theirs else "this folder"}: {name}'); apart += 1
        elif prints[name] != theirs[name]:
            n = points_apart((folder / (name + '.png')).read_bytes(), (other / (name + '.png')).read_bytes())
            print(f'differs: {name}' + ('' if n is None else f', {n} points')); apart += 1
    print(f'{len(prints)} pictures, {apart} differ from {other}.' if apart else f'All {len(prints)} pictures are the same files as in {other}.')
    return apart


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('out', help='folder for the pictures')
    ap.add_argument('--size', default='1280x800')
    ap.add_argument('--page', default=str(HERE.parent / 'index.html'), help='another index.html than this folder\'s')
    ap.add_argument('--minutes', type=int, default=60, help='leave out the moments after this many minutes')
    ap.add_argument('--no-views', action='store_true', help='only the moments of the first hour')
    ap.add_argument('--winter', action='store_true', help='the town in winter (otherwise summer, whatever the calendar says)')
    ap.add_argument('--compare', help='an earlier folder to compare with')
    ap.add_argument('--chrome', default=None, help='path to Chrome, if Playwright has no browser of its own')
    args = ap.parse_args()
    prints, errors = take(args)
    apart = compare(pathlib.Path(args.out), pathlib.Path(args.compare), prints) if args.compare else 0
    sys.exit(1 if apart or errors else 0)


if __name__ == '__main__':
    main()
