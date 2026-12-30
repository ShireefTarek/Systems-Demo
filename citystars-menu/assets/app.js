(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, cabin = $('.cabin'), view = $('.view'), cloud = $('.cloud'), place = $('.place');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-width:820px),(orientation:portrait)'), side = matchMedia('(max-height:520px) and (orientation:landscape)');
  const trips = $$('.trip'), num = n => Number(n).toLocaleString('en-US');

  /* ---------- pictures: fetch each one once, keep it decoded ---------- */
  const got = new Map();
  const load = src => {
    if (upright.matches && /^assets\/img\/[a-z]+\.webp/.test(src)) src = src.replace('.webp', '-m.webp');   // phones: the small copy
    if (!got.has(src)) got.set(src, new Promise(ok => { const i = new Image(); i.alt = ''; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => { got.delete(src); ok(null); }; i.src = src; }));
    return got.get(src);
  };

  /* ---------- the window: a cloud goes by, and behind it is the next place ---------- */
  let shown = $('img', view).getAttribute('src'), want = null, busy = false;
  const swap = (img, light) => { const old = $$('img', view); view.append(img); old.forEach(o => o.remove()); body.style.setProperty('--light', light); };
  async function show(src, light, name) {
    want = { src, light, name };
    if (busy) return;
    busy = true;
    while (want) {
      const go = want; want = null;
      place.textContent = go.name || '';
      if (go.src === shown) { body.style.setProperty('--light', go.light); continue; }
      const img = await load(go.src);
      if (!img || (want && want.src !== go.src)) continue;
      if (calm.matches || !cloud.animate || !body.classList.contains('open')) { swap(img.cloneNode(), go.light); shown = go.src; continue; }
      place.style.opacity = 0;
      const pass = cloud.animate([{ transform: 'translateX(-62%)', opacity: 0 }, { opacity: 1, offset: .18 }, { transform: 'translateX(0)', opacity: 1, offset: .5, easing: 'linear' }, { opacity: 1, offset: .8 }, { transform: 'translateX(62%)', opacity: 0 }], { duration: 1150, easing: 'linear' });
      await new Promise(r => setTimeout(r, 575));
      swap(img.cloneNode(), go.light); shown = go.src; place.style.opacity = '';
      await new Promise(r => { pass.onfinish = r; pass.oncancel = r; setTimeout(r, 700); });
    }
    busy = false;
  }
  window.cabinShow = show;

  /* ---------- the blind goes up once the first view is ready ---------- */
  const first = load(shown), wall = load(getComputedStyle($('.wall')).backgroundImage.slice(5, -2));
  Promise.race([Promise.all([first, wall]), new Promise(r => setTimeout(r, 7000))]).then(() => requestAnimationFrame(() => body.classList.add('open')))
    .then(async () => { for (const t of trips) await load(t.dataset.img); });

  /* ---------- the trip you are reading is the one in the window ---------- */
  let now = null, over = null, openOne = null;   // over: a trip the mouse really moved onto, not one that scrolled under it
  const light = t => {
    if (!t || t === now) return;
    now && now.classList.remove('now'); now = t; t.classList.add('now');
    show(t.dataset.img, t.dataset.light, t.dataset.place);
  };
  function nearest() {
    const top = upright.matches && !side.matches ? cabin.getBoundingClientRect().bottom : 0, far = Math.max(1, root.scrollHeight - innerHeight), line = top + (innerHeight - top) * (.12 + .74 * Math.min(1, scrollY / far));
    if (scrollY < 30) return trips[0];
    if (openOne) { const r = openOne.getBoundingClientRect(); if (Math.min(r.bottom, innerHeight) - Math.max(r.top, top) > (innerHeight - top) * .35) return openOne; }
    let best = null, d = 1e9;
    for (const t of trips) { const r = t.getBoundingClientRect(), k = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line)); if (k < d) { d = k; best = t; } }
    return best;
  }
  let tick = 0, rest = 0;
  const onScroll = () => {
    over = null;
    if (!tick) tick = requestAnimationFrame(() => {
      tick = 0;
      if (upright.matches && !side.matches) cabin.style.setProperty('--s', Math.max(0, Math.min(1, scrollY / (innerHeight * .13))).toFixed(3));
    });
    clearTimeout(rest); rest = setTimeout(() => { if (!over) light(nearest()); }, 130);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  trips.forEach(t => {
    t.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && over !== t && (e.movementX || e.movementY)) { over = t; clearTimeout(t.w); t.w = setTimeout(() => over === t && light(t), 120); } });
    t.addEventListener('pointerleave', () => { if (over === t) over = null; });
    t.addEventListener('focusin', () => light(t));
  });
  if (trips.length) { onScroll(); light(trips.find(t => t.dataset.img === shown) || trips[0]); }

  /* ---------- the world outside is far away, so it moves less than the frame ---------- */
  if (!calm.matches && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
    view.style.setProperty('--px', ((e.clientX / innerWidth - .5) * -3).toFixed(2) + '%'); view.style.setProperty('--py', ((e.clientY / innerHeight - .5) * -3).toFixed(2) + '%');
  }, { passive: true });

  /* ---------- opening a trip ---------- */
  function toggle(t, on) {
    t.classList.toggle('on', on); $('.row', t).setAttribute('aria-expanded', on);
  }
  function open(t, on = !t.classList.contains('on')) {
    if (on && openOne && openOne !== t) {   // closing the one above must not throw the page about
      const y = t.getBoundingClientRect().top, was = openOne.querySelector('.more'), above = openOne.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING;
      if (above) { was.style.transition = 'none'; toggle(openOne, false); was.offsetHeight; scrollBy({ top: t.getBoundingClientRect().top - y, behavior: 'instant' }); was.style.transition = ''; } else toggle(openOne, false);
    }
    toggle(t, on); openOne = on ? t : null; light(t);
    if (on) setTimeout(() => {
      const top = upright.matches && !side.matches ? cabin.getBoundingClientRect().bottom : 0, y = t.getBoundingClientRect().top;
      if (y < top || y > top + (innerHeight - top) * .35) t.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    }, 60);
  }

  /* ---------- what they picked, and the message that carries it ---------- */
  trips.forEach(t => {
    const d = JSON.parse(t.dataset.trip), n = { adults: 1, child: 0, infant: 0 }, sum = $('.sum', t), go = $('.go', t), when = $('.when select', t);
    const steps = $$('.step', t), wa = go.href.split('?')[0], people = (c, a, b, m) => c === 1 ? a : c === 2 ? b : c + ' ' + m;
    function draw() {
      const pick = $('.prices input:checked', t), m = ['السلام عليكم، ده طلب حجز من جدول الرحلات:', '', '*' + d.name + '*'];
      const who = [people(n.adults, 'فرد واحد', 'فردين', 'أفراد')];
      if (n.adults > 10) who[0] = n.adults + ' فرد';
      if (n.child) who.push(people(n.child, 'طفل', 'طفلين', n.child > 10 ? 'طفل' : 'أطفال'));
      if (n.infant) who.push(people(n.infant, 'رضيع', 'رضيعين', n.infant > 10 ? 'رضيع' : 'رضّع'));
      if (d.date) m.push('السفر: ' + d.date); else if (when) m.push('السفر: ' + (when.value || 'لسه مش محدد'));
      if (d.days) m.push('المدة: ' + d.days);
      if (d.air) m.push('الطيران: ' + d.air);
      if (d.route) m.push('خط السير: ' + d.route);
      if (d.stay) m.push('الإقامة: ' + d.stay);
      if (pick) {
        const [l, r] = pick.value.split('-').map(Number), L = d.levels[l], p = L.p[r], total = p * n.adults + d.child * n.child + d.infant * n.infant;
        const hotel = [L.a, L.b].filter(Boolean).join('، ');
        if (hotel) m.push(d.label + ': ' + hotel);
        m.push('الغرفة: ' + d.rooms[r], 'السعر: ' + num(p) + ' ' + d.cur + ' للفرد', 'العدد: ' + who.join('، '), '*الإجمالي: ' + num(total) + ' ' + d.cur + '*');
        sum.innerHTML = ''; sum.append(who.join('، ') + '، ' + d.rooms[r]); const b = document.createElement('b'); b.textContent = num(total) + ' ' + d.cur; sum.append(b);
      } else {
        m.push('العدد: ' + who.join('، '), '', 'محتاج أعرف السعر والمواعيد المتاحة.');
        sum.textContent = who.join('، ') + (when && when.value ? '، ' + when.value : '');
      }
      go.href = wa + '?text=' + encodeURIComponent(m.join('\n'));
      steps.forEach(s => { const k = s.dataset.k; $('output', s).textContent = n[k]; s.children[1].disabled = n[k] <= +s.dataset.min; s.children[3].disabled = n[k] >= 40; });
    }
    steps.forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const k = s.dataset.k; n[k] = Math.max(+s.dataset.min, Math.min(40, n[k] + +b.dataset.d)); draw(); }));
    t.addEventListener('change', draw); draw();
    $('.row', t).addEventListener('click', () => open(t));
  });
  const hash = location.hash.slice(1), linked = hash && trips.find(t => t.id === decodeURIComponent(hash));
  if (linked) open(linked, true);
})();
