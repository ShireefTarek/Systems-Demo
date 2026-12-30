import { trace, measure, area } from './section.js';
/* the page opens on every second frame; the frames in between and the 3D library arrive straight after */
const opened = PRE.opened;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = t => t * t * t * (t * (6 * t - 15) + 10), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- the opening: one shot, moved by the scroll ---- */
{
  const story = $('#story'), cv = $('.stage canvas'), c = cv.getContext('2d'), says = $$('.s'), files = PRE.all, tall = PRE.tall, n = files.length, imgs = files.map((f, k) => { const i = new Image(); if (k % 2) opened.then(() => { i.src = f }); else i.src = f; return i }), has = m => m && m.complete && m.naturalWidth;
  const KEY = [[0, 0], [.07, 0], [.28, 24], [.42, 28], [.62, 55], [.73, 60], [.94, 84], [1, 84]], WHEN = [[-1, .11], [.24, .45], [.57, .75], [.88, 2]];
  let W = 0, H = 0, cur = -1, at = 0, want = 0, run = 0;
  const paint = f => {
    let i = clamp(Math.round(f / 84 * (n - 1)), 0, n - 1); if (i === cur && W === cv.width) return; let m = imgs[i]; if (!has(m)) { m.onload = () => { cur = -1; paint(at) }; i = [i - 1, i + 1].find(k => has(imgs[k])); if (i === undefined || i === cur) return; m = imgs[i] }
    cur = i; const k = Math.max(W / m.naturalWidth, H / m.naturalHeight), w = m.naturalWidth * k, h = m.naturalHeight * k; c.clearRect(0, 0, W, H); c.drawImage(m, (W - w) * (tall ? .5 : .82), (H - h) * .32, w, h);
  };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); cur = -1; read(); paint(at) };
  const read = () => {
    const r = story.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); let j = 1; while (j < KEY.length - 1 && p > KEY[j][0]) j++;
    const [a, fa] = KEY[j - 1], [b, fb] = KEY[j]; want = fa + (fb - fa) * clamp((p - a) / (b - a || 1));
    says.forEach((s, i) => { const [x, y] = WHEN[i], o = Math.min(clamp((p - x) / .035), clamp((y - p) / .035)); s.style.opacity = o; s.style.visibility = o ? 'visible' : 'hidden'; if (i === 2) s.firstElementChild.style.fontStretch = 75 + (tall ? 28 : 50) * ease(clamp((p - x) / .14)) + '%' });
    if (!run) { run = 1; requestAnimationFrame(step) }
  };
  const step = () => { at += (want - at) * (calm ? 1 : .22); if (Math.abs(want - at) < .06) { at = want; run = 0 } paint(at); if (run) requestAnimationFrame(step) };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); size(); window.LS = { at: () => at };
}

/* ---- what it ends up in ---- */
{
  const TXT = { window: 'Frames with a thermal break, supplied bare or finished, ready to mitre.', light: 'Fins pull heat off the lamp, so it lasts for years.', solar: 'Rails that carry a panel for 25 years beside the sea.', machine: 'Bars with a slot down every side, so anything bolts anywhere.' }, b = $$('.words button'), im = $$('.pic img');
  const set = i => { b.forEach((e, j) => e.setAttribute('aria-pressed', i === j)); im.forEach((e, j) => e.classList.toggle('on', i === j)); $('#say').textContent = TXT[b[i].dataset.u] };
  b.forEach((e, i) => { e.onclick = () => set(i); e.onpointerenter = v => v.pointerType === 'mouse' && set(i) }); set(0);
}

