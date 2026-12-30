// language, menu, and what an amount does
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L = (a, e) => `<span lang="ar">${a}</span><span lang="en" dir="ltr">${e}</span>`, num = n => Math.round(n).toLocaleString('en-US'), ar = () => root.lang === 'ar';
const digits = s => +String(s).replace(/[٠-٩]/g, d => d.charCodeAt() - 1632).replace(/٫/g, '.').replace(/[^\d.]/g, '') || 0;
const lb = $('.lang'), sync = () => { lb.textContent = ar() ? 'English' : 'عربي'; lb.lang = ar() ? 'en' : 'ar'; lb.dir = ar() ? 'ltr' : 'rtl'; document.title = root.dataset[root.lang]; $$('option[data-ar]').forEach(o => o.textContent = o.dataset[root.lang]) };
lb.onclick = () => { root.lang = ar() ? 'en' : 'ar'; root.dir = ar() ? 'rtl' : 'ltr'; try { localStorage.kofoofLang = root.lang } catch { } const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.set('lang', root.lang); history.replaceState(0, '', u) } sync(); dispatchEvent(new Event('lang')) }; sync();
const menu = $('.menu'), shut = () => { root.classList.remove('open'); menu.setAttribute('aria-expanded', false) }; menu.onclick = () => menu.setAttribute('aria-expanded', root.classList.toggle('open')); addEventListener('keydown', e => e.key === 'Escape' && shut()); matchMedia('(min-width:1081px)').onchange = shut; addEventListener('pageshow', shut);
// 6,000 pounds is one home: about 60 metres of pipe
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n < 11 ? `${n} ${few}` : `${n} ${many}`;
const does = v => {
  if (v < 100) return ['كل جنيه بيفرق، وبينزل على ماسورة الميّه نفسها.', 'Every pound counts, and it goes into the pipe itself.'];
  if (v < K.home) { const m = Math.floor(v / 100), k = Math.round(K.home / v); return [`بتمدّ ${count(m, 'متر واحد', 'مترين', 'متر', 'متر')} مواسير.${k > 1 ? ` ${count(k, 'واحد', 'اتنين', '', '').trim()} زيك يوصّلوا بيت كامل.` : ''}`, `Lays ${m} metre${m > 1 ? 's' : ''} of pipe.${k > 1 ? ` ${k} people like you connect a whole home.` : ''}`] }
  const h = Math.floor(v / K.home), left = K.homes - K.got / K.home; if (h >= left) return ['بتوصّل النجع كله. واللي يزيد بيروح للنجع اللي بعده.', 'Connects the whole village. Anything over goes to the next one.'];
  return [h === 1 ? 'بتوصّل بيت كامل، بالحنفية.' : `بتوصّل ${count(h, '', 'بيتين كاملين', 'بيوت كاملة', 'بيت كامل')}.`, h === 1 ? 'Connects one whole home, tap included.' : `Connects ${h} whole homes.`];
};
const phoneOk = t => { const d = t.replace(/[٠-٩]/g, c => c.charCodeAt() - 1632).replace(/[\s()-]/g, ''); return /^(\+?20|0)?1[0125]\d{8}$/.test(d) || /^\+(?!20)\d{8,14}$/.test(d) };
const check = (f, er, rules) => { $$('[aria-invalid]', f).forEach(e => e.removeAttribute('aria-invalid')); for (const [bad, msg, el] of rules) if (bad) { er.hidden = false; er.innerHTML = L(...msg); if (el) { el.setAttribute('aria-invalid', true); el.focus() } return false } er.hidden = true; return true };
