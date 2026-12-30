# Hand-cut paper: letters from the site's own typeface, shapes drawn here. Writes mistral/paper.js, the student posters and the icon.
import json, math, random, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib.removeOverlaps import removeOverlaps  # needs skia-pathops
from fontTools.pens.recordingPen import DecomposingRecordingPen
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = R + '/mistral/'
C = dict(bleu='#1D49D6', citron='#FFC926', corail='#F4452F', pin='#0B7C55', rose='#F9A9C7', ciel='#9AD0F5', encre='#14183B', papier='#FFFFFF')
def face(wdth):
    f = instantiateVariableFont(TTFont(os.path.dirname(os.path.abspath(__file__)) + '/bricolage-full.woff2'), {'wght': 800, 'opsz': 60, 'wdth': wdth}); removeOverlaps(f, ignoreErrors=True); return f
F, NARROW = face(100), face(75)
GS, CMAP, HMTX, UPM = F.getGlyphSet(), F.getBestCmap(), F['hmtx'], F['head'].unitsPerEm

def rings(ch, n=10, GS=GS):
    """glyph outline flattened to closed rings, y down, 1000 units per em"""
    pen = DecomposingRecordingPen(GS); GS[CMAP[ord(ch)]].draw(pen); out, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                for k in range(1, n + 1): t = k / n; cur.append(tuple((1 - t) ** 2 * p0[j] + 2 * t * (1 - t) * c[j] + t * t * e[j] for j in (0, 1)))
                p0 = e
        elif op == 'curveTo':
            p0 = cur[-1]; b, c, e = a
            for k in range(1, n + 1): t = k / n; cur.append(tuple((1 - t) ** 3 * p0[j] + 3 * t * (1 - t) ** 2 * b[j] + 3 * t * t * (1 - t) * c[j] + t ** 3 * e[j] for j in (0, 1)))
        elif op in ('closePath', 'endPath') and cur: out.append(cur); cur = []
    k = 1000 / UPM
    return [[(x * k, -y * k) for x, y in r] for r in out]

def simplify(p, tol):
    """Douglas-Peucker on a closed ring: few straight snips, like scissors"""
    def dp(a):
        if len(a) < 3: return a
        (x0, y0), (x1, y1) = a[0], a[-1]; L = math.hypot(x1 - x0, y1 - y0) or 1e-9; best, at = 0, 0
        for i in range(1, len(a) - 1):
            d = abs((x1 - x0) * (a[i][1] - y0) - (y1 - y0) * (a[i][0] - x0)) / L if L > 1e-6 else math.hypot(a[i][0] - x0, a[i][1] - y0)
            if d > best: best, at = d, i
        return dp(a[:at + 1])[:-1] + dp(a[at:]) if best > tol else [a[0], a[-1]]
    if p[0] == p[-1]: p = p[:-1]
    far = max(range(len(p)), key=lambda i: math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]))
    return dp(p[:far + 1])[:-1] + dp(p[far:] + [p[0]])[:-1]

def smooth(p, n=8):
    out = []; N = len(p)
    for i in range(N):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % N], p[(i + 2) % N]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out

rnd = random.Random(13)
def snip(p, tol, jit): return [(round(x + rnd.uniform(-jit, jit), 1), round(y + rnd.uniform(-jit, jit), 1)) for x, y in simplify(p, tol)]
def circ(x, y, r, n=9): return [(x + r * math.cos(i * 2 * math.pi / n + .3) * rnd.uniform(.94, 1.06), y + r * math.sin(i * 2 * math.pi / n + .3) * rnd.uniform(.94, 1.06)) for i in range(n)]

LET = {}
for ch in 'MISTRAL':
    rs = [snip(r, 11, 5) for r in rings(ch, 10, NARROW.getGlyphSet())]; x0 = min(x for r in rs for x, _ in r); x1 = max(x for r in rs for x, _ in r); y0 = min(y for r in rs for _, y in r); y1 = max(y for r in rs for _, y in r)
    LET[ch] = dict(w=round(x1 - x0), h=round(y1 - y0), r=[[(round(x - x0), round(y - y0)) for x, y in r] for r in rs])

def gull(f):  # f: wing beat, -1 up .. 1 down
    u = 16 + 30 * (f + 1) / 2
    return snip(smooth([(2, u + 14), (17, u), (34, 26 + 8 * f), (46, 40), (58, 24 + 8 * f), (76, u - 8), (98, u + 2), (84, u + 12), (70, 40 + 5 * f), (62, 55), (71, 72), (55, 66), (42, 62), (27, 46 + 6 * f), (18, u + 13)]), 1.1, .3)
