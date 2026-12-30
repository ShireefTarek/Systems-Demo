// open a piece full screen; filter the wall
const all = $$('.wk'), dlg = document.createElement('dialog'); let at = 0;
dlg.innerHTML = `<div class="vw"><button class="cl" type="button">${L('Fermer', 'Close', 'إغلاق')}</button><img alt=""><div class="bt"><div class="cap"></div><p class="acts"><button type="button" data-n="-1">${L('Précédent', 'Previous', 'السابق')}</button><button type="button" data-n="1">${L('Suivant', 'Next', 'التالي')}</button></p></div></div>`; document.body.append(dlg);
const BG = { graphisme: ['citron', 'encre'], architecture: ['rose', 'encre'], mode: ['pin', 'papier'], image: ['bleu', 'papier'] }, live = () => all.filter(a => !a.hidden);
const show = a => { at = live().indexOf(a); const [b, f] = BG[a.dataset.d]; dlg.style.setProperty('--bg', `var(--${b})`); dlg.style.setProperty('--fg', `var(--${f})`); $('img', dlg).src = a.href; $('.cap', dlg).innerHTML = [...a.children].slice(1).map(e => e.outerHTML).join('') };
const step = n => { const l = live(); show(l[(at + n + l.length) % l.length]) };
all.forEach(a => a.onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); show(a); dlg.showModal(); root.style.overflow = 'hidden' });
$('.cl', dlg).onclick = () => dlg.close(); dlg.onclose = () => { root.style.overflow = ''; live()[at]?.focus() }; $$('[data-n]', dlg).forEach(b => b.onclick = () => step(+b.dataset.n));
dlg.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; d && step(root.dir === 'rtl' ? -d : d) };
const chips = $$('[data-f]'); if (chips.length) { const pick = k => { chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.f === k)); all.forEach(a => a.hidden = !!k && a.dataset.d !== k) }; chips.forEach(c => c.onclick = () => pick(c.dataset.f)); const d = new URLSearchParams(location.search).get('d'); BG[d] && pick(d) }
