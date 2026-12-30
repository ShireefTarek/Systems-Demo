const box = $('#bk'), p = new URLSearchParams(location.search), S = { dr: p.get('dr'), d: p.get('d'), t: p.has('t') ? +p.get('t') : null, sp: p.get('sp'), v: {} };
let doc = () => RW.doc.find(d => d.id === S.dr && d.sp !== 'er'); if (!doc()) S.dr = null; else S.sp = doc().sp; if (!RW.spec.some(s => s.id === S.sp)) S.sp = null;
if (!S.dr || !freeDays(doc()).some(([k, s]) => k === S.d && s.includes(S.t))) S.d = S.t = null;
const done1 = (t, a, b, go) => `<div class="st1 done1"><div><span class="r">${t}</span><b>${a}</b>${b ? `<span class="r">${b}</span>` : ''}</div><button class="more" type="button" data-go="${go}">${L('غيّر', 'Change')}</button></div>`;
const draw = focus => {
  const D = doc(), sp = RW.spec.find(s => s.id === S.sp); let h = '';
  if (!S.sp) h = `<div class="st1"><h2 tabindex="-1">${L('ما التخصص؟', 'Which specialty?')}</h2><div class="pick">${RW.spec.map(s => `<button type="button" data-sp="${s.id}">${L(s.n)}</button>`).join('')}</div></div>`;
  else if (!D) h = done1(L('التخصص', 'Specialty'), L(sp.n), '', 'sp') + `<div class="st1"><h2 tabindex="-1">${L('مع أي طبيب؟', 'Which doctor?')}</h2><div class="pick">${RW.doc.filter(d => d.sp === S.sp).map(d => `<button type="button" data-dr="${d.id}"><img src="assets/dr-${d.id}.webp" alt="" width="64" height="64"><span>${L(d.n)}<small>${L(d.r)}</small><small>${d.fee} ${L('جنيه', 'EGP')}</small></span></button>`).join('')}</div></div>`;
  else {
    h = done1(L(sp.n), L(D.n), `${L(D.r)}`, 'dr');
    if (S.t == null) h += `<div class="st1"><h2 tabindex="-1">${L('اختر موعدًا', 'Pick a time')}</h2><br>${freeDays(D, 5).map(([k, s]) => `<div class="day"><h3>${dayName(k)}</h3><div class="sl">${s.map(t => `<button type="button" data-t="${t}" data-d="${k}">${clock(t)}</button>`).join('')}</div></div>`).join('')}</div>`;
    else h += done1(L('الموعد', 'Time'), dayName(S.d) + L('، الساعة ', ' at ') + clock(S.t), '', 't') + `<div class="st1"><h2 tabindex="-1">${L('بيانات المريض', 'Patient details')}</h2><form novalidate><label>${L('الاسم كما في البطاقة', 'Name as on the ID card')}<input name="n" autocomplete="name"></label><label>${L('رقم الموبايل', 'Mobile number')}<small>${L('نرسل عليه تأكيد الموعد', 'We send the confirmation here')}</small><input name="p" type="tel" inputmode="tel" autocomplete="tel" dir="ltr"></label><label>${L('سبب الزيارة، اختياري', 'Reason for the visit, optional')}<textarea name="w" rows="3"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">${L('أكّد الحجز', 'Confirm booking')}</button></form></div>`;
  }
  box.innerHTML = h; const f = $('form', box); if (f) { for (const k in S.v) f[k] && (f[k].value = S.v[k]); f.oninput = () => S.v = Object.fromEntries(new FormData(f)); f.onsubmit = send }
  focus && $('h2', box)?.focus({ preventScroll: true }); if (focus && box.getBoundingClientRect().top < 0) box.scrollIntoView();
};
box.onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const x = b.dataset;
  if (x.sp) { S.sp = x.sp; const only = RW.doc.filter(d => d.sp === x.sp); S.dr = only.length === 1 ? only[0].id : null }
  else if (x.dr) S.dr = x.dr; else if (x.t) { S.t = +x.t; S.d = x.d } else if (x.go) { S.t = S.d = null; if (x.go !== 't') S.dr = null; if (x.go === 'sp' || (x.go === 'dr' && RW.doc.filter(d => d.sp === S.sp).length < 2)) S.sp = null } else return;
  draw(true);
};
const send = e => {
  e.preventDefault(); const f = e.target, er = $('.err', f), n = f.n.value.trim(), tel = f.p.value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s-]/g, '');
  const bad = n.split(/\s+/).length < 2 || n.length < 5 ? ['اكتب الاسم الأول واسم العائلة على الأقل.', 'Please give at least a first and last name.', f.n] : !/^(\+?20|0)1[0125]\d{8}$/.test(tel) ? ['رقم الموبايل المصري 11 رقمًا ويبدأ بـ 01.', 'An Egyptian mobile number has 11 digits and starts with 01.', f.p] : 0;
  er.hidden = !bad; $$('input', f).forEach(i => i.removeAttribute('aria-invalid')); if (bad) { er.innerHTML = L(bad[0], bad[1]); bad[2].setAttribute('aria-invalid', true); bad[2].focus(); return }
  const D = doc(), ref = 'RW-' + (Math.abs([...(n + S.d + S.t)].reduce((a, c) => a * 33 + c.charCodeAt() | 0, 5)) % 900000 + 100000), z = S.d.replace(/-/g, ''), hm = t => String(Math.floor(t)).padStart(2, 0) + (t % 1 ? '30' : '00') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rowaa//EN', 'BEGIN:VEVENT', 'UID:' + ref + '@rowaa.example', `DTSTAMP:${z}T000000Z`, `DTSTART;TZID=Africa/Cairo:${z}T${hm(S.t)}`, `DTEND;TZID=Africa/Cairo:${z}T${hm(S.t + .5)}`, `SUMMARY:${isEn() ? 'Visit with ' + D.n[1] : 'كشف مع ' + D.n[0]}`, `LOCATION:${isEn() ? 'Rowaa Hospital, Gate 1' : 'مستشفى رُواء، بوابة 1'}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, i = document.createElement('i');
  box.innerHTML = `<div class="ok"><h2 tabindex="-1">${L('تم حجز موعدك', 'Your visit is booked')}</h2><p>${L('احتفظ برقم الحجز، واحضر قبل الموعد بعشر دقائق من بوابة 1.', 'Keep the booking number, and come to Gate 1 ten minutes early.')}</p><dl>${row(L('رقم الحجز', 'Booking number'), `<bdi dir="ltr">${ref}</bdi>`)}${row(L('الطبيب', 'Doctor'), L(D.n))}${row(L('الموعد', 'Time'), dayName(S.d) + L('، ', ', ') + clock(S.t))}${row(L('المريض', 'Patient'), '<span id="pn"></span>')}${row(L('سعر الكشف', 'Fee'), `${D.fee} ${L('جنيه', 'EGP')}`)}</dl><p class="acts"><a class="btn" download="rowaa.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}">${L('أضفه إلى التقويم', 'Add to calendar')}</a><a class="btn line" href="guide.html#map">${L('كيف أصل إلى العيادة', 'Find the clinic')}</a></p></div>`;
  $('#pn').textContent = n; $('h2', box).focus({ preventScroll: true }); $('.bk').scrollIntoView();
};
draw();
