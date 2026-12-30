(() => {
  const $ = q => document.querySelector(q), ar = n => n.toLocaleString('ar-EG'), sm = window.SM || '', W = 3200, H = 2400;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const P = { fatar: [1600, 0, 0, 0], ghada: [0, 0, 1, 0], fahm: [1600, 1200, 0, 1], helw: [0, 1200, 1, 1] }, at = [[420, 400], [1090, 390], [690, 820]];
  const D = [
    ['ful', 'fatar', 0, 'فول بالطماطم', 65, 'مدمّس على نار هادية من بالليل، وعليه زيت بلدي وكمون.', 'فول|زيت حار|طماطم|بقدونس|كمون'],
    ['taameya', 'fatar', 1, 'طعمية', 55, 'سبع حبّات سخنين، مقرمشين من برّه وخضرا من جوّه.', 'فول مدشوش|كزبرة|شبت|سمسم|توم'],
    ['bread', 'fatar', 2, 'عيش بلدي', 15, 'من الفرن للترابيزة. أربع أرغفة منفوخين.', 'دقيق بلدي|ردّة|سمسم'],
    ['koshary', 'ghada', 0, 'كشري', 85, 'كله في طبق واحد: الدقة والشطة بينزلوا جنبه وإنت حر.', 'رز|عدس|مكرونة|حمص|بصل محمّر|صلصة'],
    ['mahshi', 'ghada', 1, 'ورق عنب', 140, 'ملفوف بالإيد، على مرقة وليمون. الطبق بيكفّي تلاتة.', 'ورق عنب|رز|شبت|بقدونس|ليمون'],
    ['molokhia', 'ghada', 2, 'ملوخية', 95, 'بتتطشّ قدامك. الشهقة علينا.', 'ملوخية خضرا|مرقة|توم|كزبرة ناشفة'],
    ['kofta', 'fahm', 0, 'كفتة وكباب', 320, 'نص كيلو على الفحم، ومعاهم بصل وطماطم مشويين.', 'لحمة بلدي|بصل|بقدونس|بهارات'],
    ['salad', 'fahm', 1, 'سلطة بلدي', 45, 'مقطّعة صغير زي بتاعة البيت، بالخل والكمون.', 'خيار|طماطم|بصل أحمر|بقدونس|خل'],
    ['tahini', 'fahm', 2, 'طحينة', 40, 'تقيلة، والعيش بيمسح الطبق.', 'سمسم|ليمون|توم|زيت زيتون|شطة'],
    ['konafa', 'helw', 0, 'كنافة بالفستق', 110, 'بالسمنة البلدي، ووشّها لسه بيطقطق.', 'كنافة|سمنة بلدي|شربات|فستق'],
    ['omali', 'helw', 1, 'أم علي', 90, 'طالعة من الفرن في الطاجن. استنّى دقيقة قبل أول معلقة.', 'رقاق|لبن|قشطة|زبيب|مكسرات'],
    ['tea', 'helw', 2, 'شاي بالنعناع', 30, 'في كوباية إزاز، والسكر برّه.', 'شاي كشري|نعناع|سكر']
  ].map(([id, z, i, name, price, text, has]) => { const [ox, oy, fx, fy] = P[z], [a, b] = at[i]; return { id, z, name, price, text, has: has.split('|'), x: ox + (fx ? 1600 - a : a), y: oy + (fy ? 1200 - b : b), n: 0 } });

  const world = $('#world'), stage = $('#stage');
  for (const [k, [x, y]] of Object.entries(P)) world.insertAdjacentHTML('afterbegin', `<img src="assets/${k}${sm}.webp" alt="" width="1600" height="1200" draggable="false" style="left:${x}px;top:${y}px;width:1601px;height:1201px">`);
  world.insertAdjacentHTML('beforeend', `<img src="assets/mid${sm}.webp" alt="" width="800" height="800" draggable="false" style="left:1200px;top:800px">`);
  D.forEach(d => {
    const b = d.el = document.createElement('button'); b.type = 'button'; b.className = 'dish'; b.style.left = d.x + 'px'; b.style.top = d.y + 'px'; b.setAttribute('aria-label', `${d.name}، ${ar(d.price)} جنيه`);
    b.innerHTML = `<i><img src="assets/${d.id}${sm}.webp" alt="" width="432" height="432" draggable="false"></i><span class="tag" aria-hidden="true">${d.name}</span>`; world.append(b);
    b.addEventListener('click', () => { if (!moved) look(d) });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible') && !cur) go(d.x, d.y) });
  });

  /* camera */
  let vw, vh, k0, cam = { x: 1600, y: 1200, k: 1 }, to = { ...cam }, v = { x: 0, y: 0 }, held = false, moved = false, cur = null, raf = 0, last = 0;
  const side = () => vw > 760 && vw > vh;
  const size = () => { vw = innerWidth; vh = innerHeight; k0 = Math.min(1.7, Math.max(vw / 2150, vh / (vh > vw ? 1560 : 1350))); if (cur) aim(cur); else to.k = k0; clamp(); wake() };
  const clamp = () => { if (cur) return; const a = vw / 2 / to.k - 70, b = vh / 2 / to.k - 70; to.x = a * 2 > W ? W / 2 : Math.min(W - a, Math.max(a, to.x)); to.y = b * 2 > H ? H / 2 : Math.min(H - b, Math.max(b, to.y)) };
  const go = (x, y) => { v.x = v.y = 0; to.x = x; to.y = y; to.k = k0; clamp(); wake() };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } };
  const eye = $('#eye'), map = $('#map');
  const paint = () => {
    const { x, y, k } = cam; world.style.transform = `translate3d(${vw / 2 - x * k}px,${vh / 2 - y * k}px,0) scale(${k})`;
    for (const d of D) { const a = (d.x - x) * .035, b = (d.y - y) * .035; if (Math.abs(d.x - x) * k < vw && Math.abs(d.y - y) * k < vh) d.el.style.transform = `translate(${a}px,${b}px)` }
    const mw = map.clientWidth, mh = map.clientHeight, w = Math.min(W, vw / k), h = Math.min(H, vh / k);
    eye.style.cssText = `width:${w / W * mw}px;height:${h / H * mh}px;transform:translate(${Math.max(0, Math.min(W - w, x - w / 2)) / W * mw}px,${Math.max(0, Math.min(H - h, y - h / 2)) / H * mh}px)`;
  };
  const step = now => {
    const dt = Math.min(50, now - last) / 16.7; last = now;
    if (!held && (Math.abs(v.x) > .05 || Math.abs(v.y) > .05)) { to.x -= v.x * dt; to.y -= v.y * dt; v.x *= .94 ** dt; v.y *= .94 ** dt; clamp() }
    const e = still ? 1 : 1 - (held ? .5 : .87) ** dt; for (const i of ['x', 'y', 'k']) cam[i] += (to[i] - cam[i]) * e;
    paint();
    const rest = Math.abs(to.x - cam.x) + Math.abs(to.y - cam.y) < .15 && Math.abs(to.k - cam.k) < .0005 && Math.abs(v.x) + Math.abs(v.y) < .1;
    raf = rest && !held ? 0 : requestAnimationFrame(step);
  };

  /* drag */
  let sx, sy, px, py, pt, pid = null;
  stage.addEventListener('pointerdown', e => { if (e.button || pid !== null || e.target.closest('a')) return; pid = e.pointerId; sx = px = e.clientX; sy = py = e.clientY; pt = e.timeStamp; moved = false; v.x = v.y = 0 });
  addEventListener('pointermove', e => {
    if (e.pointerId !== pid) return; if (!held) { if (Math.hypot(e.clientX - sx, e.clientY - sy) < 7) return; held = moved = true; stage.classList.add('drag'); $('#hint').classList.add('off'); if (cur) close(false) }
    const dx = (e.clientX - px) / to.k, dy = (e.clientY - py) / to.k, t = Math.max(1, e.timeStamp - pt) / 16.7; to.x -= dx; to.y -= dy; v.x = v.x * .6 + dx / t * .4; v.y = v.y * .6 + dy / t * .4; px = e.clientX; py = e.clientY; pt = e.timeStamp; clamp(); wake();
  });
  const up = e => { if (e.pointerId !== pid) return; pid = null; if (held && e.timeStamp - pt > 90) v.x = v.y = 0; if (still) v.x = v.y = 0; held = false; stage.classList.remove('drag'); setTimeout(() => moved = false, 0) };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('click', e => { if (cur && !moved && !e.target.closest('.dish,a')) close() });
  addEventListener('wheel', e => { if (e.ctrlKey || e.target.closest('.roll,#card')) return; if (cur) return close(false); const m = e.deltaMode ? 30 : 1; v.x = v.y = 0; to.x += e.deltaX * m / to.k; to.y += e.deltaY * m / to.k; $('#hint').classList.add('off'); clamp(); wake() }, { passive: true });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#paper').hidden) bill(false); else if (cur) close(); return }
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!a || e.target.closest('#bill,#card')) return; e.preventDefault(); if (cur) return turn(a[0] || a[1]); go(to.x + a[0] * 320, to.y + a[1] * 320);
  });
  map.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#hint').classList.add('off'); const p = P[b.dataset.go]; p ? go(p[0] + 800, p[1] + 600) : go(1600, 1200) });

  /* one dish in front of you */
  const card = $('#card');
  const aim = d => { if (side()) { const w = card.offsetWidth || vw * .4; to.k = Math.min((vw - w - vw * .05) * .86, vh * .86) / 432; to.x = d.x + (w + vw * .05) / 2 / to.k; to.y = d.y } else { const h = card.offsetHeight || vh * .5, free = vh - h; to.k = Math.min(vw * .86, free * .94) / 432; to.x = d.x; to.y = d.y + h / 2 / to.k } };
  const look = d => {
    bill(false); cur = d; v.x = v.y = 0; $('#cn').textContent = d.name; $('#cd').textContent = d.text; $('#cp').textContent = ar(d.price) + ' ج'; $('#ci').innerHTML = d.has.map(t => `<li>${t}</li>`).join('');
    $('#add').textContent = d.n ? 'حط واحد كمان' : 'حطّه على الترابيزة'; if (card.hidden) { card.classList.add('pre'); card.hidden = false; card.offsetWidth } card.scrollTop = 0; card.classList.remove('pre'); document.body.classList.add('open', 'look'); aim(d); wake(); $('#add').focus({ preventScroll: true });
  };
  const close = (back = true) => { const d = cur; if (!d) return; cur = null; card.classList.add('pre'); setTimeout(() => { if (!cur) card.hidden = true }, still ? 0 : 320); document.body.classList.remove('open', 'look'); if (back) { go(d.x, d.y); d.el.focus({ preventScroll: true }) } else { to.k = k0; clamp(); wake() } };
  const turn = s => look(D[(D.indexOf(cur) + s + D.length) % D.length]);
  $('#back').onclick = () => close(); $('#prev').onclick = () => turn(-1); $('#next').onclick = () => turn(1);
  $('#add').onclick = () => { set(cur, 1); $('#add').textContent = 'حط واحد كمان'; $('#live').textContent = `${cur.name} على الترابيزة` };

  /* the bill */
  const paper = $('#paper'), tab = $('#tab');
  const set = (d, n) => { d.n = Math.max(0, d.n + n); d.el.classList.toggle('in', d.n > 0); d.el.dataset.q = ar(d.n); draw(d); tab.classList.remove('pop'); tab.offsetWidth; tab.classList.add('pop') };
  const draw = hit => {
    const on = D.filter(d => d.n), sum = on.reduce((a, d) => a + d.n * d.price, 0), ul = $('#lines');
    for (const d of D) { let li = d.li; if (!d.n) { li && li.remove(); d.li = null; continue } if (!li) { li = d.li = document.createElement('li'); li.innerHTML = `<span>${d.name}</span><div class="st"><button type="button" aria-label="شيل واحد ${d.name}">−</button><span></span><button type="button" aria-label="زوّد واحد ${d.name}">+</button></div><b></b>`; const b = li.querySelectorAll('button'); b[0].onclick = () => set(d, -1); b[1].onclick = () => set(d, 1); ul.append(li) } li.querySelector('.st span').textContent = ar(d.n); li.lastChild.textContent = ar(d.n * d.price) + ' ج' }
    $('#empty').hidden = on.length > 0; $('#tot').textContent = $('#tt').textContent = ar(sum) + ' ج'; const c = on.reduce((a, d) => a + d.n, 0); $('#tl').textContent = c ? `الحساب (${ar(c)})` : 'الحساب';
  };
  const bill = s => { if (s === !paper.hidden) return; if (s && cur) close(false); paper.hidden = !s; paper.classList.toggle('show', s); tab.setAttribute('aria-expanded', s); $('#stage').inert = false; if (s) paper.firstElementChild.focus({ preventScroll: true }); else if (paper.contains(document.activeElement)) tab.focus() };
  tab.onclick = () => bill(true); paper.insertAdjacentHTML('beforeend', '<button type="button" class="x" id="fold" style="position:absolute;inset:auto 0 0;background:#fff;width:100%;min-height:3.4rem">اقفل الحساب وارجع للترابيزة</button>'); $('#fold').onclick = () => bill(false);
  stage.addEventListener('pointerdown', () => bill(false));

  /* booking */
  let ppl = 4; const round = () => { let h = '<circle r="58" fill="#b81f2d"/><circle r="47" fill="#f8f5ee"/>'; for (let i = 0; i < 12; i++)h += `<path transform="rotate(${i * 30})" d="M0,-14C9,-22 7,-36 0,-43C-7,-36 -9,-22 0,-14Z" fill="${i % 2 ? '#f0a81c' : '#1c2d73'}"/>`; for (let i = 0; i < ppl; i++)h += `<g transform="rotate(${360 / ppl * i})"><rect class="ch" x="${ppl > 9 ? -13 : -17}" y="-92" width="${ppl > 9 ? 26 : 34}" height="26" rx="9"/></g>`; $('#round').innerHTML = h + `<circle r="17" fill="#fff"/><text y="9" text-anchor="middle" font-family="Rakkas" font-size="26" fill="#1c2d73">${ar(ppl)}</text>`; $('#round').setAttribute('aria-label', `ترابيزة لـ ${ar(ppl)}`) }; round();
  document.querySelectorAll('.ppl button').forEach(b => b.onclick = () => { ppl = Math.min(12, Math.max(1, ppl + +b.dataset.n)); round() });
  const now = new Date(), day = i => { const d = new Date(now); d.setDate(d.getDate() + i); return i === 0 ? 'النهارده' : i === 1 ? 'بكرة' : d.toLocaleDateString('ar-EG', { weekday: 'long' }) };
  const opt = (n, a, c) => a.map((t, i) => `<label><input type="radio" name="${n}" value="${t}"${i === c ? ' checked' : ''}><span>${t}</span></label>`).join('');
  $('#days').insertAdjacentHTML('beforeend', opt('d', [0, 1, 2, 3, 4].map(day), 1)); $('#hours').insertAdjacentHTML('beforeend', opt('h', ['٢ الضهر', '٤ العصر', '٧ بالليل', '٩ بالليل', '١٠:٣٠ بالليل'], 2));
  $('#book').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); $('#dt').textContent = `ترابيزة لـ ${ar(ppl)}، ${f.get('d')} الساعة ${f.get('h')}.` + (D.some(d => d.n) ? ' والأكل هينزل أول ما تقعدوا.' : ''); $('#book').hidden = true; const o = $('#done'); o.hidden = false; o.classList.add('hit'); o.scrollIntoView({ block: 'end' }); $('#again').focus({ preventScroll: true }) };
  $('#again').onclick = () => { $('#done').hidden = true; $('#book').hidden = false };

  /* open on the whole table, then lean in */
  size(); addEventListener('resize', size); document.addEventListener('scroll', () => scrollTo(0, 0));
  if (!still) { cam.k = Math.min(vw / W, vh / H) * .92; cam.x = 1600; cam.y = 1200; paint(); cancelAnimationFrame(raf); raf = 0; const w = setInterval(() => { if (!document.documentElement.classList.contains('pre-on')) { clearInterval(w); setTimeout(wake, 250) } }, 60) } else { cam = { ...to }; paint() }
  window.LAMMA = { cam, to, D };
})();
