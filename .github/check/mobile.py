import json, sys, os, time
from playwright.sync_api import sync_playwright
base, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
UA = 'Mozilla/5.0 (Linux; Android 14; 23090RA98G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
FIND = """() => {const W=document.documentElement.clientWidth;const bad=[];
document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)){
 let p=e.parentElement,clipped=false;while(p&&p!==document.body){const s=getComputedStyle(p);if(s.overflowX!=='visible'){const pr=p.getBoundingClientRect();if(pr.right<=W+1&&pr.left>=-1){clipped=true;break}}p=p.parentElement}
 if(!clipped)bad.push((e.tagName+'.'+(e.className&&e.className.baseVal===undefined?e.className:'')).slice(0,60)+' L'+Math.round(r.left)+' R'+Math.round(r.right))}});
return {W, sw:document.documentElement.scrollWidth, bw:document.body.scrollWidth, url:location.pathname, lang:document.documentElement.lang, theme:document.documentElement.getAttribute('data-theme')||'light', bad:bad.slice(0,25)}}"""
def walk(pg):
    h = pg.evaluate('document.documentElement.scrollHeight')
    y = 0
    while y < h:
        pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(160); y += 500
        h = pg.evaluate('document.documentElement.scrollHeight')
    pg.wait_for_timeout(900); pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(700)
rep = []
with sync_playwright() as p:
    b = p.chromium.launch()
    runs = []
    for w in (360, 390, 412, 430):
        for loc in ('ar-EG', 'en-US'):
            for cs in ('light', 'dark'):
                runs.append((w, loc, cs, True))
    for w in (768, 1280, 1440):
        for loc in ('ar-EG', 'en-US'):
            runs.append((w, loc, 'light', False))
    runs.append((1280, 'ar-EG', 'dark', False))
    for w, loc, cs, mob in runs:
        ctx = b.new_context(viewport={'width': w, 'height': 860 if mob else 900}, device_scale_factor=2 if mob else 1,
                            is_mobile=mob, has_touch=mob, user_agent=UA if mob else None, locale=loc, color_scheme=cs)
        pg = ctx.new_page()
        pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(1200)
        walk(pg)
        r = pg.evaluate(FIND); r.update(w=w, loc=loc, cs=cs)
        if w == 412 and cs == 'light':
            r['dl'] = pg.evaluate("[...document.querySelectorAll('[data-dl]')].map(a=>a.getAttribute('data-dl')+' '+a.href.split('/').pop()).filter((v,i,x)=>x.indexOf(v)===i).concat([...document.querySelectorAll('.dl-meta,.wd-meta')].map(e=>e.textContent.trim()))")
        rep.append(r)
        if mob:
            pg.screenshot(path=f'{out}/top-{w}-{loc[:2]}-{cs}.png')
        shot = (w == 412 and mob) or (w == 360 and cs == 'light') or not mob
        if shot:
            pg.screenshot(path=f'{out}/{w}-{loc[:2]}-{cs}.png', full_page=True)
        if w == 412 and cs == 'light':
            r['nav'] = pg.evaluate("[...document.querySelectorAll('.nav > *')].map(e=>{const b=e.getBoundingClientRect();return e.className+' '+Math.round(b.left)+'-'+Math.round(b.right)+' '+getComputedStyle(e).display})")
        ctx.close()
    json.dump(rep, open(f'{out}/report.json', 'w'), ensure_ascii=False, indent=1)
    for r in rep: print(json.dumps(r, ensure_ascii=False)[:900])
    # manual choice is remembered
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, is_mobile=True, has_touch=True, user_agent=UA, locale='ar-EG', color_scheme='light')
    pg = ctx.new_page(); pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(800)
    pg.evaluate("document.querySelector('.lng').click()"); pg.wait_for_load_state('load'); pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('.thm').click()"); pg.wait_for_timeout(600)
    pg.goto(base + '/', wait_until='load'); pg.wait_for_timeout(800)
    rep.append({'test': 'manual pick then reopen', 'url': pg.evaluate('location.pathname'), 'lang': pg.evaluate('document.documentElement.lang'), 'theme': pg.evaluate("document.documentElement.getAttribute('data-theme')||'light'")})
    ctx.close(); b.close()
print(json.dumps(rep[-1], ensure_ascii=False))
# pictures go into the log as small JPEG slices, since the run's files cannot be fetched from outside
import base64, io, glob
from PIL import Image
for f in sorted(glob.glob(f'{out}/*.png')):
    im = Image.open(f).convert('RGB'); tw = 360 if im.width < 1000 else 900
    im = im.resize((tw, int(im.height * tw / im.width)))
    step = 1400 if tw == 360 else 1100
    for i, y in enumerate(range(0, im.height, step)):
        part = im.crop((0, y, tw, min(im.height, y + step))); buf = io.BytesIO(); part.save(buf, 'JPEG', quality=58)
        print('IMG', os.path.basename(f)[:-4] + f'-{i:02d}', base64.b64encode(buf.getvalue()).decode())
