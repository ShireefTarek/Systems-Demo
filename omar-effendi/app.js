gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), ar = n => n.toLocaleString('ar-EG', { useGrouping: false });
const lenis = calm ? null : new Lenis(); lenis?.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis?.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
const go = (y, d = 1.6) => lenis ? lenis.scrollTo(y, { duration: d }) : typeof y === 'number' ? scrollTo(0, y) : $(y).scrollIntoView();
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); a.hash === '#lift' ? toFloor(0) : go(a.hash === '#top' ? 0 : a.hash) }));

const floors = [
  { k: 'fabric', n: 'الأقمشة', at: 'الدور الأرضي', w: '#cfdcb9', alt: 'أقمشة ملونة مطوية فوق بعض', d: 'قطن وكتان بالمتر، والبياع هيفردلك التوب كله على الترابيزة قبل ما تقرر.', g: ['قطن مصري', 'كتان', 'ستاير', 'ملايات بالمقاس'] },
  { k: 'clothes', n: 'الملابس', at: 'الدور الأول', w: '#ecd8a8', alt: 'هدوم معلقة بألوان مختلفة', d: 'قمصان وفساتين وهدوم مدارس، وتعديل المقاس في نفس الزيارة.', g: ['رجالي', 'حريمي', 'أطفال', 'زي المدرسة'] },
  { k: 'plates', n: 'السفرة', at: 'الدور التاني', w: '#bcd3d4', alt: 'أطباق خزف مرسومة بالأزرق', d: 'أطقم صيني وخزف، بالقطعة أو طقم كامل. اللي بيتكسر بنكمّله.', g: ['أطقم صيني', 'كبايات', 'معالق وشوك', 'مفارش سفرة'] },
  { k: 'kitchen', n: 'المطبخ', at: 'الدور التالت', w: '#d9dcd8', alt: 'حلل وطاسات نحاس متعلقة', d: 'حلل ونحاس وأجهزة، ومعاهم حد فاهم يقولك إيه اللي هتستعمله بجد.', g: ['حلل', 'طاسات', 'أجهزة صغيرة', 'أدوات خبيز'] },
  { k: 'living', n: 'الأثاث', at: 'الدور الرابع', w: '#e7c9b1', alt: 'أوضة قعدة فيها كنبة حمرا وفوتيه وأباجورة', d: 'أوض كاملة متفرشة زي البيت. اقعد، جرّب، وخد وقتك.', g: ['أنتريه', 'أوض نوم', 'أباجورات', 'سجاد'] }];

