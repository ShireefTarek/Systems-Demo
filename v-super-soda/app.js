gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 120;
/* the big set is only for screens that can show it */
const small = matchMedia('(pointer:coarse)').matches || document.getElementById('can').clientHeight * devicePixelRatio < 950, READY = 30, base = 'assets/spin/' + (small ? 's/' : '');
const W = small ? 360 : 600, H = small ? 846 : 1410, ar = n => n.toLocaleString('ar-EG');
const frames = Array(N), views = [], load = document.querySelector('.load');
const once = src => { const i = new Image(); i.src = src; return i.decode().then(() => i) }, img = src => once(src).catch(() => once(src + '?r'));

/* every canvas shows the nearest loaded frame, cut out by the shared mask */
let mask;
function view(canvas, k = 1) {
  const w = Math.round(W * k), h = Math.round(H * k); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d'); let last = -1;
  const v = { at: 0, draw(force) {
    const want = ((Math.round(v.at) % N) + N) % N; let n = -1;
    for (let d = 0; d <= N / 2; d++) { if (frames[(want + d) % N]) { n = (want + d) % N; break } if (frames[(want - d + N) % N]) { n = (want - d + N) % N; break } }
    if (n < 0 || !mask || (n === last && !force)) return; last = n;
    c.globalCompositeOperation = 'copy'; c.drawImage(frames[n], 0, 0, w, h);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(mask, 0, 0, w, h);
  } };
  views.push(v); return v;
}
const hero = view(document.getElementById('can')), cold = view(document.getElementById('can2'));

/* shelf: six angles, 60 degrees apart */
const row = document.querySelector('.row');
for (let i = 0; i < 6; i++) {
  const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `الكان من زاوية ${ar(i * 60)} درجة`); row.append(c);
  const v = view(c, .6); v.at = i * 20;
  if (!calm) for (const e of ['pointerenter', 'click']) c.addEventListener(e, () => gsap.isTweening(v) || gsap.to(v, { at: v.at + N, duration: 1.6, ease: 'power2.inOut', onUpdate: () => v.draw() }));
}

/* every fourth frame opens the page as a full turn; the rest wait until it is open, so they never hold the loader back */
(async () => {
  mask = await img('assets/spin/mask.webp');
  const order = []; for (const s of [20, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!order.includes(i)) order.push(i);
  let done = 0, q = 0;
  const line = navigator.connection || {}, last = line.saveData || /2g/.test(line.effectiveType) ? N / 2 : N, opened = document.readyState === 'complete' ? 0 : new Promise(r => addEventListener('load', r, { once: true }));
  const worker = async () => { while (q < last) { const i = order[q++]; if (q > READY) await opened; try { frames[i] = await img(base + String(i).padStart(3, '0') + '.webp') } catch { } done++;
    load.textContent = done < READY ? `بنجهز اللفة ${ar(Math.round(done / READY * 100))}٪` : 'اسحب الكان يمين أو شمال';
    if (done === 1 || done % 10 === 0 || done === last) views.forEach(v => v.draw(true)); window.PRE?.report(Math.min(1, done / READY)); } };
  await Promise.all(Array.from({ length: 8 }, worker));
})();

/* scroll and hand both add to the same angle */
const st = { scroll: 0, hand: 0, spin: 0, shown: 0 }, can = document.getElementById('can');
let drag = null;
can.addEventListener('pointerdown', e => { drag = { x: e.clientX, v: 0 }; st.spin = 0; can.setPointerCapture(e.pointerId) });
can.addEventListener('pointermove', e => { if (!drag) return; const d = -(e.clientX - drag.x) / can.clientWidth * 60; st.hand += d; drag.v = drag.v * .6 + d * .4; drag.x = e.clientX });
for (const t of ['pointerup', 'pointercancel']) can.addEventListener(t, () => { if (drag && !calm) st.spin = drag.v; drag = null });
can.addEventListener('keydown', e => { const k = { ArrowLeft: 5, ArrowRight: -5 }[e.key]; if (k) { st.hand += k; e.preventDefault() } });
gsap.ticker.add(() => { st.hand += st.spin; st.spin *= .95; const to = st.scroll + st.hand; st.shown += (to - st.shown) * (calm ? 1 : .2); hero.at = st.shown; hero.draw() });

if (!calm) { const l = new Lenis({ autoRaf: false }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); l.scrollTo(a.getAttribute('href') === '#top' ? 0 : a.getAttribute('href')) })) }

