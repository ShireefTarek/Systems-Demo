import { stage, heat } from './scene.js';
import { PRESETS, trace, measure, path } from './section.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), num = (v, d = 0) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, tall = () => innerWidth <= innerHeight;
let K = null, sec = null, name = 'T-slot', len = 6, fin = 0, tons = 26, port = 0, custom = '#d9482b', drawn = false;

/* ---------- the section ---------- */
const FINS = [['Mill finish', '#c9ced2', [0, .3, 1], 'Straight off the press. Cheapest, and fine wherever nobody will look.', 0], ['Silver anodised', '#c4cacf', [1, .42, .9], 'Grown in our own tanks, 15 microns deep. It cannot peel, because it is the metal.', 390], ['Bronze anodised', '#7b5a3a', [1, .4, .85], 'The brown is locked inside the surface, so sun does not touch it.', 440], ['Black anodised', '#1d1c21', [1, .42, .7], 'Twenty microns. Tested in salt spray for 1,000 hours, since the first thing it does is cross an ocean.', 470], ['White powder', '#f4f4ef', [1, .5, 0], 'RAL 9016, baked on at 190 °C.', 520], ['Any RAL', custom, [1, .46, 0], 'Name the colour. We match a chip, a car or a photo of your old frame.', 560]];
const PORTS = [['Rotterdam', 24, 1650], ['Hamburg', 26, 1720], ['Felixstowe', 25, 1840], ['Genoa', 18, 1490], ['Houston', 34, 3350], ['Yokohama', 21, 1180], ['Sydney', 23, 1960], ['Durban', 12, 1240]];
const box = s => { const m = Math.max(s.w, s.h) * 1.08; return `${-m / 2} ${-m / 2} ${m} ${m}` };
const load = () => { const nx = Math.floor(2330 / (sec.w + 4)), ny = Math.floor(4000 / (sec.h + 4) * .56), nl = Math.max(1, Math.floor(12 / len)), space = nx * ny * nl, wt = Math.floor(26500 / (sec.kg * len)), n = Math.min(space, wt); return { nx, ny, nl, n, heavy: wt < space, t: n * sec.kg * len / 1000 } };
const show = () => {
  const L = load(), press = sec.dia <= 180 ? 18 : sec.dia <= 250 ? 25 : 40;
  $$('.kg').forEach(e => e.textContent = num(sec.kg, 2)); $('#read').textContent = `${Math.round(sec.w)} by ${Math.round(sec.h)} mm, ${num(sec.kg, 2)} kg a metre. Runs on our ${press} MN press.${sec.more ? ' You drew more than one piece, so we kept the biggest.' : ''}`;
  K && K.sign(press); $('#lno').textContent = num(len, 1) + ' m'; $('#lnt').textContent = `Each piece weighs ${num(sec.kg * len, 1)} kg. ${len <= 5.8 ? 'Fits a 20-foot container.' : len <= 7 ? 'The length most fabricators ask for.' : 'Travels in a 40-foot container.'} We cut to within a millimetre.`;
  $('#many').textContent = num(L.n) + (L.n === 1 ? ' length' : ' lengths'); $('#full').textContent = `That is ${num(L.n * len)} metres of your section, ${num(L.t, 1)} tonnes. ${L.heavy ? 'Aluminium is light, but the box still fills up by weight before it fills by space.' : 'It runs out of space before it runs out of weight. A nesting shape would fit more.'}`;
  const f = FINS[fin], P = PORTS[port], rate = 2620 + (sec.kg < .8 ? 1480 : sec.kg < 3 ? 1190 : 980) + f[4], boxes = Math.ceil(tons / L.t), usd = tons * rate + boxes * P[2];
  $('#tno').textContent = tons + (tons === 1 ? ' tonne' : ' tonnes'); $('#usd').textContent = '$' + num(Math.round(usd / 50) * 50); $('#sum').textContent = `${name}, ${num(sec.kg, 2)} kg a metre, ${f[0].toLowerCase()}, cut to ${num(len, 1)} m. About ${num(tons * 1000 / (sec.kg * len))} lengths in ${boxes === 1 ? 'one 40-foot container' : boxes + ' 40-foot containers'}. ${P[1]} days by sea to ${P[0]}.`;
};
let pk = 0; const fill = () => { clearTimeout(pk); pk = setTimeout(() => { if (!K) return; const L = load(), across = Math.ceil(L.n / L.nl); K.pack(sec, L.nx, Math.min(L.ny, Math.ceil(2800 / L.nx)), Math.min(2800, across)) }, 60) };
const set = (s, n, first) => {
  sec = measure(s); name = n; const d = path(sec), b = box(sec); $$('.sec').forEach(p => { p.setAttribute('d', d); if (p.id !== 'shape') p.closest('svg').setAttribute('viewBox', b) });
  const m = drawn ? 140 : Math.max(sec.w, sec.h) * 1.3; $('#pad svg').setAttribute('viewBox', `${-m / 2} ${-m / 2} ${m} ${m}`); $('#pad').setAttribute('aria-label', `${n}, ${Math.round(sec.w)} by ${Math.round(sec.h)} millimetres`);
  $$('#pre-sets button').forEach(x => x.setAttribute('aria-pressed', x.title === n)); show(); fill(); if (K) { K.section(sec, first); if (calm) K.jump(front()) }
};
$('#pre-sets').innerHTML = Object.entries(PRESETS).map(([k, p]) => { const s = measure(p.make()); return `<button type="button" title="${p.name}" aria-label="${p.name}" data-k="${k}"><svg viewBox="${box(s)}"><path class="x" fill-rule="evenodd" d="${path(s)}"/></svg></button>` }).join('');
$('#pre-sets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; drawn = false; wipe(); $('#ini').value = ''; set(PRESETS[b.dataset.k].make(), b.title) });

/* ---------- drawing ---------- */
const pad = $('#pad'), ink = $('#ink'), N = 224, MM = 140 / N; let strokes = [], cur = null, wait = 0;
const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d', { willReadFrequently: true });
const wipe = () => { strokes = []; ink.innerHTML = ''; pad.classList.remove('inking') };
const pt = e => { const r = pad.getBoundingClientRect(); return [clamp((e.clientX - r.left - 2) / (r.width - 4)) * 140 - 70, clamp((e.clientY - r.top - 2) / (r.height - 4)) * 140 - 70] };
const line = s => 'M' + s.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + (s.length === 1 ? 'l.01 0' : '');
const redraw = () => { ink.setAttribute('stroke-width', $('#tk').value); ink.innerHTML = strokes.map(s => `<path d="${line(s)}"/>`).join('') };
const cast = () => {
  cx.clearRect(0, 0, N, N); cx.lineCap = cx.lineJoin = 'round'; cx.lineWidth = $('#tk').value / MM; cx.beginPath(); for (const s of strokes) { s.forEach(([x, y], i) => { const a = (x + 70) / MM, b = (y + 70) / MM; i ? cx.lineTo(a, b) : cx.moveTo(a, b) }); if (s.length === 1) cx.lineTo((s[0][0] + 70) / MM + .1, (s[0][1] + 70) / MM) } cx.stroke();
  const t = trace(cv, MM); if (!t) return; drawn = true; pad.classList.remove('inking'); ink.innerHTML = ''; set(t, 'Your drawing');
};
pad.addEventListener('pointerdown', e => { e.preventDefault(); clearTimeout(wait); try { pad.setPointerCapture(e.pointerId) } catch { } if (!pad.classList.contains('inking')) { strokes = []; pad.classList.add('inking'); $('#ini').value = ''; $('#pad svg').setAttribute('viewBox', '-70 -70 140 140') } cur = [pt(e)]; strokes.push(cur); redraw() });
pad.addEventListener('pointermove', e => { if (!cur) return; const p = pt(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.2) return; if (cur.length > 1) { const o = cur[cur.length - 1]; o[0] = o[0] * .6 + (cur[cur.length - 2][0] + p[0]) * .2; o[1] = o[1] * .6 + (cur[cur.length - 2][1] + p[1]) * .2 } cur.push(p); redraw() });
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { if (!cur) return; cur = null; clearTimeout(wait); wait = setTimeout(cast, 750) });
$('#tk').addEventListener('input', e => { $('#tko').textContent = e.target.value + ' mm'; if (strokes.length) { redraw(); if (!pad.classList.contains('inking')) { ink.innerHTML = ''; clearTimeout(wait); wait = setTimeout(cast, 200) } } });
$('#ini').addEventListener('input', e => { const c = e.target.value.trim().toUpperCase(); if (!c) return; wipe(); cx.clearRect(0, 0, N, N); cx.fillStyle = '#000'; cx.font = "800 190px 'Anek Latin'"; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(c, N / 2, N / 2 + 10); const t = trace(cv, MM); if (t) { drawn = false; t.more = false; set(t, `The letter ${c}`) } });
$('#desk').addEventListener('submit', e => e.preventDefault());