/* ---------- facade ---------- */
{
  const f = $('#facade'), W = 1200, H = 1000; f.setAttribute('viewBox', `0 0 ${W} ${H}`); let s = '';
  const P = '#f7ecd0', P2 = '#e8d5aa', P3 = '#cdb47f', G = '#12463a', B = '#c9983a';
  const win = (x, y, w, h, arch) => { const t = arch ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z` : `M${x} ${y + h}V${y}h${w}v${h}z`; return `<path d="${t}" fill="${P3}" transform="translate(-5 -5) scale(1)" stroke="${P2}" stroke-width="12"/><path class="w" d="${t}" fill="#ffc94d"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * .45}h${w}" stroke="${G}" stroke-width="3.5"/><path d="${t}" fill="none" stroke="${G}" stroke-width="5"/>` };
  const shut = (x, y, w, h) => [x - 21, x + w + 4].map(a => `<rect x="${a}" y="${y + 8}" width="17" height="${h - 8}" fill="${G}"/>` + Array.from({ length: Math.floor((h - 16) / 9) }, (_, i) => `<path d="M${a + 3} ${y + 16 + i * 9}h11" stroke="#2f6a5a" stroke-width="2.4"/>`).join('')).join('');
  const balc = (x, y, w) => `<rect x="${x - 26}" y="${y}" width="${w + 52}" height="9" fill="${P2}"/><path d="M${x - 14} ${y + 9}q2 20 16 22M${x + w + 14} ${y + 9}q-2 20-16 22" fill="none" stroke="${P3}" stroke-width="7"/><rect x="${x - 22}" y="${y - 34}" width="${w + 44}" height="4" fill="${G}"/>` + Array.from({ length: Math.floor((w + 44) / 13) + 1 }, (_, i) => `<path d="M${x - 21 + i * 13} ${y - 31}q7 15 0 31" fill="none" stroke="${G}" stroke-width="2.6"/>`).join('');
  s += `<rect x="60" y="250" width="1080" height="700" fill="${P}"/>`;
  /* dome */
  s += `<path d="M470 250V206h260v44z" fill="${P2}"/><path d="M486 206c0-150 64-176 114-176s114 26 114 176z" fill="${G}"/>` + [-70, -36, 0, 36, 70].map(d => `<path d="M${600 + d * 1.35} 206Q${600 + d * 1.2} 80 600 30" stroke="${B}" stroke-width="4" fill="none"/>`).join('') + `<path d="M600 30V-8" stroke="${B}" stroke-width="7"/><circle cx="600" cy="-26" r="21" fill="${B}"/><path d="M579-26h42M600-47q-16 21 0 42M600-47q16 21 0 42" stroke="#7d5a17" stroke-width="2" fill="none"/><circle cx="600" cy="150" r="30" fill="${P}" stroke="${B}" stroke-width="6"/><path d="M600 132v18l12 8" stroke="${G}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  [60, 1140].forEach(x => { s += `<path d="M${x - 14} 250h28v-34h-28zM${x} 216c-20-14-14-34 0-46 14 12 20 32 0 46z" fill="${P2}" stroke="${P3}" stroke-width="2"/>` });
  s += `<rect x="40" y="236" width="1120" height="16" fill="${P2}"/><rect x="50" y="252" width="1100" height="7" fill="${P3}"/>` + Array.from({ length: 55 }, (_, i) => `<rect x="${58 + i * 20}" y="259" width="9" height="11" fill="${P2}"/>`).join('');
  /* pilasters */
  [60, 296, 446, 740, 890, 1126].forEach(x => { s += `<rect x="${x}" y="270" width="14" height="500" fill="${P2}"/><path d="M${x - 5} 288h24v-12h-24z" fill="${P3}"/>` });
  const ys = [300, 418, 536, 654], xs = [100, 172, 246, 332, 404, 508, 575, 642, 762, 834, 920, 994, 1066]; const bays = [106, 206, 344, 394, 512, 574, 636, 786, 836, 962, 1062].map(x => x);
  const cols = [[112, 40], [210, 40], [342, 62], [494, 46], [577, 46], [660, 46], [796, 62], [950, 40], [1048, 40]];
  ys.forEach((y, r) => { const i = 4 - r, h = r ? 78 : 76; s += `<g class="fl" tabindex="0" role="link" data-f="${i}" aria-label="${floors[i].at}: ${floors[i].n}"><title>${floors[i].at}: ${floors[i].n}</title><rect x="74" y="${y - 12}" width="1052" height="112" fill="${P}" opacity="0"/>` + cols.map(([x, w], c) => win(x, y, w, h, r === 0 || c === 2 || c === 6) + (w === 40 ? shut(x, y, w, h) : '')).join('') + cols.filter((_, c) => r && (c === 2 || c === 6 || (c === 4 && r === 1))).map(([x, w]) => balc(x, y + h + 6, w)).join('') + '</g>'; if (r < 3) s += `<rect x="74" y="${y + 103}" width="1052" height="5" fill="${P2}"/>` });
  /* sign, shop windows, awnings, door */
  s += `<rect x="46" y="752" width="1108" height="50" fill="${G}"/><rect x="46" y="752" width="1108" height="5" fill="${B}"/><rect x="46" y="797" width="1108" height="5" fill="${B}"/><text x="600" y="785" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="35" fill="#f3cf7c" direction="rtl">عمر أفندي</text>`;
  s += `<g class="fl" tabindex="0" role="link" data-f="0" aria-label="${floors[0].at}: ${floors[0].n}"><title>${floors[0].at}</title>`;
  [[84, 180], [290, 180], [730, 180], [936, 180]].forEach(([x, w]) => { s += `<rect class="w" x="${x}" y="812" width="${w}" height="126" fill="#ffc94d" stroke="${G}" stroke-width="8"/><g fill="${G}" opacity=".75"><path d="M${x + 40} 938v-46q0-14 12-16v-8a9 9 0 1 1 8 0v8q12 2 12 16v46zM${x + 104} 938l14-52q-8-18 6-20v-8a8 8 0 1 1 8 0v8q14 2 6 20l14 52z"/></g>`; const n = 9, st = w / n + 1.6; for (let i = 0; i < n; i++) s += `<path d="M${x - 8 + i * st} 802h${st}l${(i - 4) * 1.2 + 4} 34q${-st / 2} 12 ${-st - 1} 0z" fill="${i % 2 ? '#f7ecd0' : '#8c2230'}"/>` });
  s += `</g><path d="M508 950V856a92 46 0 0 1 184 0v94z" fill="${P2}" stroke="${B}" stroke-width="7"/><path d="M524 950V858a76 36 0 0 1 152 0v92z" fill="#0a241e"/><path d="M524 950V858a76 36 0 0 1 152 0v92z" fill="#ffc94d" opacity=".28"/><path d="M600 822V950M562 828V950M638 828V950M524 852H676" stroke="${B}" stroke-width="4"/>`;
  s += `<rect x="-900" y="950" width="3000" height="60" fill="#b9b38f"/><rect x="-900" y="950" width="3000" height="7" fill="#99936f"/>`;
  const lamp = x => `<path d="M${x} 950V760" stroke="${G}" stroke-width="7"/><path d="M${x - 26} 762q26-26 52 0" stroke="${G}" stroke-width="5" fill="none"/><circle cx="${x - 26}" cy="772" r="11" fill="#fff2c4"/><circle cx="${x + 26}" cy="772" r="11" fill="#fff2c4"/>`;
  const palm = (x, k) => `<g transform="translate(${x} 950) scale(${k})"><path d="M0 0Q-9-150 5-330" stroke="#8a744a" stroke-width="15" fill="none"/>${[-165, -145, -115, -90, -65, -35, -15, 10, -190].map(a => `<path d="M5-330q60-34 120 18-64-22-120-18" transform="rotate(${a + 20} 5 -330)" fill="#2c6b50"/>`).join('')}</g>`;
  s += lamp(-60) + lamp(1260) + palm(-190, 1.1) + palm(1490, 1.05) + palm(1400, .7) + palm(-330, .8);
  f.innerHTML = s;
  f.querySelectorAll('.fl').forEach(g => { const hit = () => toFloor(+g.dataset.f); g.addEventListener('click', hit); g.addEventListener('keydown', e => { if (e.key === 'Enter') hit() }) });
}
if (!calm) gsap.timeline({ scrollTrigger: { trigger: '.front', start: 'top top', end: 'bottom bottom', scrub: true } }).to('.hello', { autoAlpha: 0, y: -40, duration: .25 }, 0).to('.street', { scale: 9, ease: 'power2.in', duration: 1 }, 0).to('.front .stage', { autoAlpha: 0, duration: .12 }, .88);

/* ---------- lift ---------- */
const shaft = $('.shaft'), dial = $('.dial'), L = $('.door .gate.l'), R = $('.door .gate.r'), keys = $('.keys'), st = { p: 0 };
shaft.innerHTML = floors.map(f => `<img src="assets/img/${f.k}${matchMedia('(max-width:600px),(max-height:500px)').matches?'-s':''}.webp" alt="${f.alt}">`).join(''); const imgs = [...shaft.children];
const ang = i => -72 + i * 36, names = ['أ', '١', '٢', '٣', '٤'];
dial.innerHTML = `<path d="M10 206a190 190 0 0 1 380 0z" fill="#c9983a" stroke="#7d5a17" stroke-width="4"/><path d="M34 204a166 166 0 0 1 332 0z" fill="#fbf6e4" stroke="#7d5a17" stroke-width="3"/>` + names.map((n, i) => { const a = (ang(i) - 90) * Math.PI / 180; return `<text x="${200 + Math.cos(a) * 130}" y="${204 + Math.sin(a) * 130 + 13}" text-anchor="middle" font-family="Aref Ruqaa" font-weight="700" font-size="40" fill="#12463a">${n}</text>` }).join('') + `<g id="needle"><path d="M192 204L200 92l8 112z" fill="#8c2230"/></g><circle cx="200" cy="204" r="17" fill="#c9983a" stroke="#7d5a17" stroke-width="3"/>`;
keys.innerHTML = names.map((n, i) => `<button aria-label="${floors[i].at}: ${floors[i].n}">${n}</button>`).join(''); [...keys.children].forEach((b, i) => b.addEventListener('click', () => toFloor(i)));
let now = -1;
function ride() {
  const i = Math.round(st.p), off = Math.abs(st.p - i), open = gsap.utils.clamp(0, 1, (.36 - off) / .2);
  imgs.forEach((m, k) => { m.style.transform = `translateY(${(st.p - k) * 100}%)` });
  L.style.transform = `scaleX(${1 - open * .9})`; R.style.transform = `scaleX(${1 - open * .9})`;
  $('#needle').setAttribute('transform', `rotate(${ang(st.p)} 200 204)`);
  if (i !== now) { now = i; const f = floors[i]; $('#num').textContent = f.at; $('#name').textContent = f.n; $('#desc').textContent = f.d; $('#goods').innerHTML = f.g.map(g => `<li>${g}</li>`).join(''); $('.lift .stage').style.setProperty('--wall', f.w); [...keys.children].forEach((b, k) => b.setAttribute('aria-current', k === i)) }
}
/* the lift rests on each floor, then moves */
const rest = p => { const x = p * 5, k = Math.min(4, Math.floor(x)), f = x - k; return k === 4 ? 4 : k + gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, (f - .55) / .45)) };
const trip = ScrollTrigger.create({ trigger: '.lift', start: 'top top', end: 'bottom bottom', onUpdate: s => gsap.to(st, { p: rest(s.progress), duration: calm ? 0 : .35, ease: 'power2.out', overwrite: true, onUpdate: ride }) });
function toFloor(i) { go(trip.start + (trip.end - trip.start) * (i + .28) / 5, 2.2) } ride();

/* ---------- trousseau notebook ---------- */
const list = [['ملايات', 0], ['ستاير', 0], ['فوط', 0], ['روب وبيجامات', 1], ['طقم صيني', 2], ['كبايات', 2], ['معالق وشوك', 2], ['مفرش سفرة', 2], ['طقم حلل', 3], ['خلاط', 3], ['بوتاجاز', 3], ['صواني فرن', 3], ['أنتريه', 4], ['أوضة نوم', 4], ['سجاد', 4], ['أباجورة', 4]];
$('#items').innerHTML = list.map(([n], i) => `<label><input type="checkbox" value="${i}" ${[0, 4, 8].includes(i) ? 'checked' : ''}>${n}</label>`).join('');
const plan = () => { const on = [...document.querySelectorAll('#items input:checked')].map(x => list[x.value]), by = floors.map((f, i) => [f, on.filter(o => o[1] === i).map(o => o[0])]).filter(x => x[1].length).reverse();
  $('#plan').innerHTML = by.length ? by.map(([f, g]) => `<li><b>${f.at}:</b><span>${g.join('، ')}</span></li>`).join('') + `<li>ابدأ من فوق وانزل، والتوصيل من تحت.</li>` : '<li>علّم على أول حاجة، والمشوار هيترسم هنا.</li>' };
$('#items').addEventListener('change', plan); plan();
