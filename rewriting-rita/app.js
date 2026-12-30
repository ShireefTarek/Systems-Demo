const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const smooth = !calm && window.Lenis && matchMedia('(pointer:fine)').matches ? new Lenis({ lerp: .12 }) : null;
if (smooth) requestAnimationFrame(function f(t) { smooth.raf(t); requestAnimationFrame(f) });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { let t = $(a.hash); if (!t) return; if (t.hidden) t = $('#ok'); e.preventDefault(); smooth ? smooth.scrollTo(t, { duration: 1.1 }) : t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }) }));

/* type set to a measure by its width axis alone */
const fits = $$('.fit').map(el => ({ el, rows: $$('span', el).map(s => ({ s, to: 100 })) }));
function measure() {
  for (const f of fits) {
    const w = f.el.clientWidth;
    for (const r of f.rows) {
      const was = r.s.style.fontStretch; let a = 50, b = 150;
      for (let i = 0; i < 9; i++) { const m = (a + b) / 2; r.s.style.fontStretch = m + '%'; r.s.offsetWidth > w ? b = m : a = m }
      r.to = a; r.s.style.fontStretch = f.done ? a + '%' : was || '50%';
    }
  }
}
function grow(f) {
  if (f.done) return; f.done = true; const t0 = performance.now(), D = calm ? 1 : 1100;
  requestAnimationFrame(function step(t) { let end = true; f.rows.forEach((r, i) => { const x = Math.min(Math.max((t - t0 - i * 110) / D, 0), 1), e = 1 - Math.pow(1 - x, 4); if (x < 1) end = false; r.s.style.fontStretch = 50 + (r.to - 50) * e + '%' }); end || requestAnimationFrame(step) });
}

/* red pen */
const NS = 'http://www.w3.org/2000/svg'; let seed = 7; const rnd = (a = 1) => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * 2 * a;
const curve = p => { let d = `M${p[0]}`; for (let i = 1; i < p.length - 1; i++)d += `Q${p[i]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`; return d + `L${p[p.length - 1]}` };
function pen(host, cls, make) { let s = $('.' + cls, host); if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'pen ' + cls); s.setAttribute('aria-hidden', true); s.innerHTML = '<path pathLength="1"/>'; host.append(s) } s.firstChild.setAttribute('d', curve(make(host.offsetWidth, host.offsetHeight))) }
const ring = (w, h) => { const o = [], px = Math.min(16, w * .05), py = 11; for (let i = 0; i <= 30; i++) { const a = -2.2 + i / 30 * 6.9, k = 1 + i / 30 * .035; o.push([+(w / 2 + Math.cos(a) * (w / 2 + px) * k + rnd(2)).toFixed(1), +(h / 2 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .72) * (h / 2 + py) * k + rnd(2)).toFixed(1)]) } return o };
const cross = (w, h) => { const n = Math.max(3, Math.round(h / 26)) * 2, o = []; for (let i = 0; i <= n; i++)o.push([i % 2 ? w * (.97 + rnd(.03)) : w * (.03 + rnd(.03)), h * (.12 + .76 * i / n) + rnd(4)]); return o };
const fx = $$('.fx'), count = $('#count'), prof = $('#profile');
function ink() { seed = 7; for (const f of fx) { const o = $('.old', f), inset = f === fx[0]; pen(o, 'ring', inset ? (w, h) => ring(w * .86, h * .62).map(([x, y]) => [x + w * .07, y + h * .19]) : ring); pen(o, 'cross', cross) } $$('#bars .st').forEach((e, i) => { const v = $('svg', e), w = v.clientWidth, h = e.clientHeight / 2, p = []; for (let k = 0; k <= 8; k++)p.push([Math.round(w * k / 8), Math.round(h + (k % 2 ? 3 : -3) + rnd(2))]); v.firstChild.setAttribute('d', curve(p)) }) }
function fix(f) {
  if (f.classList.contains('on')) return; f.classList.add('on', 'seen'); const n = $$('.fx.on').length;
  prof.style.setProperty('--k', n); count.textContent = n + ' of 8 fixed'; if (n === 8) { $('#pt').textContent = 'Now it sounds like Rita'; $('.intro p').textContent = 'Same job, same person, eight small fixes.'; $('#all').hidden = true }
}
fx.forEach(f => { const b = document.createElement('button'); b.type = 'button'; b.className = 'do'; b.textContent = 'Fix the ' + f.dataset.n; $('.note', f).append(b); f.addEventListener('click', () => fix(f)) });
$('#all').onclick = () => fx.forEach((f, i) => setTimeout(fix, calm ? 0 : i * 260, f));