/* ---------- choices further down the line ---------- */
$('#ln').addEventListener('input', e => { len = +e.target.value; K && K.len(len); show(); fill() });
const fins = $('#fins'); fins.innerHTML = FINS.map((f, i) => i < 5 ? `<button type="button" data-i="${i}" style="--c:${f[1]}"><i></i>${f[0]}</button>` : `<label data-i="5" style="--c:${f[1]}"><i></i>${f[0]}<input type="color" value="${f[1]}" aria-label="Any RAL colour"></label>`).join('');
const finish = i => { fin = i; const f = FINS[i]; $$('[data-i]', fins).forEach((b, j) => j < 5 ? b.setAttribute('aria-pressed', j === i) : b.toggleAttribute('aria-pressed', j === i)); if (i === 5) $('label', fins).setAttribute('aria-pressed', 'true'); $('#fint').textContent = f[3]; K && K.finish(f[1], f[2]); show() };
fins.addEventListener('click', e => { const b = e.target.closest('button'); b && finish(+b.dataset.i) }); $('input', fins).addEventListener('input', e => { FINS[5][1] = e.target.value; e.target.parentNode.style.setProperty('--c', e.target.value); finish(5) });
$('#ports').innerHTML = PORTS.map((p, i) => `<label><input type="radio" name="port" value="${i}"${i ? '' : ' checked'}><span>${p[0]}<small>${p[1]} days</small></span></label>`).join(''); $('#ports').addEventListener('change', e => { port = +e.target.value; show() });
$('#tn').addEventListener('input', e => { tons = +e.target.value; show() });
const tug = $('#tug'); let pulled = 0, hold = false; const grab = v => { hold = v; tug.classList.toggle('on', v) }; tug.addEventListener('pointerdown', e => { e.preventDefault(); tug.focus(); grab(true) }); for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => grab(false)); tug.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); grab(true) } }); tug.addEventListener('keyup', () => grab(false)); tug.addEventListener('contextmenu', e => e.preventDefault());
$('#ask').addEventListener('submit', e => { e.preventDefault(); const m = $('#em'), c = $('#co'), bm = !/^\S+@\S+\.\S+$/.test(m.value.trim()), bc = !c.value.trim(); m.classList.toggle('bad', bm); c.classList.toggle('bad', bc); m.setAttribute('aria-invalid', bm); c.setAttribute('aria-invalid', bc); if (bm || bc) { $('#msg').textContent = bm ? 'We need a work email to send the price to.' : 'Tell us which company it is for.'; (bm ? m : c).focus(); return } $('#msg').textContent = `Got it. A dimensioned drawing of your section and a firm price will reach ${m.value.trim()} within one working day.` });