def sun(n=13):
    p = []
    for i in range(n): a = i * 2 * math.pi / n; p += [(50 + 27 * math.cos(a), 50 + 27 * math.sin(a)), (50 + rnd.uniform(41, 49) * math.cos(a + math.pi / n), 50 + rnd.uniform(41, 49) * math.sin(a + math.pi / n))]
    return [(round(x, 1), round(y, 1)) for x, y in p]
SH = dict(
    gull=[gull(-.4)],
    stairs=[[(3, 97), (4, 77), (24, 79), (23, 59), (43, 61), (44, 41), (63, 42), (62, 23), (82, 24), (83, 4), (98, 5), (97, 98)], [(62, 98), (61, 74), (65, 65), (72, 61), (79, 65), (83, 73), (84, 98)]],
    shirt=[snip(smooth([(37, 6), (50, 17), (63, 6), (76, 10), (93, 22), (99, 44), (88, 55), (76, 47), (73, 60), (77, 78), (82, 96), (50, 93), (18, 96), (23, 78), (27, 60), (24, 47), (12, 55), (1, 44), (7, 22), (24, 10)]), 1.2, .4)],
    eye=[snip(smooth([(1, 51), (22, 26), (50, 15), (78, 25), (99, 49), (78, 75), (50, 85), (22, 75)]), 1.2, .3), circ(50, 50, 24, 11)],
    pupil=[circ(50, 50, 12, 9)],
    sardine=[snip(smooth([(1, 51), (17, 35), (45, 27), (70, 38), (84, 47), (98, 28), (93, 50), (99, 72), (84, 55), (68, 65), (44, 73), (17, 67)]), 1.1, .3), circ(15, 48, 2.6, 6), [(27, 37), (31, 50), (27, 65), (29, 64), (34, 50), (29, 37)]],
    sun=[sun()],
    wave=[snip(smooth([(0, 98), (2, 62), (14, 34), (34, 16), (56, 14), (70, 26), (72, 42), (62, 50), (54, 44), (57, 34), (46, 32), (38, 46), (42, 64), (60, 74), (80, 70), (98, 58), (99, 98)]), 1.2, .3)],
    boat=[[(46, 4), (49, 70), (8, 72)], [(54, 14), (90, 70), (55, 71)], [(3, 77), (97, 76), (82, 96), (19, 97)]],
    lemon=[snip(smooth([(3, 50), (13, 40), (24, 22), (50, 12), (76, 22), (88, 40), (98, 48), (89, 60), (76, 80), (50, 88), (24, 79), (12, 61)]), 1.2, .4)],
    pine=[snip(smooth([(2, 44), (6, 28), (20, 26), (28, 10), (48, 8), (58, 14), (74, 8), (88, 22), (97, 36), (92, 50), (72, 52), (50, 48), (26, 54), (10, 54)]), 1.2, .4), [(45, 47), (56, 47), (57, 98), (43, 98)]],
)
for k, v in SH.items(): SH[k] = [[(round(x, 1), round(y, 1)) for x, y in r] for r in v]
FLY = [gull(f) for f in (-1, -.55, 0, .5, .95, .4, -.15, -.7)]

def path(rs, s=1, dx=0, dy=0, rot=0, sy=None):
    sy = s if sy is None else sy; c, n = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    def f(x, y): x, y = x * s, y * sy; return f'{x * c - y * n + dx:.1f} {x * n + y * c + dy:.1f}'
    return ''.join('M' + 'L'.join(f(*q) for q in r) + 'Z' for r in rs)
def text(t, size, x, y, cut=0, track=0, anchor='start'):
    """text as outlines, so posters need no font"""
    k = size / 1000; adv = lambda c: HMTX[CMAP[ord(c)]][0] * 1000 / UPM + track; W = sum(adv(c) for c in t) * k
    if anchor == 'middle': x -= W / 2
    if anchor == 'end': x -= W
    d = ''
    for c in t:
        if c != ' ':
            rs = rings(c, 6); rs = [snip(r, cut, cut * .4) for r in rs] if cut else [[(round(a, 1), round(b, 1)) for a, b in simplify(r, 1.5)] for r in rs]; d += path(rs, k, x, y)
        x += adv(c) * k
    return d
