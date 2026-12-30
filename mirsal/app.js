gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), ar = (n, o) => n.toLocaleString('ar-EG', o), C = window.CHART;
const lenis = calm ? null : new Lenis(); lenis?.on('scroll', ScrollTrigger.update);
const go = y => lenis ? lenis.scrollTo(y, { duration: 2.4 }) : scrollTo(0, typeof y === 'number' ? y : $(y).offsetTop);
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.hash) }));
if (!calm) { gsap.fromTo('.hero img', { xPercent: -4 }, { xPercent: 4, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 }); gsap.to('.hero img', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }) }

/* ---------- nautical chart ---------- */
const pts = C.route, last = C.cities.ramadan, curve = p => p.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = p[i - 1], [c, e] = p[i - 2] || [a, b], [f, g] = p[i + 1] || [x, y]; return d + `C${a + (x - c) / 7} ${b + (y - e) / 7} ${x - (f - a) / 7} ${y - (g - b) / 7} ${x} ${y}` }, '');
const port = (k, name, dx, dy, anchor = 'start') => { const [x, y] = C.cities[k]; return `<g class="k" data-x="${x}" data-y="${y}"><circle r="3.2" fill="#fff" stroke="#143049" stroke-width="1.6"/><text x="${dx}" y="${dy}" text-anchor="${anchor}" class="p">${name}</text></g>` };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const svg = $('#chart');
const rose = Array.from({ length: 72 }, (_, i) => `<path d="M0-${i % 9 ? 53 : 48}V-58" transform="rotate(${i * 5})"/>`).join('');
svg.innerHTML = `<style>text{text-rendering:geometricPrecision}.p{font:700 13px Changa}.sea{font:italic 500 17px Changa;fill:#5b8fa3}.s{font:400 6.5px Changa;fill:#5b8fa3}</style>
<defs><path id="land" d="${C.land}"/><path id="halo" d="${C.halo}"/></defs><rect x="-900" y="-900" width="3600" height="2700" fill="#eef6f7"/>
<use href="#halo" fill="none" stroke="#dcecf0" stroke-width="46" stroke-linejoin="round"/><use href="#halo" fill="none" stroke="#bfdce4" stroke-width="20" stroke-linejoin="round"/>
<g stroke="#143049" stroke-width=".35" opacity=".45">${C.lat.map(([, y]) => `<path d="M-900 ${y}H2600"/>`).join('')}${C.lon.map(([, x]) => `<path d="M${x}-900V1800"/>`).join('')}</g>
<g id="snd"></g><use href="#land" fill="#f0dfa8" stroke="#143049" stroke-width=".9"/>
<g class="s" style="fill:#143049">${C.lon.map(([l, x]) => C.lat.filter(([, y], i) => i % 3 == 1 && Math.hypot(x - last[0], y - last[1]) > 70).map(([, y]) => `<text x="${x + 2}" y="${y - 2}">${l}°E</text>`).join('')).join('')}</g>
<g transform="translate(610 690)" fill="none" stroke="#b8186f" stroke-width=".8"><circle r="58"/><circle r="40"/>${rose}<path d="M0-66L7 0 0 66-7 0z" fill="#fff"/><path d="M0-66L7 0H-7z" fill="#b8186f"/></g>
<text class="sea" x="690" y="475">بحر العرب</text><text class="sea" x="900" y="600">خليج البنغال</text><text class="sea" x="1215" y="430" transform="rotate(-52 1215 430)">بحر الصين الجنوبي</text><text class="sea" x="176" y="330" transform="rotate(62 176 330)">البحر الأحمر</text>
<path id="full" d="${curve(pts)}" fill="none" stroke="#b8186f" stroke-width="1.6" stroke-dasharray="7 5" opacity=".6"/><path id="done" d="${curve(pts)}" fill="none" stroke="#b8186f" stroke-width="3.4" stroke-linecap="round"/>
<path id="road" d="M${pts.at(-1)}Q${C.cities.sokhna[0] + 4} ${C.cities.sokhna[1] - 6} ${last}" fill="none" stroke="#143049" stroke-width="2.6" stroke-linecap="round"/>
${port('shanghai', 'شنغهاي', -9, -6, 'end')}${port('singapore', 'سنغافورة', 9, 18)}${port('colombo', 'كولومبو', 8, -7)}${port('bab', 'باب المندب', -9, 14, 'end')}${port('sokhna', 'العين السخنة', 9, 11)}${port('ramadan', 'العاشر من رمضان', -8, 16, 'end')}
<g id="ship"><g id="truck" transform="scale(.62)"><path d="M-22-5H8V5H-22z" fill="#c8452f" stroke="#fff" stroke-width="2"/><path d="M10-5h8q4 0 4 5t-4 5h-8z" fill="#143049" stroke="#fff" stroke-width="2"/></g><g id="boat" transform="scale(.62)"><path d="M-22-6H14q9 1 14 6-5 5-14 6H-22q-3-6 0-12z" fill="#143049" stroke="#fff" stroke-width="2"/><path d="M-14-4h6v8h-6zM-6-4h6v8h-6zM2-4h6v8H2z" fill="#f0dfa8"/><path d="M10-4h5v8h-5z" fill="#c8452f"/></g></g>`;
{ let s = ''; for (let i = 0; i < 620; i++) s += `<text class="s" x="${(rnd() * 1600).toFixed(0)}" y="${(rnd() * 800).toFixed(0)}">${Math.floor(20 + rnd() ** 2 * 4200)}</text>`; $('#snd').innerHTML = s }