/* ---------- riding the line ---------- */
const secs = $$('main>section'), links = $$('#strip a'), mark = $('#strip i'); let W = innerWidth, H = innerHeight, tops = [], cams = [];
const CAM = V => tall() ? {
  draw: [V(10.2, 3.6, 3.6), V(0, 1.8, 0), 44, .04, .06], press: [V(9.4, 3.1, 8.6), V(4.2, 1.7, 0), 46, 0, .13], cool: [V(22.4, 3.2, 9), V(17, 1.6, 0), 48, 0, .13], pull: [V(24.6, 3.6, 11), V(33, 1.4, 0), 54, 0, .14], cut: [V(50.4, 3.5, 8.6), V(45.2, 1.9, 0), 48, 0, .15], colour: [V(63.6, 3.2, 7.4), V(57.6, 1.6, 0), 48, 0, .17], facts: [V(66, 3, 6), V(68, 2.4, 0), 50, 0, .1], box: [V(67.6, 3, 1), V(77.4, 2.6, 0), 46, 0, innerHeight < 700 ? .3 : .2], quote: [V(67.6, 3, 1), V(77.4, 2.6, 0), 46, 0, .2]
} : {
  draw: [V(9.6, 3.3, 3.6), V(0, 1.9, 0), 40, .25, .03], press: [V(8.8, 2.7, 7), V(2.6, 1.6, 0), 40, -.2, .21], cool: [V(11.2, 3, 7.6), V(17.2, 1.6, 0), 42, .16, .2], pull: [V(23.6, 3.4, 9.6), V(33, 1.5, 0), 44, .05, .2], cut: [V(50.8, 3.1, 6.6), V(44.9, 1.9, 0), 44, -.16, .17], colour: [V(63, 2.9, 5.8), V(57, 1.6, 0), 46, -.24, .16], facts: [V(66, 3, 5), V(70, 2.4, 0), 42, 0, 0], box: [V(71.4, 2.7, 1.3), V(77.4, 2.3, 0), 48, .2, .03], quote: [V(71.4, 2.7, 1.3), V(77.4, 2.3, 0), 48, .2, .03]
};
const lay = () => { W = innerWidth; H = innerHeight; tops = secs.map(s => [s.offsetTop, s.offsetHeight]); if (K) { const o = CAM(K.V); cams = secs.map(s => o[s.id]); K.size(W, $('#line').clientHeight || H) } ride(true) };
let at = 0, st = null; const where = () => { const y = scrollY; let i = 0; while (i < tops.length - 1 && y + H * .5 >= tops[i + 1][0]) i++; const [t, h] = tops[i] || [0, 1]; return i + clamp((y + H * .5 - t) / h, 0, .9999) };
const front = () => at < .62 ? 3.5 : 46;
const ride = hard => {
  at = where(); const i = at | 0, f = at - i; document.body.classList.toggle('deep', secs[i].id === 'quote' && f > .02 || secs[i].id === 'facts' && f > .3);
   mark.style.transform = `translateX(${(() => { const r = links[i].offsetLeft, w = links[i].offsetWidth; return r + w * f })()}px) translateX(-50%)`; links.forEach((l, j) => j === i ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); if (!K) return;
  /* hold in the middle of a section, travel across its edges */
  let a = i, b = i, k = 0; if (f > .72 && i < cams.length - 1) { b = i + 1; k = ease((f - .72) / .56) } else if (f < .28 && i) { a = i - 1; k = ease((f + .28) / .56) } const A = cams[a], B = cams[b], m = (x, y) => x + (y - x) * k, tg = { p: A[0].clone().lerp(B[0], k), t: A[1].clone().lerp(B[1], k), f: m(A[2], B[2]), x: m(A[3], B[3]), y: m(A[4], B[4]) };
  if (tall() && secs[i].id === 'draw') tg.y -= .34 * clamp(scrollY / (H * .42)) * (1 - k);
  if (secs[i].id !== 'draw') { const d = (f - .5) * (tall() ? 1.4 : 2.2); tg.p.x += d; tg.t.x += d } st = tg; if (hard || calm) { K.pose(tg); K.jump(front()) }
};
addEventListener('scroll', () => ride(), { passive: true }); let lw = 0; addEventListener('resize', () => { if (touch && innerWidth === lw) return; lw = innerWidth; lay() });
/* the thermal lens: under the mouse, or resting on the metal */
let mx = -1, my = -1, lx = 0, ly = 0, lr = 0; const tag = document.createElement('output'); tag.id = 'deg'; tag.setAttribute('aria-hidden', 'true'); document.body.append(tag);
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY }, { passive: true }); addEventListener('touchmove', e => { mx = e.touches[0].clientX; my = e.touches[0].clientY }, { passive: true }); document.documentElement.addEventListener('mouseleave', () => { mx = -1 });
const lens = dt => {
  const id = secs[at | 0].id, on = { draw: 1, press: 1, cool: 1, pull: 1, cut: 1, colour: 1 }[id], big = id === 'press' ? 1.45 : 1; let x = mx, y = my, r = Math.min(W, H) * (tall() ? .2 : .15) * big;
  const over = !touch && mx >= 0 && document.elementFromPoint(mx, my)?.closest('.desk,.say button,.say label,#fins,header a,#strip'); if (touch || mx < 0 || over) { if (id === 'press' || id === 'cool') { if (!(touch && mx >= 0 && id === 'press')) { x = W * (tall() ? .52 : id === 'press' ? .62 : .42); y = H * (tall() ? .62 : id === 'press' ? .7 : .66) } } else r = 0 } if (touch && (id === 'draw' || id === 'pull' || id === 'cut' || id === 'colour')) r = 0; if (!on) r = 0;
  const k = Math.min(1, dt * 11); if (lr < 4) { lx = x; ly = y } lx += (x - lx) * k; ly += (y - ly) * k; lr += (r - lr) * Math.min(1, dt * 8); K.lens(lx, ly, lr); const s = lr > 24; tag.style.opacity = s ? 1 : 0; if (s) { tag.textContent = K.read(lx, ly) + ' °C'; tag.style.transform = `translate(${Math.min(lx + lr * .74, W - 118)}px,${Math.min(ly + lr * .5, H - 110)}px)` }
};
let last = 0, slow = 0, cnt = 0; const loop = t => {
  requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!K || !st || document.hidden) return; const id = secs[at | 0].id, f = at % 1; if (id === 'quote' && f > .55 || id === 'facts' && f > .4 && f < .6) return; if (K.soft && ++slow % 3) return;
  const s = K.soft ? 3 : 1, k = calm ? 1 : 1 - Math.exp(-dt * s * 6.5), n = K.now; n.p.lerp(st.p, k); n.t.lerp(st.t, k); n.f += (st.f - n.f) * k; n.x += (st.x - n.x) * k; n.y += (st.y - n.y) * k; K.front(front()); if (at > 2.4 && K.at < 44) K.jump(46);
  const past = at > 4; if (past && at > 4.2) pulled = 1; pulled = clamp(pulled + dt * s * (hold ? 1.1 : id === 'pull' ? pulled > .97 ? 0 : -.9 : past ? 2 : -.5)); K.bow(1 - pulled); $('#bow').textContent = num(9.4 - 9 * ease(pulled), 1) + ' mm'; if (id === 'pull') tug.textContent = pulled > .97 ? 'Straight' : 'Hold to pull'; lens(dt * s); K.tick(dt * s);
};
(async () => {
  await document.fonts.load("800 100px 'Anek Latin'", 'K').catch(() => { }); try { K = stage($('#line'), p => PRE.report && PRE.report(p)); K.still(calm) } catch (e) { console.warn(e); K = null; document.documentElement.classList.add('nogl') }
  set(PRESETS.slot.make(), 'T-slot', true); finish(0); lay(); if (K) { K.len(len); K.jump(calm ? 3.5 : 0); K.tick(.016); requestAnimationFrame(loop) } PRE.report && PRE.report(2);
  document.fonts.ready.then(lay); addEventListener('load', lay); new ResizeObserver(() => { const n = secs.map(s => s.offsetTop).join(); if (n !== tops.map(t => t[0]).join()) lay() }).observe($('main'));
})();
window.LS = { set, PRESETS, get K() { return K }, get at() { return at }, grab, finish };
