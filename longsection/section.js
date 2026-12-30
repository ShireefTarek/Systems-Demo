/* A section is a list of rings in millimetres: { out: [[x,y]…] counter-clockwise, holes: [[[x,y]…]…] clockwise } */
export const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const [x, y] = r[i], [u, v] = r[(i + 1) % r.length]; a += x * v - u * y } return a / 2 };
const ccw = (r, want = 1) => area(r) * want < 0 ? r.slice().reverse() : r;
const arc = (cx, cy, r, n = 28, a0 = 0, a1 = Math.PI * 2, ry = r) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (Math.abs(a1 - a0) > 6.2 ? n : n - 1); return [cx + r * Math.cos(a), cy + ry * Math.sin(a)] });
const box = (x0, y0, x1, y1, r = 0) => r ? [...arc(x1 - r, y1 - r, r, 5, 0, Math.PI / 2), ...arc(x0 + r, y1 - r, r, 5, Math.PI / 2, Math.PI), ...arc(x0 + r, y0 + r, r, 5, Math.PI, Math.PI * 1.5), ...arc(x1 - r, y0 + r, r, 5, Math.PI * 1.5, Math.PI * 2)] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const turn = (q, n = 4) => Array.from({ length: n }, (_, k) => q.map(([x, y]) => { const a = k * Math.PI * 2 / n, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c] })).flat();

export const PRESETS = {
  slot: { name: 'T-slot', make: () => ({ out: turn([...arc(20.5, -20.5, 2, 5, -Math.PI / 2, 0), [22.5, -4.1], [18, -4.1], [18, -10.2], [15.4, -10.2], [8.6, -3.6], [8.6, 3.6], [15.4, 10.2], [18, 10.2], [18, 4.1], [22.5, 4.1]].slice(0)), holes: [arc(0, 0, 3.4, 20), ...[0, 1, 2, 3].map(k => { const a = Math.PI / 4 + k * Math.PI / 2; return arc(Math.cos(a) * 24.2, Math.sin(a) * 24.2, 2.6, 12) })] }) },
  sink: { name: 'Heat sink', make: () => { const o = [[-60, 0], [60, 0], [60, 8]], n = 13, p = 117.8 / (n - 1); for (let i = n - 1; i >= 0; i--) { const x = -58.9 + i * p, h = 50 - Math.abs(i - 6) * .9; if (i < n - 1) o.push([x + 1.6, 8]); o.push([x + 1.1, h - .8], [x + .4, h], [x - .4, h], [x - 1.1, h - .8]); if (i) o.push([x - 1.6, 8]) } o.push([-60, 8]); return { out: o, holes: [] } } },
  frame: { name: 'Window frame', make: () => ({ out: [[0, 0], [70, 0], [70, 12], [68, 12], [68, 2], [64, 2], [64, 58], [70, 58], [70, 73], [68, 73], [68, 60], [22, 60], [22, 78], [28, 78], [28, 80], [0, 80]], holes: [box(2, 2, 20, 28, 1), box(2, 30, 20, 78, 1), box(22, 2, 62, 28, 1), box(22, 30, 40, 58, 1), box(42, 30, 62, 58, 1)] }) },
  rail: { name: 'Solar rail', make: () => ({ out: [[-20, 0], [20, 0], [20, 46], [18.6, 47.4], [7, 47.4], [7, 38], [9.2, 38], [9.2, 44], [17.4, 44], [17.4, 32], [-17.4, 32], [-17.4, 44], [-9.2, 44], [-9.2, 38], [-7, 38], [-7, 47.4], [-18.6, 47.4], [-20, 46]], holes: [[...box(-17.4, 17, 17.4, 29.6, 1)], [[-17.4, 2.4], [17.4, 2.4], [17.4, 14.8], [2.4, 14.8], [0, 12.4], [-2.4, 14.8], [-17.4, 14.8]]] }) },
  grip: { name: 'Handrail', make: () => ({ out: arc(0, 0, 32, 64, 0, Math.PI * 2, 21), holes: [arc(0, 0, 28.8, 56, 0, Math.PI * 2, 17.8)] }) }
};

