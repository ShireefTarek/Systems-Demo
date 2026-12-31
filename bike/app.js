import * as T from '../shared/js/three.plus.min.js';
import ABC, { TURN } from './letters.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, cv = $('.stage canvas'), root = document.documentElement;

/* ---------- the journey: one wheel turn decides every distance ---------- */
const R = .63, LOOP = Math.PI * R, BASE = 1.02;           // wheel radius, road covered by one lap of photos, half the wheelbase
const NAME = 'KERB';                                        // the brand: the first giant word and the lettering on the frame
const WORLD = [
  { word: NAME, sky: '#f03a1f', face: '#ffe0c2', side: '#b01c0c', earth: '#2a0703' }, { word: 'BUMP', sky: '#ffb80f', face: '#e8341c', side: '#ad1f0d', earth: '#241804' },
  { word: 'RAIN', sky: '#3b34e6', face: '#d3cfff', side: '#1d1596', earth: '#0b0838' }, { word: 'HILL', sky: '#0b7a52', face: '#d4f25a', side: '#4d8f12', earth: '#032317' },
  { word: 'TURN', sky: '#f9adc6', face: '#d81f34', side: '#a5122a', earth: '#38081a' }, { sky: '#f3f2ee', earth: '#f3f2ee' }];
const PAINT = [['#26272c', '#ff5a1f', 'Asphalt'], ['#d8290f', '#fff4e0', 'Chilli'], ['#f3ead8', '#ff5a1f', 'Cream'], ['#0f7a4c', '#ffc62e', 'Moss']];
const SL = .2; let OUT = 0, P, W = 1, H = 1, stops = [], mids = [], END = 0, keys = [], len = 0, thick = .35;

/* road height, summed from its slope once and read back from a table */
let tab, X0 = -16, DX = .02; const H_ = x => { const i = clamp((x - X0) / DX, 0, tab.length - 2), k = i | 0; return tab[k] + (tab[k + 1] - tab[k]) * (i - k) };
const lay = () => {
  P = W < H; thick = P ? .5 : .36; const gap = (P ? 4 : 7) * LOOP; stops = [0]; mids = [P ? .06 : .3];
  for (let i = 1; i < 5; i++) { stops[i] = stops[i - 1] + gap + (i > 1 ? LOOP : 0); mids[i] = stops[i] + (P ? .5 : .9) }
  END = stops[4] + gap + LOOP; const n = Math.ceil((END + 16 - X0) / DX); tab = new Float32Array(n); const [, a, b, c] = stops; let h = 0;
  const bump = (x, m, w, t) => { const u = (x - m) / w; return Math.abs(u) < 1 ? t * Math.cos(u * Math.PI / 2) ** 2 : 0 };
  for (let i = 0; i < n; i++) { const x = X0 + i * DX, s = .215 * (ss(c - 3.4, c - 1.6, x) - ss(c + 3.4, c + 5.2, x)); h += s * DX; tab[i] = h + bump(x, a + 1.75, .5, .2) + bump(x, a + 3.05, .5, .2) - .3 * (ss(b + .1, b + .7, x) - ss(b + 3.3, b + 3.9, x)) }
};

