# Interactive pieces, captured element by element: menus, word band, connected drawing, footer lighting, copy tick.
import sys, os, io, base64, json
from playwright.sync_api import sync_playwright
from PIL import Image
base, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; 23090RA98G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
shots, errs = [], []
def snap(pg, name, sel=None, clip=None):
    p = f'{out}/{name}.png'
    if sel:
        pg.locator(sel).first.screenshot(path=p)
    else:
        pg.screenshot(path=p, clip=clip) if clip else pg.screenshot(path=p)
    shots.append(p)
def safe(f):
    try: f()
    except Exception as e: errs.append('STEP ' + str(e).split('\n')[0][:200])
def into(pg, sel, wait=900):
    pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(wait)
with sync_playwright() as p:
    b = p.chromium.launch()
    runs = [(1440, 'ar-EG', 'light', False), (1440, 'en-US', 'dark', False), (390, 'ar-EG', 'light', True), (390, 'en-US', 'dark', True)]
    for w, loc, cs, mob in runs:
        ctx = b.new_context(viewport={'width': w, 'height': 900 if not mob else 844}, device_scale_factor=1 if not mob else 2,
                            is_mobile=mob, has_touch=mob, user_agent=UA if mob else None, locale=loc, color_scheme=cs)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e, t=f'{w}{loc}{cs}': errs.append(t + ' ' + str(e)))
        pg.on('console', lambda m, t=f'{w}{loc}{cs}': errs.append(t + ' console ' + m.text) if m.type == 'error' else None)
        pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(1200)
        tag = f'{w}-{loc[:2]}-{cs}'
        pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(300)
        if not mob:
            safe(lambda: pg.hover('.mm-b >> nth=0')); safe(lambda: pg.wait_for_timeout(700)); safe(lambda: snap(pg, f'menu0-{tag}', clip={'x': 0, 'y': 0, 'width': w, 'height': 460}))
            safe(lambda: pg.hover('.mm-b >> nth=1')); safe(lambda: pg.wait_for_timeout(150)); safe(lambda: snap(pg, f'menu1mid-{tag}', clip={'x': 0, 'y': 0, 'width': w, 'height': 460}))
            safe(lambda: pg.wait_for_timeout(600)); safe(lambda: snap(pg, f'menu1-{tag}', clip={'x': 0, 'y': 0, 'width': w, 'height': 460}))
            safe(lambda: pg.mouse.move(5, 800)); safe(lambda: pg.wait_for_timeout(500))
            safe(lambda: pg.hover('.btn >> nth=0')); safe(lambda: pg.wait_for_timeout(300)); safe(lambda: snap(pg, f'btnhover-{tag}', clip={'x': 0, 'y': 0, 'width': w, 'height': 90}))
            safe(lambda: pg.mouse.move(5, 800))
        else:
            safe(lambda: pg.click('.mm-burger')); safe(lambda: pg.wait_for_timeout(600)); safe(lambda: snap(pg, f'burger-{tag}')); safe(lambda: pg.click('.mm-burger')); safe(lambda: pg.wait_for_timeout(300))
        safe(lambda: into(pg, '.lv', 900)); safe(lambda: pg.click('.lv-p >> nth=4')); safe(lambda: pg.click('.lv-p >> nth=4')); safe(lambda: pg.wait_for_timeout(500)); safe(lambda: snap(pg, f'live-{tag}', '.live'))
        safe(lambda: into(pg, '.ky', 900)); safe(lambda: pg.keyboard.press('F2')); safe(lambda: pg.wait_for_timeout(400)); safe(lambda: snap(pg, f'keys-{tag}', '.keys'))
        safe(lambda: pg.keyboard.press('Control+KeyK')); safe(lambda: pg.wait_for_timeout(300)); safe(lambda: pg.keyboard.type('ت' if loc.startswith('ar') else 're')); safe(lambda: pg.wait_for_timeout(300)); safe(lambda: snap(pg, f'keys2-{tag}', '.ky-scr'))
        safe(lambda: into(pg, '.gm', 2200)); safe(lambda: snap(pg, f'map-{tag}', '.gmap'))
        safe(lambda: into(pg, '.dv', 1500)); safe(lambda: snap(pg, f'dev-{tag}', '.devs'))
        safe(lambda: pg.click('.dv-seg button >> nth=2')); safe(lambda: pg.wait_for_timeout(1100)); safe(lambda: snap(pg, f'dev2-{tag}', '.dv-stage'))
        safe(lambda: into(pg, '.leds', 700)); safe(lambda: pg.click('.leds li >> nth=1')); safe(lambda: pg.wait_for_timeout(900)); safe(lambda: snap(pg, f'xp-{tag}')); safe(lambda: pg.keyboard.press('Escape')); safe(lambda: pg.wait_for_timeout(700))
        safe(lambda: into(pg, '.bn', 1200)); safe(lambda: snap(pg, f'band-{tag}', '.band'))
        safe(lambda: pg.click('.bn-next')); safe(lambda: pg.wait_for_timeout(1300)); safe(lambda: snap(pg, f'band2-{tag}', '.band'))
        safe(lambda: into(pg, '.lk', 2600)); safe(lambda: snap(pg, f'link-{tag}', '.link'))
        pg.evaluate("document.querySelector('.foot').scrollIntoView({block:'start'})"); pg.wait_for_timeout(700)
        for k in ():
            safe(lambda: snap(pg, f'foot{k}-{tag}'))
            safe(lambda: pg.click('.lamp')); safe(lambda: pg.wait_for_timeout(500))
        safe(lambda: pg.click('.cp >> nth=0')); safe(lambda: pg.wait_for_timeout(500)); safe(lambda: snap(pg, f'copy-{tag}', '.mails'))
        r = pg.evaluate("({W:document.documentElement.clientWidth, sw:document.documentElement.scrollWidth, light:document.querySelector('.foot').getAttribute('data-light')})")
        r['tag'] = tag; print(json.dumps(r))
        ctx.close()
    b.close()
print('ERRORS', json.dumps(errs[:30], ensure_ascii=False))
for f in shots:
    im = Image.open(f).convert('RGB'); tw = min(900, im.width)
    if im.width < 1000: tw = 390
    im = im.resize((tw, int(im.height * tw / im.width)))
    for i, y in enumerate(range(0, im.height, 1200)):
        part = im.crop((0, y, tw, min(im.height, y + 1200))); buf = io.BytesIO(); part.save(buf, 'JPEG', quality=62)
        print('IMG', os.path.basename(f)[:-4] + f'-{i:02d}', base64.b64encode(buf.getvalue()).decode())
