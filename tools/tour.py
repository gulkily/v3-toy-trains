#!/usr/bin/env python3
"""Leave the highlights tour in every way there is, and check that the visitor's own hour comes back untouched.

Each case is played in two pages. In one the tour starts, runs for a while, and is left in the given way. The other
never sees the tour and presses the same control at the same moment of the hour. Then both play on, and everything
must be equal: trains, switches, snow, flowers, the evening, the seeded choices, what Watch is doing and the camera.

    python3 tools/tour.py                         # every control on the page, 12 seconds into the tour
    python3 tools/tour.py --at 600 --secs 100     # from ten minutes into the hour, left 100 seconds into the tour
    python3 tools/tour.py --only stop,end,reload --after 120
    python3 tools/tour.py --card fresh-tracks --secs 25   # the same for a greeting card: closed, played to its greeting, reloaded

The cases are 'stop', 'end' (the tour plays to its end), 'reload', and one for each control, found on the page, so a
new control is checked without a change here. During a card the controls are out of reach, so it has only the
first three; --summer plays them in a summer town, which the card has to give back as well. Not part of the toy. Needs Python, Playwright and Chrome or Chromium.
"""
import argparse, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from hour import INIT, PAGE

# runs in the page, after its own scripts
SCRIPT = """
window.tourCheck = {
  // every control but those that leave the tour running
  controls: () => [...document.querySelectorAll('button, input, .diag canvas')].map(e => e.id ? '#' + e.id : e.dataset.mode ? `[data-mode="${e.dataset.mode}"]` : e.dataset.park ? `[data-park="${e.dataset.park}"]` : e.closest('#switches') ? `#switches button:nth-of-type(${[...e.parentNode.querySelectorAll('button')].indexOf(e) + 1})` : e.closest('#rides') ? `#rides button:nth-of-type(${[...e.parentNode.children].indexOf(e) + 1})` : e.tagName === 'CANVAS' ? '.diag canvas' : '')
    .filter(s => s && !document.querySelector(s).closest('dialog, #card') && !document.querySelector(s).matches(TOUR_KEEPS)),
  play(secs) { for (let i = Math.round(secs * 60); i > 0; i--) stepAll(1 / 60, performance.now()); },
  // start the tour and let it run; 0 plays it to its end
  tour(secs, id) { if (id) { cardsBtn.click(); document.querySelector(`[data-card="${id}"]`).click(); this.play(2); cardBox.click(); } else tourBtn.click(); let n = 0; const scenes = []; while (touring() && n < (secs || 600) * 60 && !(id && !secs && cardBox.dataset.part === 'greeting')) { stepAll(1 / 60, performance.now()); n++; if (tour && scenes[scenes.length - 1] !== tour.scene.name) scenes.push(tour.scene.name); } return {secs: n / 60, scenes, on: touring()}; },
  // press a control as a visitor would: a slider is moved, a box is clicked, the map is tapped in the middle
  press(what) { const e = document.querySelector(what); if (e.type === 'range') { e.value = 60; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }
    else if (e.tagName === 'CANVAS') { const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', {bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2})); } else e.click(); },
  state() { const plain = o => o && JSON.parse(JSON.stringify(o, (k, v) => v && v.isObject3D ? v.uuid && 0 : k === 'who' ? v.name || v.map?.(w => w.name) : k === 'cars' ? 0 : v));
    return JSON.stringify({kept: snapshot(true), chanceAt, day, dusk, told, shown, touring: touring(), place: plain(place && {...place, view: 0}), shot: plain(shot), ball: ball && [ball.left, plain(ball).who], rest, lastUp, lastHigh, turn, quietFor, cut: [...lying.leftAt].reduce((a, b) => a * 31 + b * 1e3 | 0, 7), winterOn,
      boxes: [...document.querySelectorAll('input')].map(e => e.type === 'range' ? e.value : e.checked), rides: [...document.querySelectorAll('#rides button')].map(e => e.getAttribute('aria-pressed')), button: tourBtn.textContent, at: camera.position.toArray(), look: curLook.toArray(), fov: camera.fov,
      light: [sun, skyLight].map(l => [l.color.getHex(), l.intensity, l.position.toArray()]), air: [scene.fog.color.getHex(), floor.material.color.getHex(), sun.shadow.normalBias, scene.children.includes(dawnSky)], winter: [state.winter, winterBox.checked, winterThings.visible], card: [cardBox.hidden, document.body.classList.contains('carding'), cardList.open]}); }
};
"""