/* scroll, in screens, to: bike place, camera place, width of view, height of the road line, steering, seat view */
const plan = () => {
  // on tall screens the road line is placed so the kerb always ends above the words, whatever the screen's shape
  const a = W / H, far = P ? Math.max(4.75, 7.8 * a) : clamp(4.95 * a, 7.9, 11.6), near = P ? Math.max(2.75, 4.4 * a) : clamp(3.3 * a, 5.2, 7.4), mid = P ? far * .9 : far * .86, line = (vw, low = 0) => .7 - (thick + .1 + low) * a / vw, f = P ? line(far) : .73, g = P ? line(near) : .68, tab = Math.max(0, a - .5) * .7; keys = [];
  const k = (s, x, cx, vw, fr = f, st = 0) => keys.push([s, x, cx, vw, fr, st]);
  k(0, 0, mids[0], far); k(.22, 0, mids[0], far); const eye = [0, 1.0, P ? .95 : 1.1, -.35, .62], dip = i => P ? line(near, i === 2 ? .3 : i === 3 ? .2 + tab : 0) : i === 2 ? g - .07 : i === 3 ? H < 500 ? .58 : .63 : g, nr = i => near * (i === 3 && !P ? H < 500 ? 1.45 : 1.36 : 1);
  for (let i = 1; i < 5; i++) {
    const a = 1.15 + (i - 1) * 2, x = stops[i], e = x + (i < 4 ? LOOP : 0), px = stops[i - 1] + (i > 1 ? LOOP : 0);
    k(a - .5, px + (x - px) * .52, px + (x - px) * .52 + (P ? .5 : 1), mid); const ff = P ? line(far, i === 2 ? .3 : i === 3 ? .25 + tab : 0) : i === 3 ? H < 500 ? .61 : .66 : i === 2 ? .7 : f; k(a, x, mids[i], far, ff); k(a + .22, x, mids[i], far, ff);
    k(a + .62, x + (e - x) * .25, x + (e - x) * .25 + eye[i], nr(i), dip(i), i === 4 ? .55 : 0); k(a + 1.08, e, e + eye[i], nr(i), dip(i), i === 4 ? 1 : 0); if (i === 4) k(a + 1.22, e, e + eye[i] * .7, near * 1.1, g, 0)
  }
  const l = keys.at(-1)[0], x = stops[4]; k(l + .55, (x + END) / 2, (x + END) / 2 + (P ? .4 : 1), mid); const w = P ? Math.max(3.95, 5.8 * a) : clamp(4.15 * W / H, 6.6, 9), c = END + (P ? 0 : w * .215), q = P ? .455 : .8; k(l + 1.05, END, c, w, q); k(l + 1.5, END, c, w, q);
  len = l + 1.5;
  // where one colour hands over to the next: outside the view while the bike is standing still
  const h2 = far / 2, up = far / a * f, bs = [1, 2, 3, 4, 5].map(i => { const l = Math.max(mids[i - 1] + h2 + up * SL, i > 1 ? stops[i - 1] + LOOP + 1 + near / 2 + near / a * f * SL : 0), r = mids[i] - h2 - far / a * (1 - f) * SL; return i < 5 ? (l + r) / 2 : OUT }); earth.material.uniforms.uB.value = bs.map(b => b + H_(b) * SL); wall.base = bs;
  // smooth curve through the keys that never overshoots, so a pause is really a pause
  keys.m = keys.map((q, i) => q.map((_, c) => { if (!i || i === keys.length - 1) return 0; const a = keys[i - 1], b = keys[i + 1], d0 = (q[c] - a[c]) / (q[0] - a[0]), d1 = (b[c] - q[c]) / (b[0] - q[0]); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1) }));
  $('#road').style.height = `calc(${len + 1} * 100svh)`; $('#fit').style.top = `calc(${l + 1.12} * 100svh)`; fitAt = l + .9
};
let fitAt = 9; const at = s => { s = clamp(s, 0, len); let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < s) i++; const a = keys[i], b = keys[i + 1], h = b[0] - a[0], t = (s - a[0]) / h, t2 = t * t, t3 = t2 * t; return a.map((_, c) => (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * keys.m[i][c] + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * keys.m[i + 1][c]) };

/* ---------- the photos ---------- */
const N = TURN.length, M = 10, ride = [], turn = []; let hd = {}, dir;
const pic = async u => { const b = await (await fetch('assets/' + u + '.webp')).blob(); try { return await createImageBitmap(b, { premultiplyAlpha: 'premultiply' }) } catch { return await createImageBitmap(b) } };
const near = (list, i) => { for (let d = 0; d < list.length; d++) { const a = list[i - d], b = list[(i + d) % list.length]; if (a) return a; if (b) return b } };

