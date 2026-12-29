import * as T from '../shared/js/three.min.js';
const WORD = ["M132 -200Q89 -187 57.0 -147.0Q25 -107 25 -37Q25 -14 33.0 12.0Q41 38 57.0 62.5Q73 87 96 105Q80 121 64.5 139.0Q49 157 36.0 176.5Q23 196 13 214L79 342Q116 286 161.0 240.0Q206 194 249.0 167.0Q292 140 323 140H491L431 0H217Q205 0 188.0 -7.5Q171 -15 158.5 -30.5Q146 -46 146 -72Q146 -104 163.0 -123.5Q180 -143 207.0 -151.5Q234 -160 264.5 -161.0Q295 -162 323.5 -158.0Q352 -154 371 -147Q348 -174 306.0 -190.0Q264 -206 217.0 -208.5Q170 -211 132 -200Z", "M689 0V140H835V0ZM430 -150Q474 -162 502.5 -159.0Q531 -156 547.0 -142.0Q563 -128 569.0 -106.5Q575 -85 575 -60V309L715 340V-60Q715 -113 692.5 -146.5Q670 -180 634.0 -195.5Q598 -211 558.5 -210.0Q519 -209 484.5 -193.5Q450 -178 430 -150Z", "M890 50V409L1030 440V50ZM795 0V140H1070V0ZM975 0V140H1590Q1591 167 1573.5 183.5Q1556 200 1500 200H975V340H1500Q1574 340 1619.0 319.0Q1664 298 1687.5 263.0Q1711 228 1720.0 186.0Q1729 144 1729.5 101.5Q1730 59 1730 23Q1730 11 1720.0 6.0Q1710 1 1700.0 0.5Q1690 0 1690 0Z"];
const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), ar = (n, o) => n.toLocaleString('ar-EG', o);

