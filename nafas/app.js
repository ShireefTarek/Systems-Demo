(() => {
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], ar = (n, o) => n.toLocaleString('ar-EG', o), sm = window.SM || '', still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const N = ['surface', 'reef', 'turtle', 'fan', 'wreck', 'inside', 'coral'], secs = $$('section[data-d]'), D = secs.map(s => +s.dataset.d), names = ['السطح', 'أول غطسة', 'الأحمر', 'المفتوحة', 'المتقدّم', 'العميق'];

  /* ---------- the sea: photos, colour loss and a torch, one full-screen shader ---------- */
  const cv = $('#sea'), gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); let U = {}, tex = [], asp = [], dpr = Math.min(devicePixelRatio || 1, 1.5), ok = !!gl;
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 R,T,aa,fa,fb;uniform float m,d,t,on,port,sha,shb,rise;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 pic(sampler2D s,float a,vec2 f,float sh,vec2 w){float r=R.x/R.y;vec2 k=r>a?vec2(1.,a/r):vec2(r/a,1.);k*=.84;vec2 u=(v-.5)*k+w*k;vec2 lim=.5-k*.5;vec2 o=clamp(f,-lim,lim);u+=o;u.y+=sh*.32*k.y;u=clamp(u+.5,.002,.998);u=1.-abs(1.-mod(u,2.));return pow(texture2D(s,u).rgb,vec3(2.2));}
float flakes(vec2 p,float z,float sp){p=p*z+vec2(t*.03,t*sp+rise*z*.9);vec2 i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.7;return smoothstep(.055*r+.012,0.,length(f-o))*step(.62,r)*r;}
void main(){vec2 q=vec2(v.x*R.x/R.y,v.y);float am=.0035+.012*m*(1.-m)*4.;vec2 w=vec2(sin(q.y*9.+t*.8)+sin(q.y*21.-t*1.1)*.4,cos(q.x*8.+t*.7))*am;
float e=v.y+ (n(q*3.+t*.1)-.5)*.3;float k=smoothstep(m*1.6-.55,m*1.6-.05,1.-e);k=1.-smoothstep(m*1.7-.6,m*1.7,e);k=m<=0.?0.:m>=1.?1.:k;
vec3 a=pic(A,aa.x,fa,sha,w),b=pic(B,aa.y,fb,shb,w),c=mix(a,b,k);
float L=dot(c,vec3(.25,.6,.15));vec3 att=exp(-d*vec3(.115,.022,.010));vec3 wat=mix(vec3(.02,.30,.42),vec3(.004,.045,.13),smoothstep(4.,34.,d));
float loss=smoothstep(3.,13.,d);vec3 seen=mix(c,c*att*1.15+L*wat*2.3,loss);seen=mix(seen,wat*.55,.10*loss);seen*=1.-.42*smoothstep(14.,40.,d);
vec2 g=(v-T)*vec2(R.x/R.y,1.);float mn=min(R.x/R.y,1.);float dist=length(g)/mn;float spot=(smoothstep(.36,.10,dist)+.35*smoothstep(.62,.1,dist))*on*smoothstep(7.,11.,d);spot=min(spot,1.);
vec3 lit=c*vec3(1.34,1.18,1.02)*(1.15+.35*smoothstep(28.,40.,d))+vec3(.010,.009,.006);seen=mix(seen,lit,spot);
float ray=pow(n(vec2((v.x-.5+(1.-v.y)*.14)*13./(1.6-v.y*.9),t*.14)),3.)*smoothstep(.0,1.,v.y);seen+=vec3(.35,.62,.62)*ray*.5*(1.-smoothstep(2.,20.,d));
float fl=flakes(q,9.,-.05)+flakes(q+4.2,16.,-.035)*.7+flakes(q+9.1,27.,-.02)*.5;seen+=vec3(.75,.9,1.)*fl*(.05+.16*loss+.65*spot);
float br=0.;for(int i=0;i<3;i++){float z=9.+float(i)*8.;vec2 p=q*z+vec2(sin(t*2.+q.y*8.)*.15,-rise*(2.2+float(i)));vec2 ii=floor(p),ff=fract(p)-.5;float r=h(ii+float(i)*9.);float rr=.06+.26*(r-.72)*3.;float l=length(ff-(vec2(h(ii+1.),h(ii+2.))-.5)*.3);br+=smoothstep(rr,rr-.05,l)*(.12+.88*smoothstep(rr*.55,rr*.98,l))*step(.72,r);}seen+=br*vec3(.7,.95,1.)*clamp(abs(rise)*3.,0.,.55)*step(.001,rise);
float side=port>.5?smoothstep(.62,.0,v.y)*.62:smoothstep(.42,1.02,v.x)*.6;side*=mix(.55,1.,smoothstep(0.,4.,d));seen*=1.-side*(1.-.5*spot);seen*=1.-(port>.5?.3:.45)*smoothstep(port>.5?.3:.24,0.,v.x)*(1.-spot*.5);
seen+=(h(v*R+fract(t))-.5)/300.;gl_FragColor=vec4(pow(max(seen,0.),vec3(1./2.2)),1.);}`;
  const setup = async () => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    for (const u of ['A', 'B', 'R', 'T', 'aa', 'fa', 'fb', 'm', 'd', 't', 'on', 'port', 'sha', 'shb', 'rise']) U[u] = gl.getUniformLocation(p, u); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    // the first three scenes open the page, the deeper ones come down while you are still near the surface
    const FIRST = 3, put = (i, src) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); src ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([4, 44, 66])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); tex[i] = x; asp[i] = src ? src.naturalWidth / src.naturalHeight : asp[0] };
    const get = async i => { const im = new Image(); im.src = `assets/${N[i]}${sm}.webp`; await im.decode(); put(i, im) };
    let done = 0; await Promise.all(N.slice(0, FIRST).map((n, i) => get(i).then(() => window.PRE && PRE.report && PRE.report(++done / FIRST))));
    for (let i = FIRST; i < N.length; i++) put(i);
    (window.PRE && PRE.opened || Promise.resolve()).then(async () => { for (let i = FIRST; i < N.length; i++) await get(i).catch(() => { }) });
  };
  // where the subject should sit once text takes the right side
  const FW = [[.06, .02], [.06, 0], [.16, 0], [0, 0], [0, .03], [.05, 0], [.065, 0]];

  /* ---------- depth follows the scroll ---------- */
  let H = 1, W = 1, mids = [], pos = 0, goal = 0, tx = .3, ty = .55, gx = .3, gy = .55, lastMove = -1e9, rise = 0, rising = null, cur = -1, shown = -1;
  let was = ''; const measure = () => { W = innerWidth; H = innerHeight; const lh = cv.offsetHeight, k = [W, lh, dpr].join(); if (k !== was) { was = k; cv.width = W * dpr; cv.height = lh * dpr; if (gl) gl.viewport(0, 0, cv.width, cv.height) } mids = secs.map((s, i) => i ? s.offsetTop + Math.max(0, s.offsetHeight - H) / 2 : 0); read() };
  const read = () => { if (rising) return; const y = scrollY; let i = 0; while (i < mids.length - 1 && y >= mids[i + 1]) i++; const a = mids[i], b = mids[i + 1] ?? a + 1; goal = i >= mids.length - 1 ? i : i + clamp((y - a) / (b - a), 0, 1) }; addEventListener('scroll', read, { passive: true });
  const hold = f => { const x = clamp((f - .24) / .52, 0, 1); return x * x * (3 - 2 * x) }, depth = p => { const i = Math.min(Math.floor(p), D.length - 1), f = p - i; return i >= D.length - 1 ? D[i] : mix(D[i], D[i + 1], hold(f)) };
  $('#gauge ol').innerHTML = names.map((n, i) => `<li style="top:${D[i] / 40 * 100}%"><button type="button" data-i="${i}" aria-label="${n}، ${ar(D[i])} متر">${n}</button></li>`).join(''); const ticks = $$('#gauge button'), num = $('#dep b'), dep = $('#dep'), word = $('#word'), bodies = secs.map(s => s.firstElementChild);
  const goTo = y => scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }); $('#gauge').onclick = e => { const b = e.target.closest('button'); if (b) goTo(mids[+b.dataset.i]) };
  const aim = (x, y) => { gx = x / W; gy = 1 - y / H; lastMove = performance.now() }; addEventListener('pointermove', e => aim(e.clientX, e.clientY), { passive: true }); addEventListener('touchmove', e => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); addEventListener('touchstart', e => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  let last = 0, slow = 16, g0 = 0; const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(100, now - last || 16); last = now; if (document.hidden) return;
    if (rising) { const k = clamp((now - rising.t) / rising.d, 0, 1), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; goal = pos = rising.p * (1 - e); rise += dt * .0011 * (.4 + Math.sin(k * Math.PI)); if (k >= 1) { rising = null; scrollTo(0, 0); goal = pos = 0; openBook() } } else if (rise > 0) rise += dt * .0002;
    pos += (goal - pos) * (1 - .88 ** (dt / 16.7)); if (Math.abs(goal - pos) < .0004) pos = goal; const i = Math.min(Math.floor(pos), N.length - 1), f = pos - i, d = depth(pos), t = now * .001; g0 = H * .76;
    if (now - lastMove > 2600) { const p = innerWidth < innerHeight; gx = (p ? .5 : .36) + Math.sin(t * .5) * (p ? .26 : .17); gy = (p ? .66 : .52) + Math.cos(t * .37) * .15 } tx += (gx - tx) * (1 - .9 ** (dt / 16.7)); ty += (gy - ty) * (1 - .9 ** (dt / 16.7));
    const s = Math.round(d); if (s !== shown) { shown = s; num.textContent = ar(s); dep.classList.toggle('z', !s) } dep.style.transform = `translateY(${d / 40 * dep.parentNode.offsetHeight}px)`; const near = Math.min(Math.round(pos), 5); if (near !== cur) { cur = near; ticks.forEach((b, k) => k === near ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')) }
    bodies.forEach((b, k) => { const o = clamp(1.35 - Math.abs(pos - k) * 3.4, 0, 1); b.style.opacity = o; b.style.visibility = o > .01 ? '' : 'hidden' });
    if (pos < .6 && !still) word.style.fontWeight = Math.round(230 + 190 * (.5 - .5 * Math.cos(t * .85)));
    if (!ok || !tex.length) return; const j = Math.min(i + 1, N.length - 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[j]); const port = W < H;
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.T, tx, ty); gl.uniform2f(U.aa, asp[i], asp[j]); gl.uniform2f(U.fa, port ? 0 : FW[i][0], FW[i][1]); gl.uniform2f(U.fb, port ? 0 : FW[j][0], FW[j][1]); const m = hold(f); gl.uniform1f(U.m, i === j ? 0 : m); gl.uniform1f(U.sha, (i ? -.12 : 0) - f * .5 + .0); gl.uniform1f(U.shb, (1 - f) * .5 - .12); gl.uniform1f(U.d, d); gl.uniform1f(U.t, still ? 4 : t); gl.uniform1f(U.on, 1); gl.uniform1f(U.port, port ? 1 : 0); gl.uniform1f(U.rise, rise); gl.drawArrays(gl.TRIANGLES, 0, 3);
    slow = slow * .93 + dt * .07; if (slow > 30 && dpr > .5 && now > 3500) { dpr = Math.max(.5, dpr * .75); slow = 16; measure() }
  };

  /* ---------- back at the surface: booking ---------- */
  const C = [['أول غطسة', 1900], ['المية المفتوحة', 14500], ['المتقدّم', 11000], ['العميق', 9500]], bk = $('#book'), form = bk.querySelector('form'), out = bk.querySelector('output'); let n = 2;
  const days = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return i ? d.toLocaleDateString('ar-EG', { weekday: 'long' }) + ' ' + ar(d.getDate()) : 'بكرة' });
  $('#fc').insertAdjacentHTML('beforeend', C.map((c, i) => `<label><input type="radio" name="c" value="${i}"${i ? '' : ' checked'}><span>${c[0]}</span></label>`).join('')); $('#fd').insertAdjacentHTML('beforeend', days.map((d, i) => `<label><input type="radio" name="d" value="${i}"${i ? '' : ' checked'}><span>${d}</span></label>`).join(''));
  const tot = () => { out.textContent = ar(n); $('#tot').textContent = `${ar(C[form.c.value][1] * n)} جنيه للكل. المعدات والمركب والتأمين جوه السعر.` }; form.onchange = tot; form.onclick = e => { const b = e.target.closest('[data-n]'); if (b) { n = clamp(n + +b.dataset.n, 1, 8); tot() } }; tot();
  const openBook = () => { rising = null; bk.hidden = false; bk.classList.add('off'); bk.offsetWidth; bk.classList.remove('off'); document.body.classList.add('up'); document.documentElement.style.overflow = 'hidden'; $('#bh').focus({ preventScroll: true }) };
  const ascend = c => { if (c != null) form.c.value = c; tot(); if (rising) return; if (still || scrollY < 40) { scrollTo(0, 0); return openBook() } document.body.classList.add('up'); rise = .001; rising = { t: performance.now(), p: pos, d: 1500 + scrollY / (mids[6] || 1) * 2600 } };
  $('#up').onclick = () => ascend(); $$('[data-b]').forEach(b => b.onclick = () => ascend(b.dataset.b));
  for (const e of ['wheel', 'touchmove']) addEventListener(e, ev => { if (rising) ev.preventDefault() }, { passive: false });
  const shut = () => { bk.classList.add('off'); setTimeout(() => bk.hidden = true, still ? 0 : 700); document.body.classList.remove('up'); document.documentElement.style.overflow = ''; rise = 0; $('#ok').hidden = true; form.hidden = false }; $('#dive').onclick = shut; addEventListener('keydown', e => { if (e.key === 'Escape' && !bk.hidden) shut() });
  form.onsubmit = e => { e.preventDefault(); form.hidden = true; const o = $('#ok'); o.hidden = false; o.querySelector('p').textContent = `${C[form.c.value][0]}، ${days[form.d.value]} الساعة ٨ الصبح، ${n === 1 ? 'مكان واحد' : n === 2 ? 'مكانين' : ar(n) + (n > 10 ? ' مكان' : ' أماكن')}. نام بدري، وماتفطرش تقيل.`; o.focus({ preventScroll: true }) }; $('#ed').onclick = () => { $('#ok').hidden = true; form.hidden = false };

  history.scrollRestoration = 'manual'; measure(); addEventListener('resize', measure);
  (ok ? setup() : Promise.reject('no webgl')).catch(e => { console.warn(e); ok = false; cv.style.background = '#06405c'; const im = document.createElement('div'); im.style.cssText = `position:fixed;inset:0;background:url(assets/surface${sm}.webp) center/cover`; cv.after(im); setInterval(() => im.style.backgroundImage = `linear-gradient(#0214,#0214),url(assets/${N[Math.round(pos)]}${sm}.webp)`, 300); window.PRE && PRE.report && PRE.report(1) }).then(() => { measure(); requestAnimationFrame(frame) });
  window.NAF = { get v() { return { pos, d: depth(pos), dpr, rising: !!rising } }, mids: () => mids };
})();
