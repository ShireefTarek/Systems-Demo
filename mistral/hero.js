// MISTRAL in cut paper. The wind moves the letters; a drag cuts them in two.
(() => {
  const cv = $('#cut'), g = cv.getContext('2d'), C = MP.c, glue = $('#glue'), N = 'MISTRAL';
  const COL = [['citron', 'bleu'], ['encre', 'rose'], ['rose', 'corail'], ['pin', 'citron'], ['ciel', 'bleu'], ['corail', 'papier'], ['bleu', 'citron']];
  let W, H, D, panels = [], ps = [], line = null, seen = true, prev = 0, raf = 0, clock = 0;
  const build = enter => {
    W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; panels = []; ps = [];
    const rows = W / H < 1.25 ? [[0, 1, 2], [3, 4, 5, 6]] : [[0, 1, 2, 3, 4, 5, 6]], rh = H / rows.length;
    rows.forEach((row, ri) => {
      const pad = 150, sum = row.reduce((s, i) => s + MP.L[N[i]].w + pad, 0); let x = 0; const y = ri * rh;
      row.forEach((i, k) => {
        const l = MP.L[N[i]], pw = W * (l.w + pad) / sum, last = k === row.length - 1, j = q => (k + q === 0 || (q && last)) ? 0 : ((i + q + ri) % 2 ? 1 : -1) * Math.min(W, 1400) * .006;
        panels.push([C[COL[i][0]], [[x + j(0), y], [x + pw + j(1), y], [x + pw - j(1) + 1, y + rh + 1], [x - j(0), y + rh + 1]]]);
        let sy = rh * .82 / l.h, sx = Math.min(pw * .8 / l.w, sy * 1.12); sy = Math.min(sy, sx * 1.7);
        const px = x + pw / 2, py = y + (rh - l.h * sy) / 2, r = l.r.map(q => q.map(([a, b]) => [(a - l.w / 2) * sx, b * sy]));
        ps.push({ r, c: C[COL[i][1]], px, py, dx: enter ? -px - pw * 1.5 : 0, dy: enter ? -H * .3 : 0, a: enter ? -1.3 : 0, ra: 0, vx: 0, vy: 0, va: 0, wait: enter ? i * .09 : 0 }); x += pw;
      });
    });
  };
  const trace = r => { g.beginPath(); for (const q of r) { q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath() } };
  const draw = () => {
    g.setTransform(D, 0, 0, D, 0, 0); for (const [c, q] of panels) { g.fillStyle = c; trace([q]); g.fill() }
    for (const p of ps) {
      const b = p.a - p.ra, up = Math.min(Math.abs(b) * 90 + 3 + Math.hypot(p.dx, p.dy) * .05, 26), k = Math.cos(p.a), s = Math.sin(p.a), sh = -b * .7;
      for (const [o, c] of [[up, '#14183b3a'], [0, p.c]]) { g.save(); g.translate(p.px + p.dx + o * .6, p.py + p.dy + o); g.transform(k, s, -s + k * sh, k + s * sh, 0, 0); g.fillStyle = c; trace(p.r); g.fill('evenodd'); g.restore() }
    }
    if (line) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(...line[0]); g.lineTo(...line[1]); g.stroke(); g.strokeStyle = C.encre; g.lineWidth = 2; g.setLineDash([9, 7]); g.stroke(); g.setLineDash([]) }
  };
  const wind = t => .5 * Math.sin(t * .8) + .32 * Math.sin(t * 2.1 + 1) + .18 * Math.sin(t * 3.7 + 2);
  const step = now => {
    raf = 0; if (!seen) return; const dt = Math.min((now - prev) / 1000, .033); prev = now; clock += dt;
    for (const p of ps) {
      if ((p.wait -= dt) > 0) continue; const w = wind(clock - p.px / W * 1.4) * .75;
      p.va += (-24 * (p.a - p.ra) - 3.4 * p.va + w) * dt; p.a += p.va * dt; p.vx += (-46 * p.dx - 9.5 * p.vx) * dt; p.dx += p.vx * dt; p.vy += (-46 * p.dy - 9.5 * p.vy) * dt; p.dy += p.vy * dt;
    }
    draw(); go();
  };
  const go = () => { if (!raf && seen && !calm) raf = requestAnimationFrame(step) };
  // cutting
  const half = (r, p, d, s) => { const o = [], f = v => s * (d[0] * (v[1] - p[1]) - d[1] * (v[0] - p[0])); r.forEach((a, i) => { const b = r[(i + 1) % r.length], u = f(a), v = f(b); if (u >= 0) o.push(a); if (u * v < 0) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } }); return o };
  const crosses = (r, p, q) => { let n = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length], c = (o, s, t) => (s[0] - o[0]) * (t[1] - o[1]) - (s[1] - o[1]) * (t[0] - o[0]); if (c(p, q, a) * c(p, q, b) < 0 && c(a, b, p) * c(a, b, q) < 0) n++ }); return n };
  const cut = (p, q) => {
    const out = []; let hit = false;
    for (const e of ps) {
      const k = Math.cos(-e.a), s = Math.sin(-e.a), loc = v => { const x = v[0] - e.px - e.dx, y = v[1] - e.py - e.dy; return [x * k - y * s, x * s + y * k] }, P = loc(p), Q = loc(q);
      if (ps.length > 70 || e.r.reduce((n, r) => n + crosses(r, P, Q), 0) < 2) { out.push(e); continue }
      hit = true; const d = [Q[0] - P[0], Q[1] - P[1]], dl = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / dl, (q[0] - p[0]) / dl];
      for (const side of [1, -1]) {
        const r = e.r.map(z => half(z, P, d, side)).filter(z => z.length > 2); if (!r.length) continue;
        const m = r[0].reduce((t, v) => [t[0] + v[0] / r[0].length, t[1] + v[1] / r[0].length], [0, 0]), ck = Math.cos(e.a), cs = Math.sin(e.a), push = Math.min(W, 1600) * .006 + Math.random() * 8, wx = e.px + e.dx + m[0] * ck - m[1] * cs, wy = e.py + e.dy + m[0] * cs + m[1] * ck, ox = n[0] * side * push, oy = n[1] * side * push, turn = side * (.02 + Math.random() * .09);
        out.push({ r: r.map(z => z.map(v => [v[0] - m[0], v[1] - m[1]])), c: e.c, px: wx + ox, py: wy + oy, dx: calm ? 0 : -ox, dy: calm ? 0 : -oy, a: calm ? e.ra + turn : e.a, ra: e.ra + turn, vx: ox * 5, vy: oy * 5, va: turn * 6, wait: 0 });
      }
    }
    ps = out; if (hit) glue.hidden = false; return hit;
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }; let last = null;
  cv.onpointerdown = e => { if (e.button) return; cv.setPointerCapture(e.pointerId); const p = at(e); line = [p, p] };
  cv.onpointermove = e => {
    const p = at(e); if (line) { line[1] = p; calm && draw() }
    else if (last && e.pointerType === 'mouse') { const v = Math.max(-60, Math.min(60, p[0] - last[0])); for (const q of ps) { const d = Math.hypot(q.px - p[0], q.py + 60 - p[1]); if (d < 240) q.va -= v * .012 * (1 - d / 240) } } last = p;
  };
  cv.onpointerup = () => { if (line) { const [a, b] = line; line = null; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 18) cut(a, b); calm && draw() } }; cv.onpointercancel = () => { line = null };
  glue.onclick = () => { glue.hidden = true; build(!calm); draw(); go() };
  let sy = scrollY; addEventListener('scroll', () => { const v = Math.max(-80, Math.min(80, scrollY - sy)); sy = scrollY; if (seen) for (const p of ps) p.va += v * .004 }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; prev = performance.now(); go() }).observe(cv);
  let w0 = 0, h0 = 0; const start = () => { build(!calm); draw(); prev = performance.now(); go(); w0 = W; h0 = H; new ResizeObserver(() => { if (cv.clientWidth !== w0 || Math.abs(cv.clientHeight - h0) > 60) { w0 = cv.clientWidth; h0 = cv.clientHeight; glue.hidden = true; build(false); draw() } }).observe(cv) };
  window.MISTRAL = { cut, count: () => ps.length }; build(true); if (calm) build(false); draw();
  const wait = () => root.classList.contains('pre-on') ? setTimeout(wait, 60) : setTimeout(start, calm ? 0 : 350); wait();
})();