/* ---------- the monument: the word itself, extruded ---------- */
const canvas = $('#scene'), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 400);
let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true }) } catch { document.querySelector('.stage').style.background = 'linear-gradient(#cfe0e6,#e9d6b4)' }
const sun = new T.DirectionalLight(0xffffff, 3), amb = new T.HemisphereLight(0xffffff, 0xe0c090, 1);
const S = 30 / 936, GROUND = -205;
{
  const grain = document.createElement('canvas'); grain.width = grain.height = 256; const g = grain.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const row = Math.floor(i / 1024) % 64 < 1 ? 26 : 0, v = 232 + Math.random() * 23 - row; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } g.putImageData(d, 0, 0);
  const tex = new T.CanvasTexture(grain); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1 / 230, 1 / 230); tex.colorSpace = T.SRGBColorSpace;
  const stone = new T.MeshStandardMaterial({ color: 0xf0dcb8, roughness: .95, map: tex }), group = new T.Group();
  const svg = new T.SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${WORD.map(p => `<path d="${p}"/>`).join('')}</svg>`);
  const depth = [300, 420, 360];
  svg.paths.forEach((p, i) => p.toShapes(true).forEach(s => { const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: depth[i], bevelEnabled: false, curveSegments: 20 }), stone); m.position.z = -depth[i] / 2; m.castShadow = m.receiveShadow = true; group.add(m) }));
  group.scale.setScalar(S); group.position.set(-468 * S, -GROUND * S, 0); scene.add(group);
  const floor = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshStandardMaterial({ color: 0xe6cfa6, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  /* low terraces and people for scale */
  const slab = (w, h, dd, x, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, dd), stone); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m) };
  for (let i = 0; i < 5; i++) slab(9 - i * .0, .35 * (5 - i), .9, -22, 6 + i * .9); slab(14, .5, 3, 20, 13); slab(1.2, 8, 1.2, 25, -7);
  const man = new T.InstancedMesh(new T.CapsuleGeometry(.17, .75, 4, 8), new T.MeshStandardMaterial({ color: 0x4b4673 }), 26), mt = new T.Matrix4();
  const at = [[-3, 9], [-2.4, 9.3], [4, 12], [9, 7.5], [9.6, 7.8], [10.1, 7.3], [15, 11], [-9, 13], [-14, 8], [-13.5, 8.4], [1, 16], [6, 19], [-6, 20], [18, 17], [-19, 14], [22, 6], [-11, 18], [12, 15], [-1, 22], [2, 7.2], [-7, 7.5], [16, 21], [-16, 19], [7, 23], [-24, 12], [27, 11]];
  at.forEach(([x, z], i) => { mt.makeTranslation(x, .55, z); man.setMatrixAt(i, mt) }); man.castShadow = true; scene.add(man);
}
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 40, bottom: -40, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
scene.add(sun, amb, sun.target); scene.fog = new T.Fog(0xcfe0e6, 90, 240); scene.background = new T.Color();
if (gl) { gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }

const key = [[6.3, '#f3b9a6', '#ff9d6b', 1.6, .9], [8, '#d3e1e2', '#ffdcae', 3, 1.05], [12, '#bfd9e2', '#fff6e4', 3.6, 1.2], [15.5, '#d3dedb', '#ffe3ad', 3.4, 1.15], [17, '#f4bd93', '#ffa45c', 3, 1.05], [17.9, '#5a4f86', '#ff6f4a', 1.1, .75]];
const c1 = new T.Color(), c2 = new T.Color(), st = { t: 8.6, view: 0 }, out = $('#hour'), range = $('#time'); let dirty = true, user = false, seen = true, cap = 1.5, slow = 0, lastDraw = 0;
function setTime(t) {
  st.t = t; let i = key.findIndex(k => k[0] >= t); i = Math.max(1, i < 0 ? key.length - 1 : i); const a = key[i - 1], b = key[i], f = gsap.utils.clamp(0, 1, (t - a[0]) / (b[0] - a[0]));
  scene.background.copy(c1.set(a[1]).lerp(c2.set(b[1]), f)); scene.fog.color.copy(scene.background); sun.color.copy(c1.set(a[2]).lerp(c2.set(b[2]), f)); sun.intensity = a[3] + (b[3] - a[3]) * f; amb.intensity = a[4] + (b[4] - a[4]) * f; amb.color.copy(scene.background);
  const h = (t - 6) / 12 * Math.PI, el = Math.sin(h) * 1.05 + .05; sun.position.set(-Math.cos(h) * 90, Math.sin(el) * 80 + 3, 52 * Math.sin(h) + 26);
  const H = Math.floor(t), m = Math.floor((t % 1) * 12) * 5, name = H < 10 ? 'الصبح' : H < 15 ? 'الضهر' : H < 17 ? 'العصر' : 'المغرب';
  out.textContent = `${ar(H > 12 ? H - 12 : H)}:${ar(m, { minimumIntegerDigits: 2 })} ${name}`; range.value = t; range.setAttribute('aria-valuetext', out.textContent);
  document.documentElement.style.setProperty('--ui', t > 17.45 ? '#fff3df' : '#2c2340'); dirty = true;
}
const views = [[[-2, 4.4, 88], [19, 14.5, 0]], [[-30, 20, 66], [16, 11, 0]], [[14, 92, 48], [19, 0, -3]]];
function frame() {
  if (!gl || !dirty || !seen) return; dirty = false; const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio, cap);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { gl.setPixelRatio(dpr); gl.setSize(w, h, false) }
  const v = gsap.utils.clamp(0, 1.999, st.view), i = Math.floor(v), f = v - i, mix = (a, b) => a.map((x, k) => x + (b[k] - x) * f), p = mix(views[i][0], views[i + 1][0]), l = mix(views[i][1], views[i + 1][1]);
  const asp = w / h, tall = asp < 1.1, short = !tall && h < 520, back = tall ? Math.min(3.3, 1.5 / asp) : short ? 1.25 : Math.max(1, 1.7 / asp); if (tall) { l[0] = 5 + 3.2 * Math.max(0, 1 - v); p[0] -= 13.5 - 3.2 * Math.max(0, 1 - v); l[1] -= 3 } if (short) { l[0] += 6; p[0] += 6 } scene.fog.near = 90 * back; scene.fog.far = 260 * back; cam.aspect = asp; cam.fov = 30; cam.position.set(l[0] + (p[0] - l[0]) * back, Math.max(3.4, l[1] + (p[1] - l[1]) * (i ? back : 1)), l[2] + (p[2] - l[2]) * back); cam.lookAt(...l); cam.updateProjectionMatrix(); gl.render(scene, cam);
  /* on a slow machine, trade a little sharpness for a smooth scroll */
  const now = performance.now(); if (now - lastDraw < 250) slow = now - lastDraw > 30 ? slow + 1 : Math.max(0, slow - 1); lastDraw = now;
  if (slow > 8 && cap > .8) { slow = 0; cap = cap > 1 ? 1 : .75; sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; dirty = true }
}
new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(canvas); gsap.ticker.add(frame); addEventListener('resize', () => dirty = true);
range.addEventListener('input', () => { user = true; setTime(+range.value) });
setTime(calm ? 9 : 6.3); if (!calm) gsap.to({ t: 6.3 }, { t: 9, duration: 3.2, ease: 'power2.inOut', onUpdate() { if (!user && scrollY < 20) setTime(this.targets()[0].t) } });

if (!calm) { const l = new Lenis(); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); l.scrollTo(a.hash) })) }
gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: '.monument', start: 'top top', end: 'bottom bottom', scrub: calm ? true : .8, onUpdate: s => { if (s.progress > .01 && !user) setTime(9 + s.progress * 7.2) } } })
  .to(st, { view: 1, duration: 1, onUpdate: () => dirty = true }).to('.c1', { autoAlpha: 0, duration: .2 }, .15).fromTo('.c2', { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, .7)
  .to('.c2', { autoAlpha: 0, duration: .2 }, 1.25).to(st, { view: 1.999, duration: 1, onUpdate: () => dirty = true }, 1.2).fromTo('.c3', { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, 2).to({}, { duration: .3 });

/* ---------- walk through the work sideways, RTL ---------- */
if (!calm) { const tr = $('.track'), dist = () => tr.scrollWidth - innerWidth; gsap.to(tr, { x: dist, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } }) }

/* ---------- section drawing: real noon angles for Cairo, 30 N ---------- */
const svg = $('#section'), FL = 540, WX = 330, TOPW = 200, OV = 100, NS = 'http://www.w3.org/2000/svg';
svg.innerHTML = `<defs><clipPath id="room"><rect x="${WX}" y="180" width="500" height="${FL - 180}"/></clipPath></defs>
<circle id="disc" r="30" fill="#ffc857"/><g clip-path="url(#room)"><polygon id="patch" fill="#ffc857" opacity=".55"/></g><g id="rays" stroke="#ffc857" stroke-width="3"/>
<g fill="#f6ead2"><rect x="${WX - OV}" y="180" width="${OV + 520}" height="20"/><rect x="${WX + 500}" y="180" width="20" height="${FL - 160}"/><rect x="0" y="${FL}" width="900" height="20"/><rect x="${WX - 4}" y="${TOPW}" width="8" height="${FL - TOPW}" opacity=".35"/></g>
<g fill="none" stroke="#f6ead2" stroke-width="5" stroke-linecap="round"><path d="M640 540v-60h90v60M640 480v-70"/><circle cx="600" cy="392" r="20"/><path d="M604 414q14 40 26 66h50v60"/></g>`;
const sunState = { a: 83.4 };
function drawSun() {
  const t = Math.tan(sunState.a * Math.PI / 180), ex = WX - OV, hitX = ex + (FL - 200) / t;      // ray that just clears the canopy edge
  const yWall = 200 + OV * t; const L = 640, dx = Math.cos(sunState.a * Math.PI / 180), dy = Math.sin(sunState.a * Math.PI / 180);
  svg.querySelector('#disc').setAttribute('transform', `translate(${ex - dx * 360 - 6} ${200 - dy * 150 - 60 + (1 - dy) * 60})`);
  svg.querySelector('#patch').setAttribute('points', yWall < FL ? `${WX},${yWall} ${hitX},${FL} ${WX},${FL}` : '');
  svg.querySelector('#rays').innerHTML = [0, -46, -92, -138].map(o => { const x = ex + o, end = Math.min(L, (FL - 200) / dy); return `<line x1="${x - dx * 150}" y1="${200 - dy * 150}" x2="${x + dx * end}" y2="${200 + dy * end}"/>` }).join('');
  const deep = Math.max(0, hitX - WX) / 113;                                                       // 340 units = 3 m of room height
  $('#verdict').textContent = deep < .05 ? 'الشمس بتقف عند العتبة. الأوضة كلها ضل.' : `الشمس داخلة ${ar(deep, { maximumFractionDigits: 1 })} متر جوه الأوضة${deep > 2 ? '، وبتدفي مكان القعدة' : ''}.`;
}
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b)); gsap.to(sunState, { a: +b.dataset.a, duration: calm ? 0 : 1.1, ease: 'power2.inOut', onUpdate: drawSun, onComplete: drawSun }) }));
drawSun();
