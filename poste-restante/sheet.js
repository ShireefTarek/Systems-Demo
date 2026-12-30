// The sheet of stamps: paper that bends, tears along its perforations and sticks to a card.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, PlaneGeometry, ShaderMaterial, CanvasTexture, Vector2, NoToneMapping, LinearFilter, LinearMipmapLinearFilter } from '../shared/js/three.plus.min.js';
import { RATIO, PAD, stamp, margin } from './press.js';

const bend = `
uniform vec2 uP,uDir;uniform float uS,uR,uZ,uK,uA;varying vec2 vU;varying float vL;varying float vZ;
vec3 pose(vec2 q,out vec3 n){vec2 p=q*uS;float L=(abs(uDir.x)+abs(uDir.y)*${RATIO.toFixed(4)})*uS;float a=max(0.,dot(p,uDir)+L*.5-uA*L);float k=uK/uS;float t=k*a;float z=0.;
if(abs(t)>1e-4){p+=uDir*(sin(t)/k-a);z=(1.-cos(t))/k;}n=vec3(-uDir*sin(t),cos(t));float c=cos(uR),s=sin(uR);mat2 m=mat2(c,s,-s,c);n.xy=m*n.xy;return vec3(m*p+uP,z+uZ);}`;
const face = [bend + `void main(){vU=uv;vec3 n;vec3 p=pose(position.xy,n);vec3 l=normalize(vec3(-.45,.6,.95));vL=1.+.62*(dot(n,l)-l.z);vZ=p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  `uniform sampler2D uT;uniform float uF;varying vec2 vU;varying float vL;varying float vZ;void main(){vec4 c=texture2D(uT,vU);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*vL,c.a)*uF;}`];
const FAR = .3; // room round the shadow's own mesh
const shade = [bend + `varying vec2 vQ;void main(){vQ=position.xy;vec3 n;vec3 p=pose(position.xy,n);vZ=max(p.z,0.)/uS;p.xy+=vec2(.34,-.52)*(p.z+uS*.008);p.z=0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  `uniform float uF;varying vec2 vQ;varying float vZ;void main(){float s=min(.018+vZ*.62,.28);vec2 h=vec2(.5,${(RATIO/2).toFixed(4)});vec2 d=smoothstep(h+s,h-s,abs(vQ));gl_FragColor=vec4(.05,.09,.2,1.)*d.x*d.y*uF*mix(.4,.26,clamp(vZ*3.,0.,1.));}`];
const under = ['varying vec2 vU;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  'uniform vec2 uH;varying vec2 vU;void main(){vec2 p=vU*(uH*2.+90.);vec2 d=smoothstep(uH+42.,uH-22.,abs(p));gl_FragColor=vec4(.05,.09,.2,1.)*d.x*d.y*.26;}'];

export function press(stage, trips, imgs, hooks) {
  const cv = stage.querySelector('#gl'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); r.toneMapping = NoToneMapping; r.setClearColor(0, 0);
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 10, 9000), G = new PlaneGeometry(1 + 2 * PAD, RATIO + 2 * PAD, 22, 28), G2 = new PlaneGeometry(1 + 2 * FAR, RATIO + 2 * FAR, 22, 28), gsap = window.gsap;
  const tex = k => { const t = new CanvasTexture(k); t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; return t };
  const mat = ([v, f], u) => new ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: 5, blendSrc: 201, blendDst: 205, blendEquation: 100, blendSrcAlpha: 201, blendDstAlpha: 205 });
  const quad = new PlaneGeometry(1, 1), bed = new Mesh(quad, mat(under, { uH: { value: new Vector2() } })), rim = { uT: { value: null }, uF: { value: 1 }, uP: { value: new Vector2() }, uDir: { value: new Vector2(1, 0) }, uS: { value: 1 }, uR: { value: 0 }, uZ: { value: 0 }, uK: { value: 0 }, uA: { value: 0 } };
  const edge = new Mesh(quad, mat(face, rim)); edge.renderOrder = 1; bed.frustumCulled = edge.frustumCulled = false; scene.add(bed, edge);
  let W = 1, H = 1, L = null, dead = false, awake = 0, on = true, active = -1, home = true;
  const sheet = { x: 0, y: 0, r: 0, tx: 0, ty: 0 };

  const S = [...trips, null].map((t, i) => {
    const u = { uT: { value: null }, uF: { value: 1 }, uP: { value: new Vector2() }, uDir: { value: new Vector2(.6, .8) }, uS: { value: 1 }, uR: { value: 0 }, uZ: { value: 0 }, uK: { value: 0 }, uA: { value: 0 } };
    const m = new Mesh(G, mat(face, u)), s = new Mesh(G2, mat(shade, u)); m.frustumCulled = s.frustumCulled = false; s.visible = false; scene.add(s, m);
    return { i, t, u, m, s, free: 0, x: 0, y: 0, r: 0, sc: 1, z: 0, k: 0, a: 1, dx: .6, dy: .8, ex: 0, ey: 0 };
  });
  const seat = o => { const c = o.i % L.cols, w = Math.floor(o.i / L.cols), x = (c + .5 - L.cols / 2) * L.s, y = (L.rows / 2 - w - .5) * L.s * RATIO, a = L.r + sheet.r, C = Math.cos(a), N = Math.sin(a); return { x: L.x + sheet.x + sheet.tx + x * C - y * N, y: L.y + sheet.y + sheet.ty + x * N + y * C, r: a } };

  function draw() {
    const d = Math.min(devicePixelRatio || 1, 2), a = L.r + sheet.r;
    bed.position.set(L.x + sheet.x + sheet.tx + 6, L.y + sheet.y + sheet.ty - 12, 0); bed.rotation.z = a; bed.material.uniforms.uH.value.set(L.w / 2, L.h / 2); bed.scale.set(L.w + 90, L.h + 90, 1);
    edge.position.set(0, 0, 0); rim.uP.value.set(L.x + sheet.x + sheet.tx, L.y + sheet.y + sheet.ty); rim.uR.value = a; rim.uS.value = 1; edge.geometry = L.g;
    for (const o of S) {
      const u = o.u, p = o.free ? o : seat(o); if (!o.t) o.m.visible = L.cols * L.rows > trips.length;
      u.uP.value.set(p.x + (o.free ? 0 : o.ex), p.y + (o.free ? 0 : o.ey)); u.uR.value = p.r; u.uS.value = o.free ? o.sc : L.s; u.uZ.value = o.z; u.uK.value = o.k; u.uA.value = o.a; u.uDir.value.set(o.dx, o.dy);
      const up = o.free || o.k > .02; o.s.visible = up; o.m.renderOrder = up ? 5 : 2; o.s.renderOrder = up ? 4 : 1;
    }
    r.setPixelRatio(d); r.render(scene, cam);
  }
  const wake = (ms = 900) => { awake = Math.max(awake, performance.now() + ms) };
  const size = () => {
    const b = stage.getBoundingClientRect(); W = b.width; H = b.height; const l = hooks.place(W, H), d = Math.min(devicePixelRatio || 1, 2);
    const old = L; L = { ...l, x: l.cx - W / 2, y: H / 2 - l.cy, w: l.cols * l.s + 2 * l.m, h: l.rows * l.s * RATIO + 2 * l.m };
    if (!old || Math.abs(old.s - L.s) > .5 || old.cols !== L.cols) {
      const px = Math.min(Math.round(L.s * d), 640); S.forEach(o => { o.u.uT.value && o.u.uT.value.dispose(); o.u.uT.value = tex(stamp(o.t, o.t && imgs[o.i], px, L.s < 150)) });
      rim.uT.value && rim.uT.value.dispose(); rim.uT.value = tex(margin(L.cols, L.rows, Math.round(L.s * d), Math.round(L.m * d))); L.g = new PlaneGeometry(L.w, L.h);
    } else L.g = old.g;
    r.setPixelRatio(d); r.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(Math.PI / 12); cam.updateProjectionMatrix();
    if (active >= 0 && !home) { const q = slot(); Object.assign(S[active], q) } wake(200);
  };
  const slot = () => { const q = hooks.slot(); return { x: q.x - W / 2, y: H / 2 - q.y, r: q.r, sc: q.w } };

  // ---- hands
  let hand = null; const pull = () => L.s * .62;
  const local = e => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left - W / 2, H / 2 - (e.clientY - b.top)] };
  const aim = (o, x, y) => { const p = seat(o), a = -p.r, dx = x - p.x, dy = y - p.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), n = Math.hypot(lx, ly / RATIO) || 1; const vx = lx / n || .6, vy = ly / RATIO / n || .8, l = Math.hypot(vx, vy); return [vx / l, vy / l] };
  const peel = (o, t) => { o.k = 1.5 * t; o.a = .72 * (1 - t) };
  const flat = (o, d = .5) => { gsap.killTweensOf(o); gsap.to(o, { k: 0, ex: 0, ey: 0, duration: calm ? 0 : d, ease: 'back.out(2.4)', onUpdate: wake }) ; wake() };
  function tear(o) {
    const p = seat(o); gsap.killTweensOf(o); Object.assign(o, { free: 1, x: p.x + o.ex, y: p.y + o.ey, r: p.r, sc: L.s }); active = o.i; home = false; navigator.vibrate && navigator.vibrate(14);
    gsap.fromTo(sheet, { tx: -o.dx * 9, ty: -o.dy * 9 }, { tx: 0, ty: 0, duration: .8, ease: 'elastic.out(1,.32)', onUpdate: wake }); gsap.to(o, { z: L.s * .22, k: .35, a: 0, duration: .35, ease: 'power2.out' }); wake(1200);
  }
  function post(o) { // off to the card
    hooks.chosen(o.i); const away = Math.sign(L.x || 1) * (W / 2 + L.w), q0 = { t: 0 }, from = { x: o.x, y: o.y, r: o.r, sc: o.sc };
    gsap.to(sheet, L.under ? { y: -(H / 2 + L.h), duration: calm ? 0 : .8, ease: 'power2.in' } : { x: away, r: .12, duration: calm ? 0 : .8, ease: 'power2.in' });
    gsap.killTweensOf(o); gsap.to(q0, { t: 1, duration: calm ? 0 : 1, delay: calm ? 0 : .35, ease: 'power3.inOut', onUpdate: () => { const q = slot(), t = q0.t, h = Math.sin(t * Math.PI); o.x = from.x + (q.x - from.x) * t; o.y = from.y + (q.y - from.y) * t + h * 40; o.r = from.r + (q.r - from.r) * t + h * .16; o.sc = from.sc + (q.sc - from.sc) * t; wake() } });
    gsap.to(o, { z: 0, k: 0, duration: calm ? 0 : .4, delay: calm ? 0 : 1.15, ease: 'bounce.out', onUpdate: wake, onComplete: () => { Object.assign(o, slot()); wake(); hooks.stuck(o.i) } }); wake(2200);
  }
  const auto = o => { [o.dx, o.dy] = [.6, .8]; const q = { t: 0 }; gsap.to(q, { t: 1, duration: calm ? 0 : .42, ease: 'power2.in', onUpdate: () => { peel(o, q.t); wake() }, onComplete: () => { tear(o); post(o) } }) };
  const api = {
    down(i, e) { if (!home || hand) return; const o = S[i], [x, y] = local(e);[o.dx, o.dy] = aim(o, x, y); hand = { o, x0: x, y0: y, x, y, vx: 0, vy: 0, id: e.pointerId }; gsap.killTweensOf(o); wake(1e4) },
    move(e) {
      if (!hand || e.pointerId !== hand.id) return; const [x, y] = local(e), o = hand.o; hand.vx += (x - hand.x - hand.vx) * .3; hand.vy += (y - hand.y - hand.vy) * .3; hand.x = x; hand.y = y; const dx = x - hand.x0, dy = y - hand.y0, d = Math.hypot(dx, dy);
      if (!o.free) { const t = Math.min(d / pull(), 1); peel(o, Math.max(t, .16)); o.ex = dx * .1; o.ey = dy * .1; sheet.tx = dx * .05; sheet.ty = dy * .05; if (t >= 1) { tear(o); hand.gx = o.x - x; hand.gy = o.y - y } } wake(1e4);
    },
    up(e) {
      if (!hand || e.pointerId !== hand.id) return; const { o, x0, y0, x, y } = hand, d = Math.hypot(x - x0, y - y0), cancel = e.type === 'pointercancel'; hand = null; awake = performance.now() + 1500;
      if (o.free) return post(o); gsap.to(sheet, { tx: 0, ty: 0, duration: .5, ease: 'back.out(2)' }); if (d < 7 && !cancel) return auto(o); flat(o);
    },
    pick(i) { if (home && !hand) auto(S[i]) },
    hint(i, v = .2) { const o = S[i]; if (!home || hand || o.free || calm) return; if (v) { [o.dx, o.dy] = [.6, .8]; const q = { t: o.k / 1.5 }; gsap.killTweensOf(o); gsap.to(o, { k: 1.5 * v, a: .72 * (1 - v), duration: .35, ease: 'power2.out', onUpdate: wake }) } else flat(o, .45) },
    back(done) {
      if (active < 0) return; const o = S[active], from = { x: o.x, y: o.y, r: o.r, sc: o.sc }, q = { t: 0 }; gsap.killTweensOf(o); gsap.to(sheet, { x: 0, y: 0, r: 0, duration: calm ? 0 : .8, ease: 'power3.out' });
      gsap.to(q, { t: 1, duration: calm ? 0 : .9, delay: calm ? 0 : .1, ease: 'power3.inOut', onUpdate: () => { const p = seat(o), t = q.t, h = Math.sin(t * Math.PI); o.x = from.x + (p.x - from.x) * t; o.y = from.y + (p.y - from.y) * t; o.r = from.r + (p.r - from.r) * t - h * .12; o.sc = from.sc + (L.s - from.sc) * t; o.z = h * L.s * .3; o.k = h * .3; o.a = 0; wake() }, onComplete: () => { o.free = 0; o.z = o.k = o.ex = o.ey = 0; active = -1; home = true; wake(); done && done() } });
    },
    enter() { if (calm) return; gsap.from(sheet, { y: H * .9, r: -.2, duration: 1.15, ease: 'power3.out', onUpdate: wake, onComplete: () => { api.hint(0, .34); setTimeout(() => home && !hand && !S[0].free && flat(S[0], .7), 900) } }); wake(1300) },
    size, get home() { return home }, get busy() { return !!hand }, S, sheet
  };
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); if (!on || now > awake) return;
    if (hand && hand.o.free) { const o = hand.o, f = .28; o.x += (hand.x + hand.gx - o.x) * f; o.y += (hand.y + hand.gy - o.y) * f; hand.gx *= .97; hand.gy *= .97; hand.vx *= .9; hand.vy *= .9; const v = Math.hypot(hand.vx, hand.vy); o.r += (-hand.vx * .012 - o.r) * .12; if (v > 1) { const a = -o.r, x = -hand.vx / v, y = -hand.vy / v; o.dx += (x * Math.cos(a) - y * Math.sin(a) - o.dx) * .2; o.dy += (x * Math.sin(a) + y * Math.cos(a) - o.dy) * .2; const l = Math.hypot(o.dx, o.dy) || 1; o.dx /= l; o.dy /= l } o.k += (Math.min(.2 + v * .03, 1.1) - o.k) * .15; o.a = 0 }
    draw();
  }
  new IntersectionObserver(e => { on = e[0].isIntersecting; wake() }).observe(stage); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; hooks.lost() });
  size(); draw(); requestAnimationFrame(loop); let q; new ResizeObserver(() => { clearTimeout(q); q = setTimeout(size, 60) }).observe(stage); return api;
}