/* the label's shield grows until it fills the screen */
const shield = (el, k) => { const w = innerWidth, h = innerHeight, cx = w / 2, r = k * (w * .5 + h * .42) * 1.25, t = h * .5 - k * h * 1.05, b = h * .5 + k * h * 2.4;
  el.style.setProperty('--p', `"M${cx - r} ${t}H${cx + r}C${cx + r} ${t + (b - t) * .5} ${cx + r * .5} ${t + (b - t) * .8} ${cx} ${b}C${cx - r * .5} ${t + (b - t) * .8} ${cx - r} ${t + (b - t) * .5} ${cx - r} ${t}Z"`) };
const b2 = document.querySelector('.b2'), b3 = document.querySelector('.b3'), a = { k: 0 }, b = { k: 0 };
const q = gsap.utils.selector('.stage');
const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.spin', start: 'top top', end: 'bottom bottom', scrub: calm ? true : .6 } });
tl.to(st, { scroll: N * 2, duration: 10 }, 0)
  .to(q('h1 span:first-child'), { xPercent: 60, autoAlpha: 0, duration: 1.4 }, 1.6).to(q('h1 span:last-child'), { xPercent: -60, autoAlpha: 0, duration: 1.4 }, 1.6)
  .to(q('.n1'), { autoAlpha: 0, duration: .5 }, 1.6)
  .to(a, { k: 1, duration: 2, ease: 'power2.in', onUpdate: () => shield(b2, a.k) }, 1.8)
  .set(q('.g2'), { autoAlpha: 1 }, 2.9).from(q('.g2 span:first-child'), { xPercent: 130, duration: 1.2, ease: 'power3.out' }, 2.9).from(q('.g2 span:last-child'), { xPercent: -130, duration: 1.2, ease: 'power3.out' }, 2.9)
  .fromTo(q('.n2'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 3.8)
  .to(q('.g2 span:first-child'), { xPercent: 130, duration: 1, ease: 'power2.in' }, 5.4).to(q('.g2 span:last-child'), { xPercent: -130, duration: 1, ease: 'power2.in' }, 5.4).to(q('.n2'), { autoAlpha: 0, duration: .4 }, 5.4)
  .to(b, { k: 1, duration: 2, ease: 'power2.in', onUpdate: () => shield(b3, b.k) }, 5.4)
  .set(q('.g3'), { autoAlpha: 1 }, 6.6).from(q('.g3 span:first-child'), { xPercent: 130, duration: 1.2, ease: 'power3.out' }, 6.6).from(q('.g3 span:last-child'), { xPercent: -130, duration: 1.2, ease: 'power3.out' }, 6.6)
  .fromTo(q('.n3'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 7.5);
addEventListener('resize', () => { shield(b2, a.k); shield(b3, b.k) });

/* the shelf turns together as it passes */
if (!calm) ScrollTrigger.create({ trigger: '.shelf', start: 'top bottom', end: 'bottom top', onUpdate: s => views.slice(2).forEach((v, i) => { if (!gsap.isTweening(v)) { v.at = i * 20 + s.progress * 60; v.draw() } }) });

/* temperature */
const temp = document.getElementById('temp'), sec = document.getElementById('cold'), drops = sec.querySelector('.drops');
for (let i = 0; i < 70; i++) { const d = document.createElement('i'), s = 6 + Math.random() ** 3 * 46; d.style.cssText = `width:${s}px;height:${s * 1.12}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%`; drops.append(d) }
const words = [[4, 'متلجة. امسكها بمنديل.'], [9, 'دي هي. افتحها دلوقتي.'], [16, 'قربت، سيبها كمان شوية.'], [24, 'لسه جاية من الشمس. ادخل على التلاجة.'], [30, 'دي بقت شاي.']];
const heat = () => { const t = +temp.value; document.getElementById('deg').textContent = ar(t); temp.setAttribute('aria-valuetext', ar(t) + ' درجة'); sec.style.setProperty('--c', 1 - t / 30); document.getElementById('say').textContent = words.find(w => t <= w[0])[1]; cold.at = (30 - t) * 4; cold.draw() };
temp.addEventListener('input', heat); heat();
