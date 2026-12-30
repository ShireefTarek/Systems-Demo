(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

  /* deleting asks once, on the button itself */
  $$('[data-sure]').forEach(b => { const was = b.textContent; b.addEventListener('click', e => { if (b.classList.contains('sure')) return; e.preventDefault(); b.classList.add('sure'); b.textContent = b.dataset.sure; setTimeout(() => { b.classList.remove('sure'); b.textContent = was; }, 4000); }); });

  const f = $('.edit'); if (!f) return;
  /* prices: as many hotels as they like, and each price wears the name of its room */
  const levs = $('.levs', f), tpl = $('template', f); let n = 100;
  const names = () => $$('.rooms input', f).forEach((r, k) => $$(`[data-room="${k}"]`, f).forEach(s => { s.textContent = r.value.trim() || 'السعر'; }));
  $('.rooms', f).addEventListener('input', names); names();
  $('.add', f).addEventListener('click', () => { const d = tpl.content.cloneNode(true); $$('[name]', d).forEach(i => { i.name = i.name.replace('[N]', `[${n}]`); }); n++; levs.append(d); names(); $('.lev:last-child input', levs).focus(); });
  levs.addEventListener('click', e => { const b = e.target.closest('.rm'); if (!b) return; const l = b.closest('.lev'); if ($$('.lev', levs).length > 1) l.remove(); else $$('input', l).forEach(i => { i.value = ''; }); });

  /* the picture they choose shows in the window straight away */
  const see = (src, light) => window.cabinShow && window.cabinShow(src, light, $('[name=place]', f).value);
  $$('[name=img]', f).forEach(r => r.addEventListener('change', () => { file.value = ''; box.hidden = true; ready = null; see($('img', r.parentNode).getAttribute('src'), r.dataset.light); }));

  /* their own photo: cut to the window here, so a big phone picture still goes up quickly */
  const file = $('[name=photo]', f), box = $('.crop', f), cv = $('canvas', box); let im = null, cx = .5, cy = .5, ready = null, url = null;
  const cut = () => { const w = im.naturalWidth, h = im.naturalHeight, cw = Math.min(w, h / 1.4), ch = cw * 1.4; return [Math.max(0, Math.min(w - cw, cx * w - cw / 2)), Math.max(0, Math.min(h - ch, cy * h - ch / 2)), cw, ch]; };
  function draw() {
    const W = Math.min(900, im.naturalWidth), k = W / im.naturalWidth; cv.width = W; cv.height = Math.round(im.naturalHeight * k);
    const g = cv.getContext('2d'), [x, y, w, h] = cut(); g.drawImage(im, 0, 0, cv.width, cv.height); g.fillStyle = 'rgba(11,19,48,.62)';
    g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.rect(x * k, y * k, w * k, h * k); g.fill('evenodd'); g.strokeStyle = '#ee8527'; g.lineWidth = Math.max(2, W / 200); g.strokeRect(x * k, y * k, w * k, h * k);
    const o = document.createElement('canvas'); o.width = Math.min(900, Math.round(w)); o.height = Math.round(o.width * 1.4); o.getContext('2d').drawImage(im, x, y, w, h, 0, 0, o.width, o.height);
    ready = new Promise(r => o.toBlob(b => { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); see(url, '#ffe9d2'); r(b); }, 'image/jpeg', .9));
  }
  file.addEventListener('change', () => {
    const p = file.files[0]; if (!p) { box.hidden = true; ready = null; return; }
    const i = new Image(); i.onload = () => { im = i; cx = cy = .5; box.hidden = false; draw(); }; i.onerror = () => { box.hidden = true; ready = null; }; i.src = URL.createObjectURL(p);
  });
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); cx = (e.clientX - r.left) / r.width; cy = (e.clientY - r.top) / r.height; draw(); });
  f.addEventListener('submit', e => {
    if (!ready || f.sent) return; e.preventDefault();
    ready.then(b => { try { const d = new DataTransfer(); d.items.add(new File([b], 'photo.jpg', { type: 'image/jpeg' })); file.files = d.files; } catch (x) { /* the untouched photo goes instead */ } f.sent = true; setTimeout(() => f.requestSubmit($('[value=save]', f))); });
  });
})();