/* ---- the price ---- */
const SHAPES = [['round heat sink', 4.1], ['T-slot bar', 3.16], ['window frame', 2.2], ['solar rail', 1.45], ['handrail', 1.52]], PORTS = [['Rotterdam', 24, 1650], ['Hamburg', 26, 1720], ['Felixstowe', 25, 1840], ['Genoa', 18, 1490], ['Houston', 34, 3350], ['Yokohama', 21, 1180], ['Sydney', 23, 1960], ['Durban', 12, 1240]], FINS = [['bare', 0], ['anodised', 560], ['powder coated', 480]], TONS = [.5, 1, 2, 5, 10, 25, 50, 100], LENS = [1, 2, 3, 4, 6, 8, 12];
const Q = { t: $('#q-t'), s: $('#q-s'), l: $('#q-l'), f: $('#q-f'), p: $('#q-p') }, money = x => '$' + (Math.round(x / 10) * 10).toLocaleString('en-US');
const fill = (e, l, i) => { e.innerHTML = l.map((x, j) => `<option value="${j}">${x}</option>`).join(''); e.selectedIndex = i };
fill(Q.t, TONS.map(t => t < 1 ? '500 kilos' : t === 1 ? '1 tonne' : t + ' tonnes'), 3); fill(Q.s, SHAPES.map(s => s[0]), 0); fill(Q.l, LENS.map(l => l === 1 ? '1 metre' : l + ' metres'), 4); fill(Q.f, FINS.map(f => f[0]), 1); fill(Q.p, PORTS.map(p => p[0]), 0);
const ruler = document.createElement('span'); ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0'; $('.ask').append(ruler);
const price = () => {
  for (const e of Object.values(Q)) { ruler.textContent = e.selectedOptions[0].text; e.style.width = Math.ceil(ruler.getBoundingClientRect().width + 2) + 'px' }
  const t = TONS[Q.t.value], [, kg] = SHAPES[Q.s.value], l = LENS[Q.l.value], f = FINS[Q.f.value], [port, days, sea] = PORTS[Q.p.value], n = Math.round(t * 1000 / (kg * l)), boxes = Math.ceil(t / 26), rate = 2620 + (kg < .8 ? 1480 : kg < 3 ? 1190 : 980) + f[1], usd = t * rate + (t < 10 ? Math.max(180, sea * t / 14) : boxes * sea);
  $('#usd').textContent = money(usd); $('#more').textContent = `About ${n.toLocaleString('en-US')} pieces, delivered to the port in ${days + 14} days: two weeks with us and ${days} days at sea.`;
};
for (const e of Object.values(Q)) e.addEventListener('change', price); addEventListener('resize', price); document.fonts.ready.then(price); price();
$('#quote form').addEventListener('submit', e => { e.preventDefault(); const m = $('#em'), bad = !/^\S+@\S+\.\S+$/.test(m.value.trim()); m.setAttribute('aria-invalid', bad); $('#msg').textContent = bad ? 'Add a work email and we will send the price there.' : `Thank you. The firm price and a drawing will reach ${m.value.trim()} within one working day.`; if (bad) m.focus() });

