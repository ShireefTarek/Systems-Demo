// nisab: the value of 85 g of 21-carat gold; zakat: one fortieth (Dar al-Ifta al-Misriyyah, fatwa pages 17117 and 21692)
const f = $('#zf'), res = $('#res'), v = n => digits(f[n].value), row = (a, e, n) => `<div><dt>${L(a, e)}</dt><dd dir="ltr">${num(n)}</dd></div>`;
const calc = () => {
  const g = v('g'), gold = v('w') * g * f.k.value / 21, total = v('m') + gold + v('s') - v('d'), nis = 85 * g; if (!g) { res.innerHTML = `<p>${L('اكتب سعر جرام الدهب الأول، وبعده اللي معاك، والحساب هيظهر هنا.', 'Start with the gold price, then what you have. The result shows here.')}</p>`; return }
  const list = `<dl>${row('المجموع بعد الديون', 'Total after debts', Math.max(0, total))}${row('النصاب النهارده', 'Nisab today', nis)}</dl>`;
  if (total < nis) { res.innerHTML = `<p>${L(total <= 0 ? 'اكتب اللي معاك علشان نحسب.' : 'المبلغ أقل من النصاب، فمفيش عليك زكاة مال السنة دي.', total <= 0 ? 'Add what you have and we will work it out.' : 'This is below the nisab, so no zakat is due on it this year.')}</p>${list}`; return }
  const z = Math.ceil(total / 40); res.innerHTML = `<p>${L('زكاتك', 'Your zakat')}</p><p class="big" dir="ltr">${num(z)}</p><p>${L('جنيه، لو عدّى على المبلغ سنة هجرية.', 'pounds, if a lunar year has passed on the money.')}</p>${list}<a class="btn" href="donate.html?a=${z}&z=1&c=food">${L('طلّع الزكاة دي', 'Give this zakat')}</a>`;
};
f.oninput = calc; f.onsubmit = e => e.preventDefault(); $$('input', f).forEach(i => i.onblur = () => { const n = digits(i.value); i.value = n ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '' }); addEventListener('pageshow', calc); calc();
