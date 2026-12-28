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
        def phone():
            pg.click('.dv-seg button >> nth=2'); pg.wait_for_timeout(1100)
            pg.locator('.phn-btn.up').dispatch_event('pointerdown'); pg.locator('.phn-btn.up').dispatch_event('pointerdown'); pg.wait_for_timeout(300)
            snap(pg, f'dev2-{tag}', '.dv-stage')
        safe(phone)
        def lap():
            pg.click('.dv-seg button >> nth=1'); pg.wait_for_timeout(1100)
            pg.locator('.lap-keys button >> nth=20').dispatch_event('pointerdown'); pg.wait_for_timeout(40); snap(pg, f'dev3-{tag}', '.dv-stage')
        safe(lap)
        def leds():
            into(pg, '.leds', 700)
            if not mob: pg.hover('.leds li >> nth=2'); pg.wait_for_timeout(700); snap(pg, f'ledhover-{tag}', '.leds')
            pg.click('.leds li >> nth=2'); pg.wait_for_timeout(200)
            if mob: pg.click('.leds li >> nth=2')
            pg.wait_for_timeout(800); snap(pg, f'lbx-{tag}'); pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
        safe(leds)
        def wd():
            into(pg, '.wdp', 700); pg.click('.wdp >> nth=3'); pg.wait_for_timeout(1400); snap(pg, f'wdp-{tag}'); pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
        safe(wd)
        def band():
            into(pg, '.bn', 1200); snap(pg, f'band-{tag}', '.band')
            st = pg.locator('.bn-stage').bounding_box(); cx = st['x'] + st['width'] / 2; cy = st['y'] + st['height'] / 2
            get = "(()=>{const s=[...document.querySelectorAll('.bn-s')].find(e=>e.getAttribute('aria-hidden')==='false');return s.getBoundingClientRect().left})()"
            x0 = pg.evaluate(get)
            pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx + 60, cy, steps=4); pg.mouse.move(cx + 140, cy, steps=6); pg.wait_for_timeout(100)
            x1 = pg.evaluate(get); errs.append(f'{tag} DRAG finger +140px -> slide moved {x1 - x0:+.0f}px')
            pg.mouse.up(); pg.wait_for_timeout(1200); snap(pg, f'band2-{tag}', '.band')
        safe(band)
        def bento():
            into(pg, '.bt', 1500)
            if not mob: pg.hover('.bt-t >> nth=4')
            else: pg.click('.bt-t >> nth=4')
            pg.wait_for_timeout(500); snap(pg, f'link-{tag}', '.link')
            errs.append(tag+' BTLINE '+json.dumps(pg.evaluate("(()=>{const l=document.querySelector('.bt-line');const r=l.getBoundingClientRect();const cs=getComputedStyle(l);return [l.textContent.slice(0,40),Math.round(r.width),Math.round(r.height),cs.opacity,cs.color,cs.display]})()"),ensure_ascii=False))
        safe(bento)
        def batch():
            into(pg, '.rig', 700); pg.click('.rig .go'); pg.wait_for_timeout(4000); snap(pg, f'batch-{tag}', '.rig')
        safe(batch)
        def price():
            into(pg, '.pk', 2600); errs.append(tag+' PRICE '+json.dumps(pg.evaluate("(()=>{const c=document.querySelector('.pk');const cols=[...c.querySelectorAll('.od-col')].map(x=>x.style.transform+'|'+getComputedStyle(x).transform);const r=c.getBoundingClientRect();return [c.className,cols.join(' ; '),Math.round(r.top),Math.round(r.height),innerHeight]})()"))); snap(pg, f'price-{tag}', '#pricing' if pg.locator('#pricing').count() else '.tog')
        safe(price)
        def vers():
            into(pg, '.ver', 700); snap(pg, f'vers-{tag}', '#versions' if pg.locator('#versions').count() else '.ver')
        safe(vers)
        def top():
            pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(600); snap(pg, f'top-{tag}', clip={'x': 0, 'y': 0, 'width': w, 'height': 844 if mob else 900})
        safe(top)
        pg.evaluate("document.querySelector('.foot').scrollIntoView({block:'start'})"); pg.wait_for_timeout(700)
        safe(lambda: snap(pg, f'foot-{tag}', '.foot'))
        r = pg.evaluate("({W:document.documentElement.clientWidth, sw:document.documentElement.scrollWidth})")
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
