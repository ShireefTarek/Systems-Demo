/* Themed loader. Waits for every image, font and script on the page, then opens it.
   window.PRE = { files: extra image urls, extra: share of the bar the page reports itself through PRE.report(0..1), out: ms, draw(p, el) }
   PRE.opened is a promise: start anything the first screen does not need after it. */
(() => {
  const el = document.getElementById('pre'), root = document.documentElement, o = window.PRE = window.PRE || {}, x = o.extra || 0, say = el.querySelector('[data-p]'), skip = el.querySelector('button');
  let enter; o.opened = new Promise(r => enter = r);
  let seen = false; try { seen = (sessionStorage.preAll || '').includes(location.pathname + '|'); } catch { }
  const min = seen ? 350 : 900, born = performance.now(); let total = 1, done = 0, own = 0, shown = 0, prev = born, moved = born, open = false;
  el.style.animation = 'none'; root.classList.add('pre-on');
  const tick = () => { done++; moved = performance.now() }, target = () => (1 - x) * done / total + x * own;
  o.report = f => { own = f; moved = performance.now() };
  for (const t of ['wheel', 'touchmove']) el.addEventListener(t, e => { e.preventDefault(); e.stopPropagation() }, { passive: false });
  /* scripts are fetched as scripts, so the copy the page is already loading is shared instead of downloaded twice */
  const file = u => { if (/\.js$/.test(u)) return { decode: () => fetch(u).then(r => r.arrayBuffer()) }; const i = new Image(); i.src = u; return i };
  const loaded = new Promise(r => addEventListener('load', r, { once: true }));
  document.addEventListener('DOMContentLoaded', () => {
    for (const k of document.body.children) if (k !== el) k.inert = true;
    const jobs = [...document.images, ...(o.files || []).map(file)].map(i => { i.loading = 'eager'; return i.decode().catch(() => { }) });
    jobs.push(document.fonts.ready, loaded); total = jobs.length; o.keep = jobs; jobs.forEach(j => j.then(tick));
  });
  const leave = () => {
    if (open) return; open = true; enter(); root.classList.remove('pre-on'); for (const k of document.body.children) k.inert = false;
    window.ScrollTrigger && ScrollTrigger.refresh(); el.classList.add('go'); el.setAttribute('aria-hidden', true); setTimeout(() => el.remove(), o.out || 800);
    try { sessionStorage.preAll = (sessionStorage.preAll || '') + location.pathname + '|' } catch { }
  };
  skip && skip.addEventListener('click', leave);
  const frame = now => {
    if (open) return; const dt = Math.min(now - prev, 100); prev = now; shown = Math.min(target(), shown + dt / min, 1);
    const n = Math.floor(shown * 100 + .001); say.textContent = root.lang !== 'ar' ? n + '%' : n.toLocaleString('ar-EG') + '٪'; el.setAttribute('aria-valuenow', n); o.draw && o.draw(shown, el);
    if (skip && now - born > 15000) skip.hidden = false;
    if (n >= 100 || now - moved > 30000) return setTimeout(leave, 120);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
