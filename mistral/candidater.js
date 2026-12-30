// four steps, and a poster that grows with them
const f = $('#af'), cv = $('#poster'), sets = $$('fieldset', f), er = $('.err', f), K = MP.c; let s = 0, files = [];
const LOOK = { graphisme: ['citron', 'encre', 'gull', 'bleu', 'corail', 'pin'], architecture: ['rose', 'encre', 'stairs', 'corail', 'bleu', 'pin'], mode: ['pin', 'papier', 'shirt', 'rose', 'citron', 'ciel'], image: ['bleu', 'papier', 'eye', 'citron', 'rose', 'ciel'] };
const born = {}, age = k => { born[k] ??= performance.now(); return calm ? 1 : Math.min((performance.now() - born[k]) / 520, 1) }, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const put = (g, k, c, x, y, z, rot, id) => { const t = back(age(id)); g.save(); g.translate(x, y); g.rotate(rot + (1 - t) * -1.2); g.scale(z / 100 * t, z / 100 * t); g.translate(-50, -50); g.beginPath(); for (const r of MP.S[k]) { r.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath() } g.fillStyle = K[c]; g.fill('evenodd'); g.restore() };
const words = (g, t, y, size, max, c) => { g.font = `800 ${size}px Bricolage, Baloo, sans-serif`; const w = g.measureText(t).width, z = Math.min(size, size * max / w); g.font = `800 ${z}px Bricolage, Baloo, sans-serif`; g.fillStyle = K[c]; const ar = /[\u0600-\u06ff]/.test(t); g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = ar ? 'right' : 'left'; g.fillText(t, ar ? 900 - 52 : 52, y); return z };
const paint = (g = cv.getContext('2d'), k = 1) => {
  g.setTransform(k, 0, 0, k, 0, 0); const d = f.f.value, q = LOOK[d]; g.fillStyle = q ? K[q[0]] : '#fff'; g.fillRect(0, 0, 900, 1200);
  if (!q) { ['gull', 'stairs', 'shirt', 'eye'].forEach((n, i) => put(g, n, ['bleu', 'corail', 'pin', 'citron'][i], 250 + i % 2 * 400, 330 + (i >> 1) * 440, 300, 0, 'z' + i)); return }
  put(g, q[2], q[3], 450, 440, 860, -.08, 'd' + d); if (d === 'image') put(g, 'pupil', 'corail', 450, 440, 860, 0, 'pp');
  if (f.s.value && s > 1) put(g, f.s.value, q[4], 690, 760, 330, .16, 's' + f.s.value + d);
  files.slice(0, 5).forEach((_, i) => put(g, 'sun', q[5], 110 + i * 120, 90, 96, i * .5, 'f' + i));
  const birds = Math.min(6, Math.floor(f.q.value.trim().length / 30)); for (let i = 0; i < birds; i++) put(g, 'gull', q[1], 120 + i * 128, 690 - (i % 3) * 34, 104, -.12 + i * .05, 'b' + i);
  const p = f.p.value.trim(), n = f.n.value.trim(); if (p) { const z = words(g, p, n ? 1010 : 1060, 250, 796, q[1]); if (n) words(g, n, 1010 + Math.min(z * .36, 84) + 14, 84, 796, q[1]) } words(g, 'École Mistral, Marseille', 1156, 36, 796, q[1]);
};
let on = 0; const loop = () => { paint(); if (!calm && performance.now() - on < 700) requestAnimationFrame(loop) }, redraw = () => { on = performance.now(); loop() };
const go = (n, focus) => { s = n; sets.forEach((e, i) => e.hidden = i !== n); $('#back').hidden = !n; $('#go').innerHTML = n === 3 ? L('Envoyer ma candidature', 'Send my application', 'أرسل طلبي') : L('Continuer', 'Continue', 'التالي'); $$('.dots li').forEach((e, i) => e.classList.toggle('on', i <= n)); er.hidden = true; redraw(); if (focus) { const t = $('.fm'); if (t.getBoundingClientRect().top < 0) t.scrollIntoView(); $('input,textarea', sets[n])?.focus({ preventScroll: true }) } };
const fail = (m, e) => { er.hidden = false; er.innerHTML = L(m); if (e) { e.setAttribute('aria-invalid', true); e.focus() } return false };
const ok = () => {
  er.hidden = true; $$('[aria-invalid]', f).forEach(e => e.removeAttribute('aria-invalid'));
  if (s === 0 && !f.f.value) return fail(['Choisissez un département.', 'Pick a department.', 'اختر قسمًا.']);
  if (s === 1) { if (!f.p.value.trim()) return fail(['Il nous faut votre prénom.', 'We need your first name.', 'نحتاج إلى اسمك الأول.'], f.p); if (!f.n.value.trim()) return fail(['Il nous faut votre nom.', 'We need your last name.', 'نحتاج إلى اسم العائلة.'], f.n); if (!/^\S+@\S+\.\S{2,}$/.test(f.e.value.trim())) return fail(['Vérifiez l’adresse e-mail, il manque quelque chose.', 'Check the email address, something is missing.', 'راجع البريد الإلكتروني، ينقصه شيء.'], f.e) }
  if (s === 2 && !files.length && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/.test(f.l.value.trim())) return fail(['Ajoutez un lien ou au moins un fichier.', 'Add a link or at least one file.', 'أضف رابطًا أو ملفًا واحدًا على الأقل.'], f.l);
  if (s === 3 && f.q.value.trim().length < 20) return fail(['Dites-nous-en un peu plus, une phrase suffit.', 'Tell us a little more, one sentence is enough.', 'احكِ لنا أكثر قليلًا، جملة واحدة تكفي.'], f.q); return true;
};
f.oninput = e => { if (e.target.name === 'd') return; redraw() };
f.d.onchange = () => { files = [...f.d.files].slice(0, 5); const ul = $('#files'); ul.innerHTML = ''; files.forEach(x => { const li = document.createElement('li'); li.textContent = `${x.name}, ${(x.size / 1048576).toFixed(1)} ${root.lang === 'fr' ? 'Mo' : 'MB'}`; ul.append(li) }); if (files.length) { er.hidden = true; f.l.removeAttribute('aria-invalid') } redraw() };
$('#back').onclick = () => go(s - 1, true);
f.onsubmit = e => {
  e.preventDefault(); if (!ok()) return; if (s < 3) return go(s + 1, true);
  const ref = 'EM-' + String([...f.e.value].reduce((a, c) => (a * 31 + c.charCodeAt()) % 90000, 7) + 10000); f.hidden = true; $('#lead').hidden = true; const d = $('#done'); d.hidden = false;
  d.innerHTML = `<h2>${L('C’est parti !', 'It is on its way!', 'وصل طلبك!')}</h2><p class="lead">${L(`Votre dossier porte le numéro ${ref}. Nous vous écrivons fin mars pour fixer l’entretien.`, `Your application number is ${ref}. We will write at the end of March to set up the interview.`, `رقم طلبك ${ref}. سنكتب إليك في نهاية مارس لتحديد موعد المقابلة.`)}</p><p class="acts"><button class="cut b" type="button" id="dl">${L('Télécharger mon affiche', 'Download my poster', 'نزّل ملصقي')}</button><a class="lk" href="visiter.html">${L('Visiter l’école en attendant', 'Visit the school meanwhile', 'زر المدرسة في هذه الأثناء')}</a></p>`;
  $('#dl').onclick = () => { const c = document.createElement('canvas'); c.width = 1800; c.height = 2400; paint(c.getContext('2d'), 2); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'affiche-mistral.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }) }; $('.fm').scrollIntoView(); d.focus({ preventScroll: true });
};
const want = new URLSearchParams(location.search).get('f'); if (LOOK[want]) f.f.value = want; go(0); document.fonts.load('800 60px Bricolage').then(redraw); document.fonts.load('800 60px Baloo', 'ا').then(redraw);
