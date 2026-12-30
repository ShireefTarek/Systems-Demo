// language, menu, home search, visiting status. L(ar,en) writes both; style.css shows the right one.
const L = (a, e) => Array.isArray(a) ? L(a[0], a[1]) : `<span lang="ar">${a}</span><span lang="en" dir="ltr">${e}</span>`;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, isEn = () => root.lang === 'en';
const cairo = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts().map(x => [x.type, x.value])); return +p.hour + p.minute / 60 };
const langs = () => { // text that cannot hold two spans: options, title
  $$('[data-ar]', document.body).forEach(o => o.textContent = isEn() ? o.dataset.en : o.dataset.ar); document.title = isEn() ? root.dataset.en : root.dataset.ar;
};
$('[data-lang]').onclick = () => {
  root.lang = isEn() ? 'ar' : 'en'; root.dir = isEn() ? 'ltr' : 'rtl'; try { localStorage.rowaaLang = root.lang } catch { }
  const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.set('lang', root.lang); history.replaceState(0, '', u) }
  langs(); dispatchEvent(new Event('lang'));
};
langs();
const menu = $('.menu'), shut = () => { root.classList.remove('open'); menu.setAttribute('aria-expanded', false) };
menu.onclick = () => menu.setAttribute('aria-expanded', root.classList.toggle('open'));
$('#nav').onclick = e => e.target.closest('a') && shut(); addEventListener('keydown', e => e.key === 'Escape' && shut()); matchMedia('(min-width:1181px)').onchange = shut;

const q = $('#q');
if (q) {
  const ul = $('#ql'), norm = s => s.toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^(د\.?|dr\.?)\s+/, '').trim();
  let at = -1;
  const row = (h, a, b, c = '') => `<li role="option" class="${c}"><a href="${h}" tabindex="-1"><b>${a}</b><span class="r">${b}</span></a></li>`;
  const look = () => {
    const t = norm(q.value), out = []; at = -1; if (t.length < 2) { ul.hidden = true; q.setAttribute('aria-expanded', false); return }
    const hit = s => { s = norm(s); return s.includes(t) || (s.length > 3 && t.includes(s)) || t.split(' ').some(w => w.length > 3 && s.includes(w)) };
    const to = new Set(RW.find.filter(f => f.k.some(hit)).map(f => f.to)); RW.spec.forEach(s => s.n.some(hit) && to.add(s.id));
    if (to.delete('er')) out.push(row('tel:' + RW.tel[1], L('قد تكون حالة طارئة. اتصل الآن', 'This may be an emergency. Call now'), `<bdi dir="ltr">${RW.tel[0]}</bdi>`, 'er'), row('emergency.html', L('متى تأتي فورًا', 'When to come at once'), L('الطوارئ', 'Emergency')));
    RW.doc.filter(d => d.n.some(hit)).forEach(d => out.push(row(`dr-${d.id}.html`, L(d.n), L(d.r))));
    to.forEach(id => { const s = RW.spec.find(s => s.id === id); out.push(row(`specialty-${id}.html`, L(s.n), L('تخصص', 'Specialty'))); RW.doc.filter(d => d.sp === id && !d.n.some(hit)).forEach(d => out.push(row(`dr-${d.id}.html`, L(d.n), L(d.r)))) });
    ul.innerHTML = out.slice(0, 7).join('') || `<li class="no">${L('لم نجد شيئًا بهذه الكلمة. جرّب كلمة أبسط، أو اتصل بنا وسنوجّهك.', 'Nothing matches that. Try a simpler word, or call us and we will point you the right way.')}</li>`;
    ul.hidden = false; q.setAttribute('aria-expanded', true);
  };
  q.oninput = look; q.onfocus = look;
  q.onkeydown = e => {
    const o = $$('[role=option]', ul); if (e.key === 'Escape') { ul.hidden = true; return }
    if (e.key === 'Enter') { const a = $('a', o[Math.max(at, 0)]); a && !ul.hidden && (location.href = a.href); return }
    if (!o.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return; e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length;
    o.forEach((x, i) => { x.setAttribute('aria-selected', i === at); x.id = 'o' + i }); q.setAttribute('aria-activedescendant', 'o' + at); o[at].scrollIntoView({ block: 'nearest' });
  };
  document.addEventListener('pointerdown', e => e.target.closest('.find') || (ul.hidden = true));
  $$('[data-q]').forEach(b => b.onclick = () => { q.value = b.dataset.q.split('|')[+isEn()]; q.focus(); look() });
  const h = cairo(), v = $('[data-visit]'); if (h >= 16 && h < 20) v.innerHTML = L('الزيارة مفتوحة الآن، حتى 8 مساءً', 'Visiting is open now, until 8 pm');
}
