import { hang, rgb, clamp, calm } from './curtain.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: true }), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), css = c => `rgb(${c.map(x => Math.round(x * 255)).join()})`, soft = t => t * t * (3 - 2 * t);
const load = n => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'assets/' + n + PRE.sfx + '.webp' });
const say = $$('#day .t');

/* ---- one window, one day ---- */
{
  const sec = $('#day'), stage = $('#day .stage'), btn = $('#pull');
  // scroll place, how open, wall, room light, light through the cloth, letters
  const K = [[0, .62, '#c5caab', 1, 1, '#26301d'], [.08, .62, '#c5caab', 1, 1, '#26301d'], [.3, 0, '#39452c', .34, 1.05, '#f1ecda'], [.52, 0, '#39452c', .34, 1.05, '#f1ecda'], [.78, .97, '#59603d', .62, 1.1, '#f1ecda'], [1, .97, '#59603d', .62, 1.1, '#f1ecda']].map(k => [k[0], k[1], rgb(k[2]), k[3], k[4], rgb(k[5])]);
  const WHEN = [[-1, .15], [.27, .56], [.7, 2]]; let C = null, p = 0, mine = null, y0 = 0;
  const read = () => { const r = sec.getBoundingClientRect(); p = clamp(-r.top / (r.height - innerHeight)); if (mine !== null && Math.abs(scrollY - y0) > 40) mine = null; let j = 1; while (j < K.length - 1 && p > K[j][0]) j++; const a = K[j - 1], b = K[j], t = soft(clamp((p - a[0]) / (b[0] - a[0]))), o = a[1] + (b[1] - a[1]) * t, m = soft(clamp((p - .36) / .12));
    // pulling it shut by hand darkens the room as well
    const L = (wall, amb, glow, ink) => { stage.style.setProperty('--c', css(ink)); stage.style.backgroundColor = css(wall); C && C.look(wall, amb, glow) }; let wall = mix(a[2], b[2], t), amb = a[3] + (b[3] - a[3]) * t, glow = a[4] + (b[4] - a[4]) * t, ink = mix(a[5], b[5], t);
    if (p < .2 && C) { const d = soft(clamp((.3 - C.open) / .3)); wall = mix(wall, K[2][2], d); amb += (K[2][3] - amb) * d; ink = mix(ink, K[2][5], d > .5 ? 1 : 0) } L(wall, amb, glow, ink);
    if (C) { C.mix = m; if (!C.dragging) C.open = mine ?? o } else { stage.style.setProperty('--o', o); stage.style.setProperty('--img', `url(assets/${m > .5 ? 'gold' : 'day'}${PRE.sfx}.webp)`) }
    say.forEach((s, i) => { const [x, z] = WHEN[i], o = Math.min(clamp((p - x) / .05), clamp((z - p) / .05)); s.style.opacity = o; s.style.visibility = o ? 'visible' : 'hidden' }) };
  addEventListener('scroll', () => { if (!C) read() }, { passive: true });
  btn.onclick = () => { if (!C) return; mine = C.goal > .3 ? 0 : .62; y0 = scrollY };
  try { C = hang(stage, $('#day .win'), { open: .62, k: 15, drop(v) { mine = v; y0 = scrollY }, tick() { read(); const t = C.goal > .3 ? 'اقفل الستارة' : 'افتح الستارة'; if (btn.textContent !== t) btn.textContent = t } }); Promise.all([load('day'), load('gold')]).then(([a, b]) => { C.show(C.tex(a, [.42, .5]), C.tex(b, [.5, .36])) }) } catch (e) { console.warn(e.message); document.documentElement.classList.add('nogl'); btn.hidden = true }
  read(); window.QL = { day: () => C };
}

/* ---- three rooms behind the same cloth ---- */
const ROOMS = [{ k: 'red', n: 'الأوضة الحمرا', t: 'سرير واحد كبير، وحيطة بلون الطمي وقت العصر.', night: 2400, hour: 225, f: [.97, .62] }, { k: 'balcony', n: 'أوضة البلكونة', t: 'بتصحى على الشجر، والنيل بعد السور بعشر خطوات.', night: 3100, hour: 290, f: [.4, .6] }, { k: 'arch', n: 'أوضة القوس', t: 'أوضتين بينهم قوس. تنام في واحدة وتقعد في التانية.', night: 4200, hour: 380, f: [.5, .8] }];
let now = 0, booked = () => { };
{
  const stage = $('#rooms .stage'); let C = null, T = [], shut = 0;
  const words = () => { const r = ROOMS[now]; $('#r-n').textContent = r.n; $('#r-t').textContent = `${r.t} الليلة بـ ${ar(r.night)} جنيه.`; stage.style.setProperty('--img', `url(assets/${r.k}${PRE.sfx}.webp)`); booked(now) };
  const swap = () => { now = (now + 1) % ROOMS.length; words(); if (C) { C.show(T[now]); C.open = .93 } shut = 0 };
  const next = () => { if (!C) return swap(); shut = 1; C.open = 0 };
  try { C = hang(stage, $('#rooms .win'), { open: .93, k: 30, drop(v, moved) { if (moved > 40 && v < .6) next(); else C.open = .93 }, tick() { if (shut && C.open < .02 && !C.dragging) swap() } }); C.look(rgb('#d6dabd'), 1, 1); Promise.all(ROOMS.map(r => load(r.k))).then(i => { T = i.map((x, j) => C.tex(x, ROOMS[j].f)); C.show(T[now]) }) } catch { stage.style.setProperty('--o', .95) }
  $('#r-next').onclick = next; words(); QL.room = () => C;
}

