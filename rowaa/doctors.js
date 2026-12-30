const fs = $('#fs'), fd = $('#fd'), go = () => { let n = 0; $$('#list .face').forEach(f => { const ok = (!fs.value || f.dataset.sp === fs.value) && (!fd.value || f.dataset.days.includes(fd.value)); f.hidden = !ok; n += ok }); $('#none').hidden = !!n };
fs.onchange = fd.onchange = go; go();
