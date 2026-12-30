"""Splits the hero photo into layers so the water can move: hands without drops, drops alone, and a flow map.
usage: python3 water.py photo.jpg   (photo: hands under water on black, by mrjn Photography, Unsplash)"""
import sys, os, numpy as np, cv2
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../kofoof/assets/')
W, H = 1200, 1800; im = cv2.resize(cv2.imread(sys.argv[1]), (W, H), interpolation=cv2.INTER_AREA)
STREAMS = [[(.658, -.02, .05), (.625, .14, .046), (.585, .28, .042), (.553, .4, .037), (.52, .545, .034)], [(.215, .70, .032), (.2, .82, .03), (.13, .9, .032), (.05, 1.02, .036)], [(.272, .73, .022), (.268, .87, .02), (.262, 1.02, .022)], [(.435, .745, .03), (.38, .84, .032), (.335, .93, .03), (.315, 1.02, .03)], [(.455, .78, .02), (.462, .87, .022), (.455, .95, .03), (.46, 1.02, .03)], [(.525, .755, .035), (.55, .84, .042), (.62, .92, .042), (.67, 1.02, .042)], [(.635, .655, .024), (.65, .76, .03), (.668, .88, .032), (.72, .95, .036), (.77, 1.02, .036)]]
HANDS = [(.12, .55), (.16, .45), (.21, .4), (.3, .395), (.4, .435), (.48, .465), (.56, .45), (.62, .4), (.72, .375), (.83, .37), (.9, .405), (.925, .5), (.9, .62), (.83, .67), (.72, .71), (.68, .72), (.6, .752), (.52, .765), (.44, .765), (.4, .735), (.28, .745), (.2, .7), (.15, .69), (.125, .6)]
# flow map, small
w, h = 240, 360; yy, xx = np.mgrid[0:h, 0:w]; X, Y = (xx + .5) / w, (yy + .5) / h; best = np.full((h, w), 9.); fx = np.zeros((h, w)); fy = np.ones((h, w)); mask = np.zeros((h, w))
for s in STREAMS:
    for (x0, y0, r0), (x1, y1, r1) in zip(s, s[1:]):
        ax, ay, bx, by = x0, y0 * 1.5, x1, y1 * 1.5; dx, dy = bx - ax, by - ay; L = np.hypot(dx, dy); t = np.clip(((X - ax) * dx + (Y * 1.5 - ay) * dy) / L ** 2, 0, 1); d = np.hypot(X - ax - t * dx, Y * 1.5 - ay - t * dy); r = r0 + (r1 - r0) * t; q = d / r
        m = q < best; best[m] = q[m]; fx[m] = dx / L; fy[m] = dy / L
        mask = np.maximum(mask, np.clip((1.25 - q) / .45, 0, 1))
fade = np.clip((.545 - Y) / .03, 0, 1) + np.clip((Y - .665) / .05, 0, 1); mask *= np.clip(fade, 0, 1); fx, fy = cv2.GaussianBlur(fx, (0, 0), 3), cv2.GaussianBlur(fy, (0, 0), 3)
hand = np.zeros((h, w), np.uint8); cv2.fillPoly(hand, [np.int32([(a * w, b * h) for a, b in HANDS])], 255)
flow = np.dstack([mask * 255, fy * 127 + 128, fx * 127 + 128]).clip(0, 255).astype(np.uint8); cv2.imwrite(OUT + 'flow.png', flow)  # R=dx G=dy B=mask
# loose drops: bright spots on the dark background, away from the hands and the streams
lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); base = cv2.medianBlur(cv2.resize(lum, (W // 4, H // 4)).astype(np.uint8), 51); hp = lum - cv2.resize(base, (W, H)).astype(np.float32)
keep = cv2.resize(np.maximum(cv2.dilate(hand, np.ones((9, 9))) / 255., (best < 1.15) * 1.), (W, H)) > .3
spots = ((hp > 9) & ~keep).astype(np.uint8); spots = cv2.dilate(cv2.morphologyEx(spots, cv2.MORPH_OPEN, np.ones((3, 3))), np.ones((17, 17)))
for x, y, r in [(.632, .285, .05), (.636, .318, .03), (.66, .29, .02), (.886, .655, .035), (.485, .408, .024), (.452, .42, .016), (.43, .434, .012), (.512, .37, .014), (.527, .295, .012), (.512, .278, .018)]: cv2.ellipse(spots, (int(x * W), int(y * H)), (int(r * W), int(r * W * 1.25)), 0, 0, 360, 1, -1)
spots[cv2.resize((best < .82).astype(np.uint8), (W, H)) > 0] = 0
clean = cv2.inpaint(cv2.resize(im, (W // 2, H // 2)), cv2.resize(spots, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA); clean = cv2.GaussianBlur(cv2.resize(clean, (W, H)), (0, 0), 6)
a = cv2.GaussianBlur(spots.astype(np.float32), (0, 0), 3)[..., None]; hands = im * (1 - a) + clean * a; drops = np.clip(im.astype(np.float32) - clean - 6, 0, 255) * a
free = 1 - cv2.GaussianBlur(cv2.resize(hand, (600, 900)).astype(np.float32) / 255, (0, 0), 4); d = cv2.resize(drops, (600, 900), interpolation=cv2.INTER_AREA)
d[:405, :135] = 0; d[150:430, 510:] = 0  # sleeve edges, not water
cv2.imwrite(OUT + 'hands.webp', hands.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 78]); cv2.imwrite(OUT + 'drops.webp', d.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 70])
cv2.imwrite(OUT + 'free.png', cv2.resize((free * 255).astype(np.uint8), (150, 225)))
