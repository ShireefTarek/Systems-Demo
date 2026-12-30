/* A window in a thick wall with a linen curtain you can pull.
   The cloth is a grid whose width at every height follows a chain of springs, so the hem trails behind the hand. */
import * as T from '../shared/js/three.plus.min.js';
const ROWS = 24, PLEATS = 13, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

const QUAD = 'varying vec2 P;void main(){P=position.xy;gl_Position=projectionMatrix*vec4(position,1.);}';
const NOISE = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const PHOTO = `uniform sampler2D uA,uB;uniform vec4 uFa,uFb,uR;uniform float uMix;
vec3 view(vec2 q,float b){vec3 a=texture2D(uA,q*uFa.zw+uFa.xy,b).rgb;if(uMix<=.001)return a;vec3 c=texture2D(uB,q*uFb.zw+uFb.xy,b).rgb;return mix(a,c,uMix);}`;

export function hang(stage, win, o = {}) {
  const cv = document.createElement('canvas'); cv.className = 'cloth'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }), gl = R.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'), slow = ex && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL));
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -500, 500);
  const U = { uA: { value: null }, uB: { value: null }, uFa: { value: new T.Vector4(0, 0, 1, 1) }, uFb: { value: new T.Vector4(0, 0, 1, 1) }, uMix: { value: 0 }, uR: { value: new T.Vector4() }, uWall: { value: new T.Vector3(...rgb('#c5caab')) }, uAmb: { value: 1 }, uGlow: { value: 1 }, uEye: { value: new T.Vector2() }, uT: { value: 0 }, uW: { value: new Float32Array(ROWS) }, uL: { value: 0 }, uTop: { value: 0 }, uH: { value: 1 }, uFull: { value: 1 }, uD: { value: 60 }, uS: { value: 1 }, uBot: { value: 0 } };

  /* the wall, with the soft shadow the cloth leaves on it */
  const wall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: QUAD, fragmentShader: `varying vec2 P;uniform vec3 uWall;uniform vec4 uR;uniform float uL,uTop,uH,uW[${ROWS}],uAmb,uS,uBot;${NOISE}
  float box(vec2 p,vec2 c,vec2 h,float b){vec2 d=abs(p-c)-h;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
  void main(){float n=ns(P/(2.2*uS))*.5+ns(P/(9.*uS))*.3+ns(P/(70.*uS))*.6;vec3 c=uWall*(1.+.04*(n-.7)*smoothstep(0.,60.*uS,P.y-uBot));float w=uW[12];
  float s=box(P,vec2(uL+w*.5+7.*uS,uTop-uH*.5-9.*uS),vec2(w*.5,uH*.5),20.*uS);c*=1.-.24*s;
  float e=box(P,uR.xy,uR.zw,2.*uS);c*=1.+.10*box(P,uR.xy-vec2(0.,uR.w+10.*uS),vec2(uR.z*1.02,8.*uS),16.*uS)*uAmb;gl_FragColor=vec4(c,1.);}` })); scene.add(wall); wall.renderOrder = 0;

  /* looking through the wall: every pixel walks into a box and lands on the reveal or on the river */
  const hole = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: QUAD, fragmentShader: `varying vec2 P;uniform vec3 uWall;uniform vec2 uEye;uniform float uD,uAmb,uGlow,uS;${NOISE}${PHOTO}
  void main(){vec2 p=P-uR.xy,h=uR.zw,d=(p-uEye)/900.;vec2 q=p+d*uD;vec3 c;
  if(abs(q.x)<h.x&&abs(q.y)<h.y){vec2 u=q/h*.5+.5;c=view(u,0.);float f=min(min(h.x-abs(q.x),h.y-abs(q.y)),7.*uS)/(7.*uS);c=mix(vec3(.93,.91,.83)*(.35+.6*uAmb),c,step(1.,f+.001));}
  else{vec2 t=(sign(d)*h-p)/d;float k=min(t.x,t.y)/uD;vec2 s=p+d*k*uD;float side=t.x<t.y?1.:0.;vec3 l=view(clamp(s/h*.5+.5,.02,.98),6.5);float lit=side>.5?.82:(p.y<0.?1.12:.62);
  c=uWall*(.55+.45*uAmb)*lit*(.72+.28*k)+l*k*k*.42*uGlow;c*=.97+.05*ns(s/(3.*uS)+k*40.);}
  gl_FragColor=vec4(c,1.);}` })); scene.add(hole); hole.renderOrder = 1;

  const WIDTH = `uniform float uW[${ROWS}],uL,uTop,uH,uFull,uT,uS;float wid(float v){float f=clamp(v,0.,1.)*${ROWS - 1}.;int i=int(floor(f));int j=min(i+1,${ROWS - 1});return mix(uW[i],uW[j],smoothstep(0.,1.,fract(f)));}`;
  /* rod and rings */
  const rod = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, vertexShader: QUAD, fragmentShader: `varying vec2 P;uniform vec4 uR;uniform float uTop,uL,uFull,uAmb,uS;void main(){float y=(P.y-uTop-5.*uS)/(4.5*uS),a=uL-16.*uS,b=uL+uFull+16.*uS;float x=clamp(P.x,a,b);float ball=length(vec2(P.x-x,P.y-uTop-5.*uS))/(8.*uS);float in1=step(abs(P.x-x),.01)*(1.-smoothstep(.86,1.,abs(y)));float in2=min(1.,step(.01,abs(P.x-x)))*(1.-smoothstep(.9,1.,ball));float s=in1>0.?y:ball*sign(P.y-uTop-5.*uS)*.9;vec3 c=mix(vec3(.16,.13,.09),vec3(.62,.5,.32),pow(max(0.,1.-abs(s-.35)),2.2));gl_FragColor=vec4(c*(.4+.6*uAmb),max(in1,in2));}` })); scene.add(rod); rod.renderOrder = 4;
  const rg = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(1, 1); rg.index = pg.index; rg.attributes.position = pg.attributes.position; rg.setAttribute('aI', new T.InstancedBufferAttribute(Float32Array.from({ length: PLEATS + 1 }, (_, i) => i / PLEATS), 1)); rg.instanceCount = PLEATS + 1;
  const rings = new T.Mesh(rg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, vertexShader: `attribute float aI;varying vec2 q;${WIDTH}void main(){q=position.xy*2.;gl_Position=projectionMatrix*vec4(uL+wid(0.)*aI+position.x*13.*uS,uTop+3.*uS+position.y*25.*uS,0.,1.);}`, fragmentShader: 'varying vec2 q;uniform float uAmb;void main(){float r=length(q*vec2(1.,1.));float a=smoothstep(.62,.72,r)*(1.-smoothstep(.9,1.,r));gl_FragColor=vec4(mix(vec3(.2,.16,.11),vec3(.72,.6,.4),smoothstep(-.6,.9,q.y-q.x*.5))*(.4+.6*uAmb),a);}' })); rings.frustumCulled = false; scene.add(rings); rings.renderOrder = 5;

  /* the cloth */
  const sx = slow ? PLEATS * 10 : PLEATS * 16, sy = slow ? 30 : 48, cg = new T.PlaneGeometry(1, 1, sx, sy), cloth = new T.Mesh(cg, new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide, vertexShader: `varying vec3 N;varying vec2 P;varying vec3 K;varying vec2 C;${WIDTH}
    vec3 pos(vec2 c){float u=c.x,v=c.y,w=wid(v),L=w/${PLEATS}.,s=uFull*1.75/${PLEATS}.,A=sqrt(max(s*s-L*L,0.))*.25,k=clamp(1.-w/uFull,0.,1.);
    float ph=6.28318*${PLEATS}.*(u+.0016*sin(u*31.+1.3)+.0042*sin(v*2.4+u*17.)*v+.002*sin(uT*.55+u*7.+v*2.)*v);
    float a=A*mix(.62,1.08,smoothstep(0.,.5,v))*(.86+.2*sin(u*41.+2.)+.1*sin(v*3.+u*23.));
    float breath=(sin(uT*.62+u*3.4-v*1.7)*.6+sin(uT*1.07+u*7.1+v*2.3)*.4)*v*v*uFull*.020*(1.-.75*k);
    float x=uL+w*u+L*.2*sin(2.*ph)*k+breath*.35;float z=a*sin(ph)+breath;
    float y=uTop-v*uH+pow(v,5.)*z*.16-(1.-smoothstep(0.,.05,v))*(1.-abs(cos(ph*.5)))*3.*uS;return vec3(x,y,z);}
    void main(){vec2 c=vec2(position.x+.5,.5-position.y);vec3 p=pos(c),du=pos(c+vec2(.0011,0.))-p,dv=pos(c+vec2(0.,.012))-p;N=normalize(cross(dv,du));P=p.xy;C=c;float w=wid(c.y),L=w/${PLEATS}.,s=uFull*1.75/${PLEATS}.,A=max(sqrt(max(s*s-L*L,0.))*.25,1.);K=vec3(p.z/A,s/L,w);gl_Position=projectionMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 N;varying vec2 P;varying vec3 K;varying vec2 C;uniform float uAmb,uGlow,uS,uH,uFull;uniform vec3 uWall;${NOISE}${PHOTO}
    void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;vec2 d=uR.zw-abs(P-uR.xy);float e=16.*uS,in0=smoothstep(-e,e*.9,d.x)*smoothstep(-e,e*.9,d.y);
    vec2 q=clamp((P-uR.xy)/uR.zw*.5+.5,.02,.98);vec3 l=view(q,5.6)*.75+view(q,7.5)*.5;
    float thick=mix(.55,1.35,1.-n.z)*(.62+.2*K.y);float tr=exp(-.78*thick)*1.32;
    float hem=1.-.30*smoothstep(.958,.962,C.y)-.22*(1.-smoothstep(.030,.034,C.y));tr*=hem;
    vec2 th=vec2(C.x*uFull*1.75,C.y*uH)/uS;float wv=(ns(th*vec2(.9,.06))+ns(th*vec2(.05,.9)))*.5;float slub=ns(th*vec2(.45,.012)+7.)*.5+ns(th*vec2(.01,.4))*.5;
    vec3 linen=vec3(.955,.935,.868)*(.93+.07*wv+.05*slub);
    float ao=mix(.56,1.,smoothstep(-1.1,.6,K.x))*mix(1.,.93,clamp((K.y-1.75)/6.,0.,1.));
    float key=.66+.36*clamp(dot(n,normalize(vec3(-.55,.35,.76))),0.,1.);
    vec3 c=linen*mix(uWall,vec3(1.,.985,.95),.72)*uAmb*key*ao*1.13;c+=linen*l*tr*in0*uGlow*(.88+.2*wv);
    gl_FragColor=vec4(c,1.);}` })); cloth.frustumCulled = false; scene.add(cloth); cloth.renderOrder = 3;
  hole.renderOrder = 1;

  const V = new Float32Array(ROWS), W = U.uW.value; let full = 1, min = 1, target = 1, drag = null, W0 = 1, H0 = 1, first = true, live = true, last = 0, ex0 = 0, ey0 = 0, ex1 = 0, ey1 = 0, raf = 0;
  const fit = (t, f, r) => { const i = t.image, a = i.width / i.height, x = a > r ? r / a : 1, y = a > r ? 1 : a / r, z = .94; return [(1 - x * z) * f[0], (1 - y * z) * (1 - f[1]), x * z, y * z] };
  const tex = (img, focus = [.5, .5]) => { const t = new T.Texture(img); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; t.focus = focus; return t };
  const refit = () => { const r = U.uR.value.z / U.uR.value.w; for (const [k, f] of [['uA', 'uFa'], ['uB', 'uFb']]) if (U[k].value) U[f].value.set(...fit(U[k].value, U[k].value.focus, r)) };
  const size = () => {
    const s = stage.getBoundingClientRect(), w = win.getBoundingClientRect(); W0 = s.width; H0 = s.height; if (!W0) return; const dp = slow ? 1 : Math.min(devicePixelRatio || 1, W0 * H0 > 2.6e6 ? 1.25 : 2);
    R.setPixelRatio(dp); R.setSize(W0, H0, false); cam.left = -W0 / 2; cam.right = W0 / 2; cam.top = H0 / 2; cam.bottom = -H0 / 2; cam.updateProjectionMatrix();
    const cx = w.left - s.left + w.width / 2 - W0 / 2, cy = H0 / 2 - (w.top - s.top + w.height / 2), hw = w.width / 2, hh = w.height / 2, u = clamp(w.width / 640, .55, 1.7), was = full, f = first ? 0 : 1;
    U.uR.value.set(cx, cy, hw, hh); U.uBot.value = -H0 / 2; U.uS.value = u; U.uD.value = Math.min(hw, hh) * .34; wall.scale.set(1, 1, 1); wall.geometry.dispose(); wall.geometry = new T.PlaneGeometry(W0, H0); hole.geometry.dispose(); hole.geometry = new T.PlaneGeometry(hw * 2, hh * 2).translate(cx, cy, 0);
    const over = Math.min(hw * .10, 44 * u); full = hw * 2 + over * 2; min = full * .135; U.uFull.value = full; U.uL.value = cx - hw - over; U.uTop.value = cy + hh + 30 * u; U.uH.value = hh * 2 + 30 * u + 34 * u; rod.geometry.dispose(); rod.geometry = new T.PlaneGeometry(full + 80 * u, 40 * u).translate(cx, U.uTop.value + 5 * u, 0);
    if (f) for (let i = 0; i < ROWS; i++) W[i] *= full / was; else { W.fill(min + (full - min) * (1 - (o.open ?? .6))); target = o.open ?? .6; first = false } refit(); paint();
  };
  const step = dt => {
    const goal = drag ? drag.w : min + (full - min) * (1 - target); if (calm) { W.fill(goal); return }
    const k0 = drag ? 420 : o.k || 26, lag = drag ? 1 : 1;
    // the rings follow the hand; each row below follows the rod a little later and holds on to its neighbours
    for (let i = 0; i < ROWS; i++) { const f = i / (ROWS - 1); if (!i) { V[0] += (k0 * (goal - W[0]) - 1.9 * Math.sqrt(k0) * V[0]) * dt; continue }
      const up = i - 1, dn = Math.min(ROWS - 1, i + 1), k = 120 - 82 * f * lag; V[i] += (k * (W[0] - W[i]) + 1500 * ((W[up] + W[dn]) / 2 - W[i]) + 38 * ((V[up] + V[dn]) / 2 - V[i]) - 1.15 * Math.sqrt(k) * V[i]) * dt }
    const lim = U.uH.value / ROWS * .85; for (let i = 0; i < ROWS; i++) { W[i] = clamp(W[i] + V[i] * dt, min * .82, full * 1.03); if (i) W[i] = clamp(W[i], W[i - 1] - lim, W[i - 1] + lim) }
  };
  const paint = () => { if (U.uA.value && W0) R.render(scene, cam) };
  const loop = t => { raf = 0; if (!live) return; const dt = clamp((t - last) / 1000, .001, .05); last = t; U.uT.value += calm ? 0 : dt; for (let n = Math.ceil(dt / .004), i = 0; i < n; i++) step(dt / n); ex0 += (ex1 - ex0) * .06; ey0 += (ey1 - ey0) * .06; U.uEye.value.set(-U.uR.value.x * .28 + ex0 * 150, -U.uR.value.y * .4 + ey0 * 80); o.tick && o.tick(api, dt); paint(); raf = requestAnimationFrame(loop) };
  const api = {
    get open() { return clamp(1 - (W[0] - min) / (full - min)) }, set open(v) { target = clamp(v) }, get goal() { return target }, get dragging() { return !!drag }, slow, size, tex,
    show(a, b) { U.uA.value = a; U.uB.value = b || a; refit(); paint() }, set mix(v) { U.uMix.value = v },
    look(wallc, amb, glow) { U.uWall.value.set(...wallc); U.uAmb.value = amb; U.uGlow.value = glow }
  };
  cv.addEventListener('pointerdown', e => { if (e.button) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left - W0 / 2, y = H0 / 2 - (e.clientY - r.top), w = U.uR.value; if (Math.abs(y - w.y) > w.w * 1.15 || x < U.uL.value - 20 || x > U.uL.value + full + 20) return; drag = { x: e.clientX, w0: W[0], w: W[0], moved: 0 }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing' });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); ex1 = (e.clientX - r.left) / W0 - .5; ey1 = .5 - (e.clientY - r.top) / H0; if (drag) { const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); drag.w = clamp(drag.w0 + d, min, full) } });
  const drop = () => { if (!drag) return; const d = drag; target = clamp(1 - (d.w - min) / (full - min)); drag = null; cv.style.cursor = ''; o.drop && o.drop(target, d.moved) }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('lostpointercapture', drop);
  new IntersectionObserver(([e]) => { live = e.isIntersecting && !document.hidden; if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }).observe(stage); new ResizeObserver(size).observe(stage); addEventListener('visibilitychange', () => { live = !document.hidden; if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } });
  size(); return api;
}
export { rgb, clamp, calm };
