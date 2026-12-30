(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ar = (n, o) => n.toLocaleString('ar-EG', o), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, room = $('#room'), A = k => `assets/${C}-${k}.webp`, IW = tall ? 1000 : 1800, IH = tall ? 1778 : 1012, FY = tall ? .3 : .56;
document.documentElement.style.setProperty('--fy', FY * 100 + '%');
const img = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u });

/* ---- what can be chosen ---- */
const PARTS = {
  cab: { t: 'المطبخ', v: [['فستقي', '#c2cba6'], ['زيتي', '#4a5a3a'], ['قشطة', '#eee3cb'], ['كحلي', '#22344f'], ['طوبي', '#a9583f'], ['مستردة', '#d9a436'], ['فحمي', '#33353a']], any: true },
  floor: { t: 'الأرضية', v: [['تيرازو', 0], ['باركيه', 2], ['شطرنج', 3]] },
  top: { t: 'الرخامة', v: [['كرارة', 0], ['أسود', 2], ['خشب', 3]] },
  wall: { t: 'الحيطة', v: [['أبيض', '#efece6'], ['رملي', '#e6d7bb'], ['سماوي', '#c9d9e2'], ['وردي', '#ecd0c6']] },
  night: { t: 'النور', v: [['العصر', 0], ['بالليل', 1]] }
};
const pick = { cab: 0, floor: 0, top: 0, wall: 0, night: 0 }, col = { cab: '#c2cba6', wall: '#efece6' };
const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);

/* ---- the picture: one shader mixes light, paint and stone, then develops it like film ---- */
const VS = `#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 q;out vec4 o;
uniform sampler2D raw,wA,wB,msk,lut,fl,tp,nA,nB,lutN,brush;uniform vec4 fit;uniform vec3 cab,wal;uniform vec4 use;uniform float lamp;
vec3 D(vec4 e){return (exp2(e.rgb*10.0014)-1.)/64.;}
vec3 T(sampler2D L,vec3 x){vec3 e=clamp(log2(max(x,0.)*64.+1.)/10.0014,0.,1.);float b=e.b*32.,i=floor(b);vec2 u=vec2((e.r*32.+.5)/1089.,(e.g*32.+.5)/33.);return mix(texture(L,u+vec2(i/33.,0)).rgb,texture(L,u+vec2(min(i+1.,32.)/33.,0)).rgb,b-i);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){vec2 u=q*fit.xy+fit.zw;vec3 m=texture(msk,u).rgb;float F=min(m.r,m.g),K=m.r-F,G=m.g-F,S=m.b;
 vec3 a=D(texture(wA,u)),b=D(texture(wB,u)),x=b+(a-b)*cab/.7874;
 if(use.x>.5)x=mix(x,D(texture(fl,u)),F);if(use.y>.5)x=mix(x,D(texture(tp,u)),S);
 vec3 c;
 if(use.z>0.){vec3 na=D(texture(nA,u)),nb=D(texture(nB,u)),y=nb+(na-nb)*cab/.7874;
  vec3 g=D(textureLod(nA,u,4.))/max(D(textureLod(wA,u,4.)),.002);
  if(use.x>.5)y=mix(y,D(texture(fl,u))*g,F);if(use.y>.5)y=mix(y,D(texture(tp,u))*g,S);
  y*=mix(vec3(1),wal,G);x*=mix(vec3(1),wal,G);
  vec3 off=vec3(.018,.026,.05)*x*(.6+.8*smoothstep(1.,0.,u.x));y=mix(off,y,lamp);
  c=mix(T(lut,x),T(lutN,y),use.z);}
 else c=T(lut,x*mix(vec3(1),wal,G));
 if(use.w<1.){vec2 z=u*vec2(${IW}.,${IH}.);float w=texture(brush,u).r,r=n(z*.11)*.5+n(z*vec2(.03,.45))*.5,k=smoothstep(.44,.56,w+(r-.5)*.55*step(.004,w)*step(w,.996));
  k=max(k,use.w);vec3 d=texture(raw,u).rgb;float e=k*(1.-k)*4.;c=mix(d,c,k)*(1.-.22*e);}
 o=vec4(c+(n(q*913.)-.5)/255.,1);}`;
