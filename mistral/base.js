// language, menu, dates. L(fr,en,ar) writes all three; style.css shows one.
const L = (f, e, a) => Array.isArray(f) ? L(...f) : `<span lang="fr">${f}</span><span lang="en">${e}</span><span lang="ar" dir="rtl">${a}</span>`;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const day = (d, o) => L(...['fr-FR', 'en-GB', 'ar-EG-u-nu-latn'].map(l => new Intl.DateTimeFormat(l, o).format(d)));
const nextDays = (dow, n, from = 1) => { const o = [], t = new Date(); for (let i = from; o.length < n; i++) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i); dow.includes(d.getDay()) && o.push(d) } return o };
const langs = () => { $$('[data-fr]', document.body).forEach(o => o.textContent = o.dataset[root.lang]); document.title = root.dataset[root.lang]; $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === root.lang)) };
$$('[data-lang]').forEach(b => b.onclick = () => { root.lang = b.dataset.lang; root.dir = root.lang === 'ar' ? 'rtl' : 'ltr'; try { localStorage.mistralLang = root.lang } catch { } const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.set('lang', root.lang); history.replaceState(0, '', u) } langs(); dispatchEvent(new Event('lang')) });
langs();
const menu = $('.menu'), shut = () => { root.classList.remove('open'); menu.setAttribute('aria-expanded', false) };
menu.onclick = () => menu.setAttribute('aria-expanded', root.classList.toggle('open')); $('#nav').onclick = e => e.target.closest('a') && shut(); addEventListener('keydown', e => e.key === 'Escape' && shut()); matchMedia('(min-width:861px)').onchange = shut;
const op = $('[data-open]'); if (op) op.innerHTML = day(nextDays([6], 1, 14)[0], { weekday: 'long', day: 'numeric', month: 'long' });
