import { TRIPS, word, pounds } from './trips.js';
import { stamp, RATIO } from './press.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], gsap = window.gsap, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('#stage'), grid = $('#grid'), card = $('#card'), mark = $('#mark'), t0 = $('#t0'), t1 = $('#t1'), sfx = (window.PRE || {}).sfx || '';
const load = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = u });
let sheet = null, at = 0, imgs = [], tilt = 0, people = 2;

TRIPS.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${t.n}, ${t.days} days, ${pounds(t.gbp)}`; grid.append(b) });

// ---- where the sheet and the card lie on the desk
let L = {};
function place(W, H) {
  const tall = W <= H, x = parseFloat(getComputedStyle(t0).left); let a, cols = 4, rows = 2;
  if (tall) { const y = t0.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + H * .025; a = [x * .9, y, W - x * .9, H - Math.max(14, H * .025)]; cols = 3; rows = 3 } else a = [Math.max(W * .29 + x * 1.7, W * .37), H * .07, W - x * .8, H * .93];
  const aw = a[2] - a[0], ah = a[3] - a[1], mk = tall ? .1 : .24, s = Math.min(aw / (cols + 2 * mk), ah / (rows * RATIO + 2 * mk), 420), r = tall ? 0 : .026, cx = (a[0] + a[2]) / 2, cy = tall ? a[1] + (rows * RATIO + 2 * mk) * s / 2 + Math.max(0, (ah - (rows * RATIO + 2 * mk) * s) * .4) : H / 2;
  Object.assign(grid.style, { left: cx - cols * s / 2 + 'px', top: cy - rows * s * RATIO / 2 + 'px', width: cols * s + 'px', height: rows * s * RATIO + 'px', gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)`, transform: `rotate(${-r}rad)` });
  let cw, ch, ccy = H / 2; if (tall) { const top = Math.max(H * .06, 58), bot = H - t1.offsetHeight - H * .03; cw = Math.min(W - 2 * x * .8, (bot - top) / 1.18); ch = cw * 1.18; ccy = (top + bot) / 2 } else { cw = Math.min(aw, ah * 1.52); ch = cw / 1.52 }
  tilt = tall ? -1.2 : -1.8; Object.assign(card.style, { width: cw + 'px', height: ch + 'px', left: cx - cw / 2 + 'px', top: ccy - ch / 2 + 'px' });
  card.style.setProperty('--w', (tall ? cw * .29 : cw * .19) + 'px'); card.style.setProperty('--n', (tall ? cw * .058 : cw * .0335) + 'px'); gsap.set(card, { rotation: tilt });
  return L = { cx, cy, cols, rows, s, m: mk * s, r };
}
// centre of the stamp space on the card, whatever the card is doing
const slot = () => { const b = $('#slot').getBoundingClientRect(), g = stage.getBoundingClientRect(), y = +gsap.getProperty(card, 'y') || 0; return { x: b.left + b.width / 2 - g.left, y: b.top + b.height / 2 - g.top - y, r: -(tilt + 2.2) * Math.PI / 180, w: $('#slot').offsetWidth } };
const cancel = () => { const q = slot(), tall = L.cols === 3, w = q.w * (tall ? 1.5 : 1.9); Object.assign(mark.style, { width: w + 'px', left: q.x - q.w * (tall ? .84 : 1.12) + 'px', top: q.y - q.w * .02 + 'px' }) };