class Pic {
  constructor(cv) {
    this.cv = cv; const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) return;
    const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(P, h) }
    g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0); g.enableVertexAttribArray(g.getAttribLocation(P, 'p'));
    this.u = n => g.getUniformLocation(P, n); this.t = {};
    ['raw', 'wA', 'wB', 'msk', 'lut', 'fl', 'tp', 'nA', 'nB', 'lutN', 'brush'].forEach((n, i) => { g.uniform1i(this.u(n), i); const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); this.t[n] = i });
    this.k = { cab: lin(col.cab), wal: [1, 1, 1], use: [0, 0, 0, 1], lamp: 1 };
  }
  put(n, im) { const g = this.g; g.activeTexture(g.TEXTURE0 + this.t[n]); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); if (n == 'wA' || n == 'nA') { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_NEAREST) } return this }
  size(w, h) { const d = Math.min(devicePixelRatio || 1, 2, IW * 1.15 / w); this.cv.width = w * d; this.cv.height = h * d; const s = Math.max(w / IW, h / IH), x = w / IW / s, y = h / IH / s; this.fit = [x, y, (1 - x) / 2, (1 - y) * FY]; this.scale = s }
  draw() { const g = this.g, k = this.k; g.viewport(0, 0, this.cv.width, this.cv.height); g.uniform4fv(this.u('fit'), this.fit); g.uniform3fv(this.u('cab'), k.cab); g.uniform3fv(this.u('wal'), k.wal); g.uniform4fv(this.u('use'), k.use); g.uniform1f(this.u('lamp'), k.lamp); g.drawArrays(g.TRIANGLES, 0, 3) }
}

let pic; try { pic = new Pic($('#gl')); if (!pic.g) pic = null } catch (e) { console.warn(e); pic = null }
const cache = {}, get = k => cache[k] = cache[k] || img(k.startsWith('lut') ? `assets/${k}.png` : A(k));