/* ---- a day-long dial: pull either end of your sleep ---- */
{
  const svg = $('#dial'), arc = $('#arc'), k = [$('#k0'), $('#k1')], R = 104, ang = h => (h - 12) / 24 * Math.PI * 2 - Math.PI / 2, at = (h, r = R) => [Math.cos(ang(h)) * r, Math.sin(ang(h)) * r]; let S = [14, 18], grab = null;
  $('#ticks').innerHTML = Array.from({ length: 24 }, (_, i) => { const a = at(i, 76), b = at(i, i % 6 ? 80 : 84); return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>` }).join('');
  const part = h => h < 4 ? 'بالليل' : h < 12 ? 'الصبح' : h < 15 ? 'الضهر' : h < 18 ? 'العصر' : h < 20 ? 'المغرب' : 'بالليل', clock = h => `${ar(Math.floor((h + 11) % 12 + 1))}${h % 1 ? ' ونص' : ''} ${part(h)}`, span = () => (S[1] - S[0] + 24) % 24 || 24;
  const hrs = n => { const w = Math.floor(n), f = n % 1 ? ' ونص' : ''; return w === 1 ? 'ساعة' + f : w === 2 ? 'ساعتين' + f : w <= 10 ? `${ar(w)} ساعات${f}` : `${ar(w)} ساعة${f}` };
  const sR = $('#b-r'), sD = $('#b-d'); sR.innerHTML = ROOMS.map((r, i) => `<option value="${i}">${r.n}</option>`).join(''); const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return i === 0 ? 'النهارده' : i === 1 ? 'بكرة' : d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric' }) }); sD.innerHTML = days.map((d, i) => `<option value="${i}">${d}</option>`).join(''); sD.value = 1;
  const draw = () => { const n = span(), a = at(S[0]), b = at(S[1]), r = ROOMS[sR.value]; arc.setAttribute('d', n > 23.9 ? `M${at(0)}A${R} ${R} 0 1 1 ${at(12)}A${R} ${R} 0 1 1 ${at(0)}` : `M${a}A${R} ${R} 0 ${n > 12 ? 1 : 0} 1 ${b}`); k.forEach((g, i) => { g.setAttribute('transform', `translate(${at(S[i]).map(v => v.toFixed(2))})`); g.setAttribute('aria-valuenow', S[i]); g.setAttribute('aria-valuetext', clock(S[i])) });
    const nap = n <= 7; $('#len').textContent = hrs(n); $('#kind').textContent = nap ? 'قيلولة' : 'ليلة كاملة'; $('#when').textContent = `من ${clock(S[0])} لـ ${clock(S[1])}`; $('#cost').textContent = `${ar(nap ? Math.round(Math.max(3, n) * r.hour / 10) * 10 : r.night)} جنيه`; $('#msg').textContent = '' };
  const hour = e => { const r = svg.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); return ((a + Math.PI / 2) / (Math.PI * 2) * 24 + 12 + 24) % 24 }, snap = h => Math.round(h * 2) / 2 % 24;
  const start = (e, i) => { e.preventDefault(); grab = { i, h: hour(e), s: [...S] }; svg.setPointerCapture(e.pointerId) };
  k.forEach((g, i) => { g.addEventListener('pointerdown', e => start(e, i)); g.addEventListener('keydown', e => { const d = { ArrowUp: .5, ArrowLeft: .5, ArrowDown: -.5, ArrowRight: -.5 }[e.key]; if (!d) return; e.preventDefault(); const s = [...S]; s[i] = (S[i] + d + 24) % 24; const n = (s[1] - s[0] + 24) % 24; if (n >= 1 && n <= 16) { S = s; draw() } }) }); arc.addEventListener('pointerdown', e => start(e, 2));
  svg.addEventListener('pointermove', e => { if (!grab) return; const s = [...S]; if (grab.i === 2) { const d = hour(e) - grab.h; s[0] = snap((grab.s[0] + d + 48) % 24); s[1] = snap((grab.s[1] + d + 48) % 24) } else s[grab.i] = snap(hour(e)); const n = (s[1] - s[0] + 24) % 24; if (n >= 1 && n <= 16) { S = s; draw() } }); const up = () => { grab = null }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  sR.onchange = draw; sD.onchange = draw; booked = i => { sR.value = i; draw() }; draw();
  $('#book form').addEventListener('submit', e => { e.preventDefault(); $('#msg').textContent = `اتحجزت ${days[sD.value]}، ${$('#when').textContent}. محدش هيصحّيك قبلها.` }); Object.assign(QL, { set(a, b) { S = [a, b]; draw() } });
}
