(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ar = n => n.toLocaleString('ar-EG', { useGrouping: false }), root = document.documentElement;
  const small = matchMedia('(max-width:600px),(max-height:500px)').matches ? '-s' : '', pic = n => `url(assets/${n}${small}.webp)`, calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ink colours, page ground, text colour
  const ING = {
    naring: ['نارنج', '#ff8a00', '#ffc400', '#fff6df', '#7a1f00', 'قشر نارنج معصور بالإيد. بيصحّيك، وهو أول واحد بيطير.'],
    mint: ['نعناع', '#14b36b', '#9fe07a', '#ecfaee', '#07402a', 'نعناع بلدي مفروك. برودة بتعدّي زي الهوا وتسيب مكانها للي بعدها.'],
    jasmine: ['ياسمين', '#c4d63c', '#62b85a', '#f8fbe3', '#21451a', 'ياسمين متقطف قبل الشروق وهو لسه مقفول، وبيفتّح على جلدك.'],
    rose: ['ورد', '#ee1238', '#ff7f9c', '#fff0ef', '#5c0014', 'ورد بلدي بوزنه. ده اللي الناس هتسألك عليه.'],
    fig: ['تين', '#c2306f', '#5b3fb5', '#fbeff5', '#3a1145', 'تين مفتوح بالإيد. أخضر من بره ومسكّر من جوه.'],
    luban: ['لبان', '#ffb13d', '#ff7e5a', '#fff5e2', '#5e2a00', 'لبان دكر على فحم هادي. دفا بيقعد قريب من الجلد.'],
    oud: ['عود', '#b8622b', '#f0a862', '#fbf0e6', '#3f1a06', 'عود ناشف. آخر حاجة تسيب هدومك، وساعات بتصحى تلاقيه.']
  };
  const SC = [
    { n: 'نارنج ع الصبح', k: ['naring', 'jasmine', 'luban'], i: ['#ff8a00', '#ffc400', '#ff4f3a'], g: '#fff6df', d: '#7a1f00', p: 1250 },
    { n: 'شبّاك ياسمين', k: ['mint', 'jasmine', 'luban'], i: ['#62c23a', '#f2e04a', '#12a07a'], g: '#f5fbe2', d: '#0b452e', p: 1350 },
    { n: 'تين بعد المطر', k: ['mint', 'fig', 'oud'], i: ['#d0347a', '#5b3fb5', '#ff9a7a'], g: '#fbeff5', d: '#3a1145', p: 1400 },
    { n: 'ورد بالليل', k: ['naring', 'rose', 'oud'], i: ['#ee1238', '#ff7f9c', '#ff9d4d'], g: '#fff0ee', d: '#5c0014', p: 1450 }
  ];
  const TIMES = ['أول ما ترش', 'بعد نص ساعة', 'بعد خمس ساعات'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), kk = h => rgb(h).map(v => -Math.log(Math.max(v, .03)));

  /* page pieces */
  let sc = 0, stage = 0, mode = 'hero'; const mix = ['naring', 'rose', 'oud'];
  $('#pick').insertAdjacentHTML('beforeend', SC.map((s, i) => `<label><input type="radio" name="s" value="${i}" ${i ? '' : 'checked'} style="--i:${s.i[0]};--j:${s.i[1]};--k:${s.i[2]}"><span>${s.n}</span></label>`).join(''));
  $('#shelf').innerHTML = Object.keys(ING).map(k => `<button type="button" data-k="${k}" style="background-image:${pic(k)}"><span>${ING[k][0]}</span></button>`).join('');
  $('#scents').innerHTML = SC.map((s, i) => `<li data-i="${i}"><h3>${s.n}</h3><p>${s.k.map(k => ING[k][0]).join('، ')}. إزازة ٥٠ مللي</p><button type="button" class="btn" data-add="${s.n}" data-price="${s.p}">ضيفها بـ ${ar(s.p)} ج</button></li>`).join('');
  const layers = $$('.fill i'), bottle = $('#bottle');

  /* colour: everything on screen follows one target palette */
  let T, C; const target = () => {
    if (mode == 'time') { const a = ING[SC[sc].k[stage]]; return { i: [a[1], a[2], SC[sc].i[1]], g: a[3], d: a[4] } }
    if (mode == 'mix' && mix.length) { const a = mix.map(k => ING[k]); return { i: [a[0][1], (a[1] || a[0])[a[1] ? 1 : 2], (a[2] || a[0])[a[2] ? 1 : 2]], g: a[0][3], d: a[a.length - 1][4] } }
    return SC[sc];
  };
  const paint = () => {
    const t = target(); T = [...t.i.map(kk), rgb(t.g), rgb(t.d)].flat(); C = C || [...T]; root.style.setProperty('--deep', t.d); root.style.setProperty('--ground', t.g); root.style.setProperty('--pop', t.i[0]); $('meta[name=theme-color]').content = t.g;
    const use = mode == 'time' ? SC[sc].k.map((k, i) => [k, i <= stage ? -8 : 112]) : mode == 'mix' ? mix.map((k, i) => [k, i ? i / mix.length * 100 : -8]) : [];
    layers.forEach((l, i) => { const u = use[i]; if (u) l.style.backgroundImage = pic(u[0]); l.style.setProperty('--a', (u ? u[1] : 112) + '%') });
    dirty = 90;
  };
  const notes = () => $('#notes').innerHTML = SC[sc].k.map((k, i) => `<li class="${i == stage ? 'on' : ''}"><h3>${TIMES[i]}: ${ING[k][0]}</h3><p>${ING[k][5]}</p></li>`).join('');
  const setScent = i => { if (i == sc) return; sc = i; $$('#pick input')[i].checked = true; notes(); paint(); burst(1) };
  $('#pick').addEventListener('change', e => setScent(+e.target.value));
  for (const li of $$('#scents li')) for (const t of ['pointerenter', 'focusin']) li.addEventListener(t, () => setScent(+li.dataset.i));

  /* mixing */
  const showMix = () => {
    $$('#shelf button').forEach(b => b.setAttribute('aria-pressed', mix.includes(b.dataset.k)));
    $('#mine').textContent = mix.length ? 'هفّة ' + mix.map(k => ING[k][0]).join(' و') : 'الإزازة فاضية. دوس على أول مكوّن.'; $('#addmix').disabled = !mix.length;
  };
  $('#shelf').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, i = mix.indexOf(k); if (i >= 0) mix.splice(i, 1); else { if (mix.length == 3) mix.shift(); mix.push(k) } showMix(); paint(); burst(1.1) });

  /* bag */
  const bag = [], cart = $('#cart'); const draw = () => {
    $('#count').textContent = ar(bag.reduce((a, b) => a + b.q, 0)); $('#items').innerHTML = bag.map((b, i) => `<li><span>${b.n}${b.q > 1 ? ` (${ar(b.q)})` : ''}</span><b>${ar(b.p * b.q)} ج</b><button type="button" data-x="${i}" aria-label="شيل ${b.n}">شيل</button></li>`).join('');
    $('#sum').textContent = bag.length ? `المجموع ${ar(bag.reduce((a, b) => a + b.p * b.q, 0))} ج` : 'لسه فاضية. ابدأ بعلبة العيّنات.'; $('#order').hidden = !bag.length;
  };
  const add = (n, p, b) => { const f = bag.find(x => x.n == n); f ? f.q++ : bag.push({ n, p, q: 1 }); draw(); burst(.8); clearTimeout(b._t); b._s = b._s || b.textContent; b.textContent = 'اتضافت للشنطة'; b._t = setTimeout(() => b.textContent = b._s, 1600) };
  document.addEventListener('click', e => { const a = e.target.closest('[data-add]'), x = e.target.closest('[data-x]'); if (a) add(a.dataset.add, +a.dataset.price, a); if (x) { bag.splice(+x.dataset.x, 1); draw() } });
  $('#addmix').addEventListener('click', e => add($('#mine').textContent, 1450, e.currentTarget)); $('#bag').addEventListener('click', () => { draw(); cart.showModal() });
  $('#order').addEventListener('click', () => { bag.length = 0; draw(); $('#sum').textContent = 'طلبك اتسجّل. هنكلمك النهارده نأكد العنوان.' });
  cart.addEventListener('click', e => e.target == cart && cart.close());

  /* the big word is drawn into the liquid so the flow can bend it, with the middle letter inside the bottle */
  const wordEl = $('.word'), wc = document.createElement('canvas'); let slots = [], secs = [], box = null, wordBox = null, dirty = 60;
  const layout = () => {
    slots = $$('.slot').filter(s => s.offsetParent); secs = $$('[data-s]'); if (!window.Ink) return; Ink.size();
    const r = wordEl.getBoundingClientRect(), k = Math.min(2048 / r.width, (devicePixelRatio || 1) * 1.2, 1.6), fs = parseFloat(getComputedStyle(wordEl).fontSize) * k; wc.width = r.width * k; wc.height = r.height * k; const c = wc.getContext('2d');
    c.font = `700 ${fs}px Marhey`; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; const wd = t => c.measureText(t).width, max = wc.width * .985; let n = 0; const str = i => 'ه' + 'ـ'.repeat(i) + 'فّ' + 'ـ'.repeat(i) + 'ة';
    while (n < 40 && wd(str(n + 1)) < max) n++;
    const s = str(n), pre = wd('ه' + 'ـ'.repeat(n) + '\u200d'), upto = wd('ه' + 'ـ'.repeat(n) + 'فّ\u200d'), x = Math.min(wc.width / 2 + (pre + upto) / 2, wc.width - 2), y = wc.height * .76; c.clearRect(0, 0, wc.width, wc.height); c.fillStyle = '#000'; c.fillText(s, Math.max(x, wd(s) + 2), y); Ink.text(wc); dirty = 90;
  };

  /* per frame: move the bottle between the places reserved for it, pick the section, feed the liquid */
  const ease = t => t * t * (3 - 2 * t), hour = $('#hour'), bar = $('#bar'), timeSec = $('.time'), tell = $('.tell'); let lastY = scrollY, lastHour = '';
  const place = () => {
    const vh = innerHeight, y = scrollY; let best = 'hero', a = 0, f = 0;
    for (const s of secs) if (s.getBoundingClientRect().top < vh * .55) best = s.dataset.s;
    const tr = timeSec.getBoundingClientRect(), p = Math.max(0, Math.min(1, -tr.top / (tr.height - vh))), st = Math.min(2, Math.floor(p * 3));
    if (best != mode || (st != stage)) { const ch = st != stage; mode = best; stage = st; if (ch) $$('#notes li').forEach((l, i) => l.classList.toggle('on', i == st)); paint(); mode == 'time' && burst(.7) }
    const min = p < 1 / 3 ? p * 90 : p < 2 / 3 ? 30 + (p - 1 / 3) * 810 : 300 + (p - 2 / 3) * 540, h = Math.floor(min / 60), mm = Math.round(min % 60 / 5) * 5, txt = min < 3 ? 'أول ما ترش' : 'بعد ' + [h && ['', 'ساعة', 'ساعتين'][h] || h && ar(h) + ' ساعات', mm && mm < 60 && ar(mm) + (mm > 10 ? ' دقيقة' : ' دقايق')].filter(Boolean).join(' و'); if (txt != lastHour) hour.textContent = lastHour = txt; bar.style.transform = `scaleX(${p})`; tell.style.opacity = vh > innerWidth ? Math.max(0, Math.min(1, (tr.bottom / vh - .72) / .24)) : '';
    const R = slots.map(s => s.getBoundingClientRect()), S = slots.map(s => s.closest('[data-s]').getBoundingClientRect()); let r = R[0], x = r.left, t = r.top, w = r.width;
    for (let i = 1; i < R.length; i++) { const e = ease(Math.max(0, Math.min(1, 1 - S[i].top / vh))); x += (R[i].left - x) * e; t += (R[i].top - t) * e; w += (R[i].width - w) * e }
    const nb = [x, t, w, w * 1641 / 761]; if (!box || nb.some((v, i) => Math.abs(v - box[i]) > .2)) { bottle.style.transform = `translate3d(${x}px,${t}px,0) scale(${w / 480})`; dirty = Math.max(dirty, 2) } box = nb;
    if (Ink) { Ink.b = nb; const q = wordEl.getBoundingClientRect(); Ink.w = [q.left, q.top, q.width, q.height]; Ink.calm.fill(-1e5); let i = 0; for (const c of calm) { const q = c.getBoundingClientRect(); if (q.bottom > -80 && q.top < vh + 80 && i < 3) { Ink.calm.set([q.left, q.top, q.right, q.bottom], 4 * i++) } } Ink.fill += ((mode == 'time' || mode == 'mix' ? 1 : 0) - Ink.fill) * .08 }
    const dy = y - lastY; lastY = y; if (dy) dirty = Math.max(dirty, 2); return dy;
  };
  const Ink = window.Ink, calm = $$('[data-calm]'), D3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; let queue = 0;
  function burst(n) { if (!Ink || Ink.dead) return; queue = n; dirty = 160 }
  const puff = n => { const [x, y, w, h] = box, cx = x + w / 2, cy = y + h * .6; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + Math.random(), v = 420 * n; Ink.splat(cx + Math.cos(a) * w * .62, cy + Math.sin(a) * h * .3, Math.cos(a) * v, Math.sin(a) * v, D3[i % 3], .0055, .85 * n) } };
  const drift = (t, dt) => { const [x, y, w, h] = box, cx = x + w / 2, cy = y + h * .55, M = Math.min(Ink.W, Ink.H); for (let i = 0; i < 3; i++) { const a = t * (.31 + i * .07) + i * 2.1, rx = Math.min(Ink.W * .36, M * .62), px = cx + Math.cos(a) * rx * (.55 + .45 * Math.sin(t * .23 + i)), py = cy + Math.sin(a * 1.3) * M * .33; Ink.splat(px, py, -Math.sin(a) * 210 * dt * 9, (Math.cos(a * 1.3) * 160 - 70) * dt * 9, D3[i], .0034, 1.15 * dt) } };
  const pointer = new Map(); if (Ink && !calmMotion) { let c = 0; const mv = (id, x, y) => { const p = pointer.get(id); if (p) { p.dx += x - p.x; p.dy += y - p.y } pointer.set(id, { x, y, dx: p ? p.dx : 0, dy: p ? p.dy : 0, c: p ? p.c : c++ % 3 }) };
    addEventListener('mousemove', e => mv('m', e.clientX, e.clientY), { passive: true }); addEventListener('touchmove', e => { for (const t of e.changedTouches) mv(t.identifier, t.clientX, t.clientY) }, { passive: true }); addEventListener('touchend', e => { for (const t of e.changedTouches) pointer.delete(t.identifier) }, { passive: true }) }

  const colours = dt => { const e = 1 - Math.exp(-dt * 3.2); let far = 0; for (let i = 0; i < T.length; i++) { const d = T[i] - C[i]; far = Math.max(far, Math.abs(d)); C[i] += d * e } Ink.K = [C.slice(0, 3), C.slice(3, 6), C.slice(6, 9)]; Ink.G = C.slice(9, 12); Ink.D = C.slice(12, 15); return far > .01 };
  let prev = 0, slow = 0, seen = 0, rest = false;
  const frame = t => {
    const raw = prev ? t - prev : .016, dt = Math.min(raw, .033); prev = t; const dy = place(); if (!Ink || Ink.dead) return; const moving = colours(raw > .1 ? .1 : raw);
    // adapt to the device: lower resolution first, then stop the flow and only redraw when something changes
    if (!rest && raw < 1) { slow += (raw * 1000 - slow) * .05; if (++seen > 45 && slow > 27) { seen = 0; slow = 16; if (Ink.q > .5) Ink.quality(Ink.q - .25); else rest = true } }
    if (Ink.still || rest) { if (queue) { puff(queue); queue = 0; for (let i = 0; i < 14; i++) Ink.step(.03) } if (dirty > 0 || moving) { dirty--; Ink.show(1) } return }
    if (queue) { puff(queue); queue = 0 } drift(t, dt);
    for (const p of pointer.values()) if (p.dx || p.dy) { const v = Math.hypot(p.dx, p.dy), k = Math.min(1, 160 / v) * 7.5; Ink.splat(p.x, p.y, p.dx * k, p.dy * k, D3[p.c], .0016, Math.min(.5, v * .012)); if (Math.random() < .03) p.c = (p.c + 1) % 3; p.dx = p.dy = 0 }
    if (Math.abs(dy) > 1) Ink.splat(box[0] + box[2] / 2, box[1] + box[3] * .5, 0, -Math.max(-90, Math.min(90, dy)) * 5, null, .03);
    Ink.step(dt); Ink.show(t);
  };

  if (!calmMotion && window.Lenis) { const l = new Lenis({ autoRaf: false, anchors: true }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); cart.addEventListener('close', () => l.start()); $('#bag').addEventListener('click', () => l.stop()) }
  gsap.ticker.lagSmoothing(0); notes(); showMix(); draw(); paint();
  const start = () => { layout(); place(); if (Ink) { colours(9); let i = 0; const t0 = performance.now(); (function warm() { for (let j = 0; j < 6; j++, i++) { if (i % 16 == 0 && i < 40) puff(1 - i / 90); drift(i * .09, .05); Ink.step(.03) } window.PRE && PRE.report(Math.min(1, i / 54)); if (i < 54 && performance.now() - t0 < 900) return setTimeout(warm, 0); PRE.report(1); Ink.show(1); gsap.ticker.add(frame) })() } else { PRE.report(1); gsap.ticker.add(frame) } };
  Promise.race([document.fonts.load('700 100px Marhey', 'هفّة'), new Promise(r => setTimeout(r, 4000))]).then(start, start);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120) }); document.addEventListener('visibilitychange', () => { prev = 0 });
})();