def P(c, d): return f'<path fill="{C.get(c, c)}" fill-rule="evenodd" d="{d}"/>'
def poster(name, bg, body, style=''):
    open(f'{OUT}assets/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200">{style}<rect width="900" height="1200" fill="{C[bg]}"/>{body}</svg>')

if __name__ == '__main__':
    open(OUT + 'paper.js', 'w').write('// cut paper: letters and shapes, made by tools/mistral/paper.py\nwindow.MP=' + json.dumps(dict(c=C, L=LET, S=SH), separators=(',', ':')) + ';\n')
    b = ''  # 1. sardines: one swims the other way
    for i in range(9):
        y = 40 + i * 92; x = -90 + (i % 2) * 90
        for j in range(4):
            odd = i == 5 and j == 1; q = SH['sardine']; q = [[(100 - a, c) for a, c in r] for r in q] if odd else q; b += P('corail' if odd else 'ciel', path(q, 2.6, x + j * 280, y, rnd.uniform(-3, 3), 1.25))
    b += P('papier', text('La sardine', 158, 48, 1010, 7) + text('Fête du Vieux-Port, 14 mai', 52, 52, 1098))
    poster('affiche-sardine', 'bleu', b)
    b = P('corail', path(SH['sun'], 9.2, -10, -120, 8)) + P('citron', path(SH['sun'], 5.6, 172, 62, -9)); L = [(30, 900), (150, 640), (205, 760), (290, 560), (350, 740), (455, 500), (520, 720), (610, 570), (660, 760), (760, 610), (872, 905), (800, 1030), (480, 1046), (110, 1030)]
    b += P('encre', path([snip(L, 1, 6)])) + P('papier', text('Bal des', 100, 450, 852, 7, 0, 'middle') + text('pompiers', 128, 450, 945, 7, 0, 'middle')) + P('encre', text('13 juillet, caserne du Port', 54, 450, 1108, 0, 0, 'middle'))
    poster('affiche-bal', 'rose', b)
    b = ''  # 3. wind
    for i in range(34):
        a, r = rnd.uniform(0, 1), rnd.uniform(0, 1); x, y = 40 + a * 860, 40 + r * 800; s = 24 + 120 * a * (1 - abs(r - .5)); rot = -18 + 60 * a * (r - .5) + rnd.uniform(-8, 8)
        if y > 600 and x < 620: continue  # keep the number clean
        b += P(['bleu', 'papier', 'corail', 'bleu', 'pin'][i % 5], path([[(0, 0), (1, .28), (.06, .52)]], s * 1.7, x - s, y, rot))
    b += P('encre', text('110', 420, 20, 1010, 9, -20) + text('km/h, exposition d’affiches', 56, 48, 1118))
    poster('affiche-vent', 'citron', b)
    b = P('citron', path(SH['lemon'], 6.6, 110, 560, -22)) + P('papier', text('Citron', 236, 40, 250, 8, -10) + text('pressé', 236, 40, 455, 8, -10)) + P('citron', text('Revue de typographie, n° 7', 58, 48, 1118))
    poster('affiche-citron', 'pin', b)
    n = len(FLY); fr = ''.join(f'<path class="f" style="animation-delay:{-(n - i) * .1:.1f}s" d="{path([w], 6.6, 110, 330)}"/>' for i, w in enumerate(FLY))
    poster('vol', 'ciel', P('papier', path([snip(smooth([(60, 1010), (170, 930), (300, 960), (420, 890), (560, 950), (700, 920), (840, 1000), (700, 1050), (420, 1060), (180, 1060)]), 6, 2)])) + f'<g fill="{C["corail"]}">{fr}</g>', f'<style>.f{{opacity:0;animation:f {n * .1:.1f}s infinite step-end}}@keyframes f{{0%{{opacity:1}}{100 / n:.2f}%{{opacity:0}}}}@media(prefers-reduced-motion:reduce){{.f{{animation:none}}.f:first-child{{opacity:1}}}}</style>')
    M = LET['M']; open(OUT + 'assets/icon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="{C["bleu"]}"/>{P("citron", path(M["r"], 46 / M["w"], 9, 32 - M["h"] * 23 / M["w"]))}</svg>')
    print({k: sum(map(len, v['r'])) for k, v in LET.items()}, os.path.getsize(OUT + 'paper.js'))