/* ---- draw a section and watch it turn into metal ---- */
const T = await opened.then(() => import('../shared/js/three.plus.min.js')).catch(() => null);
{
  const pad = $('.pad'), box = $('#draw'), again = $('#again'), read = $('#read'), touch = matchMedia('(pointer:coarse)').matches, N = 240, MM = .5, PEN = 11, sm = Object.assign(document.createElement('canvas'), { width: N, height: N }), sc = sm.getContext('2d', { willReadFrequently: true }), pc = pad.getContext('2d');
  let strokes = [], down = false, timer = 0, busy = false, mine = false;
  const ink = (c, k) => { c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.lineWidth = PEN * k; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#15212a'; for (const s of strokes) { c.beginPath(); c.moveTo(s[0][0] * k, s[0][1] * k); if (s.length < 3) c.lineTo(s[s.length - 1][0] * k + .01, s[s.length - 1][1] * k); else { for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(s[i][0] * k, s[i][1] * k, (s[i][0] + s[i + 1][0]) / 2 * k, (s[i][1] + s[i + 1][1]) / 2 * k); c.lineTo(s[s.length - 1][0] * k, s[s.length - 1][1] * k) } c.stroke() } };
  const show = () => ink(pc, pad.width / N);

  let R, scene, cam, mesh, mats, g = null, t0 = 0, W = 1, H = 1, k = 1, home = [0, 0], px = 0, py = 0, sx = 0, sy = 0, live = false, slow = false;
  try {
    R = new T.WebGLRenderer({ canvas: $('.gl'), antialias: true, alpha: true }); const x = R.getContext(), e = x.getExtension('WEBGL_debug_renderer_info'); slow = e && /swiftshader|llvmpipe|software/i.test(x.getParameter(e.UNMASKED_RENDERER_WEBGL));
    R.toneMapping = T.ACESFilmicToneMapping || T.NeutralToneMapping; R.toneMappingExposure = 1.05; scene = new T.Scene(); cam = new T.PerspectiveCamera(26, 1, 10, 6000);
    const st = new T.Scene(), q = (w, h, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 1.02), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m) };
    q(60, 60, 0, 14, 0, 1.9); q(60, 60, 0, -14, 0, .34); for (const [x, z, v] of [[24, 0, .5], [-24, 0, .22], [0, 24, .95], [0, -24, .3]]) q(60, 30, x, 0, z, v); q(9, 9, -11, 8, 9, 6); q(3, 14, 13, 3, 8, 5); q(22, 4, 0, 5, -14, 3); q(3, 26, -18, 0, 2, 3.2);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(st, .02, .1, 100, { size: slow ? 128 : 256 }).texture; pm.dispose();
    const tx = document.createElement('canvas'); tx.width = 256; tx.height = 4; const tc = tx.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 158 + Math.random() * 44 | 0; tc.fillStyle = `rgb(${v},${v},${v})`; tc.fillRect(i, 0, 1, 4) } const map = new T.CanvasTexture(tx); map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(1 / 26, 1 / 4000);
    mats = [new T.MeshStandardMaterial({ color: 0xeef1f3, metalness: 1, roughness: .5 }), new T.MeshStandardMaterial({ color: 0xd6dbdf, metalness: 1, roughness: .44, roughnessMap: map })];
  } catch { R = null; document.documentElement.classList.add('nogl') }

  const size = () => { const d = Math.min(devicePixelRatio || 1, 2), p = pad.getBoundingClientRect(), b = box.getBoundingClientRect(); pad.width = pad.height = Math.round(p.width * d); show(); W = b.width; H = b.height; k = N * MM / p.width; home = [(p.left - b.left + p.width / 2 - W / 2) * k, -(p.top - b.top + p.height / 2 - H / 2) * k]; if (R) { R.setPixelRatio(slow ? 1 : d); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.z = H * k / 2 / Math.tan(cam.fov * Math.PI / 360); draw() } };
  const draw = () => {
    if (!R) return; if (!g) { R.clear(); return } const a = clamp((performance.now() - t0) / (calm ? 1 : 2100)), e = ease(clamp(a * 1.25)), l = ease(clamp(a * 1.3 - .3));
    sx += (px - sx) * .06; sy += (py - sy) * .06; mesh.rotation.set((.3 + sy * .16) * e, (.62 + sx * .3) * e, 0); mesh.scale.set(1 + (g.fit - 1) * e, 1 + (g.fit - 1) * e, .004 + l); mesh.position.set(home[0] + g.off[0] * (1 - e) + 20 * e, home[1] + g.off[1] * (1 - e) - 8 * e, 0); R.render(scene, cam); return a < 1 || Math.abs(px - sx) + Math.abs(py - sy) > .004;
  };
  let looping = false; const loop = () => { if (looping) return; looping = true; const f = () => { const more = draw(); if (more && live) requestAnimationFrame(f); else looping = false }; requestAnimationFrame(f) };
  const wipe = () => { clearTimeout(timer); strokes = []; show(); pad.style.opacity = 1; if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh = null } g = null; draw(); $('#priceit').hidden = true };
  const make = () => {
    ink(sc, 1); const s = trace(sm, MM); if (!s) return; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of s.out) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y) } const m = measure(s);
    if (R) { const sh = new T.Shape(m.out.map(p => new T.Vector2(...p))); sh.holes = m.holes.map(h => new T.Path(h.map(p => new T.Vector2(...p)))); const geo = new T.ExtrudeGeometry(sh, { depth: 900, bevelEnabled: false, steps: 1 }); geo.translate(0, 0, -900); mesh = new T.Mesh(geo, mats); scene.add(mesh); g = { off: [(a + b) / 2, (c + d) / 2], fit: Math.min(1.25, 66 / Math.max(m.w, m.h)) }; t0 = performance.now(); loop(); setTimeout(() => { if (g) pad.style.opacity = 0 }, 90) }
    read.textContent = `${Math.round(m.w)} by ${Math.round(m.h)} mm, ${m.kg.toFixed(1)} kg a metre.` + (s.more ? ' One die makes one piece, so we kept the biggest.' : ''); again.textContent = mine ? 'Draw another' : 'Draw a new one';
    if (mine) { const i = SHAPES.findIndex(x => x[0] === 'section I drew'); i < 0 ? SHAPES.push(['section I drew', m.kg]) : SHAPES[i][1] = m.kg; if (i < 0) Q.s.add(new Option('section I drew', SHAPES.length - 1)); $('#priceit').hidden = false } if (touch) pad.classList.remove('live');
  };
  $('#priceit').addEventListener('click', () => { Q.s.value = SHAPES.length - 1; price() });
  const pos = e => { const r = pad.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, .04, .96) * N, clamp((e.clientY - r.top) / r.height, .04, .96) * N] };
  const ready = () => { busy = false; mine = true; wipe(); read.textContent = touch ? 'Draw with your finger, then lift it.' : 'Draw with your mouse, then let go.'; pad.classList.add('live') };
  again.addEventListener('click', ready);
  pad.addEventListener('pointerdown', e => { if (e.button || touch && !pad.classList.contains('live')) return; if (busy || g || !mine) ready(); clearTimeout(timer); down = true; pad.setPointerCapture(e.pointerId); strokes.push([pos(e)]); show() });
  pad.addEventListener('pointermove', e => { if (!down) return; const s = strokes[strokes.length - 1], p = pos(e), q = s[s.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.2) { s.push(p); show() } });
  const up = () => { if (!down) return; down = false; timer = setTimeout(make, 750) }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || down) return; px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; g && loop() });

  /* the first one draws itself, so nobody needs instructions */
  const demo = () => { if (mine) return; busy = true; const P = []; for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2, r = 62 + 22 * Math.cos(3 * t - Math.PI / 2 * 3); P.push([120 + r * Math.cos(t - Math.PI / 2), 124 + r * Math.sin(t - Math.PI / 2)]) } if (calm) { strokes = [P]; show(); make(); return } let i = 2; const f = () => { if (!busy) return; i = Math.min(P.length, i + 1.6); strokes = [P.slice(0, i | 0)]; show(); if (i < P.length) requestAnimationFrame(f); else timer = setTimeout(() => { make(); busy = false }, 350) }; f() };
  let shown = false; new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) { if (!shown && e.intersectionRatio > .55) { shown = true; demo() } else if (g) loop() } }, { threshold: [0, .1, .6] }).observe(box);
  addEventListener('resize', size); size(); Object.assign(window.LS, { make, demo });
}

/* ---- the last bar slides out as the page ends ---- */
{ const b = $('#bar'), f = () => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', calm ? 1 : ease(clamp((innerHeight * 1.02 - r.top) / (innerHeight * .42)))) }; addEventListener('scroll', f, { passive: true }); f() }
