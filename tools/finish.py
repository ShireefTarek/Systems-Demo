"""Last step for the page generators: a phone-size copy of every big picture, and the tags WhatsApp and Facebook read for the link preview."""
import os, re
from PIL import Image
BASE = 'https://shireeftarek.github.io/Systems-Demo/'
SMALL = 960   # wide enough for a phone screen

def small(folder, name):
    src = os.path.join(folder, 'assets', name + '.webp'); out = os.path.join(folder, 'assets', name + '-m.webp'); im = Image.open(src)
    if im.width <= SMALL + 100: return None
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(src):
        im.resize((SMALL, round(im.height * SMALL / im.width)), Image.LANCZOS).save(out, quality=74, method=6)
    return im.width

def pictures(html, folder, sizes='(max-width:760px) 80vw,100vw'):
    def one(m):
        w = small(folder, m[1]); return m[0] if not w else f'src="assets/{m[1]}.webp" srcset="assets/{m[1]}-m.webp {SMALL}w,assets/{m[1]}.webp {w}w" sizes="{sizes}"'
    return re.sub(r'(?<=<img )src="assets/([a-z0-9-]+)\.webp"', one, html)

def share(html, site, page, title, desc):
    q = lambda s: s.replace('"', '&quot;'); u = BASE + site + '/' + ('' if page == 'index' else page + '.html')
    tags = f'<meta property="og:type" content="website"><meta property="og:title" content="{q(title)}"><meta property="og:description" content="{q(desc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{BASE}shared/shots/{site}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
    return html.replace('<meta name="theme-color"', tags + '<meta name="theme-color"', 1)

def finish(html, folder, site, page, title):
    d = re.search(r'<meta name="description" content="([^"]*)"', html)[1]
    return pictures(share(html, site, page, title, d), folder)
