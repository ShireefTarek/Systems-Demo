gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), ar = n => n.toLocaleString('ar-EG');
const lenis = calm ? null : new Lenis(); lenis?.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis?.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
const go = y => lenis ? lenis.scrollTo(y) : typeof y === 'number' ? scrollTo(0, y) : $(y).scrollIntoView();
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.hash) }));

/* ---------- dermatoscope: a glass lens in WebGL ---------- */
(() => {
  const cv = $('#lens'), gl = cv.getContext('webgl', { antialias: false }), tip = $('#find'), im = new Image();
  /* spots in photo coordinates (0..1) */
  const spots = [[.62, .47, 'خد حساس للشمس', 'النمش هنا أكتر، يعني المكان ده بياخد شمس أكتر من غيره.'], [.29, .52, 'نمش طبيعي', 'ملوش علاج لأنه مش مشكلة. بس بيقولك إن واقي الشمس مهم.'], [.44, .53, 'مسام الأنف', 'حجمها وراثي. بنقدر ننضفها، مش نقفلها.'], [.42, .82, 'الشفايف', 'أكتر حتة بتتنسي في واقي الشمس.'], [.45, .10, 'الجبهة', 'أول مكان بتبان فيه خطوط التعبير.'], [.55, .30, 'حوالين العين', 'أرق جلد في الوش، فبنتعامل معاه لوحده.']];
  const P = { x: .45, y: .5, tx: .45, ty: .5, touched: false, vis: true };
  im.onload = () => {
    if (!gl) return; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0,1);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 res,off,sc,m;uniform float r;
      vec3 ph(vec2 p){return texture2D(t,off+p*sc).rgb;}
      void main(){vec2 q=v*res,d=q-m;float l=length(d)/r;vec3 base=ph(v)*mix(1.,.8,smoothstep(1.25,1.,l)*step(1.,l));
      vec3 c=base;if(l<1.){float k=mix(.40,.46,l*l)+pow(l,9.)*.75;vec2 p=(m+d*k)/res,e=normalize(d+.001)*pow(l,6.)*.012;
      c=vec3(ph(p+e).r,ph(p).g,ph(p-e).b);c=(c-.5)*1.1+.48;c*=mix(1.,.72,pow(l,14.));
      float g=smoothstep(.16,0.,length(d/r-vec2(-.52,-.6)))*.26;c+=g;c+=smoothstep(.05,0.,abs(l-.955))*.22*(.5+.5*dot(normalize(d+.001),vec2(-.6,-.8)));}
      float ring=smoothstep(.022,.008,abs(l-1.012));c=mix(c,vec3(.93,.97,.96),ring*.95);gl_FragColor=vec4(c,1);}`));
    gl.linkProgram(pr); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    const U = n => gl.getUniformLocation(pr, n), u = { res: U('res'), off: U('off'), sc: U('sc'), m: U('m'), r: U('r') }; let sig = '', cur = null;
    const cover = () => { const w = cv.clientWidth, h = cv.clientHeight, ia = im.width / im.height, a = w / h, sx = a > ia ? 1 : a / ia, sy = a > ia ? ia / a : 1; return { w, h, sx, sy, ox: (1 - sx) * .4, oy: (1 - sy) * .4 } };
    const say = (s, x, y, c, r) => { const wide = tip.offsetWidth, up = innerWidth <= innerHeight, px = up ? 12 : gsap.utils.clamp(10, c.w - wide - 10, x > c.w * .55 ? x - wide - r * .35 : x + r * .8), py = gsap.utils.clamp(80, c.h - tip.offsetHeight - 14, y + r * (up ? 1.08 : .62)); tip.style.transform = `translate(${px}px,${py}px)`; if (s === cur) return; cur = s; tip.style.opacity = s ? 1 : 0; if (s) tip.innerHTML = `<b>${s[2]}</b><br>${s[3]}` };
    let auto = 0, leg = 0;
    gsap.ticker.add((t, dt) => {
      if (!P.vis) return; const c = cover(), r = Math.min(c.w, c.h) * (c.w < 600 ? .27 : .2);
      if (!P.touched) { if (!document.querySelector('#pre')) auto += dt; if (auto > 3200 && !calm) { auto = 0; leg = (leg + 1) % spots.length } const s = spots[leg]; P.tx = (s[0] - c.ox) / c.sx; P.ty = (s[1] - c.oy) / c.sy; P.tx = gsap.utils.clamp(.18, .82, P.tx); P.ty = gsap.utils.clamp(.2, .82, P.ty); if (!P.set) { P.set = true; P.x = P.tx; P.y = P.ty } }
      const e = calm ? 1 : P.touched ? .16 : .035; P.x += (P.tx - P.x) * e; P.y += (P.ty - P.y) * e;
      const ix = c.ox + P.x * c.sx, iy = c.oy + P.y * c.sy; let best = null, bd = .11; for (const s of spots) { const d = Math.hypot((s[0] - ix) * 1.5, s[1] - iy); if (d < bd) { bd = d; best = s } } say(best, P.x * c.w, P.y * c.h, c, r);
      const d = Math.min(devicePixelRatio, 2), key = [c.w, c.h, P.x.toFixed(4), P.y.toFixed(4)].join(); if (key === sig) return; sig = key;
      if (cv.width !== Math.round(c.w * d)) { cv.width = Math.round(c.w * d) } if (cv.height !== Math.round(c.h * d)) cv.height = Math.round(c.h * d); gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u.res, c.w, c.h); gl.uniform2f(u.off, c.ox, c.oy); gl.uniform2f(u.sc, c.sx, c.sy); gl.uniform2f(u.m, P.x * c.w, P.y * c.h); gl.uniform1f(u.r, r); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    const mv = e => { const b = cv.getBoundingClientRect(); P.touched = true; P.tx = (e.clientX - b.left) / b.width; P.ty = (e.clientY - b.top) / b.height }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv); cv.addEventListener('pointerleave', () => { P.touched = false; auto = 0 });
    new IntersectionObserver(x => P.vis = x[0].isIntersecting).observe(cv);
  };
  im.src = 'assets/img/face' + (matchMedia('(max-width:600px),(max-height:500px)').matches?'-s':'') + '.webp';
})();

/* ---------- skin section, drawn ---------- */
const svg = $('#skin'), li = [...document.querySelectorAll('#layers li')]; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const wave = (y, a, f, o = 0) => { let d = ''; for (let x = -20; x <= 620; x += 10) d += `${x === -20 ? 'M' : 'L'}${x} ${(y + Math.sin(x * f + o) * a + Math.sin(x * f * 2.3 + o) * a * .4).toFixed(1)}`; return d };
const area = (y, a, f, o, fill) => `<path d="${wave(y, a, f, o)}V1000H-20Z" fill="${fill}"/>`;
let cells = ''; for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const x = i * 25 - 10 + (r % 2) * 12, y = 142 + r * 17 + Math.sin(x * .05) * 5, f = .5 + r * .12; cells += `<ellipse cx="${x}" cy="${y}" rx="${11.4}" ry="${6 * f + 2}" fill="#f8e6da" stroke="#e3a48d" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${1.4 + r * .5}" fill="#c9785f"/>` }
let col = ''; for (let i = 0; i < 46; i++) { const y = 300 + rnd() * 300, x = rnd() * 600, w = 60 + rnd() * 130; col += `<path d="M${x} ${y}q${w * .3} ${-14 + rnd() * 28} ${w * .55} 0t${w * .5} 0" stroke="${rnd() > .5 ? '#f7d9cb' : '#cf8a75'}" stroke-width="${2 + rnd() * 4}" opacity="${.4 + rnd() * .5}"/>` }
let fat = ''; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) fat += `<circle cx="${i * 68 - 14 + (r % 2) * 34}" cy="${672 + r * 56}" r="${33 + rnd() * 4}" fill="#f9e3a8" stroke="#eac778" stroke-width="2"/>`;
let horn = ''; for (let i = 0; i < 4; i++) horn += `<path d="${wave(104 + i * 8, 5, .05, i * .5)}" fill="none" stroke="#e8c4b2" stroke-width="3" opacity="${.9 - i * .15}"/>`;
svg.innerHTML = `<rect width="600" height="800" fill="#dfeae8"/>${area(100, 5, .05, 0, '#f6dfd2')}${horn}${area(132, 5, .05, 2, '#f2c9b7')}${cells}${area(236, 15, .11, 0, '#e2a18a')}<g fill="none" stroke-linecap="round">${col}
<path d="M-10 590C120 560 180 610 300 588S520 560 620 592" stroke="#b4483f" stroke-width="9"/><path d="M150 585C160 480 120 420 150 330M150 420q30-30 26-84M420 582c-8-90 26-130 6-226M422 450q-30-34-28-90" stroke="#b4483f" stroke-width="4"/><path d="M-10 614C140 586 240 634 330 610S520 590 620 616" stroke="#5b7fa0" stroke-width="7"/></g>
<path d="M300 40C296 180 290 330 278 520c-3 40 30 44 32 4C318 330 316 180 306 40z" fill="#8a4a30"/><path d="M282 130C276 260 262 420 258 520c-4 56 74 60 72 2C326 420 322 260 318 130" fill="none" stroke="#c9785f" stroke-width="7"/><path d="M322 300q54-14 58 24t-56 34" fill="#f3cf8e" stroke="#c98f4f" stroke-width="3"/>
<path d="${wave(646, 9, .03, 1)}V1000H-20Z" fill="#f3d591"/>${fat}
<g id="probe"><circle r="70" fill="#fff" opacity=".22"/><circle r="38" fill="#fff" opacity=".5"/><circle r="11" fill="#17464a"/></g><path id="beam" stroke="#17464a" stroke-width="3" fill="none"/>`;
const probe = $('#probe'), beam = $('#beam'), at = { d: .06 }, ds = li.map(x => +x.dataset.d);
const place = () => { const y = 100 + at.d * 690; probe.setAttribute('transform', `translate(480 ${y})`); beam.setAttribute('d', `M480-10V${y - 10}`); const cut = svg.parentNode, tallCut = 600 * cut.clientHeight / cut.clientWidth; svg.setAttribute('viewBox', innerWidth <= innerHeight ? `0 ${Math.max(0, y - 190)} 600 380` : tallCut > 690 ? `0 ${at.d * 110} 600 690` : `0 ${gsap.utils.clamp(0, 860 - tallCut, y - tallCut * .6)} 600 ${tallCut}`) };
const pick = i => li.forEach((x, k) => x.classList.toggle('on', k === i)); pick(0); place(); addEventListener('resize', place);
const dive = ScrollTrigger.create({ trigger: '.depth', start: 'top top', end: 'bottom bottom', onUpdate: s => { const i = Math.min(3, Math.floor(s.progress * 4)); pick(i); gsap.to(at, { d: ds[i], duration: calm ? 0 : 1, ease: 'power3.out', overwrite: true, onUpdate: place }) } });
li.forEach((x, i) => x.addEventListener('click', () => go(dive.start + (dive.end - dive.start) * (i + .5) / 4)));

/* ---------- booking, kept on the page ---------- */
const now = new Date(), opts = (id, name, list) => $(id).innerHTML = list.map((t, i) => `<label><input type="radio" name="${name}" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('');
opts('#days', 'd', [1, 2, 3, 4, 5, 6, 7].map(n => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)).filter(d => d.getDay() !== 5).slice(0, 5).map(d => d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })));
opts('#hours', 'h', ['١١:٠٠ الصبح', '١:٣٠ الضهر', '٤:٠٠ العصر', '٦:٣٠ المغرب', '٨:٠٠ بالليل']);
$('#form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); $('#done').textContent = `اخترت ${f.get('d')}، ${f.get('h')}.` });
