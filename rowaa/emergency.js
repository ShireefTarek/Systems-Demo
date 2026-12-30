const tabs = $$('[role=tab]'), pick = b => { tabs.forEach(t => { const on = t === b; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on }) };
tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(i + (isEn() ? d : -d) + tabs.length) % tabs.length]; pick(n); n.focus() } });
const way = k => { $$('[data-way]').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === k)); $$('[data-w]').forEach(o => o.hidden = o.dataset.w !== k); $$('.rt').forEach(r => r.classList.toggle('on', r.classList.contains(k))) };
$$('[data-way]').forEach(b => b.onclick = () => way(b.dataset.way));
new IntersectionObserver((e, o) => e[0].isIntersecting && (o.disconnect(), way('n')), { threshold: .3 }).observe($('.plan'));