/* your headline */
const make = $('#make'), EX = [['small shops', 'get found on Google', 'Web designer', '60 shops and counting'], ['new nurses', 'survive their first night shift', 'Ward sister', '14 years on the same ward'], ['restaurants', 'stop losing money on delivery', 'Accountant', 'I also read the small print'], ['teenagers', 'stop being scared of maths', 'Teacher', 'three schools, 2,000 students'], ['founders', 'hire their first ten people', 'Recruiter', '31 startups so far']]; let ex = 0;
const inp = Object.fromEntries($$('.in').map(e => [e.dataset.k, e]));
function head() {
  const v = n => inp[n].textContent.replace(/\s+/g, ' ').trim(), t = `I help ${v('who') || '…'} ${v('what') || '…'}. ${v('role') || '…'}${v('proof') ? ', ' + v('proof') : ''}`;
  $$('[data-cut]').forEach(p => p.textContent = t); $('#len').textContent = `${t.length} characters. LinkedIn gives you 220.`; $('.ruler .fill').style.width = Math.min(t.length / 220, 1) * 100 + '%'; return t;
}
const show = () => { ['who', 'what', 'role', 'proof'].forEach((k, i) => inp[k].textContent = EX[ex][i]); head() };
make.oninput = head; make.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('.in')) { e.preventDefault(); e.target.blur() } }; make.onsubmit = e => e.preventDefault(); $('#ex').onclick = () => { ex = (ex + 1) % EX.length; show() };
$('#copy').onclick = async e => { const b = e.currentTarget, t = head(); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied' } catch { getSelection().selectAllChildren($('[data-cut="4"]')); b.textContent = 'Selected, now copy it' } setTimeout(() => b.textContent = 'Copy my headline', 1800) };

/* lessons */
$('#bars').innerHTML = [['Your banner', 'One line worth the space', 9], ['Your photo', 'Shot on your phone, by a window', 14], ['Your headline', 'Ten drafts, then the good one', 22], ['Your About', 'The scene you open with', 26], ['Your experience', 'Duties out, differences in', 31], ['Your skills', 'Three to keep', 8], ['Your posts', 'Five you can write this month', 28], ['Your messages', 'Invitations people answer', 19]].map(([a, b, m]) => `<li style="--m:${m}"><div><h3>${a}</h3><p>${b}</p></div><div class="st"><svg aria-hidden="true"><path pathLength="1"/></svg><span class="min">${m} minutes</span></div></li>`).join('');

/* invitation */
const join = $('#join'), pay = $('.btn', join), err = $('.err', join);
join.onchange = () => pay.textContent = `Enrol for $${join.plan.value}`;
join.oninput = () => err.textContent = '';
join.onsubmit = e => {
  e.preventDefault(); const n = join.elements.name.value.trim(), m = join.elements.email.value.trim();
  if (!n) { err.textContent = 'Rita needs a name to reply to.'; return join.elements.name.focus() }
  if (!/^\S+@\S+\.\S+$/.test(m)) { err.textContent = 'That email is missing something. Check it and try again.'; return join.elements.email.focus() }
  const ok = $('#ok'); $('.hand', ok).textContent = `Hi ${n}! Go and find a plain wall.`; $('.more', ok).textContent = `Your first lesson is on its way to ${m}.` + (join.plan.value === '129' ? ' Send us your profile link when you have finished lesson eight, and the red pen comes out.' : ''); join.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
};

/* pencil draws a line as you read */
const pencil = $('#pencil'); let room = 0;
const move = () => { const h = document.documentElement.scrollHeight - innerHeight; pencil.style.setProperty('--go', Math.max(room, 0) * Math.min(scrollY / h, 1) + 'px') };
const lay = () => { room = document.documentElement.clientWidth - pencil.offsetWidth - 12; measure(); ink(); head(); move() };
addEventListener('scroll', move, { passive: true }); let rt, lw = innerWidth; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lw || matchMedia('(pointer:fine)').matches) { lw = innerWidth; lay() } }, 120) });
document.fonts.ready.then(() => { show(); lay(); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('seen'); const f = fits.find(f => f.el === e.target); f && grow(f) }), { threshold: .35 }); const go = () => document.documentElement.classList.contains('pre-on') ? setTimeout(go, 80) : [...fits.map(f => f.el), ...fx, ...$$('#bars li')].forEach(e => io.observe(e)); go() });
window.RITA = { fix, fx };
