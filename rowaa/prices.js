const ef = $('#ef'), num = n => Math.round(n / 5) * 5, calc = () => {
  const o = ef.s.selectedOptions[0], ins = ef.p.value === 'ins', c = ins ? ef.c.value / 100 : 1, a = num(o.dataset.lo * c).toLocaleString('en'), b = num(o.dataset.hi * c).toLocaleString('en');
  $('.cov').hidden = !ins; ef.o.value = ef.c.value + '%'; $('#sum').innerHTML = a === b ? L(a + ' جنيه', a + ' EGP') : L(`من ${a} إلى ${b} جنيه`, `${a} to ${b} EGP`);
  $('#note').innerHTML = !ins ? L('السعر النهائي مكتوب قبل بدء الخدمة.', 'You get the final price in writing before anything starts.') : c ? L('والباقي تدفعه شركة التأمين بعد الموافقة.', 'Your insurer pays the rest once approved.') : L('تأمينك يغطي الخدمة كاملة بعد الموافقة.', 'Your cover pays for all of it once approved.');
}; ef.oninput = calc; calc();