/* turn a painted canvas into rings: marching squares, then drop the points that add nothing */
export const trace = (cv, mm) => {
  const n = cv.width, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, n, n).data, v = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : d[(y * n + x) * 4 + 3] / 255, seg = new Map(), key = p => Math.round(p[0] * 64) + '_' + Math.round(p[1] * 64);
  const add = (a, b) => { const k = key(a); (seg.get(k) || seg.set(k, []).get(k)).push([a, b]) };
  for (let y = -1; y < n; y++) for (let x = -1; x < n; x++) {
    const a = v(x, y), b = v(x + 1, y), c = v(x + 1, y + 1), e = v(x, y + 1), k = (a > .5) | (b > .5) << 1 | (c > .5) << 2 | (e > .5) << 3; if (!k || k === 15) continue;
    const m = (p, q) => (.5 - p) / (q - p), N = [x + m(a, b), y], E = [x + 1, y + m(b, c)], Z = [x + m(e, c), y + 1], W = [x, y + m(a, e)];
    ({ 1: [[W, N]], 2: [[N, E]], 3: [[W, E]], 4: [[E, Z]], 5: [[W, N], [E, Z]], 6: [[N, Z]], 7: [[W, Z]], 8: [[Z, W]], 9: [[Z, N]], 10: [[N, E], [Z, W]], 11: [[Z, E]], 12: [[E, W]], 13: [[E, N]], 14: [[N, W]] })[k].forEach(([p, q]) => add(p, q));
  }
  const rings = [];
  for (const [k, l] of seg) while (l.length) { const r = []; let s = l.pop(); while (s) { r.push(s[0]); const nx = seg.get(key(s[1])); s = nx && nx.length ? nx.pop() : null } if (r.length > 8) rings.push(r) }
  const thin = (p, e) => { if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, j = 0; for (let i = 1; i < p.length - 1; i++) { const h = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L; if (h > m) { m = h; j = i } } return m > e ? [...thin(p.slice(0, j + 1), e).slice(0, -1), ...thin(p.slice(j), e)] : [a, b] };
  const out = rings.map(r => { const h = r.length >> 1; return [...thin(r.slice(0, h + 1), .34).slice(0, -1), ...thin([...r.slice(h), r[0]], .34).slice(0, -1)].map(([x, y]) => [(x - n / 2 + .5) * mm, (n / 2 - y - .5) * mm]) }).filter(r => r.length > 2 && Math.abs(area(r)) > 3);
  if (!out.length) return null;
  const byA = out.slice().sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))), inside = ([x, y], r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c };
  const main = byA[0], sg = Math.sign(area(main)), rest = byA.slice(1);
  return { out: main, holes: rest.filter(r => Math.sign(area(r)) !== sg && inside(r[0], main)), more: rest.some(r => Math.sign(area(r)) === sg) };
};

/* centre it, wind it properly, and work out what an engineer would ask */
export const measure = s => {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of s.out) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y) }
  const mx = (a + b) / 2, my = (c + d) / 2, mv = r => r.map(([x, y]) => [x - mx, y - my]), out = ccw(mv(s.out)), holes = s.holes.map(h => ccw(mv(h), -1)), mm2 = area(out) + holes.reduce((t, h) => t + area(h), 0);
  return { ...s, out, holes, w: b - a, h: d - c, mm2, kg: mm2 * .0027, dia: 2 * Math.max(...out.map(([x, y]) => Math.hypot(x, y))) };
};
export const path = s => [s.out, ...s.holes].map(r => 'M' + r.map(([x, y]) => x.toFixed(2) + ' ' + (-y).toFixed(2)).join('L') + 'Z').join('');
