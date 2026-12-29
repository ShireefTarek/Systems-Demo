#!/usr/bin/env python3
"""Turn a locked-off turntable clip of the can into a 120-frame, 360 degree web spin.

  python3 tools/spin360.py can-white.mp4 can-dark.mp4 v-super-soda/assets/spin

1. FFmpeg decodes every frame of the white clip losslessly.
2. Optical flow measures how far the can really turned between frames, and 120 new frames are
   interpolated exactly 3 degrees apart (the clip itself speeds up and slows down).
3. The plastic lid of the white clip is replaced by the aluminium rim of the dark clip.
4. One traced outline cuts the can out of its background: mask.webp is the alpha of all frames.
"""
import json, subprocess, sys, pathlib
import cv2, numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d as smooth

N, W, H = 120, 1080, 1920
AXIS, RADIUS = 540.0, 227.0
X0, Y0, X1, Y1, SCALE = 300, 440, 780, 1568, 1.25
RIM = [(307,415),(309,409),(313,405),(320,400),(347,389),(380,380.5),(430,372.5),(480,368.8),(540,367),(613,369),(680,376),(740,388.5),(767,398.5),
       (776,408),(778.5,419),(775,433),(770,428),(757,418),(730,407),(680,398),(613,391),(553,389.7),(480,393),(423,399),(380,407),(340,418),(317,428),(310,434),(307,424)]
RIM_S, RIM_FROM, RIM_TO = .905, (542.7, 367), (540, 450)
LID_BOTTOM = [(312,545),(320,541),(345,531),(380,522.5),(450,516.5),(540,514.5),(630,516),(700,521),(745,529),(762,536),(770,541)]
# half-width of the can under the rim, by height
SIDE = [(500,211),(512,212),(526,216),(545,222.5),(565,225.5),(600,226.5),(1000,227),(1470,227),(1500,225),(1515,219),(1528,209),(1536,199)]
FOOT = 1556

def decode(clip, n=None):
    cmd = ['ffmpeg','-v','error','-i',clip,'-an'] + (['-frames:v',str(n)] if n else []) + ['-f','rawvideo','-pix_fmt','bgr24','-']
    return np.frombuffer(subprocess.run(cmd, check=True, capture_output=True).stdout, np.uint8).reshape(-1, H, W, 3)

def polygon(pts, blur=.7):
    big = np.zeros((H*2, W*2), np.uint8); cv2.fillPoly(big, [np.round(np.array(pts)*32).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA), (0, 0), blur).astype(np.float32)/255