/* ---- brush ---- */
const BW = 640, BH = Math.round(BW * IH / IW), bc = document.createElement('canvas'), bx = bc.getContext('2d', { willReadFrequently: true }); bc.width = BW; bc.height = BH; bx.fillStyle = '#000'; bx.fillRect(0, 0, BW, BH);
const roll = $('#roll'); let W, H, done = false, dirty = true, at = [0, 0], turn = touch ? -90 : 0;
const toImg = (x, y) => [(x / W * pic.fit[0] + pic.fit[2]) * BW, (y / H * pic.fit[1] + pic.fit[3]) * BH];
const RW = () => roll.offsetWidth * .86, place = (x, y) => { at = [x, y]; roll.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg) translate(${-roll.offsetWidth * .437}px,${-roll.offsetHeight * .086}px)` };
roll.style.transformOrigin = '0 0';
const stroke = (x0, y0, x1, y1) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5)), w = RW() / W * pic.fit[0] * BW, h = roll.offsetHeight * .165 / H * pic.fit[1] * BH, a = turn ? [h, w] : [w, h];
  bx.globalAlpha = .55; bx.fillStyle = '#fff'; for (let i = 0; i <= n; i++) { const [x, y] = toImg(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); bx.fillRect(x - a[0] / 2, y - a[1] / 2, a[0], a[1]) } bx.globalAlpha = 1; dirty = true;
};
const covered = () => { const [x0, y0] = toImg(0, 0), [x1, y1] = toImg(W, H), d = bx.getImageData(x0 | 0, y0 | 0, Math.max(1, x1 - x0 | 0), Math.max(1, y1 - y0 | 0)).data; let n = 0, c = 0; for (let i = 0; i < d.length; i += 4 * 37) { n++; d[i] > 120 && c++ } return c / n };
const finish = () => { if (done) return; done = true; demo = 0; room.classList.add('done'); room.classList.remove('on'); $('#deck').hidden = false; const t0 = performance.now(), T = calm ? 1 : 1300; (function f(t) { const k = clamp((t - t0) / T); pic.k.use[3] = k * k * (3 - 2 * k); dirty = true; if (k < 1) requestAnimationFrame(f) })(t0) };
let demo = 0;
const show = () => { // one slow pass by itself, so nobody has to guess what the roller is for
  const r = RW(), L = turn ? [[.98, .3], [.18, .3], [.18, .5], [.8, .5], [.8, .66], [.35, .66]] : [[.36, .9], [.36, .12], [.36 - r / W * .92, .12], [.36 - r / W * .92, .84], [.3, .62]], P = L.map(p => [p[0] * W, p[1] * H]);
  if (calm) { place(...P.at(-1)); return } let i = 0, k = 0, last = P[0], t = performance.now(); demo = 1; place(...last);
  (function f(now) { if (!demo) return; const d = Math.min(now - t, 40); t = now; const a = P[i], b = P[i + 1]; k += d / (Math.hypot(b[0] - a[0], b[1] - a[1]) / (H * 1.15) * 1000); const e = clamp(k), s = e * e * (3 - 2 * e), q = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; if (i < P.length - 2 || turn) stroke(...last, ...q); place(...q); last = q; if (k >= 1) { i++; k = 0; if (i > P.length - 2) { demo = 0; return } } requestAnimationFrame(f) })(t);
};
let hold = null, seen = 0;
const move = e => { if (done || !pic) return; const b = room.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (e.pointerType == 'mouse') { demo = 0; room.classList.add('on'); place(x, y); if (hold || seen++ > 2) stroke(...(hold || at0 || [x, y]), x, y); at0 = [x, y]; if (hold) hold = [x, y] } else if (hold) { stroke(...hold, x, y); hold = [x, y]; place(x, y) } if (covered() > .5) finish() };
let at0 = null;
room.addEventListener('pointerdown', e => { if (done || !pic || e.target.closest('button,a')) return; demo = 0; const b = room.getBoundingClientRect(); hold = [e.clientX - b.left, e.clientY - b.top]; place(...hold); stroke(...hold, ...hold) });
let mt = 0, me = null; room.addEventListener('pointermove', e => { me = e; if (!mt) mt = requestAnimationFrame(() => { mt = 0; move(me) }) });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => hold = null); room.addEventListener('pointerleave', () => { at0 = null; room.classList.remove('on') });
$('#all').onclick = () => pic && finish();
$('#reset').onclick = () => { done = false; seen = 0; at0 = null; bx.fillRect.call(Object.assign(bx, { fillStyle: '#000' }), 0, 0, BW, BH); pic.k.use[3] = 0; room.classList.remove('done'); $('#deck').hidden = true; dirty = true; show() };

/* ---- shade card ---- */
let tab = 'cab'; const tabs = $('#tabs'), chips = $('#chips');
const apply = async k => {
  const p = pick[k], u = pic.k.use;
  if (k == 'cab') pic.k.cab = lin(col.cab);
  if (k == 'wall') { const b = lin('#efece6'); pic.k.wal = lin(col.wall).map((x, i) => (x / b[i]) ** 1.25) }
  if (k == 'floor') { if (p) pic.put('fl', await get('floor' + p)); if (pick.floor == p) u[0] = +!!p }
  if (k == 'top') { if (p) pic.put('tp', await get('top' + p)); if (pick.top == p) u[1] = +!!p }
  if (k == 'night') { if (p) await night(pic); const a = u[2], t0 = performance.now(); (function f(t) { const e = calm ? 1 : clamp((t - t0) / 900); u[2] = a + (pick.night - a) * e; dirty = true; if (e < 1) requestAnimationFrame(f) })(t0) }
  dirty = true; later();
};
const night = async P => { if (P.n) return; const [a, b, l] = await Promise.all([get('nightw'), get('nightb'), get('lut-n')]); P.put('nA', a).put('nB', b).put('lutN', l); P.n = true };
const card = () => {
  const p = PARTS[tab]; chips.innerHTML = p.v.map(([t, v], i) => `<button type="button" style="--i:${i};--c:${typeof v == 'string' ? v : `url(assets/chip-${tab}${v}.webp)`}" aria-pressed="${pick[tab] === i || (tab != 'cab' && tab != 'wall' && pick[tab] === v)}" data-i="${i}"><i></i>${t}</button>`).join('') + (p.any ? `<label style="--i:7;--c:conic-gradient(from 40deg,#e0533d,#e6b93a,#7fae4f,#3f9aa8,#4b5fb5,#b0508f,#e0533d)"><i></i>لونك إنت<input type="color" value="${col.cab}" aria-label="لونك إنت"></label>` : '');
  const c = $('input', chips); if (c) c.oninput = () => { col.cab = c.value; pick.cab = 9; $$('[aria-pressed]', chips).forEach(b => b.setAttribute('aria-pressed', false)); $('label i', chips).style.background = c.value; apply('cab') };
  $$('button', tabs).forEach(b => b.setAttribute('aria-selected', b.dataset.k == tab));
};
tabs.innerHTML = Object.entries(PARTS).map(([k, p]) => `<button type="button" role="tab" data-k="${k}">${p.t}</button>`).join('');
tabs.onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.k; card() } };
tabs.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return; const K = Object.keys(PARTS); tab = K[(K.indexOf(tab) + d + K.length) % K.length]; card(); $(`[data-k=${tab}]`).focus() };
chips.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, v = PARTS[tab].v[i][1]; if (typeof v == 'string') { col[tab] = v; pick[tab] = i } else pick[tab] = v; $$('button', chips).forEach(x => x.setAttribute('aria-pressed', x == b)); apply(tab) };
card();

/* ---- the ninety days ---- */
const DAYS = [[1, 'raw', 'بنستلمها كده', 'بنرفع المقاسات ونتفق على كل حاجة مكتوبة، قبل ما أي صنايعي يدخل من الباب.'], [12, 'pipes', 'السباكة والكهربا', 'بنصوّر كل ماسورة وكل خرطوم قبل ما نقفل عليهم. الصور بتتسلم معاك مع المفتاح.'], [38, 'paint', 'الأرضيات والدهان', 'تلات سكاكين معجون ووشين دهان، وبينهم صنفرة. مفيش وش بيبدأ قبل اللي قبله ما ينشف.'], [64, 'fin', 'المطبخ بيتركّب', 'بيتصنّع في ورشتنا من أول أسبوع، فبييجي على المقاس ويتركّب في أربع أيام.'], [86, 'night', 'خد المفتاح', 'بنلف معاك على ٦٤ نقطة. واللي مش عاجبك يتعمل قبل ما تمضي على الاستلام.']];
const days = $('#days'), pics = $('.pics'), note = $('.note'), kase = $('.case'), mc = $('.metre canvas');
pics.innerHTML = DAYS.map(([, k], i) => `<img ${i > 2 ? '' : `data-src="${A(k)}"`} alt="" data-k="${k}">`).join(''); note.innerHTML = DAYS.map(([, , t, p]) => `<div><h3 class="tape">${t}</h3><p>${p}</p></div>`).join('');
const P5 = $$('img', pics), N5 = $$('div', note);
/* the kitchen in the last two pictures is the one the visitor put together */
let snapT = 0, snapOn = false, sp = null, urls = {};
const later = () => { if (snapOn) { clearTimeout(snapT); snapT = setTimeout(snap, 350) } };
const snap = async () => {
  if (!pic) { P5[3].src = A('done'); P5[4].src = A('lit'); return }
  if (!sp) { sp = new Pic(document.createElement('canvas')); sp.fit = [1, 1, 0, 0]; sp.cv.width = IW * (tall ? .9 : .8); sp.cv.height = IH * (tall ? .9 : .8); for (const [n, k] of [['wA', 'finw'], ['wB', 'finb'], ['msk', 'mask'], ['lut', 'lut']]) sp.put(n, await get(k)); await night(sp) }
  if (pick.floor) sp.put('fl', await get('floor' + pick.floor)); if (pick.top) sp.put('tp', await get('top' + pick.top));
  for (const [i, n] of [[3, 0], [4, 1]]) { sp.k = { cab: pic.k.cab, wal: pic.k.wal, use: [+!!pick.floor, +!!pick.top, n, 1], lamp: 1 }; sp.draw(); const b = await new Promise(r => sp.cv.toBlob(r, 'image/jpeg', .86)); const u = URL.createObjectURL(b); P5[i].src = u; urls[i] && URL.revokeObjectURL(urls[i]); urls[i] = u }
};
let mw, mh; const ruler = () => {
  const r = mc.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); mw = r.width; mh = r.height; mc.width = mw * d; mc.height = mh * d; const x = mc.getContext('2d'); x.scale(d, d); const g = x.createLinearGradient(0, 0, 0, mh); g.addColorStop(0, '#e8b800'); g.addColorStop(.25, '#ffe04a'); g.addColorStop(.7, '#ffd21f'); g.addColorStop(1, '#d9a900'); x.fillStyle = g; x.fillRect(0, 0, mw, mh); x.fillStyle = '#16202c'; x.textAlign = 'center'; x.font = `800 ${Math.min(mh * .42, mw / 24)}px Kufam`; const s = span();
  for (let i = 1; i <= 90; i++) { const X = mw - i * s; if (mw < 700 && i % 5) continue; const t = i % 10 == 0; x.fillRect(X, 0, t ? 2.5 : 1.2, mh * (t ? .42 : i % 5 ? .16 : .28)); if (t) x.fillText(ar(i), X, mh * .88) }
  x.fillStyle = '#c2281d'; for (const [n] of DAYS) if (n > 1) x.fillRect(mw - n * s - 1.5, 0, 4, mh * .6);
};
const span = () => (mw - kase.offsetWidth * .86) / 90;
let cur = -1, dv = -1; const runDays = () => {
  const r = days.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)), day = clamp(1 + p * 92, 1, 90), x = mw - day * span(); if (day === dv) return; dv = day;
  kase.style.transform = `translateX(${x - kase.offsetWidth * .86}px)`; $('b', kase).textContent = ar(Math.floor(day)); mc.style.clipPath = `inset(0 0 0 ${x - 6}px)`;
  let c = 0; DAYS.forEach(([n], i) => { const k = i ? clamp((day - n + 5) / 7) : 1; P5[i].style.clipPath = k >= 1 ? 'none' : `inset(0 0 0 ${(1 - k) * 100}%)`; P5[i].style.visibility = k > 0 ? 'visible' : 'hidden'; if (k > .5) c = i });
  if (c !== cur) { cur = c; N5.forEach((e, i) => e.classList.toggle('on', i == c)) }
};
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); PRE.opened.then(() => { $$('[data-src]', pics).forEach(i => i.src = i.dataset.src); snapOn = true; snap() }) } }, { rootMargin: '900px' }).observe(days);

/* ---- estimate ---- */
const f = $('#calc'), svg = $('.plan svg'), LV = [[6400, 15000], [9800, 26000], [16800, 47000]];
const plan = m => {
  const s = Math.sqrt(m / 300), w = 330 + 560 * s, h = w * .66, x = 500 - w / 2, y = 340 - h / 2, bed = clamp(Math.round(m / 58), 1, 5), hb = h * .42, wb = w / (bed + .55), L = [], T = [], ln = (a, b, c, d, k = '') => L.push(`<path class="c ${k}" d="M${a} ${b}L${c} ${d}"/>`), M = Math.sqrt(m / .66), dim = v => ar(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' م';
  L.push(`<rect class="k" x="${x}" y="${y + hb}" width="${w * .3}" height="${h - hb}"/>`);
  ln(x - 8, y, x + w + 8, y); ln(x, y - 8, x, y + h + 8); ln(x + w, y - 8, x + w, y + h + 8); ln(x - 8, y + h, x + w * .55, y + h); ln(x + w * .64, y + h, x + w + 8, y + h);
  ln(x, y + hb, x + w * .3 - 40 * s - 14, y + hb); ln(x + w * .3, y + hb, x + w, y + hb); for (let i = 1; i <= bed; i++) ln(x + wb * i, y, x + wb * i, y + hb); ln(x + w * .3, y + hb, x + w * .3, y + h * .8);
  const t = (a, b, s, c = '') => T.push(`<text class="${c}" x="${a}" y="${b}">${s}</text>`); for (let i = 0; i < bed; i++) t(x + wb * (i + .5), y + hb * .56, bed > 3 && innerWidth < 700 ? '' : 'نوم'); t(x + wb * bed + (w - wb * bed) / 2, y + hb * .56, innerWidth < 700 ? '' : 'حمام'); t(x + w * .15, y + hb + (h - hb) * .56, 'مطبخ'); t(x + w * .66, y + hb + (h - hb) * .56, 'ريسبشن وسفرة');
  ln(x, y + h + 46, x + w, y + h + 46, 't'); ln(x - 46, y, x - 46, y + h, 't'); t(500, y + h + 86, dim(M), 'd'); T.push(`<text class="d" transform="translate(${x - 62} 340) rotate(-90)">${dim(m / M)}</text>`);
  svg.innerHTML = `<filter id="ch" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1120" height="800"><feTurbulence baseFrequency=".7" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.4" result="n"/><feComposite in="SourceGraphic" in2="n" operator="in"/></filter><g filter="url(#ch)">` + L.join('') + '</g>' + T.join('');
};
let shown = 0, tw = 0; const sum = () => {
  const m = +f.m2.value, k = +f.km.value, l = +f.lv.value, [a, b] = LV[l], w = m * a, kit = k * b, I = [['سباكة وكهربا', .2], ['محارة وجبس', .13], ['أرضيات', .25], ['دهانات', .12], ['أبواب وشبابيك', .16], ['حمامات', .14]], r = v => Math.round(v / 1000) * 1000, items = I.map(([t, p]) => [t, r(w * p)]).concat([[`مطبخ ${ar(k)} متر`, r(kit)]]), tot = items.reduce((s, x) => s + x[1], 0);
  $('#om').textContent = ar(m) + ' متر'; $('#ok').textContent = ar(k) + ' متر'; plan(m); $('.bill dl').innerHTML = items.map(([t, v]) => `<div><dt>${t}</dt><dd>${ar(v)} ج</dd></div>`).join('');
  $('.fine').textContent = `يعني ${ar(Math.round(tot / m / 50) * 50)} جنيه للمتر بالمطبخ، في حوالي ${ar(Math.round((52 + m * .3) / 5) * 5)} يوم. الرقم ده تقدير، والنهائي بيتكتب بعد المعاينة وما بيزيدش.`;
  cancelAnimationFrame(tw); const s = shown, t0 = performance.now(); (function g(t) { const e = calm ? 1 : 1 - (1 - clamp((t - t0) / 500)) ** 3; shown = s + (tot - s) * e; $('.sum b').textContent = ar(Math.round(shown / 1000) * 1000) + ' جنيه'; if (e < 1) tw = requestAnimationFrame(g) })(t0);
};
f.oninput = sum; f.onsubmit = e => e.preventDefault();

/* ---- the light switch ---- */
const book = $('#book'), bf = $('form', book), g2 = $('#gl2'); let p2 = null;
const ready = async () => { if (p2 || !pic) return; p2 = new Pic(g2); for (const [n, k] of [['wA', 'finw'], ['wB', 'finb'], ['msk', 'mask'], ['lut', 'lut']]) p2.put(n, await get(k)); await night(p2); dress() };
const dress = async () => { if (!p2 || !p2.n) return; if (pick.floor) p2.put('fl', await get('floor' + pick.floor)); if (pick.top) p2.put('tp', await get('top' + pick.top)); const l = p2.k.lamp; p2.k = { cab: pic.k.cab, wal: pic.k.wal, use: [+!!pick.floor, +!!pick.top, 1, 1], lamp: book.classList.contains('lit') ? 1 : 0 }; p2.size(book.clientWidth, book.clientHeight); p2.draw() };
new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { ready(); dress() } }, { rootMargin: '700px' }).observe(book);
bf.onsubmit = e => {
  e.preventDefault(); const b = $$('input', bf).filter(i => { const bad = !i.value.trim() || (i.name == 't' && i.value.replace(/[^\d٠-٩]/g, '').length < 8); i.classList.toggle('bad', bad); i.setAttribute('aria-invalid', bad); return bad }), m = $('#msg');
  if (b.length) { m.textContent = b[0].name == 't' && b[0].value ? 'رقم الموبايل ناقص، راجعه ودوس تاني.' : 'النور محتاج الخانات اللي عليها أحمر.'; b[0].focus(); return }
  book.classList.add('lit'); $('#bh').textContent = 'نوّرت.'; m.textContent = `اتسجلت يا ${bf.n.value.trim().split(' ')[0]}. هنكلمك النهارده نحدد ميعاد المعاينة في ${bf.a.value.trim()}، والمطبخ اللي اخترته هيبقى مع المهندس.`; $('.switch', bf).disabled = true;
  if (!p2) return; const t0 = performance.now(), T = calm ? 1 : 1100; (function f(t) { const k = clamp((t - t0) / T); p2.k.lamp = k < .12 ? k * 5 : k < .2 ? .15 : k; p2.draw(); if (k < 1) requestAnimationFrame(f) })(t0);
};

/* ---- run ---- */
const lay = () => { W = room.clientWidth; H = room.clientHeight; if (pic) { pic.size(W, H); dirty = true; if (!done) place(W * .5, H * .5) } ruler(); dv = -1; runDays(); sum(); dress() };
let lw = 0; addEventListener('resize', () => { if (innerWidth == lw && touch) return; lw = innerWidth; lay() });
const loop = () => { if (pic && dirty) { dirty = false; if (!done || pic.k.use[3] < 1) pic.put('brush', bc); pic.draw() } requestAnimationFrame(loop) };
addEventListener('scroll', runDays, { passive: true });
(async () => {
  if (pic) { const L = await Promise.all(['raw', 'finw', 'finb', 'mask', 'lut'].map(get)); ['raw', 'wA', 'wB', 'msk', 'lut'].forEach((n, i) => pic.put(n, L[i])); pic.k.use[3] = 0 }
  else { room.classList.add('nogl', 'done'); room.style.backgroundImage = `url(${A('done')})`; $('#book').style.background = `#0c0e13 url(${A('lit')}) center/cover` }
  await document.fonts.ready; lw = innerWidth; lay(); requestAnimationFrame(loop); PRE.report && PRE.report(1);
  const w = setInterval(() => { if (!document.documentElement.classList.contains('pre-on')) { clearInterval(w); lay(); pic && show() } }, 60);
})();
window.MH = { pic: () => pic, finish, covered, pick, col, apply, card };
})();
