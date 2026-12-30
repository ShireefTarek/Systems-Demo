// n: name, v: value, u: unit, lo/hi: the scale drawn, a/b: healthy range, d: what it means
const TESTS = {
  sugar: { n: ['السكر التراكمي HbA1c', 'HbA1c, three-month sugar'], v: 5.9, u: '%', lo: 4, hi: 8, a: 4, b: 5.6, s: ['أعلى قليلًا من الطبيعي', 'Slightly above normal'], d: ['في مرحلة ما قبل السكر (5.7 إلى 6.4). يمكن أن يرجع إلى الطبيعي بالمشي اليومي وتقليل السكريات.', 'In the prediabetes range (5.7 to 6.4). Daily walking and less sugar can bring it back to normal.'] },
  fast: { n: ['سكر صائم', 'Fasting glucose'], v: 104, u: 'mg/dL', lo: 50, hi: 150, a: 70, b: 99, s: ['أعلى قليلًا من الطبيعي', 'Slightly above normal'], d: ['يتفق مع نتيجة السكر التراكمي.', 'This matches the HbA1c result.'] },
  hb: { n: ['الهيموجلوبين', 'Haemoglobin'], v: 14.8, u: 'g/dL', lo: 8, hi: 20, a: 13, b: 17, s: ['طبيعي', 'Normal'], d: ['لا توجد أنيميا.', 'No sign of anaemia.'] },
  wbc: { n: ['كرات الدم البيضاء', 'White blood cells'], v: 6.7, u: '×10³/µL', lo: 0, hi: 16, a: 4, b: 11, s: ['طبيعي', 'Normal'], d: ['لا يوجد ما يشير إلى عدوى نشطة.', 'Nothing here points to an active infection.'] },
  plt: { n: ['الصفائح الدموية', 'Platelets'], v: 248, u: '×10³/µL', lo: 0, hi: 600, a: 150, b: 450, s: ['طبيعي', 'Normal'], d: ['العدد مناسب لتجلط الدم بشكل سليم.', 'Enough for blood to clot as it should.'] },
  ldl: { n: ['الكوليسترول الضار LDL', 'LDL cholesterol'], v: 92, u: 'mg/dL', lo: 0, hi: 200, a: 0, b: 100, s: ['طبيعي', 'Normal'], d: ['انخفض من 118 في مارس. استمر على ما تفعله.', 'Down from 118 in March. Keep doing what you are doing.'] },
  crea: { n: ['الكرياتينين', 'Creatinine'], v: .9, u: 'mg/dL', lo: 0, hi: 2, a: .7, b: 1.3, s: ['طبيعي', 'Normal'], d: ['الكليتان تعملان جيدًا.', 'Your kidneys are working well.'] },
};
const test = (k, tag = 'h3') => { const t = TESTS[k], x = v => ((v - t.lo) / (t.hi - t.lo) * 100).toFixed(1), g = t.v >= t.a && t.v <= t.b; return `<div class="t"><div><${tag}>${L(t.n)}</${tag}><p class="v"><bdi dir="ltr">${t.v}<small>${t.u}</small></bdi></p><p class="s ${g ? 'g' : 'a'}">${L(t.s)}</p></div><div><div class="bar ${g ? '' : 'a'}" aria-hidden="true"><i style="left:${x(t.a)}%;width:${x(t.b) - x(t.a)}%"></i><u style="left:${x(t.v)}%"></u>${t.a > t.lo ? `<em style="left:${x(t.a)}%">${t.a}</em>` : ''}<em style="left:${x(t.b)}%">${t.b}</em></div><p class="say">${L(t.d)}</p></div></div>` };
const demo = $('[data-demo]'); if (demo) demo.innerHTML = test('sugar');
const lf = $('#lf');
if (lf) {
  const show = () => {
    const pts = [[6.3, 'سبتمبر', 'Sep'], [6.1, 'مارس', 'Mar'], [5.9, 'الآن', 'Now']], X = i => 40 + i * 200, Y = v => 150 - (v - 5.4) * 120;
    $('#login').hidden = true; const r = $('#rep'); r.hidden = false;
    r.innerHTML = `<div class="rh"><div><p class="r">${L('محمود عبد الرحمن، ملف', 'Mahmoud Abdel Rahman, file')} <bdi dir="ltr">204815</bdi></p><h1>${L('نتائج الفحص الدوري', 'Your check-up results')}</h1></div><p class="acts"><button class="btn line" type="button" id="pr">${L('اطبع أو احفظ PDF', 'Print or save as PDF')}</button><button class="more" type="button" id="out">${L('خروج', 'Sign out')}</button></p></div>
<p class="sumup">${L('خمس نتائج طبيعية، واثنتان أعلى قليلًا من الطبيعي وكلتاهما عن السكر. لا شيء عاجل.', 'Five results are normal and two are slightly high, both about sugar. Nothing is urgent.')}</p>
<div class="grp"><h2>${L('يحتاج متابعة', 'Worth following up')}</h2>${test('sugar')}<div class="t"><div><h3>${L('السكر التراكمي في سنة', 'HbA1c over a year')}</h3><p class="say">${L('ينخفض مع كل زيارة.', 'Lower at every visit.')}</p></div><svg class="trend" viewBox="0 0 480 190" role="img" aria-label="6.3, 6.1, 5.9"><path d="M20 ${Y(5.65)}H460" stroke="#C9D8D2" stroke-width="2" stroke-dasharray="6 6"/><path d="M${pts.map((p, i) => X(i) + ' ' + Y(p[0])).join('L')}" fill="none" stroke="#9A5200" stroke-width="4"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p[0])}" r="7" fill="#fff" stroke="#9A5200" stroke-width="4"/><g text-anchor="middle" fill="#10302B" font-size="19"><text x="${X(i)}" y="${Y(p[0]) - 18}" font-weight="700">${p[0]}</text><text x="${X(i)}" y="184" lang="ar">${p[1]}</text><text x="${X(i)}" y="184" lang="en">${p[2]}</text></g>`).join('')}</svg></div>${test('fast')}</div>
<div class="grp"><h2>${L('طبيعي', 'Normal')}</h2>${['hb', 'wbc', 'plt', 'ldl', 'crea'].map(k => test(k)).join('')}</div>
<div class="grp"><h2>${L('الأشعة', 'Scans')}</h2><div class="t"><div><h3>${L('سونار على البطن', 'Abdominal ultrasound')}</h3><p class="s g">${L('مطمئن', 'Reassuring')}</p></div><div><p>${L('الكبد والمرارة والكليتان والطحال في الحجم والشكل الطبيعي. لا حصوات.', 'Liver, gallbladder, kidneys and spleen are normal in size and shape. No stones.')}</p></div></div></div>
<div class="note"><img src="assets/dr-mariam.webp" width="96" height="96" alt=""><div><h2>${L('ملاحظة د. مريم', 'Dr Mariam’s note')}</h2><p>${L('تحسّن واضح يا أستاذ محمود. استمر على المشي نصف ساعة خمسة أيام في الأسبوع، ونعيد التحليل بعد ثلاثة أشهر. لا نحتاج إلى دواء الآن.', 'Clear progress, Mahmoud. Keep up the half-hour walk five days a week and we will repeat the test in three months. No medicine needed for now.')}</p><p class="acts"><a class="btn" href="booking.html?dr=mariam">${L('احجز المتابعة', 'Book the follow-up')}</a></p></div></div>`;
    $('#pr').onclick = () => print(); $('#out').onclick = () => { r.hidden = true; $('#login').hidden = false; lf.reset(); scrollTo(0, 0) }; scrollTo(0, 0); r.focus({ preventScroll: true });
  };
  $('[data-sample]').onclick = show;
  lf.onsubmit = e => {
    e.preventDefault(); const num = s => s.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim(), f = num(lf.file.value), y = num(lf.year.value), er = $('.err', lf);
    if (f === '204815' && y === '1979') return show(); er.hidden = false;
    er.innerHTML = !/^\d{6}$/.test(f) ? L('رقم الملف ستة أرقام.', 'The file number has six digits.') : !/^(19|20)\d\d$/.test(y) ? L('اكتب سنة الميلاد بأربعة أرقام، مثل 1985.', 'Write the year with four digits, such as 1985.') : L(`لا يوجد ملف بهذا الرقم وسنة الميلاد. راجع الإيصال، أو اتصل على 02 0000 0300.`, 'No file matches that number and year. Check your receipt, or call 02 0000 0300.');
  };
}