/* ---------- the stage ---------- */
let rend, scene, cam, bike, saddle, seatPic, mat, tex, letters = [], sun, group, wall, earth, rain, drops, ok = true, cols;
const band = `uniform vec3 uC[6];uniform float uB[5];vec3 world(vec2 p){float x=p.x+p.y*.2;vec3 c=uC[0];for(int i=0;i<5;i++){float w=fwidth(x);c=mix(c,uC[i+1],smoothstep(-w,w,x-uB[i]));}return c;}`;
const flat = (key, shade) => new T.ShaderMaterial({ uniforms: { uC: { value: WORLD.map(w => { const h = parseInt(w[key].slice(1), 16); return new T.Vector3(h >> 16, h >> 8 & 255, h & 255).multiplyScalar(1 / 255) }) }, uB: { value: [0, 0, 0, 0, 0] }, uV: { value: new T.Vector4(0, 0, 1, 1) } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform vec4 uV;${band}void main(){vec3 c=world(w.xy);${shade}gl_FragColor=vec4(c,1.);}` });
const sign = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 256; g.font = "250px 'League Gothic'"; g.letterSpacing = '20px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(NAME, 522, 138); return c };
const make = () => {
  rend = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFShadowMap;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .5, 120); scene.add(new T.HemisphereLight('#ffffff', '#d9cfc6', 1.75)); sun = new T.DirectionalLight('#ffffff', 2.3); sun.castShadow = true; const m = W < 700 ? 1024 : 2048; sun.shadow.mapSize.set(m, m); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -4, near: 1, far: 30 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02; sun.shadow.radius = 3; scene.add(sun, sun.target);
  wall = new T.Mesh(new T.PlaneGeometry(1, 1), flat('sky', 'vec2 r=(w.xy-uV.xy)/uV.zw;float v=smoothstep(.02,.9,dot(r,r))*(1.-step(.88,min(c.r,min(c.g,c.b))));c=mix(c+.035,c*c*.78+c*.08,v*.9);')); wall.position.z = -8; scene.add(wall);
  const hx = h => { const n = parseInt(h.slice(1), 16); return new T.Vector3(n >> 16, n >> 8 & 255, n & 255).multiplyScalar(1 / 255) };
  const vert = 'varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', lay = map => { const t = new T.Texture(); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; if (map) { t.image = map; t.needsUpdate = true } return t };
  tex = lay(); const paint = { uP: { value: hx(PAINT[0][0]) }, uA: { value: hx(PAINT[0][1]) }, uW: { value: lay(sign()) } };
  // the frame is stored in blue and the accents in orange; both are swapped for the chosen paint, light and shade kept
  const skin = (t, size) => new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { t: { value: t }, ...paint }, vertexShader: vert, fragmentShader: `varying vec2 u;uniform sampler2D t,uW;uniform vec3 uP,uA;void main(){
vec4 c=texture2D(t,u,-.65);if(c.a<.004)discard;vec3 k=c.rgb/c.a;float b=clamp((k.b-max(k.r,k.g))/(k.b+.001)/.62,0.,1.),r=clamp((k.r-k.b)/(k.r+.001)/.75,0.,1.)*step(.25,k.r),h=k.b*2.;
k=mix(k,uP*clamp(.18+.82*h,0.,1.35)+clamp(h-1.08,0.,1.)*.38,b);k=mix(k,uA*clamp(k.r/.86,0.,1.15),r);
${size ? 'vec2 d=u*vec2(1344.,800.)-vec2(744.,350.),q=vec2(dot(d,vec2(.5145,-.8575))/172.,dot(d,vec2(.8575,.5145))/43.)+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)k=mix(k,uA*clamp(.55+.5*h,0.,1.05),texture2D(uW,q).a*b);' : ''}
gl_FragColor=vec4(k*c.a,c.a);}` });
  const cast = t => new T.ShaderMaterial({ uniforms: { t: { value: t } }, side: T.DoubleSide, vertexShader: 'varying vec2 u;varying vec2 z;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);z=gl_Position.zw;}', fragmentShader: `varying vec2 u;varying vec2 z;uniform sampler2D t;
const float S=255./256.;const vec3 F=vec3(16777216.,65536.,256.);const float s8=1./256.;vec4 pack(float v){vec4 r=vec4(fract(v*F),v);r.yzw-=r.xyz*s8;return r*(256./255.);}
void main(){if(texture2D(t,u).a<.42)discard;gl_FragColor=pack(.5*z.x/z.y+.5);}` });
  const card = (w, h, t, order, big) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), skin(t, big)); m.material.shadowSide = T.DoubleSide; m.customDepthMaterial = cast(t); m.castShadow = true; m.renderOrder = order; return m };
  bike = card(3.36, 2, tex, 3, true); bike.geometry.translate(0, .9825, 0); mat = bike.material; saddle = card(.66, .98, lay(seatPic), 2); bike.add(saddle); scene.add(bike)
};
const quads = () => { const p = [], n = [], c = []; return { add(a, b, d, e, nn, col) { p.push(...a, ...b, ...d, ...a, ...d, ...e); for (let i = 0; i < 6; i++) { n.push(...nn); c.push(...col) } }, geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g } } };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b] };
const build = () => {
  if (group) { scene.remove(group); group.traverse(o => o.geometry && o.geometry.dispose()) } group = new T.Group(); scene.add(group);
  const top = quads(), soil = quads(), B = .62, black = lin('#17171b'), white = lin('#f6f3ec'), tar = lin('#3a3a42'), snow = lin('#f3f2ee'), edge0 = lin('#dedcd5'), out = OUT = Math.round((END - (P ? 3.6 : 5.6)) / B) * B, zf = .55, zb = -2.3, x1 = END + 14, st = .05; let x = X0 + .5;
  while (x < x1) { // kerb blocks painted like every pavement in Cairo, tarmac behind them, earth underneath
    const edge = (Math.floor(x / B + 1e-4) + 1) * B, e = Math.min(x + st, edge), a = H_(x), b = H_(e), on = x > out - 1e-3, th = on ? .2 : thick, col = on ? edge0 : Math.floor((x + 1e-3) / B) & 1 ? white : black, s = (b - a) / (e - x), q = Math.hypot(s, 1), nn = [-s / q, 1 / q, 0];
    top.add([x, a - th, zf], [e, b - th, zf], [e, b, zf], [x, a, zf], [0, 0, 1], col); top.add([x, a, zf], [e, b, zf], [e, b, zf - .2], [x, a, zf - .2], nn, on ? snow : col); top.add([x, a, zf - .2], [e, b, zf - .2], [e, b, zb], [x, a, zb], nn, on ? snow : tar);
    soil.add([x, a - th - 30, zf - .02], [e, b - th - 30, zf - .02], [e, b - th, zf - .02], [x, a - th, zf - .02], [0, 0, 1], black); x = e
  }
  const road = new T.Mesh(top.geo(), new T.MeshLambertMaterial({ vertexColors: true })); road.receiveShadow = true; earth = new T.Mesh(soil.geo(), flat('earth', '')); group.add(road, earth);
  // every word is standing on the road behind the bike, one mesh per letter, hinged where it meets the ground
  const set = ABC[P ? 'tall' : 'wide'], SZ = P ? .0041 : .00335, DEEP = .8; letters = [];
  WORLD.forEach(({ word, face, side }, i) => {
    if (!word) return; const S = SZ * (i === 3 && !P ? .8 : 1), gap = P ? 24 : 70, total = [...word].reduce((s, c) => s + set[c][0] + gap, -gap), sx = P ? Math.min(4.7 / total, S) : Math.min(7.9 / total, S * 1.12), x = mids[i], g = new T.Group(), skin = [new T.MeshLambertMaterial({ color: face }), new T.MeshLambertMaterial({ color: side })]; let at = -total / 2;
    [...word].forEach((c, n) => {
      const [adv, ...rings] = set[c], [shape, ...holes] = rings.map((d, q) => { const s = q ? new T.Path() : new T.Shape(); for (const [, k, v] of d.matchAll(/([MLQ])([^MLQ]+)/g)) { const p = v.split(' ').map((z, j) => j % 2 ? z * S : (z - adv / 2) * sx); k === 'M' ? s.moveTo(...p) : k === 'L' ? s.lineTo(...p) : s.quadraticCurveTo(...p) } return s });
      shape.holes = holes; const m = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: DEEP, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -DEEP), skin); m.castShadow = m.receiveShadow = true; m.position.set((at + adv / 2) * sx, 0, -1.4); at += adv + gap; g.add(m); letters.push({ m, i, n })
    });
    g.position.set(x + (i === 3 ? .2 : 0), i === 2 ? H_(stops[2] - 1) - .12 : i === 1 ? H_(stops[1]) : H_(x), 0); if (i === 3) g.rotation.z = Math.atan((H_(x + 1) - H_(x - 1)) / 2); group.add(g)
  });
  // the puddle
  const wy = H_(stops[2] - 1) - .075, pool = new T.Shape(), pa = stops[2] + .29, pb = stops[2] + 3.71; pool.moveTo(pa, wy); for (let q = 0; q <= 40; q++) { const x = pa + (pb - pa) * q / 40; pool.lineTo(x, Math.min(wy, H_(x) + .004)) } pool.lineTo(pb, wy);
  const w = new T.Mesh(new T.ExtrudeGeometry(pool, { depth: 2.84, bevelEnabled: false }), new T.MeshLambertMaterial({ color: '#b9bcff', transparent: true, opacity: .6, depthWrite: false })); w.position.z = -2.3; w.renderOrder = 4; group.add(w);
  const one = new T.BoxGeometry(.016, .5, .016), rm = new T.MeshBasicMaterial({ color: '#dfe8ff', transparent: true, opacity: .75 }), n = P ? 90 : 170; rain = new T.InstancedMesh(one, rm, n); rain.frustumCulled = false; rain.seed = Array.from({ length: n }, () => [Math.random(), Math.random() * 8, Math.random() * 6 - 5.2, .8 + Math.random() * .5]); rain.renderOrder = 5; group.add(rain);
  drops = new T.InstancedMesh(new T.SphereGeometry(.035, 6, 5), new T.MeshBasicMaterial({ color: '#dcebff' }), 60); drops.frustumCulled = false; drops.renderOrder = 5; drops.list = Array.from({ length: 60 }, () => ({ l: 0 })); drops.k = 0; group.add(drops);
};

/* ---------- one picture ---------- */
let cur = -1, last = null, cx = 0, dirty = 2, paint = 0, seat = 0, seatTo = 0, mx = 0, mxTo = 0, inkNow = '', shown = null, idle = 0; const mtx = new T.Matrix4(), O = { w: 0, in: 0 };
const useTex = b => { if (b && b !== shown) { shown = b; if (tex.image && (tex.image.width !== b.width)) tex.dispose(); tex.image = b; tex.needsUpdate = true; return true } };
const draw = (now, dt) => {
  const q = at(cur), [, , c, vw, fr, steer] = q, x = q[1] - (P ? 3 : 4) * LOOP * O.in, y1 = H_(x - BASE), y2 = H_(x + BASE), rot = Math.atan2(y2 - y1, 2 * BASE), base = (y1 + y2) / 2;
  bike.position.set(x, base, 0); bike.rotation.z = rot;
  const lap = ((x / LOOP) % 1 + 1) % 1 * 180; let i = 0; for (let k = 1; k < N; k++) if (Math.abs(TURN[k] - lap) < Math.abs(TURN[i] - lap)) i = k; if (180 - lap < 2.6) i = 0;
  const j = Math.round(steer * (M - 1)); O.rest = !i && !j; useTex(j ? (j === M - 1 && hd.t) || near(turn, j) || ride[0] : (!i && hd.r) || near(ride, i));
  const cy = P || fr < .5 ? (H_(c - 1.2) + H_(c + 1.2) + base) / 3 : (H_(c - 2) + H_(c + 2) + base) / 3, t = Math.tan(15 * Math.PI / 180), d = vw / (2 * t * W / H), lift = .15 * d; cam.position.set(c + mx * vw * .035, cy + lift, d); const road = .5 + .5 * (lift / (d * t)); cam.setViewOffset(W, H, 0, (road - fr) * H, W, H); cam.lookAt(c + mx * vw * .035, cy + lift, -50);
  const vh = 2 * t * (d + 8); wall.scale.set(vh * W / H * 1.3, vh * 2, 1); wall.position.x = cam.position.x; wall.position.y = cam.position.y; const k = (d + 8) / d; wall.material.uniforms.uB.value = wall.base.map(b => cam.position.x + (b - cam.position.x) * k + cy * SL); wall.material.uniforms.uV.value.set(cam.position.x, cy + 1.9 - (k - 1) * lift, vw * k * .62, vw * H / W * k * .72);
  sun.position.set(x - 4.2, base + 7.5, 9.5); sun.target.position.set(x + .4, base + 1, -1);
  saddle.position.set(-.56 - seat * .2871 / 400, 1.3675 + seat * .9579 / 400, 0);
  for (const { m, i, n } of letters) { // letters lie flat on the ground and stand up one after the other as the bike gets there
    const t = still ? 1 : i ? clamp((cur - (1.15 + (i - 1) * 2 - .62 + n * .085)) / .44) : O.in ? clamp((now - O.t0 - 420 - n * 130) / 620) * (O.t0 ? 1 : 0) : 1, u = t - 1, p = t ? 1 + 2.3 * u ** 3 + 1.3 * u * u : 0;
    m.visible = t > 0; m.rotation.x = (p - 1) * 1.571; m.rotation.y = i === 4 ? -steer * .42 : 0; m.position.y = i === 1 ? .7 * Math.max(0, H_(x + BASE - n * .1) - H_(stops[1])) : 0
  }
  // weather
  const wet = clamp(1 - Math.abs(c - stops[2] - 1) / (P ? 6 : 8.5)); rain.visible = wet > 0; if (rain.visible) { const w2 = vw * 1.25, h2 = Math.max(9, vw * H / W); rain.seed.forEach((q, n) => { const lx = wall.base[1] + .8, rx = wall.base[2] - .8, px = lx + q[0] * (rx - lx); mtx.makeRotationZ(-.12); mtx.setPosition(px, cy + 8 - ((q[1] + (still ? 0 : now) * .0085 * q[3]) % 8.4), q[2]); rain.setMatrixAt(n, mtx) }); rain.instanceMatrix.needsUpdate = true }
  const v = dt ? (x - (O.x ?? x)) / dt * 1000 : 0; O.x = x; let live = false;
  for (const wx of [x - BASE, x + BASE]) if (wx > stops[2] + .4 && wx < stops[2] + 3.6 && Math.abs(v) > .25) for (let q = 0; q < 2; q++) { const p = drops.list[drops.k++ % 60]; Object.assign(p, { x: wx - .1 * Math.sign(v), y: H_(stops[2] - 1) - .06, z: .1 + Math.random() * .5, u: -Math.sign(v) * (.4 + Math.random() * 1.5), w: 1 + Math.random() * 1.5, l: 1 }) }
  drops.list.forEach((p, n) => { if (p.l > 0) { p.l -= dt / 620; p.w -= dt * .0075; p.x += p.u * dt / 1000; p.y += p.w * dt / 1000; live = true } const s = p.l > 0 ? .5 + p.l * .8 : 0; mtx.makeScale(s, s, s); mtx.setPosition(p.x || 0, p.y || 0, p.z || 0); drops.setMatrixAt(n, mtx) }); drops.instanceMatrix.needsUpdate = true;
  rend.render(scene, cam); O.busy = live || rain.visible;
  // words on the page, and the colour of the header
  let w = 0; for (let q = 1; q < 5; q++) if (cur > 1.15 + (q - 1) * 2 - .32) w = q; const e = w && w < 5 ? 1.15 + (w - 1) * 2 + 1.3 : .52; if (cur > fitAt) w = 5; const on = w === 5 || cur < e ? w : -1;
  if (on !== O.w) { O.w = on; $$('.cap').forEach((s, n) => { s.classList.toggle('on', n === on); s.inert = n !== on }); $('.stage').classList.toggle('fitting', on === 5) }
  const px = c, z = wall.base.filter(b => px > b).length, ink = WORLD[z].sky; if (ink !== inkNow) { inkNow = ink; $('meta[name=theme-color]').content = WORLD[z].sky }
  if (on === 5) { const s = H / (vw * H / W), g = $('.seat'); O.s = s; g.style.width = .6 * s + 'px'; g.style.transform = `translate(${W / 2 + (x - .59 - seat * .3 / 400 - cam.position.x) * s}px,${fr * H - (1.78 + seat / 400) * s}px) translate(-50%,-50%)` }
};
let prev = 0; const tick = now => {
  requestAnimationFrame(tick); const dt = Math.min(now - prev, 60); prev = now; if (!ok || !O.open && O.ready) return; const goal = clamp(scrollY / H, 0, len + 1);
  if (scrollY / H > len + 1.02) return;
  const d = Math.min(goal, len) - cur; if (Math.abs(d) > .0004) { cur += still ? d : d * (1 - Math.exp(-dt / 95)); dirty = 2 } const e = seatTo - seat; if (Math.abs(e) > .2) { seat += e * (1 - Math.exp(-dt / 70)); dirty = 2 } const m = mxTo - mx; if (O.in) { O.in = O.t0 ? Math.max(0, 1 - (now - O.t0) / 1700) ** 3 : 1; if (now - O.t0 > 1750 || cur > .5) O.in = 0; dirty = 2 } if (Math.abs(m) > .002) { mx += m * .08; dirty = 2 }
  if (dirty > 0 || O.busy) { draw(now, dt); dirty-- }
};
const size = () => { const w = cv.clientWidth, h = $('.stage').clientHeight, flip = P !== undefined && (w < h) !== P, first = P === undefined, small = !first && !flip && w === W && Math.abs(h - H) < 140; if (small && h === H) return; W = w; H = h; if (first || flip) { lay(); build() } plan(); rend.setPixelRatio(Math.min(devicePixelRatio || 1, W > 2200 ? 1.25 : 2)); rend.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = 2 };

/* ---------- paint, size, booking ---------- */
const range = $('#h'), kit = () => { const v = +range.value, z = v < 163 ? 'S' : v < 179 ? 'M' : 'L', inch = Math.round(v / 2.54); $('#hv').textContent = `${v} cm (${inch / 12 | 0}\u2032${inch % 12}\u2033)`; $('#sz').innerHTML = `Your frame <b>${z}</b>`; seatTo = (v - 170) * 3; $('#sum').textContent = `Kerb in ${PAINT[paint][2]}, size ${z}, saddle set for ${v} cm.`; return z };
range.addEventListener('input', kit); $$('[name=paint]').forEach(r => r.addEventListener('change', () => { paint = +r.value; const n = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255].map(q => q / 255) }; mat && (mat.uniforms.uP.value.set(...n(PAINT[paint][0])), mat.uniforms.uA.value.set(...n(PAINT[paint][1]))); dirty = 2; kit() }));
{ const g = $('.seat'); let y0, v0; g.addEventListener('pointerdown', e => { y0 = e.clientY; v0 = +range.value; g.setPointerCapture(e.pointerId); g.classList.add('held') }); g.addEventListener('pointermove', e => { if (y0 === undefined) return; range.value = v0 + (y0 - e.clientY) / O.s * 139; kit() }); for (const t of ['pointerup', 'pointercancel']) g.addEventListener(t, () => { y0 = undefined; g.classList.remove('held') }) }
$('#book form').addEventListener('submit', e => { e.preventDefault(); const f = e.target, n = f.n.value.trim(), m = f.m.value.trim(), er = $('.err'); er.textContent = !n ? 'Add your name first.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? 'That email looks incomplete. Check it and try again.' : ''; if (er.textContent) return (n ? f.m : f.n).focus(); $('.ok').textContent = `It\u2019s yours, ${n.split(' ')[0]}. We\u2019ll email you today to arrange delivery.`; f.classList.add('done') });
if (matchMedia('(hover:hover)').matches && !still) addEventListener('pointermove', e => { mxTo = e.clientX / innerWidth * 2 - 1 }, { passive: true });

/* ---------- open ---------- */
const PRE = window.PRE || {}, say = f => PRE.report && PRE.report(f);
(async () => {
  kit(); W = cv.clientWidth; H = $('.stage').clientHeight; dir = W * Math.min(devicePixelRatio || 1, 2) > 900 ? 'l/' : 's/'; const r = i => dir + 'r' + String(i).padStart(2, '0'), t = i => dir + 't' + String(i).padStart(2, '0'); let done = 0;
  const first = Array.from({ length: Math.ceil(N / 6) }, (_, i) => i * 6); P = undefined;
  try {
    const lg = document.fonts.load("40px 'League Gothic'"); seatPic = await pic('seat'); await lg; make(); await Promise.all(first.map(async i => { ride[i] = await pic(r(i)); say(++done / (first.length + 1)) })); size(); cur = clamp(scrollY / H, 0, len); if (cur < .1 && !still) O.in = 1; draw(0, 0); O.ready = true; say(1)
  } catch (e) { console.warn(e); ok = false; document.body.classList.add('flat'); $('#fit').remove(); $('.fit').id = 'fit'; say(1) }
  addEventListener('resize', () => ok && size()); new ResizeObserver(() => ok && size()).observe($('.stage')); requestAnimationFrame(tick);
  await (PRE.opened || Promise.resolve()); O.open = true; O.t0 = performance.now() + 150; dirty = 3; if (!ok) return;
  const rest = Array.from({ length: N }, (_, i) => i).filter(i => i % 6).sort((a, b) => a % 2 - b % 2 || a - b), get = async (l, i, u) => { l[i] = await pic(u); dirty = 2 };
  const jobs = [async () => { hd.r = await pic('r00-hd'); dirty = 2 }, ...rest.map(i => () => get(ride, i, r(i))), ...Array.from({ length: M }, (_, i) => () => get(turn, i, t(i))), async () => { hd.t = await pic('t09-hd') }]; const go = async () => { while (jobs.length) await jobs.shift()().catch(() => { }) }; go(); go(); go()
})();
