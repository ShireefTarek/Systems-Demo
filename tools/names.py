"""Portfolio page: one tiny font per site name (only the letters it needs), so a phone downloads a few KB instead of 22 whole fonts.
Run after adding a site or changing a name: python3 tools/names.py"""
import re, os, html
from io import BytesIO
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; F = R + 'shared/fonts/'
css = open(R + 'shared/fonts.css').read() + re.search(r'<style>(.*?)</style>', open(R + 'index.html').read(), re.S)[1]
faces = []
for b in re.findall(r'@font-face\s*{([^}]*)}', css):
    g = lambda k: (re.search(k + r'\s*:\s*([^;]+)', b) or [0, ''])[1].strip()
    faces.append((g('font-family').strip('\'"'), g('font-weight') or '400', re.search(r'([\w-]+\.woff2)', g('src'))[1]))
def small(family, weight, text, out):
    need = {ord(c) for c in text}; best = None
    for fam, w, f in faces:
        if fam != family: continue
        r = [int(x) for x in w.split()]
        if not (r[0] <= weight <= r[-1]) and len([1 for a, *_ in faces if a == family]) > 2 and r[0] != weight: continue
        t = TTFont(F + f); have = len(need & set(t.getBestCmap()))
        if best is None or have > best[0]: best = (have, t, f)
    have, t, f = best
    if 'fvar' in t:
        ax = {a.axisTag: a for a in t['fvar'].axes}; pin = {k: a.defaultValue for k, a in ax.items()}
        if 'wght' in ax: pin['wght'] = min(max(weight, ax['wght'].minValue), ax['wght'].maxValue)
        t = instancer.instantiateVariableFont(t, pin)
    o = subset.Options(); o.layout_features = ['*']; o.flavor = 'woff2'; o.hinting = False; o.name_IDs = []; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=text + ' '); s.subset(t); t.flavor = 'woff2'; t.save(F + out)
    miss = ''.join(c for c in text if ord(c) in need and c != ' ' and ord(c) not in t.getBestCmap())
    print(f'{out:26}{os.path.getsize(F + out) / 1024:5.1f} KB  from {f}' + (f'  MISSING {miss!r}' if miss else ''))
page = open(R + 'index.html').read(); made = {}
def tile(m):
    slug, st, body = m[1], m[2], m[3]; fam = re.search(r"--f:'?([^;']+)'?", st)[1]; w = int(re.search(r'--w:(\d+)', st)[1])
    text = html.unescape(re.sub(r'<[^>]+>', '', re.search(r'<h2[^>]*>(.*?)</h2>', body, re.S)[1]))
    src = NAMES.setdefault(slug, fam) if not fam.startswith('n-') else NAMES[slug]
    small(src, w, text, f'n-{slug}.woff2'); made[slug] = w
    return m[0].replace(re.search(r"--f:[^;]+", st)[0], f'--f:n-{slug}', 1)
NAMES = dict(re.findall(r'([\w-]+)=([^,]+)', (re.search(r'/\* names: (.*?) \*/', page) or ['', ''])[1]))
page = re.sub(r'<a[^>]*?href="([a-z-]+)/" style="([^"]*)">(.*?)</a>', tile, page, flags=re.S)
head = ' '.join(html.unescape(re.sub(r'<[^>]+>', '', x)) for x in re.findall(r'<h1[^>]*>.*?</h1>|<footer id="talk"><h2>.*?</h2>', page, re.S))
small('Rakkas', 400, head + '٠١٢٣٤٥٦٧٨٩٪', 'n-head.woff2')
block = '/* names: ' + ','.join(f'{k}={v}' for k, v in NAMES.items()) + ' */' + ''.join(f'@font-face{{font-family:n-{k};src:url(shared/fonts/n-{k}.woff2) format("woff2");font-weight:{w};font-display:swap}}' for k, w in [*made.items(), ('head', 400)]) + '/* /names */'
page = re.sub(r'/\* names: .*?/\* /names \*/', lambda m: block, page, flags=re.S) if '/* names: ' in page else page.replace('<style>\n', '<style>\n' + block + '\n', 1)
open(R + 'index.html', 'w').write(page)