// ---- the trip, in words
function tell(i) {
  at = i; const t = TRIPS[i]; $('#n').textContent = t.n; $('#n').className = t.n.length > 8 ? 'long' : ''; $('#sub').innerHTML = `${word(t.days)} days, ${t.route}.<br>${pounds(t.gbp)} each, without flights.`;
  $('#legs').innerHTML = t.legs.map(l => `<li><span>${l[0]}</span><h3>${l[1]}</h3><p>${l[2]}</p></li>`).join('');
  $('#dates').innerHTML = t.go.map((g, k) => `<label><b>${g[0]}</b><i>${g[1] === 1 ? 'One place left' : g[1] + ' places left'}</i><input type="radio" name="d" value="${k}"${k === (t.go[0][1] < 2 ? 1 : 0) ? ' checked' : ''}></label>`).join(''); count();
  const w = $('#wide'), u = `assets/${t.id}-w${sfx}.webp`; w.alt = t.alt; w.style.objectPosition = `${t.at || '50%'} 50%`; w.dataset.u = u; if (imgs[i]) { w.src = `assets/${t.id}.webp` } load(u).then(() => { if (w.dataset.u === u) w.src = u });
  const row = $('#other .row'); row.replaceChildren(...TRIPS.map((o, k) => { if (k === i) return ''; const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${o.n}, ${o.days} days, ${pounds(o.gbp)}`); b.append(mini(k)); b.onclick = () => { tell(k); $('#trip').scrollIntoView() }; return b }).filter(Boolean)); row.scrollLeft = 0;
}
const minis = []; const mini = k => { if (!minis[k]) minis[k] = stamp(TRIPS[k], imgs[k], 300, matchMedia('(max-width:620px)').matches); return minis[k] };
const date = () => TRIPS[at].go[+($('#dates :checked') || { value: 0 }).value];
function count() { const max = date()[1]; people = Math.min(Math.max(people, 1), max); $('#ppl').textContent = people === 1 ? 'Just me' : word(people) + ' of us'; $('#hold .go').textContent = people === 1 ? 'Hold my place' : `Hold ${word(people).toLowerCase()} places`; const [a, b] = $$('.step button'); a.disabled = people <= 1; b.disabled = people >= max; a.style.opacity = a.disabled ? .3 : 1; b.style.opacity = b.disabled ? .3 : 1; const h = $('.held'); if (h) { h.remove(); $('#held').textContent = 'Holding is free for three days. You pay nothing until you say yes.' } }
$('#dates').addEventListener('change', count); $$('.step button').forEach((b, i) => b.onclick = () => { people += i ? 1 : -1; count() });
$('#hold').addEventListener('submit', e => {
  e.preventDefault(); const m = $('#mail'), p = $('#held'); if (!/^\S+@\S+\.\S+$/.test(m.value)) { p.textContent = 'We need an email address to hold a place. Check it and try again.'; m.focus(); return }
  const d = new Date(Date.now() + 2592e5).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); count(); p.textContent = `Held until ${d}: ${TRIPS[at].n}, ${date()[0]}, ${people === 1 ? 'one place' : word(people).toLowerCase() + ' places'}. The details are on their way to ${m.value}.`;
  const s = mark.cloneNode(true); s.removeAttribute('id'); s.removeAttribute('style'); s.setAttribute('class', 'held'); s.innerHTML = s.innerHTML.replaceAll('"rt"', '"rt2"').replaceAll('"rb"', '"rb2"').replaceAll('#rt', '#rt2').replaceAll('#rb', '#rb2'); $('#m-t', s).textContent = 'Place held'; $('#m-a', s).textContent = date()[0].replace(/^(\d+) (\w{3}).*/, '$1 $2'); $$('[id^=m-]', s).forEach(x => x.removeAttribute('id')); s.style.top = $('.who label').offsetTop - 24 + 'px'; $('.who').append(s); thump(s);
});
const thump = s => calm ? gsap.set(s, { opacity: 1 }) : gsap.fromTo(s, { opacity: 0, scale: 1.7 }, { opacity: .86, scale: 1, duration: .22, ease: 'power4.in', transformOrigin: '25% 50%' });

// ---- the card
function write(i) {
  const t = TRIPS[i], n = $('.note'); n.innerHTML = t.note.split(' ').map(w => `<span>${w}</span>`).join(' '); $('#card address').innerHTML = ['You', 'Poste Restante', t.post, t.n].filter((v, k, a) => a.indexOf(v) === k).map(l => `<span>${l}</span>`).join('');
  $('h2', t1).textContent = t.n; $('p', t1).textContent = `${word(t.days)} days, ${t.route}.`; $('.go', t1).textContent = `Read the ${word(t.days).toLowerCase()} days`; $('#m-t').textContent = t.post; $('#m-a').textContent = t.go[0][0].replace(/^(\d+) (\w{3}).*/, '$1 $2');
}
function chosen(i) {
  write(i); tell(i); grid.inert = true; grid.classList.remove('pull'); t0.inert = true; const H = stage.offsetHeight;
  gsap.killTweensOf(card); gsap.set(card, { visibility: 'visible' }); gsap.set($$('.note span'), { opacity: 0 }); gsap.set($$('#card address span'), { color: 'transparent' }); mark.style.opacity = 0;
  gsap.fromTo(card, { y: H }, { y: 0, duration: calm ? 0 : 1, delay: calm ? 0 : .3, ease: 'power3.out' }); setTimeout(() => t1.inert = false, calm ? 0 : 700); place(stage.offsetWidth, H);
}
function stuck(i) {
  cancel(); gsap.set(mark, { rotation: -9 }); if (!calm) gsap.to(card, { y: 5, duration: .07, delay: .22, yoyo: true, repeat: 1 }); thump(mark);
  gsap.to($$('.note span'), { opacity: 1, duration: .12, stagger: calm ? 0 : .055, delay: calm ? 0 : .35 }); gsap.to($$('#card address span'), { color: '#24366b', duration: .2, stagger: calm ? 0 : .22, delay: calm ? 0 : .5 });
}
function back() {
  t1.inert = true; gsap.set(mark, { opacity: 0 }); gsap.killTweensOf($$('.note span')); gsap.to(card, { y: stage.offsetHeight, duration: calm ? 0 : .7, ease: 'power2.in', onComplete: () => gsap.set(card, { visibility: 'hidden' }) });
  const end = () => { t0.inert = false; grid.inert = false; grid.children[at].focus({ preventScroll: true }) }; sheet ? sheet.back(end) : ($('#slot').replaceChildren(), grid.style.visibility = '', end());
}
$('#back').onclick = back;

// ---- start
const flat = () => { // no 3D: the same stamps, laid out as pictures
  sheet = null; document.documentElement.classList.add('nogl'); place(stage.offsetWidth, stage.offsetHeight); [...grid.children].forEach((b, i) => { b.replaceChildren(stamp(TRIPS[i], imgs[i], 420)); b.setAttribute('aria-label', TRIPS[i].n) });
  new ResizeObserver(() => { place(stage.offsetWidth, stage.offsetHeight); if (!t1.inert) cancel() }).observe(stage);
};
const pick = i => { if (sheet) return sheet.pick(i); grid.style.visibility = 'hidden'; $('#slot').replaceChildren(stamp(TRIPS[i], imgs[i], 420)); chosen(i); setTimeout(() => stuck(i), calm ? 0 : 1300) };
(async () => {
  await Promise.all([document.fonts.load('800 40px Besley'), document.fonts.load('500 40px Besley'), document.fonts.load('30px "La Belle Aurore"')]).catch(() => { });
  imgs = await Promise.all(TRIPS.map(t => load(`assets/${t.id}.webp`))); tell(0); write(0);
  try { if (new URLSearchParams(location.search).has('nogl')) throw 0; const { press } = await import('./sheet.js'); sheet = press(stage, TRIPS, imgs, { place, slot, chosen, stuck, lost: flat }) } catch (e) { if (e) console.warn(e); flat() }
  const kids = [...grid.children]; kids.forEach((b, i) => {
    b.addEventListener('pointerdown', e => { if (!sheet || e.button) return; b.setPointerCapture(e.pointerId); grid.classList.add('pull'); sheet.down(i, e) }); b.addEventListener('pointermove', e => sheet && sheet.move(e));
    for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, e => { grid.classList.remove('pull'); sheet && sheet.up(e) }); b.addEventListener('click', e => { if (!sheet || !e.detail) pick(i) }); b.addEventListener('dragstart', e => e.preventDefault());
    b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && sheet && sheet.hint(i)); b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && sheet && sheet.hint(i, 0));
  });
  let r; new ResizeObserver(() => { clearTimeout(r); r = setTimeout(() => { if (sheet && !sheet.home && !t1.inert) cancel() }, 160) }).observe(stage);
  window.PR = { sheet, pick, back, tell };
  const opened = () => { sheet && sheet.enter(); setTimeout(() => TRIPS.slice(1).reduce((p, t) => p.then(() => load(`assets/${t.id}-w${sfx}.webp`)), Promise.resolve()), 1500) };
  const pre = $('#pre'); if (!pre || pre.classList.contains('go')) opened(); else { if (sheet && !calm) gsap.set($('#gl'), { opacity: 0 }); new MutationObserver((m, o) => { if (pre.classList.contains('go')) { o.disconnect(); setTimeout(() => { gsap.set($('#gl'), { opacity: 1 }); opened() }, calm ? 0 : 350) } }).observe(pre, { attributes: true }) }
})();
