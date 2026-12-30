import { stage } from './scene.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], ar = (n, o) => n.toLocaleString('ar-EG', o), body = document.body, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let K = null; const tall = () => innerWidth / innerHeight < .86, low = () => innerHeight < 520 && innerWidth > innerHeight;

/* ---------- cars in the lot ---------- */
const CARS = [
  { id: 'rav', n: 'تويوتا راف فور', y: 2020, km: 58, p: 2050, e: '٢٫٥ لتر', w: 3, g: 'أوتوماتيك', own: 'مالك واحد', m: [118, 112, 109, 121, 117, 114, 116, 119, 115, 113, 120] },
  { id: 'merc', n: 'مرسيدس C300', y: 2017, km: 91, p: 2250, e: '٢ لتر تيربو', g: 'أوتوماتيك', own: 'مالكين', m: [131, 126, 128, 134, 129, 133, 224, 127, 130, 128, 132] },
  { id: 'fiat', n: 'فيات ٥٠٠', y: 2018, km: 47, p: 690, e: '١٫٢ لتر', g: 'أوتوماتيك', own: 'مالك واحد', m: [104, 99, 107, 102, 105, 0, 101, 103, 106, 0, 100] },
  { id: 'bmw', n: 'بي إم دبليو 320i', y: 2021, km: 39, p: 3100, e: '٢ لتر تيربو', g: 'أوتوماتيك', own: 'مالك واحد', m: [122, 119, 124, 121, 118, 120, 123, 125, 117, 121, 119] },
  { id: 'skoda', n: 'سكودا أوكتافيا RS', y: 2019, km: 74, p: 1480, e: '٢ لتر تيربو', g: 'أوتوماتيك', own: 'مالك واحد', m: [115, 111, 118, 247, 116, 113, 112, 114, 117, 119, 110] },
  { id: 'mini', n: 'ميني كوبر S', y: 2019, km: 52, p: 1590, e: '٢ لتر تيربو', g: 'أوتوماتيك', own: 'مالكين', m: [126, 121, 129, 124, 127, 0, 122, 128, 125, 0, 123] },
  { id: 'jeep', n: 'جيب رانجلر صحارى', y: 2020, km: 66, p: 3420, e: '٣٫٦ لتر', g: 'أوتوماتيك', own: 'مالك واحد', m: [138, 133, 141, 136, 139, 135, 137, 142, 134, 140, 138] },
  { id: 'tucson', n: 'هيونداي توسان', y: 2019, km: 83, p: 1260, e: '١٫٦ تيربو', g: 'أوتوماتيك', own: 'مالك واحد', m: [108, 103, 111, 105, 109, 107, 231, 258, 106, 110, 104] },
  { id: 'golf', n: 'فولكس فاجن جولف R', y: 2018, km: 61, p: 1720, e: '٢ لتر تيربو', g: 'أوتوماتيك', own: 'مالكين', m: [119, 114, 121, 117, 120, 116, 118, 122, 115, 121, 117] },
  { id: 'peugeot', n: 'بيجو ٣٠٠٨', y: 2019, km: 69, p: 1240, e: '١٫٦ تيربو', g: 'أوتوماتيك', own: 'مالك واحد', m: [112, 108, 115, 110, 113, 111, 109, 114, 116, 107, 112] },
  { id: 'kia', n: 'كيا سبورتاج', y: 2023, km: 21, p: 1980, e: '١٫٦ تيربو', g: 'أوتوماتيك', own: 'مالك واحد', m: [113, 110, 116, 111, 114, 112, 115, 113, 109, 112, 110] }
];
const st = { money: 30000, dp: .3, yr: 5 }, month = c => { const L = c.p * 1000 * (1 - st.dp), r = .0155, n = st.yr * 12; return Math.round(L * r / (1 - (1 + r) ** -n) / 100) * 100 };
$('#lot').innerHTML = CARS.map((c, i) => `<li><button type="button" data-i="${i}"><picture><source media="(max-width:640px)" srcset="assets/${c.id}-s.webp"><img src="assets/${c.id}.webp" width="1280" height="${c.id === 'peugeot' ? 960 : 853}" alt=""></picture><span class="nm">${c.n}<small>${ar(c.y, { useGrouping: false })}، ${ar(c.km)} ألف كيلو</small></span><span class="mo"></span></button></li>`).join('');
const seg = (el, name, list, on, fn) => { el.insertAdjacentHTML('beforeend', '<div>' + list.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i === on ? ' checked' : ''}><span>${t}</span></label>`).join('') + '</div>'); el.addEventListener('change', e => fn && fn(e.target.value)) };
seg($('#dp'), 'dp', [[.2, '٢٠٪'], [.3, '٣٠٪'], [.5, '٥٠٪']], 1, v => { st.dp = +v; budget() }); seg($('#yr'), 'yr', [[3, '٣ سنين'], [5, '٥ سنين'], [7, '٧ سنين']], 1, v => { st.yr = +v; budget() });
const A = v => -100 + (v - 10000) / 60000 * 200; let tk = '';
for (let v = 10; v <= 70; v += 2) { const a = A(v * 1000), big = v % 10 === 0; tk += `<g transform="rotate(${a} 200 200)" data-v="${v}"><path d="M200 ${big ? 26 : 32}V${big ? 50 : 44}"/></g>`; if (big) { const r = (a - 90) * Math.PI / 180; tk += `<text x="${200 + Math.cos(r) * 126}" y="${206 + Math.sin(r) * 126}" data-v="${v}">${ar(v)}</text>` } }
$('#ticks').innerHTML = tk; let nd = -60;
const needle = () => { const t = A(st.money); nd += still ? t - nd : (t - nd) * .16; $('#needle').setAttribute('transform', `rotate(${nd} 200 200)`); if (Math.abs(t - nd) > .05) requestAnimationFrame(needle); else needle.on = 0 };
function budget() {
  st.money = +$('#money').value; $('#sum').innerHTML = `<b>${ar(st.money)}</b> جنيه`; $$('#ticks [data-v]').forEach(t => t.classList.toggle('on', t.dataset.v * 1000 <= st.money)); if (!needle.on) { needle.on = 1; requestAnimationFrame(needle) }
  let n = 0; $$('#lot li').forEach((li, i) => { const m = month(CARS[i]), on = m <= st.money; n += on; li.classList.toggle('off', !on); $('.mo', li).innerHTML = `<b>${ar(m)}</b> في الشهر` });
  $('#count').textContent = n === 0 ? 'مفيش عربية منوّرة بالقسط ده. زوّد المقدّم أو المدة.' : n === 1 ? 'عربية واحدة منوّرة دلوقتي' : n === 2 ? 'عربيتين منوّرين دلوقتي' : n < 11 ? `${ar(n)} عربيات منوّرة دلوقتي` : 'كل العربيات منوّرة'; if (!card.hidden && card.open) fill(card.i);
}
$('#money').addEventListener('input', budget);

/* ---------- one car: photo, paint map, price ---------- */
const card = $('#card'), PARTS = [['الكبوت', 'M104 26Q150 12 196 26L200 118Q150 106 100 118Z', 150, 70], ['السقف', 'M106 164H194V258H106Z', 150, 214], ['الشنطة', 'M102 302Q150 314 198 302L194 356Q150 370 106 356Z', 150, 338], ['رفرف قدام يمين', 'M210 30Q250 44 252 112H212Z', 231, 82], ['رفرف قدام شمال', 'M90 30Q50 44 48 112H88Z', 69, 82], ['باب ورا يمين', 'M212 200H254V278H212Z', 233, 240], ['باب قدام يمين', 'M212 118H254V194H212Z', 233, 158], ['باب قدام شمال', 'M46 118H88V194H46Z', 67, 158], ['رفرف ورا يمين', 'M212 284H252Q250 334 208 352Z', 230, 312], ['باب ورا شمال', 'M46 200H88V278H46Z', 67, 240], ['رفرف ورا شمال', 'M88 284H48Q50 334 92 352Z', 70, 312]];
function fill(i) {
  const c = CARS[i]; card.i = i; $('img', card).src = `assets/${c.id}.webp`; $('#cn').textContent = c.n; $('.sp', card).textContent = `موديل ${ar(c.y, { useGrouping: false })}، ماشية ${ar(c.km)} ألف كيلو، ${c.e}، ${c.g}`;
  const two = !c.m[5]; $('#map').innerHTML = '<path class="gl" d="M104 124Q150 112 196 124L190 158H110ZM110 264H190L196 296Q150 306 104 296Z"/>' + PARTS.map(([n, d, x, y], j) => { const v = c.m[j]; if (!v) return ''; let dd = d, yy = y; if (two && (j === 6 || j === 7)) { dd = j === 6 ? 'M212 118H254V278H212Z' : 'M46 118H88V278H46Z'; yy = 200 } return `<g class="${v > 180 ? 'sp' : ''}"><title>${n}</title><path d="${dd}"/><text x="${x}" y="${yy}">${ar(v)}</text></g>` }).join('');
  const bad = PARTS.filter((_, j) => c.m[j] > 180).map(p => p[0]); $('figcaption', card).textContent = bad.length ? `الأرقام بالميكرون. الفابريكا بين ٩٠ و١٥٠. المرشوش هنا: ${bad.join('، ')}.` : 'الأرقام بالميكرون. الفابريكا بين ٩٠ و١٥٠، والعربية دي كلها فابريكا.';
  $('.mo', card).innerHTML = `<b>${ar(month(c))}</b> جنيه في الشهر`; $('.pr', card).textContent = `${ar(st.yr)} سنين، بعد مقدّم ${ar(Math.round(c.p * st.dp) * 1000)}. الكاش ${ar(c.p * 1000)}.`;
  $('.li', card).innerHTML = [c.own, bad.length ? 'الرش مكتوب في العقد' : 'البوية كلها فابريكا', 'ضمان ٦ شهور على الموتور والفتيس'].map(t => `<li>${t}</li>`).join('');
}
$('#lot').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fill(+b.dataset.i); card.showModal(); card.scrollTop = 0 });
$('.x', card).onclick = () => card.close(); card.addEventListener('click', e => { if (e.target === card) card.close() });
$('.go', card).onclick = () => { $('#pick').value = CARS[card.i].id; card.close(); travel('d') };

/* ---------- the switch and the colours ---------- */
const paints = [['نحاسي', '#a34a22'], ['لؤلؤي', '#dfe0da'], ['زيتي', '#3f5234'], ['بترولي', '#0f5663'], ['رصاصي', '#5d666d'], ['خمري', '#6d1622']];
$('#paints').innerHTML = paints.map(([n, c], i) => `<button type="button" style="--c:${c}" aria-pressed="${!i}" aria-label="${n}" title="${n}"></button>`).join('');
$('#paints').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#paints button').forEach(x => x.setAttribute('aria-pressed', x === b)); const c = paints[$$('#paints button').indexOf(b)][1]; body.style.setProperty('--paint', c); K && K.paint(c) });
function lights(v) { body.classList.toggle('lit', v); const b = $('#lights'); b.setAttribute('aria-pressed', v); $('span', b).textContent = v ? 'اطفي الكشافات' : 'نوّر الكشافات'; $('h1 .off').setAttribute('aria-hidden', v); $('h1 .on').setAttribute('aria-hidden', !v); K && K.lights(v) }
$('#lights').onclick = () => lights(!body.classList.contains('lit')); lights(false);

/* ---------- history ---------- */
const HIST = [
  { t: 'مارس ٢٠٢١', km: 12, p: 'خرجت من التوكيل. مالك واحد لحد ما جت عندنا.', tags: [] },
  { t: 'يونيو ٢٠٢٢', km: 30140, p: 'أول صيانة كبيرة. الفاتورة في الملف، ورقم الموتور مطابق للرخصة.', open: { hood: 1 }, tags: [] },
  { t: 'نوفمبر ٢٠٢٤', km: 61800, p: 'خبطة في الباب اليمين. اتعدل واترش، ومكتوب في التقرير قبل ما تسأل.', tags: [3] },
  { t: 'يناير ٢٠٢٦', km: 79350, p: 'أربع كاوتشات جديدة وتيل فرامل قدام.', tags: [] },
  { t: 'ديسمبر ٢٠٢٦', km: 83412, p: 'دخلت كشّاف. فحصنا ١٥٠ نقطة، ودي تخانة البوية بالميكرون. الفابريكا بين ٩٠ و١٥٠.', open: { hood: 0, door: 0 }, tags: [0, 1, 2, 3, 4, 5, 6] }
], TAGS = [[0, .86, 1.55, 112, 0, 1, .2], [0, 1.24, -.35, 109, 0, 1, 0], [.1, 1, -1.95, 114, 0, .8, -.6], [-1.02, .66, .25, 268, -1, .1, 0], [1.02, .66, .25, 117, 1, .1, 0], [-.98, .82, -1.35, 121, -1, .2, 0], [.98, .82, -1.35, 118, 1, .2, 0]];
let ev = 4; $('.odo div').innerHTML = Array.from({ length: 6 }, () => `<i><b>${Array.from({ length: 10 }, (_, d) => `<u>${ar(d)}</u>`).join('')}</b></i>`).join('');
$('#years').innerHTML = HIST.map((h, i) => `<button type="button" role="tab" id="y${i}" aria-controls="event">${h.t}</button>`).join(''); $('#tags').innerHTML = TAGS.map(t => `<span class="${t[3] > 180 ? 'sp' : ''}"><b>${ar(t[3])}</b>${t[3] > 180 ? 'مرشوش' : ''}</span>`).join('');
const tagEl = $$('#tags span');
function year(i) {
  ev = i; const h = HIST[i]; $$('#years button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1 }); $('#event').textContent = h.p; { const y = $('#years'), b = $$('#years button')[i]; if (y.scrollWidth > y.clientWidth) y.scrollTo({ left: b.offsetLeft - (y.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }) } $('#event').setAttribute('aria-labelledby', 'y' + i);
  const s = String(h.km).padStart(6, '0'); $$('.odo i b').forEach((b, j) => { b.style.transform = `translateY(${-s[j] * 10}%)`; b.style.transitionDelay = (5 - j) * 45 + 'ms' }); $('.odo').setAttribute('aria-label', `العداد ${ar(h.km)} كيلو`); if (K) { K.open({ hood: 0, door: 0, ...h.open }); aim() }
}
$('#years').addEventListener('click', e => { const b = e.target.closest('button'); if (b) year($$('#years button').indexOf(b)) });
$('#years').addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); year((ev + d + 5) % 5); $$('#years button')[ev].focus() });
$('#tube').addEventListener('input', e => K && K.tube(e.target.value / 100));

/* ---------- booking ---------- */
$('#pick').innerHTML = CARS.map(c => `<option value="${c.id}">${c.n} ${ar(c.y, { useGrouping: false })}</option>`).join('');
{ const d = new Date(); d.setHours(12); seg($('#day'), 'day', Array.from({ length: 5 }, (_, i) => { const x = new Date(+d + (i + 1) * 864e5); return [i, i ? x.toLocaleDateString('ar-EG', { weekday: 'long' }) : 'بكرة'] }), 0); seg($('#hour'), 'hour', [['12', '١٢ الضهر'], ['3', '٣ العصر'], ['6', '٦ المغرب'], ['9', '٩ بالليل']], 2); seg($('#place'), 'place', [['here', 'من المعرض'], ['home', 'نجيلك لحد البيت']], 0) }
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const t = n => $(`[name=${n}]:checked`).nextElementSibling.textContent, c = CARS.find(x => x.id === $('#pick').value), home = $('[name=place]:checked').value === 'home';
  $('#ok p').textContent = `اتحجزت. ${c.n} ${home ? 'هتكون قدام بيتك' : 'مستنياك في المعرض'} ${t('day')} الساعة ${t('hour')}. هات رخصتك وتعالى سوق بنفسك.`; $('#form').hidden = true; $('#ok').hidden = false; $('#ok').focus({ preventScroll: true }); body.classList.add('away'); if (K) { K.speed(26); K.go(!still) }
});
$('#ok button').onclick = () => { $('#form').hidden = false; $('#ok').hidden = true; body.classList.remove('away'); if (K) { K.go(false); K.speed(13) } };

/* ---------- gears: the lever follows the page, and pulls it ---------- */
const G = ['p', 'r', 'n', 'd'], sec = G.map(i => $('#' + i)), gear = $('#gear'), links = $$('#gear a'); let tops = [], cur = '', pull = null;
const measure = () => { tops = sec.map(s => s.getBoundingClientRect().top + scrollY); tops[4] = document.documentElement.scrollHeight };
const goY = (y, s = !still) => scrollTo({ top: y, behavior: s ? 'smooth' : 'auto' }), travel = k => { measure(); goY(tops[G.indexOf(k)]) };
gear.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); if (!pull || !pull.moved) travel(a.dataset.k) }); $('.mark').onclick = e => { e.preventDefault(); travel('p') };
const prog = () => { const y = scrollY + innerHeight * .4; for (let i = 3; i >= 0; i--) if (y >= tops[i]) return i; return 0 };
const soft = () => { const y = scrollY; let i = 0; while (i < 3 && y >= tops[i + 1]) i++; const end = i === 3 ? tops[4] - innerHeight : tops[i + 1]; const f = clamp((y - tops[i]) / Math.max(1, end - tops[i])); return i === 3 ? 3 : i + (i === 2 ? f ** 6 : f) };
{ const len = () => gear.clientHeight > gear.clientWidth, set = e => { const r = gear.getBoundingClientRect(), n = links.map(l => { const b = l.getBoundingClientRect(); return len() ? b.top + b.height / 2 - r.top : b.left + b.width / 2 - r.left }), v = len() ? e.clientY - r.top : e.clientX - r.left; let t = 0; for (let i = 0; i < 3; i++) { const f = (v - n[i]) / (n[i + 1] - n[i]); if (f > 0) t = i + clamp(f) } return t };
  const kn = $('.knob', gear); kn.addEventListener('pointerdown', e => { e.preventDefault(); measure(); pull = { moved: false }; kn.setPointerCapture(e.pointerId); gear.classList.add('pull') });
  kn.addEventListener('pointermove', e => { if (!pull) return; pull.moved = true; pull.t = set(e); lever(pull.t) }); const up = () => { if (!pull) return; const t = pull.t; pull = null; gear.classList.remove('pull'); if (t !== undefined) travel(G[Math.round(t)]) }; kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up) }
const lever = t => gear.style.setProperty('--t', t.toFixed(3));

/* ---------- where the camera stands for each gear ---------- */
function shot() {
  const V = K.V, t = tall(), l = low();
  if (cur === 'p') return t ? { T: V(0, 1.15, .6), th: Math.PI - .3, el: .1, r: 10.6, f: 46, x: .045, y: -.03 } : { T: V(0, 1.25, .6), th: Math.PI - .42, el: .07, r: l ? 7.6 : 7.5, f: 38, x: l ? .2 : .175, y: l ? .02 : .03 };
  if (cur === 'd') return t ? { T: V(0, .65, .2), th: .62, el: .07, r: 10, f: 42, x: 0, y: .27, hold: 1 } : { T: V(0, .75, .2), th: .74, el: .05, r: 7.9, f: 34, x: .17, y: .0, hold: 1 };
  const a = [{ T: V(0, .55, 0), th: .66, el: .13, r: 7.2, f: 34 }, { T: V(0, .75, 1.35), th: .5, el: .4, r: 5.4, f: 34 }, { T: V(-.6, .6, .2), th: -1.2, el: .12, r: 5.6, f: 34, x: .13 }, { T: V(-.95, .42, 1.45), th: -.98, el: .06, r: 3.8, f: 34, x: .11 }, { T: V(0, .6, 0), th: -.8, el: .42, r: 7.2, f: 34 }][ev];
  return t ? { ...a, r: a.r * 1.6, f: 40, x: 0, y: innerHeight < 640 ? .15 : .2, hold: 1 } : { ...a, x: a.x || (l ? .2 : .17), y: l ? 0 : .02, hold: 1 };
}
const aim = j => { if (!K) return; const p = shot(); j ? K.jump(p) : K.pose(p) };
const names = () => { if (!K) return; tall() ? K.name(-2.75, 3.2, 6.6, 3.17) : K.name(-3.3, 2.55, 8.4, 4.03) };
function where() {
  const i = prog(), k = G[i]; if (!pull) lever(soft()); if (k !== cur) { cur = k; body.dataset.g = k; links.forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (K && k !== 'n') { K.place(k === 'p' ? 'night' : k === 'r' ? 'bay' : 'road'); K.speed(k === 'd' ? 13 : 0); K.open({ hood: 0, door: 0, ...(k === 'r' ? HIST[ev].open : {}) }); aim() } }
  const n = sec[2].getBoundingClientRect(); K && K.cover(n.top <= 0 && n.bottom >= innerHeight);
}
addEventListener('scroll', where, { passive: true }); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (K) { K.size(); names(); aim(1) } where() }, 120) });
new ResizeObserver(() => { measure() }).observe($('main'));
for (const s of [sec[0], sec[1]]) {
  let id = null; s.addEventListener('pointerdown', e => { if (!K || e.target.closest('button,input,label,.file,a') || e.button) return; id = e.pointerId; K.grab(e.clientX, e.pointerType === 'touch' ? 0 : e.clientY); s.classList.add('drag') });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; body.classList.add('turned'); K.drag(e.clientX, e.pointerType === 'touch' ? 0 : e.clientY) }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) { id = null; K.drop(); s.classList.remove('drag') } });
}
function tags() { if (cur !== 'r') return; const on = HIST[ev].tags; tagEl.forEach((el, i) => { const [x, y, z, , nx, ny, nz] = TAGS[i], p = K.spot(K.V(x, y, z)), c = p.cam, f = (c.x - x) * nx + (c.y - y) * ny + (c.z - z) * nz, d = Math.hypot(c.x - x, c.y - y, c.z - z); el.classList.toggle('on', on.includes(i) && f / d > .12 && K.now === 'bay'); el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)` }) }

budget(); year(4); measure();
document.fonts.load('800 100px Alexandria', 'كشّاف').catch(() => { }).then(() => stage($('#gl'), v => PRE.report(v))).then(k => { K = k; K.tick(tags); names(); K.paint(paints[0][1]); cur = ''; measure(); where(); if (cur === 'n') { K.place('bay') } aim(1); K.lights(body.classList.contains('lit')); year(ev) }).catch(e => { console.warn(e); body.classList.add('nogl'); lights(true); PRE.report(1) });