const keep = [...svg.querySelectorAll('.k')], truck = $('#truck'), boat = $('#boat');
const path = $('#done'), road = $('#road'), len = path.getTotalLength(), rl = road.getTotalLength(), ship = $('#ship');
path.style.strokeDasharray = len; road.style.strokeDasharray = rl;
/* where each stop sits along the course */
const near = ([x, y]) => { let b = 0, m = 1e9; for (let i = 0; i <= 400; i++) { const p = path.getPointAtLength(len * i / 400), d = Math.hypot(p.x - x, p.y - y); if (d < m) { m = d; b = i / 400 } } return b };
const legs = [[0, 'شنغهاي', 'اتقفلت الحاوية واتشمّعت، والسفينة طالعة من المينا.', 1], [.04, 'بحر الصين الجنوبي', 'إبحار عادي. ورق الجمارك اتبعت لمكتبنا في السويس.', 3], [near(C.cities.singapore) - .02, 'سنغافورة', 'تموين ٩ ساعات. الحاوية فضلت مكانها على السفينة.', 8], [near(C.cities.singapore) + .06, 'مضيق ملقا', 'زحمة في الممر، ومعاد الوصول ما اتغيرش.', 9], [near(C.cities.colombo) - .02, 'جنوب كولومبو', 'نص الطريق. بيان الوصول المبدئي اتقدم للجمرك.', 13], [near(C.cities.colombo) + .1, 'بحر العرب', 'موج أعلى من العادي، والحساسات كلها سليمة.', 16], [near(C.cities.bab) - .02, 'باب المندب', 'دخلنا البحر الأحمر. التريلا اتحجزت لمعاد الوصول.', 20], [.985, 'العين السخنة', 'الحاوية نزلت على الرصيف، والإفراج الجمركي جاهز.', 23]];
const st = { t: 0 };
function sail() {
  const sea = Math.min(1, st.t / .9), land = Math.max(0, (st.t - .92) / .08), on = land > 0;
  const line = on ? road : path, L = on ? rl * Math.min(1, land) : len * sea, p = line.getPointAtLength(L), q = line.getPointAtLength(Math.min(on ? rl : len, L + 2)), r = line.getPointAtLength(Math.max(0, L - 2));
  path.style.strokeDashoffset = len * (1 - sea); road.style.strokeDashoffset = rl * (1 - Math.min(1, land));
  const W = svg.clientWidth, H = svg.clientHeight, wide = W > H, z = gsap.utils.interpolate(gsap.utils.interpolate(420, 620, Math.sin(sea * Math.PI)), 190, land) * (wide ? 1 : .62), h = z * H / W;
  ship.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - r.y, q.x - r.x) * 57.3}) scale(${z / (wide ? 560 : 300)})`);
  truck.style.display = on ? '' : 'none'; boat.style.display = on ? 'none' : ''; const ks = z / (wide ? 620 : 390); keep.forEach(g => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${ks})`));
  svg.setAttribute('viewBox', `${p.x - z * (wide ? .36 : .5)} ${p.y - h * (wide ? .52 : .36)} ${z} ${h}`);
  let leg = legs[0]; for (const l of legs) if (sea >= l[0]) leg = l;
  const n = legs[legs.indexOf(leg) + 1], day = land > .5 ? 24 : n ? Math.floor(leg[3] + (n[3] - leg[3]) * (sea - leg[0]) / (n[0] - leg[0])) : 23;
  $('#day').textContent = ar(day); $('#place').textContent = land > .5 ? 'العاشر من رمضان' : leg[1]; const w = land > .5 ? 'وصلت مخزنك. الشمع سليم، والاستلام بتوقيعك.' : leg[2]; if ($('#what').textContent !== w) $('#what').textContent = w;
  $('#km').textContent = ar(Math.round((sea * 13200 + Math.min(1, land) * 130) / 10) * 10) + ' كم'; $('#tmp').textContent = ar(+(21 + Math.sin(sea * 9) * 1.6 + sea * 3).toFixed(1), { minimumFractionDigits: 1 }) + ' °م';
}
const trip = ScrollTrigger.create({ trigger: '.voyage', start: 'top top', end: 'bottom bottom', onUpdate: s => gsap.to(st, { t: s.progress, duration: calm ? 0 : .7, ease: 'power2.out', overwrite: true, onUpdate: sail }) }); sail(); addEventListener('resize', sail);
gsap.ticker.add(t => lenis?.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

/* tracking: one known shipment, honest about the rest */
$('#track').addEventListener('submit', e => { e.preventDefault(); const v = $('#code').value.trim().toUpperCase(); if (v === 'MRS-2041') { $('#err').textContent = ''; go(trip.start + (trip.end - trip.start) * .62) } else $('#err').textContent = 'الرقم ده مش موجود. جرّب MRS-2041.' });

/* price */
const form = $('#calc'), shown = { v: 0 }, box = $('.box i');
const price = () => { const f = new FormData(form), [b, d] = f.get('p').split(','), s = +f.get('s'); gsap.to(shown, { v: b * s, duration: calm ? 0 : .7, ease: 'power3.out', overwrite: true, onUpdate: () => $('#usd').textContent = ar(Math.round(shown.v / 10) * 10) + ' دولار' }); $('#eta').textContent = `والوصول في حوالي ${ar(+d)} يوم`; box.style.width = s > 1 ? '92%' : '46%'; box.style.backgroundColor = s > 1.8 ? '#dfe7ea' : '#c8452f'; box.style.borderColor = s > 1.8 ? '#8ea2ac' : '#8f2f1f' };
form.addEventListener('change', price); price();

$('#send').addEventListener('submit', e => { e.preventDefault(); const p = $('#ph'), n = p.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, ''), ok = /^(\+?20|0)?1[0125]\d{8}$/.test(n); p.setAttribute('aria-invalid', !ok); if (!ok) { $('#sent').textContent = 'اكتب رقم موبايل مصري من ١١ رقم.'; p.focus(); return } $('#sent').textContent = `تمام. هنكلمك على ${n} ونثبّت ${$('#usd').textContent} للحاوية.` });
