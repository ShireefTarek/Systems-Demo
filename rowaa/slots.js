// free times for the next two weeks, the same for everyone on the same day
const DAYS = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']];
const MON = [['يناير', 'January'], ['فبراير', 'February'], ['مارس', 'March'], ['أبريل', 'April'], ['مايو', 'May'], ['يونيو', 'June'], ['يوليو', 'July'], ['أغسطس', 'August'], ['سبتمبر', 'September'], ['أكتوبر', 'October'], ['نوفمبر', 'November'], ['ديسمبر', 'December']];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
const dayName = k => { const [y, m, d] = k.split('-').map(Number), x = new Date(y, m - 1, d), n = DAYS[x.getDay()], o = MON[m - 1]; return L(`${n[0]} ${d} ${o[0]}`, `${n[1]} ${d} ${o[1]}`) };
const clock = t => { const h = Math.floor(t), m = t % 1 ? '30' : '00', H = h % 12 || 12; return L(`${H}:${m} ${h < 12 ? 'ص' : 'م'}`, `${H}:${m} ${h < 12 ? 'am' : 'pm'}`) };
const freeDays = (doc, want = 4) => {
  const out = [], now = new Date(); let d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  for (let i = 0; i < 21 && out.length < want; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (!doc.days.includes(d.getDay())) continue; const k = iso(d), s = [];
    for (let t = doc.h[0]; t < doc.h[1]; t += .5) { let h = 7; for (const c of doc.id + k + t) h = (h * 31 + c.charCodeAt()) % 9973; if (h % 5 > 1) s.push(t) }
    if (s.length) out.push([k, s]);
  }
  return out;
};
$$('[data-next]').forEach(el => { const d = RW.doc.find(d => d.id === el.dataset.next); el.innerHTML = freeDays(d, 3).map(([k, s]) => `<div class="day"><h3>${dayName(k)}</h3><div class="sl">${s.slice(0, 3).map(t => `<a href="booking.html?dr=${d.id}&d=${k}&t=${t}">${clock(t)}</a>`).join('')}</div></div>`).join('') + `<a class="more" href="booking.html?dr=${d.id}">${L('كل المواعيد', 'All times')}</a>` });