def parts(a, b, at=''):
    """Where two states differ, in a few words."""
    if a == b: return []
    if isinstance(a, dict) and isinstance(b, dict): return [d for k in a for d in parts(a[k], b.get(k), at + '.' + k)]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b): return [d for i, (x, y) in enumerate(zip(a, b)) for d in parts(x, y, '%s.%d' % (at, i))]
    return ['%s: %.40s / %.40s' % (at, a, b)]

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--at', type=float, default=30, help='seconds into the hour when the tour starts'); ap.add_argument('--secs', type=float, default=12, help='seconds into the tour when it is left')
    ap.add_argument('--after', type=float, default=60, help='seconds played afterwards, before comparing again'); ap.add_argument('--only', help='cases, with commas between')
    ap.add_argument('--card', help="a greeting card's id: check that instead of the tour"); ap.add_argument('--summer', action='store_true', help='a summer town')
    ap.add_argument('--size', default='1280x800'); ap.add_argument('--chrome', default=None, help='path to Chrome, if Playwright has no browser of its own')
    a = ap.parse_args(); w, h = map(int, a.size.split('x')); bad = 0
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'], **({'executable_path': a.chrome} if a.chrome else {}))
        def page():
            pg = b.new_context(viewport={'width': w, 'height': h}).new_page(); pg.on('pageerror', lambda e: print('Page error:', e))
            pg.add_init_script(INIT % json.dumps({'seed': None, 'uneven': False, 'draw': False, 'winter': not a.summer, 'off': None, 'layout': None}))
            return ready(pg, True)
        def ready(pg, new=False):
            pg.goto(PAGE.as_uri()) if new else pg.reload()
            pg.wait_for_function('window.trainProbe'); pg.evaluate(SCRIPT); return pg
        found = page(); cases = a.only.split(',') if a.only else ['stop', 'end', 'reload'] + ([] if a.card else found.evaluate('tourCheck.controls()')); found.context.close()
        for case in cases:
            mine, other = page(), page()
            for pg in (mine, other): pg.evaluate('s => tourCheck.play(s)', a.at)
            took = mine.evaluate('([s, card]) => tourCheck.tour(s, card)', [0 if case == 'end' else a.secs, a.card])
            if a.card and case != 'reload': mine.evaluate("document.getElementById('%s').click()" % ('cardBack' if case == 'end' else 'cardClose'))
            elif case == 'stop': mine.evaluate('tourBtn.click()')
            elif case == 'reload':
                other.evaluate('keepNow(true)')
                for pg in (mine, other): ready(pg)
            elif case != 'end':
                for pg in (mine, other): pg.evaluate('s => tourCheck.press(s)', case)
            out = []
            for secs in (0, a.after):
                for pg in (mine, other): pg.evaluate('s => tourCheck.play(s)', secs)
                x, y = (json.loads(pg.evaluate('tourCheck.state()')) for pg in (mine, other)); d = parts(x, y)
                out.append('same' if not d else '%d differences (%s)' % (len(d), '; '.join(d[:4]))); bad += bool(d or x['touring'])
            print('%-34s left after %5.1f s in %s: %s, %g s later %s' % (case, took['secs'], took['scenes'][-1], out[0], a.after, out[1]))
            for pg in (mine, other): pg.context.close()
        b.close()
    print('Everything came back.' if not bad else 'Not everything came back.'); sys.exit(1 if bad else 0)