def main(white, dark, out):
    out = pathlib.Path(out); small = out/'s'; small.mkdir(parents=True, exist_ok=True)
    F = decode(white); box = np.s_[Y0:Y1, X0:X1]
    crop = [f[box] for f in F]; gray = [cv2.cvtColor(c, cv2.COLOR_BGR2GRAY) for c in crop]
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    fwd = [dis.calc(a, b, None) for a, b in zip(gray, gray[1:])]; bwd = [dis.calc(b, a, None) for a, b in zip(gray, gray[1:])]
    cx = int(AXIS-X0); textured = np.s_[200:900, cx-45:cx+45]
    step = []
    for g, f in zip(gray, fwd):
        w = np.abs(cv2.Sobel(g, cv2.CV_32F, 1, 0))[textured] > 60          # printed edges only: highlights stand still
        step.append(-np.median(f[textured][..., 0][w])/RADIUS)
    step = smooth(np.maximum(step, 0), 1.5); ang = np.r_[0, np.cumsum(step)]
    # the frame that looks most like frame 0 again closes the circle
    diff = [np.abs(g[100:].astype(float)-gray[0][100:]).mean() for g in gray]; end = 90+int(np.argmin(diff[90:]))
    print(f'measured turn {np.degrees(ang[-1]):.0f} deg, loop closes at frame {end}, difference {diff[end]:.1f}')
    ang = ang[:end+1]/ang[end]

    # aluminium rim from the dark clip, light evened to match the white studio
    d = np.median(decode(dark, 8), 0).astype(np.float32); d = d.mean(2, keepdims=True)*.8 + d*.2
    M = np.float32([[RIM_S, 0, RIM_TO[0]-RIM_S*RIM_FROM[0]], [0, RIM_S, RIM_TO[1]-RIM_S*RIM_FROM[1]]])
    rim = np.clip(cv2.warpAffine(d, M, (W, H), flags=cv2.INTER_AREA)*1.12+6, 0, 255)
    rp = np.array(RIM)*RIM_S + M[:, 2]; rim_a = polygon(rp, .5)
    under = cv2.GaussianBlur(np.roll(rim_a, 7, 0), (0, 0), 5)[..., None]
    lid = polygon([(300, 430), (780, 430)] + LID_BOTTOM[::-1], 1.2)[..., None]

    ys, hw = zip(*SIDE); yy = np.arange(ys[0], ys[-1]+.1, .5); hh = PchipInterpolator(ys, hw)(yy)
    t = np.linspace(0, np.pi, 80)
    foot = [(AXIS+hh[-1]*np.cos(a), ys[-1]+(FOOT-ys[-1])*np.sin(a)**.9) for a in t]
    body = [(AXIS+h, y) for h, y in zip(hh, yy)] + foot + [(AXIS-h, y) for h, y in zip(hh[::-1], yy[::-1])] + [(p[0], p[1]+4) for p in rp[2:14]]
    alpha = np.maximum(polygon(body), rim_a)
    ow, oh = round((X1-X0)*SCALE), round((Y1-Y0)*SCALE); size = lambda a, m: cv2.resize(a[box] if a.shape[0] == H else a, (ow, oh), interpolation=m)
    mask = np.clip(size(alpha, cv2.INTER_CUBIC)*255, 0, 255).astype(np.uint8)
    cv2.imwrite(str(out/'mask.webp'), np.dstack([np.full_like(mask, 255)]*3+[mask]), [cv2.IMWRITE_WEBP_QUALITY, 101])

    gx, gy = np.meshgrid(np.arange(X1-X0, dtype=np.float32), np.arange(Y1-Y0, dtype=np.float32)); total = 0
    warp = lambda im, fl, k: cv2.remap(im, gx+fl[..., 0]*k, gy+fl[..., 1]*k, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    ra, ri, un, li = rim_a[box][..., None], rim[box], under[box], lid[box]
    for n in range(N):
        i = min(int(np.searchsorted(ang, n/N, side='right'))-1, end-1); k = float((n/N-ang[i])/max(ang[i+1]-ang[i], 1e-6))
        if k < .04: o = crop[i].astype(np.float32)
        elif k > .96: o = crop[i+1].astype(np.float32)
        else: o = warp(crop[i], bwd[i], k)*(1-k) + warp(crop[i+1], fwd[i], 1-k)*k
        L = o.mean(2, keepdims=True); o = o*(1-li) + li*np.clip(L/118, 0, 1.5)*np.float32([158, 78, 16])   # lid -> label blue
        o *= 1-.5*un; o = o*(1-ra) + ri*ra
        o = size(np.clip(o, 0, 255), cv2.INTER_LANCZOS4); o = np.clip(o + .5*(o-cv2.GaussianBlur(o, (0, 0), 1.3)), 0, 255)
        o[cv2.dilate(mask, np.ones((9, 9))) == 0] = 90
        p = out/f'{n:03d}.webp'; cv2.imwrite(str(p), o.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 74]); total += p.stat().st_size
        cv2.imwrite(str(small/p.name), cv2.resize(o, (ow//2, oh//2), interpolation=cv2.INTER_AREA).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 74])   # phones
    json.dump({'frames': N, 'width': ow, 'height': oh}, open(out/'spin.json', 'w')); print(f'{N} frames {ow}x{oh}, {total/1e6:.1f} MB')

main(*sys.argv[1:4])
