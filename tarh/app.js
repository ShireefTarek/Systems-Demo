(() => {
  const $ = q => document.querySelector(q), ar = n => n.toLocaleString('ar-EG'), sm = window.SM || '', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  // id, name, page colour, arc colour, first month, last month, sentence, varieties, carton, temperature
  const C = [
    ['orange', 'برتقال أبو سرّة', '#1f8a55', '#f58a07', 11, 2, 'بيتقطف الصبح بالمقص، ويدخل محطة الفرز قبل الضهر.', 'أبو سرّة', '١٥ كيلو', '٤°'],
    ['potato', 'بطاطس', '#8fd3c1', '#b9674a', 1, 4, 'أول طرح جديد في السنة. قشرها ناعم ومفيهاش عين.', 'سبونتا وليدي روزيتا', '٢٥ كيلو', '٧°'],
    ['garlic', 'توم', '#7a45b8', '#d9c9ee', 3, 4, 'بيتساب ينشف في الشمس وعروقه عليه، علشان يعيش في السفر.', 'بلدي وصيني', '١٠ كيلو', '٠°'],
    ['onion', 'بصل أحمر', '#c8e05a', '#b0208a', 3, 6, 'متقشّر أول طبقة ومتدرّج بالحجم قبل ما يتشكّر.', 'جيزة أحمر', '٢٥ كيلو', '١°'],
    ['grapes', 'عنب', '#ffc928', '#8c2f45', 5, 7, 'العنقود بيتشال من الفرع للعبوة على طول، ومحدش بيلمسه تاني.', 'فليم وكريمسون', '٤٫٥ كيلو', '٠°'],
    ['fig', 'تين', '#ff9d3c', '#4d3a68', 6, 8, 'بيتقطف قبل ما يستوي بيوم، ويوصل لك في ميعاده.', 'سلطاني وبراون تركي', '٢ كيلو', '٠°'],
    ['mango', 'مانجا', '#1673c4', '#f5b913', 7, 8, 'أول المانجا وأحلاها. ريحتها بتسبقها من باب المحطة.', 'سكري وعويس', '٤ كيلو', '١٢°'],
    ['mangored', 'مانجا كيت', '#8ed0f2', '#b5402f', 8, 10, 'لحمها ماسك وأليافها قليلة، فبتستحمل البحر.', 'كيت وكنت', '٤ كيلو', '١٠°'],
    ['pomegranate', 'رمان', '#ffb1c1', '#c01b2a', 9, 11, 'بنفتح حبّة من كل كرتونة نقيس لونها قبل ما نقفل.', 'وندرفول', '٤ كيلو', '٦°'],
    ['dates', 'بلح', '#119e94', '#d96a2b', 9, 11, 'بالشمروخ زي ما نزل من النخلة، لسه مقرمش.', 'برحي وزغلول', '٥ كيلو', '١°'],
    ['lemon', 'ليمون', '#f2577f', '#f3d512', 10, 3, 'قشره رفيع وعصيره كتير، ومن غير شمع لو طلبت.', 'أضاليا', '١٥ كيلو', '١٠°'],
    ['strawberry', 'فراولة', '#a8dc6c', '#e02a2f', 12, 3, 'من الأرض للتلاجة في ساعتين، وبتسافر بالطيارة أو البحر.', 'فستيفال وفورتونا', '٢ كيلو', '٠°']
  ].map((a, i) => { const [id, name, bg, c, s, e, line, kind, box, temp] = a, m = []; for (let k = s; ; k = k % 12 + 1) { m.push(k); if (k === e) break } return { i, id, name, bg, c, s, e, m, line, kind, box, temp, n: 0, src: `assets/${id}${sm}.webp` } });

  /* the wheel */
  const rad = a => a * Math.PI / 180, pt = (r, a) => `${(Math.sin(rad(a)) * r).toFixed(1)},${(-Math.cos(rad(a)) * r).toFixed(1)}`;
  let h = ''; for (let i = 0; i < 12; i++) h += `<path d="M${pt(500, i * 30 - 15)}L${pt(410, i * 30 - 15)}" stroke="#12332a" stroke-opacity=".16" stroke-width="1"/><text text-anchor="middle" transform="rotate(${i * 30}) translate(0,-470)">${M[i]}</text>`;
  const lanes = []; C.forEach(c => { let l = 0; for (; ; l++) { lanes[l] = lanes[l] || []; if (!c.m.some(m => lanes[l].includes(m))) { lanes[l].push(...c.m); break } } const r = 455 - l * 9, a0 = (c.s - 1) * 30 - 12, a1 = (c.s - 1 + c.m.length - 1) * 30 + 12; h += `<path d="M${pt(r, a0)}A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(r, a1)}" fill="none" stroke="${c.c}" stroke-width="6" stroke-linecap="round"/>` });
  $('#rings').innerHTML = h;
  const fr = C.map(c => { const i = document.createElement('i'); i.innerHTML = `<img src="${c.src}" alt="" draggable="false">`; $('#fruits').append(i); return i });
  const spin = $('#spin'), disc = $('#disc'), say = $('#say'), mon = $('#month'), mod = (a, n) => ((a % n) + n) % n;
  let pos = new Date().getMonth(), to = pos, shown = -1, R = 0, raf = 0, last = 0, held = false, snap = 0, sizes = [];
  const measure = () => { R = disc.offsetWidth / 2; sizes = fr.map(f => f.firstChild.naturalWidth / f.firstChild.naturalHeight); const fh = parseFloat(getComputedStyle(fr[0].firstChild).height) || innerHeight * .4; fr.forEach((f, i) => { const lim = Math.min(innerWidth * .62, fh * 1.5), w = fh * sizes[i]; f.firstChild.style.height = w > lim ? lim / sizes[i] + 'px' : '' }) };
  const paint = () => {
    disc.style.transform = `rotate(${-pos * 30}deg)`;
    fr.forEach((f, i) => { const d = mod(i - pos + 6, 12) - 6, a = Math.abs(d); if (a > 3.2) { f.style.visibility = 'hidden'; return } const t = Math.max(0, 1 - a), s = .4 + .6 * t * t * (3 - 2 * t); f.style.visibility = ''; f.style.zIndex = 9 - Math.round(a * 2); f.style.transform = `rotate(${d * 30}deg) translateY(${-R * (1 - .02 * s)}px) scale(${s})` });
    const n = mod(Math.round(pos), 12); if (n !== shown) show(n);
  };
  const fit = s => { s.style.fontSize = ''; const i = document.createRange(); i.selectNodeContents(s); const w = i.getBoundingClientRect().width, m = innerWidth * .9; if (w > m) s.style.fontSize = m / w + 'em' };
  let swap = 0;
  const show = n => {
    const dir = shown < 0 ? 0 : mod(n - shown + 6, 12) - 6 > 0 ? 1 : -1; shown = n; const c = C[n]; document.body.style.setProperty('--bg', c.bg); $('meta[name=theme-color]').content = c.bg;
    const old = mon.lastElementChild, s = document.createElement('span'); s.textContent = M[n]; if (dir && !still) { s.style.transform = `translateX(${-dir * 60}%)`; s.style.opacity = 0 } mon.append(s); fit(s); s.offsetWidth; s.style.transform = ''; s.style.opacity = ''; if (old) { old.style.transform = `translateX(${dir * 60}%)`; old.style.opacity = 0; setTimeout(() => old.remove(), 500) } while (mon.children.length > 2) mon.firstElementChild.remove();
    spin.setAttribute('aria-valuenow', n + 1); spin.setAttribute('aria-valuetext', `${M[n]}: ${c.name}`); clearTimeout(swap); say.classList.add('sw'); swap = setTimeout(fill, dir ? 190 : 0);
  };
  const span = c => `${M[c.s - 1]} لـ ${M[c.e - 1]}`;
  const fill = () => {
    const c = C[shown], also = C.filter(k => k !== c && k.m.includes(shown + 1)); $('#crop').textContent = c.name; $('#line').textContent = c.line;
    $('#spec').innerHTML = [['الموسم', span(c)], ['الصنف', c.kind], ['الكرتونة', c.box], ['بتسافر على', c.temp]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    label(); $('#also').hidden = !also.length; $('#also').style.display = also.length ? '' : 'none'; $('#also ul').innerHTML = also.map(k => `<li><button type="button" data-i="${k.i}" style="--c:${k.c}">${k.name}</button></li>`).join(''); say.classList.remove('sw');
  };
  const label = () => { const c = C[shown]; $('#load').textContent = c.n ? `في حاويتك ${ar(c.n)} بالتة، زوّد واحدة` : 'حمّل بالتة في حاويتك' };
  const step = now => { const dt = Math.min(50, now - last) / 16.7; last = now; pos += (to - pos) * (still ? 1 : 1 - (held ? .45 : .86) ** dt); if (Math.abs(to - pos) < .0008) pos = to; paint(); raf = pos === to && !held ? 0 : requestAnimationFrame(step) };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } }, go = t => { clearTimeout(snap); to = t; wake() }, near = m => { const b = Math.round(to); return b + mod(m - b + 6, 12) - 6 };
  let acc = 0, quiet = 0;
  addEventListener('wheel', e => { if (document.body.classList.contains('ship') || e.ctrlKey) return; const d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : -e.deltaX) * (e.deltaMode ? 30 : 1); to += Math.max(-.5, Math.min(.5, d / 420)); wake(); clearTimeout(snap); snap = setTimeout(() => go(Math.round(to + Math.sign(d) * .2)), 130) }, { passive: true });
  let px, pid = null, v = 0, tm = 0, far = 0;
  spin.addEventListener('pointerdown', e => { if (pid !== null || e.button) return; pid = e.pointerId; px = e.clientX; far = 0; v = 0; tm = e.timeStamp; held = true; clearTimeout(snap); spin.setPointerCapture(pid); spin.classList.add('drag') });
  spin.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const d = (e.clientX - px) / R * 57.3 / 30, t = Math.max(1, e.timeStamp - tm); px = e.clientX; tm = e.timeStamp; far += Math.abs(d); v = v * .5 + d / t * .5; to -= d * 1.25; wake() });
  const up = e => { if (e.pointerId !== pid) return; pid = null; held = false; spin.classList.remove('drag'); if (far < .03) { const x = (e.clientX - innerWidth / 2) / R; go(Math.round(to + (Math.abs(x) < .16 ? 0 : Math.asin(Math.max(-1, Math.min(1, x))) * 57.3 / 30))) } else go(Math.round(to - (e.timeStamp - tm < 80 ? v * 190 : 0))) }; spin.addEventListener('pointerup', up); spin.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (document.body.classList.contains('ship')) { if (e.key === 'Escape') ship(false); return } const k = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); go(Math.round(to) + k) } });
  $('#nm').onclick = () => go(Math.round(to) + 1); $('#pm').onclick = () => go(Math.round(to) - 1); $('#stick').onclick = () => go(near(new Date().getMonth()));
  $('#also').onclick = e => { const b = e.target.closest('button'); if (b) go(near(+b.dataset.i)) };

  /* the container */
  const MAX = 20, slots = $('#slots'), list = []; for (let i = 0; i < MAX; i++) { const s = document.createElement('div'); s.className = 'slot'; s.dataset.i = i; slots.append(s) }
  const pal = c => { const p = document.createElement('div'); p.className = 'pal'; p.style.setProperty('--c', c.bg); let s = ''; for (const [x, y, r] of [[-4, 2, -14], [30, -4, 20], [62, 4, 70], [4, 34, 40], [38, 32, -30], [68, 38, 10], [-6, 66, 8], [28, 68, -50], [60, 70, 25]]) s += `<img src="${c.src}" alt="" style="left:${x}%;top:${y}%;transform:rotate(${r}deg)">`; p.innerHTML = s; return p };
  const change = (c, d) => { if (d > 0 && list.length >= MAX) { $('#live').textContent = 'الحاوية اتملت'; return false } if (d > 0) { list.push(c); slots.children[list.length - 1].append(pal(c)) } else { const i = list.lastIndexOf(c); if (i < 0) return; list.splice(i, 1); for (let k = i; k < MAX; k++) { slots.children[k].innerHTML = ''; if (list[k]) { const p = pal(list[k]); p.style.animation = 'none'; slots.children[k].append(p) } } } c.n += d; sync(); return true };
  $('#picks').innerHTML = C.map(c => `<li><img src="${c.src}" alt=""><span>${c.name}</span><button type="button" data-i="${c.i}" data-d="-1" aria-label="شيل بالتة ${c.name}">−</button><b>٠</b><button type="button" data-i="${c.i}" data-d="1" aria-label="زوّد بالتة ${c.name}">+</button></li>`).join('');
  $('#picks').onclick = e => { const b = e.target.closest('button'); if (b) change(C[b.dataset.i], +b.dataset.d) };
  slots.onclick = e => { const s = e.target.closest('.slot'); if (s && list[s.dataset.i] && !$('#ask').hidden) change(list[s.dataset.i], -1) };
  const PORT = [['روتردام', 11], ['هامبورج', 13], ['تريستا', 5], ['جدة', 4], ['جبل علي', 12]];
  $('#ports').insertAdjacentHTML('beforeend', PORT.map(([n], i) => `<label><input type="radio" name="p" value="${i}"${i ? '' : ' checked'}><span>${n}</span></label>`).join(''));
  let month = 0;
  const sync = () => {
    const n = list.length, used = C.filter(c => c.n), ok = M.map((_, i) => i + 1).filter(m => used.every(c => c.m.includes(m)));
    $('#cnt').textContent = ar(n); document.querySelectorAll('#picks li').forEach((l, i) => l.querySelector('b').textContent = ar(C[i].n)); if (shown >= 0) label();
    $('#stat').textContent = !n ? 'الحاوية بتاخد ٢٠ بالتة. زوّد من القايمة وهتشوفها بتتملي.' : !ok.length ? 'المحاصيل دي مواسمها مش بتتقابل. شيل واحد منهم، أو قسّمهم على حاويتين.' : n === MAX ? 'الحاوية اتملت. فاضل الميعاد والمينا.' : `${ar(n)} من ٢٠ بالتة. لسه فيه مكان لـ ${ar(MAX - n)}.`;
    if (!ok.includes(month)) month = ok[0] || 0; const w = $('#when'); w.querySelectorAll('label,em').forEach(l => l.remove()); w.insertAdjacentHTML('beforeend', n && ok.length ? ok.map(m => `<label><input type="radio" name="m" value="${m}"${m === month ? ' checked' : ''}><span>${M[m - 1]}</span></label>`).join('') : `<em style="font-style:normal;opacity:.85">${n ? 'مفيش شهر بيجمعهم' : 'هتظهر الشهور اللي المحاصيل دي طارحة فيها'}</em>`); $('.big').disabled = !n || !ok.length;
  }; $('#when').onchange = e => month = +e.target.value;
  const sec = $('#ship'), ship = s => { document.body.classList.toggle('ship', s); $('#year').inert = s; if (s) { sec.hidden = false; sec.classList.add('off'); sec.offsetWidth; sec.classList.remove('off'); sec.scrollTop = 0; $('#back').focus({ preventScroll: true }) } else { sec.classList.add('off'); setTimeout(() => sec.hidden = !document.body.classList.contains('ship'), still ? 0 : 800); $('#open').focus({ preventScroll: true }) } };
  $('#open').onclick = () => ship(true); $('#back').onclick = () => ship(false);
  $('#load').onclick = () => { const c = C[shown], b = $('#load'); if (!change(c, 1)) return ship(true); b.classList.remove('hit'); b.offsetWidth; b.classList.add('hit'); $('#live').textContent = `بالتة ${c.name} في الحاوية` };
  $('#ask').onsubmit = e => { e.preventDefault(); const [port, d] = PORT[new FormData(e.target).get('p')], used = C.filter(c => c.n); $('#box').classList.add('shut'); $('#ask').hidden = true; const o = $('#sent'); o.hidden = false; o.querySelector('p').textContent = `${used.map(c => `${ar(c.n)} بالتة ${c.name}`).join('، ')}. بتتحمّل في ${M[month - 1]} وتوصل ${port} في حوالي ${ar(d)} يوم. عرض السعر هيوصلك خلال يوم شغل.`; $('#stat').textContent = ''; o.focus({ preventScroll: true }); sec.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); setTimeout(() => { const b = o.getBoundingClientRect().bottom - innerHeight + 24; if (!o.hidden && b > 0) sec.scrollBy({ top: b, behavior: still ? 'auto' : 'smooth' }) }, still ? 0 : 1700) };
  $('#edit').onclick = () => { $('#box').classList.remove('shut'); $('#sent').hidden = true; $('#ask').hidden = false; sync() };

  const boot = () => { measure(); paint(); [...mon.children].forEach(fit) }; sync(); boot(); addEventListener('load', boot); addEventListener('resize', boot); Promise.all([...document.images].map(i => i.decode().catch(() => { }))).then(boot);
  window.TARH = { go, C, get pos() { return pos } };
})();
