const h = cairo(); $$('.hr tr').forEach(r => { const o = +r.dataset.o, c = +r.dataset.c, on = h >= o && h < c, s = $('.st', r); s.classList.toggle('on', on); s.innerHTML = on ? L('مفتوحة الآن', 'Open now') : h < o ? L('تفتح لاحقًا اليوم', 'Opens later today') : L('انتهت اليوم', 'Over for today') });
const bld = $('.bld'), path = $('path', bld), dot = $('circle', bld), FLOOR = { 1: ['الأول', 'first'], 2: ['الثاني', 'second'], 3: ['الثالث', 'third'], 4: ['الرابع', 'fourth'] }; let cur;
const line = (b, anim) => {
  const R = bld.getBoundingClientRect(), q = e => { const r = e.getBoundingClientRect(); return { l: r.left - R.left, t: r.top - R.top, w: r.width, h: r.height } }, B = q(b), G = q($('.gate')), Lf = q($('.fl[data-f=G] .lift')), x = Lf.l + Lf.w / 2, y = B.t + B.h + 8, bx = B.l + B.w / 2;
  path.setAttribute('d', `M${x} ${G.t + G.h / 2 - 14}V${y}H${bx}V${B.t + B.h}`); dot.setAttribute('cx', x); dot.setAttribute('cy', G.t + G.h / 2 - 14); dot.style.opacity = 1;
  path.classList.remove('go'); if (anim) { path.getBoundingClientRect(); path.classList.add('go') } else { path.style.strokeDashoffset = 0 }
};
const goTo = b => { cur = b; $$('.rm button').forEach(x => x.setAttribute('aria-pressed', x === b)); path.style.strokeDashoffset = ''; line(b, true); const f = b.closest('.fl').dataset.f, [a, e] = $$('span', b).map(s => s.textContent); $('#dir').innerHTML = f === 'G' ? L(`ادخل من بوابة 1. ${a} في الدور الأرضي، بعد مكتب الاستقبال.`, `Come in through Gate 1. ${e} is on the ground floor, past the front desk.`) : L(`ادخل من بوابة 1، ثم خذ المصعد إلى الدور ${FLOOR[f][0]} واتبع لافتة ${a}.`, `Come in through Gate 1, take the lift to the ${FLOOR[f][1]} floor and follow the signs for ${e}.`) };
$$('.rm button').forEach(b => b.onclick = () => goTo(b)); const redo = () => cur && line(cur); new ResizeObserver(redo).observe(bld); addEventListener('lang', () => requestAnimationFrame(redo));
goTo($('[data-r=heart]'));
