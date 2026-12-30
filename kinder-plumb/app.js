import * as T from '../shared/js/three.plus.min.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const smooth = !calm && window.Lenis && matchMedia('(pointer:fine)').matches ? new Lenis({ lerp: .12 }) : null, clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.hash); e.preventDefault(); smooth ? smooth.scrollTo(t, { duration: 1.3 }) : t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); t.tabIndex = -1; t.focus({ preventScroll: true }) }));
const COL = { coral: '#ff6a48', white: '#fbfaf5', sky: '#9ed6ff', butter: '#ffd34a', ink: '#0b2a1d' }, INK = '#0b2a1d', H = 10, FOV = 26, WALL = -2.4, TAU = Math.PI * 2;

/* five pieces of sheet metal, each hung from its top edge: x -.5..5, y -1..0 */
const SHAPES = [
  s => { s.moveTo(-.06, 0); s.bezierCurveTo(.3, -.02, .52, -.3, .5, -.62); s.bezierCurveTo(.48, -.9, .2, -1.02, -.08, -1); s.bezierCurveTo(-.36, -.98, -.54, -.74, -.5, -.5); s.bezierCurveTo(-.46, -.24, -.3, -.02, -.06, 0) },
  s => { s.absellipse(0, -.5, .5, .5, 0, TAU) },
  s => { s.moveTo(0, 0); s.bezierCurveTo(.12, 0, .5, -.5, .5, -.78); s.bezierCurveTo(.5, -1.04, .28, -1, 0, -1); s.bezierCurveTo(-.28, -1, -.5, -1.04, -.5, -.78); s.bezierCurveTo(-.5, -.5, -.12, 0, 0, 0) },
  s => { s.moveTo(-.42, -.02); s.bezierCurveTo(-.2, .03, .36, -.02, .46, -.1); s.bezierCurveTo(.56, -.24, .46, -.8, .38, -.93); s.bezierCurveTo(.3, -1.03, -.34, -1.02, -.44, -.92); s.bezierCurveTo(-.54, -.8, -.52, -.12, -.42, -.02) },
  s => { s.moveTo(0, 0); s.bezierCurveTo(.3, 0, .5, -.18, .5, -.5); s.bezierCurveTo(.5, -.72, .44, -.98, .3, -1); s.bezierCurveTo(.14, -1.02, .16, -.78, 0, -.78); s.bezierCurveTo(-.16, -.78, -.14, -1.02, -.3, -1); s.bezierCurveTo(-.44, -.98, -.5, -.72, -.5, -.5); s.bezierCurveTo(-.5, -.18, -.3, 0, 0, 0) }];
const ASPECT = [1.02, 1, .98, .86, 1.12], TXTY = [.56, .5, .72, .5, .42];

const cv = $('#wall'); let R;
try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }) } catch { root.classList.add('flat') }
const PR = f => window.PRE && PRE.report && PRE.report(f);
if (!R) PR(1);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 1, 60), D = H / 2 / Math.tan(FOV * Math.PI / 360); cam.position.z = D;
const sun = new T.DirectionalLight('#fff', 2.5), rig = new T.Group(); let W = 0, VH = 0, ppu = 1, dpr = 1, tall = false, hook;
const metal = {}, wireM = new T.MeshStandardMaterial({ color: INK, roughness: .5 }), tiers = [], day = [];
const mat = c => metal[c] ||= new T.MeshStandardMaterial({ color: COL[c], roughness: .5 });

function setup() {
  R.setClearColor('#1c7a4f'); R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap;
  scene.add(new T.HemisphereLight('#ffffff', '#9fd8b8', 1.35), rig); rig.add(sun, sun.target); sun.position.set(-6.5, 8, 11); sun.target.position.set(.4, -.4, WALL);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.blurSamples = 10; sun.shadow.bias = -.0004; sun.shadow.intensity = .62; const c = sun.shadow.camera; c.near = 2; c.far = 32;
  const n = 256, k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); let q = 5; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { g.fillStyle = r() > .5 ? 'rgba(0,40,20,.05)' : 'rgba(255,255,255,.35)'; g.fillRect(r() * n, r() * n, 1 + r() * 1.6, 1 + r() * 1.6) }
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(26, 98);
  const wall = new T.Mesh(new T.PlaneGeometry(80, 300), new T.MeshStandardMaterial({ color: '#1a794c', map: t, roughness: 1 })); wall.position.set(0, -130, WALL); wall.receiveShadow = true; scene.add(wall);
}
const cylinder = new T.CylinderGeometry(1, 1, 1, 6);
const cyl = () => { const m = new T.Mesh(cylinder, wireM); m.castShadow = true; scene.add(m); return m };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), up = V(0, 1, 0), tmp = V();
const span = (m, a, b, r) => { tmp.subVectors(b, a); const l = tmp.length() || .001; m.position.addVectors(a, b).multiplyScalar(.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(up, tmp.divideScalar(l)) };

/* paint a word on the metal */
function paint(t, word) {
  const px = 640, k = t.cv ||= document.createElement('canvas'), a = t.lw / t.lh; k.width = px * Math.min(a, 1); k.height = k.width / a; const g = k.getContext('2d'); g.fillStyle = COL[t.c]; g.fillRect(0, 0, k.width, k.height); if (word) { let f = k.width * .3; g.font = `600 ${f}px Jost`; f *= Math.min(1, k.width * .72 / g.measureText(word).width); g.font = `600 ${f}px Jost`; g.fillStyle = t.c === 'ink' ? '#fff' : INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, k.width / 2, k.height * (TXTY[t.s] + .01)) }
  if (!t.map || t.mw !== k.width || t.mh !== k.height) { t.map && t.map.dispose(); t.map = new T.CanvasTexture(k); t.map.colorSpace = T.SRGBColorSpace; t.map.anisotropy = 4; t.mw = k.width; t.mh = k.height } t.map.repeat.set(1 / t.lw, 1 / t.lh); t.map.offset.set(.5, 1); t.map.needsUpdate = true; t.face.map = t.map; t.face.color.set('#fff'); t.face.needsUpdate = true;
}
function make(el) { const t = { el, role: el.dataset.role, c: el.dataset.c, s: +el.dataset.s, word: el.dataset.t || '', th: 0, dth: 0, ya: 0, dx: 0, vx: 0, sw: 0, dsw: 0, st: 'on', size: 1, sizeT: 1, bias: 0, ph: tiers.length * 1.7, arm: new T.Group(), leaf: new T.Group(), P: V(), E: V(), A: V(), rest: V(), pos: V(), vel: V(), spin: 0 }; t.wire = cyl(); t.hang = cyl(); t.face = t.word || t.role === 'cost' ? new T.MeshStandardMaterial({ color: COL[t.c], roughness: .5 }) : mat(t.c); scene.add(t.arm, t.leaf); tiers.push(t); return t }
function shapeUp(t) {
  t.arm.clear(); t.leaf.clear(); t.tube && t.tube.dispose(); t.geo && t.geo.dispose();
  const r = t.r, c = new T.CatmullRomCurve3([V(t.sd * t.a, -t.a * .1), V(t.sd * t.a * .5, -t.a * .012), V(0, 0), V(-t.sd * t.b, -t.b * .16)]); t.tube = new T.TubeGeometry(c, 28, r * 1.5, 6); const m = new T.Mesh(t.tube, wireM); m.castShadow = true; t.arm.add(m);
  for (const p of [V(t.sd * t.a, -t.a * .1), V(0, 0), V(-t.sd * t.b, -t.b * .16)]) { const o = new T.Mesh(new T.TorusGeometry(r * 4, r * 1.3, 6, 14), wireM); o.position.copy(p); t.arm.add(o) }
  const s = new T.Shape(); SHAPES[t.s](s); const pts = s.getPoints(26).map(p => new T.Vector2(p.x * t.lw, p.y * t.lh)); t.geo = new T.ExtrudeGeometry(new T.Shape(pts), { depth: .05, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelOffset: -.018, bevelSegments: 2, curveSegments: 1 }); t.mesh = new T.Mesh(t.geo, [t.face, mat(t.c)]); t.mesh.castShadow = true; t.mesh.userData.t = t; t.leaf.add(t.mesh); if (t.word || t.role === 'cost') paint(t, t.word);
}
function layout() {
  if (!R) return; W = root.clientWidth; VH = cv.clientHeight; ppu = VH / H; R.setPixelRatio(dpr); R.setSize(W, VH, false); cam.aspect = W / VH; cam.updateProjectionMatrix(); tall = getComputedStyle(hero).display === 'block'; const hw = H / 2 * cam.aspect, c = sun.shadow.camera; c.left = -hw - 2.2; c.right = hw + 2; c.top = 7.6; c.bottom = -7; c.updateProjectionMatrix();
  const sy = scrollY; let prev = null;
  for (const t of tiers) {
    const b = t.el.getBoundingClientRect(), q = t.el.parentElement.getBoundingClientRect(), cs = getComputedStyle(t.el), g = k => parseFloat(cs.getPropertyValue(k)), X = x => (x - W / 2) / ppu, sd = g('--s'), px = X(q.left + q.width * g('--p') / 100), cx = X(b.left + b.width / 2);
    t.sd = sd; t.a = Math.max(Math.abs(cx - px), .2); t.b = q.width * g('--b') / 100 / ppu; t.r = Math.max(.0105, 1.25 / ppu); t.lim = tall ? Math.min(1, 2 / t.a) : 1; const gap = .22, bw = b.width / ppu, bh = b.height / ppu - gap; const as = ASPECT[t.s]; t.lw = Math.min(bw, bh * as); t.lh = t.lw / as; t.gap = gap;
    t.rest.set(px, -(b.top + sy) / ppu, 0); t.restE = V(px - sd * t.b, t.rest.y - t.b * .16, 0); shapeUp(t); prev = t
  }
}
const noise = (t, p) => Math.sin(t * .43 + p) * .6 + Math.sin(t * .27 + p * 2.3) * .4;
let wind = 0, mx = 0;
function sim(dt, now) {
  const out = tiers.findIndex(t => t.st !== 'on'); wind *= Math.exp(-dt * 1.4);
  tiers.forEach((t, i) => {
    const up1 = tiers[i - 1]; let want = calm ? 0 : noise(now, t.ph) * .022 + t.bias;
    if (calm) want = t.bias; if (t.st !== 'on') want += t.sd * (t.role === 'hero' ? .34 : .52);
    for (let j = 1; j < 5; j++) { const l = tiers[i + j]; if (l && l.st !== 'on') { want += -t.sd * .17 / j; break } }
    if (t.st === 'pull') want = t.pull;
    t.dth += ((want - t.th) * 26 - t.dth * (t.st === 'pull' ? 9 : 2.1)) * dt; t.th += t.dth * dt;
    const yw = calm ? .12 * t.sd : noise(now * .8, t.ph * 1.3) * .3 + wind * .5; t.ya += (yw - t.ya) * Math.min(dt * 1.6, 1);
    const pass = t.role === 'hero' ? 1 : .22, ox = up1 ? (up1.E.x - up1.restE.x) * pass : 0, oy = up1 ? (up1.E.y - up1.restE.y) * pass : 0; t.vx += ((ox - t.dx) * 14 - t.vx * 1.7) * dt; t.dx += t.vx * dt;
    t.P.set(t.rest.x + t.dx, t.rest.y + oy, 0); t.arm.position.copy(t.P); t.arm.rotation.set(0, t.ya, t.th, 'YXZ');
    t.arm.updateMatrixWorld(); t.A.set(t.sd * t.a, -t.a * .1, 0).applyMatrix4(t.arm.matrixWorld); t.E.set(-t.sd * t.b, -t.b * .16, 0).applyMatrix4(t.arm.matrixWorld);
    const r = t.r; if (up1) span(t.wire, up1.E, t.P, r); else { const y = tall ? t.rest.y + .55 : .5; span(t.wire, tmp2.set(t.rest.x, y, 0), t.P, r); hook.visible = tall; hook.position.set(t.rest.x, y, WALL / 2) }
    const ax = (t.A.x - (t.lx ?? t.A.x)) / Math.max(dt, .001); t.lx = t.A.x; t.dsw += (-t.sw * 30 - t.dsw * 1.8 - clamp(ax, -6, 6) * 1.1) * dt; t.sw += t.dsw * dt; t.size += (t.sizeT - t.size) * Math.min(dt * 5, 1);
    const L = t.leaf, home = tmp3.set(t.A.x + Math.sin(t.sw) * t.gap, t.A.y - Math.cos(t.sw) * t.gap, t.A.z);
    if (t.st === 'on' || t.st === 'pull') { L.position.copy(home); L.rotation.set(0, t.ya * .9 + (calm ? 0 : noise(now * 1.1, t.ph + 4) * .16), t.sw); L.scale.setScalar(t.size); L.visible = true }
    else if (t.st === 'held') { t.vel.set((hand.x - L.position.x) * 14, (hand.y - L.position.y) * 14, (.9 - L.position.z) * 8); L.position.addScaledVector(t.vel, dt); L.rotation.z += (-t.vel.x * .03 - L.rotation.z) * Math.min(dt * 8, 1) }
    else if (t.st === 'fall') { t.vel.y -= 26 * dt; L.position.addScaledVector(t.vel, dt); L.rotation.z += t.spin * dt; L.rotation.y += t.spin * .7 * dt; if (L.position.y < cam.position.y - 11) { t.st = 'off'; L.visible = false } }
    else if (t.st === 'back') { t.k = Math.min(t.k + dt * 1.5, 1); const e = 1 - Math.pow(1 - t.k, 3); L.visible = true; L.position.set(home.x, home.y - (1 - e) * 9, (1 - e) * .8); L.rotation.set(0, 0, (1 - e) * .6); if (t.k === 1) { t.st = 'on'; t.dth -= t.sd * 1.6 } }
    const hung = t.st === 'on' || t.st === 'pull'; t.hang.visible = hung; if (hung) span(t.hang, t.A, home, r);
  });
}
const tmp2 = V(), tmp3 = V(), hand = V(), ray = new T.Raycaster(), ndc = new T.Vector2();
/* where the pointer is on the plane of the mobile */
const at = e => { ndc.set(e.clientX / W * 2 - 1, 1 - e.clientY / VH * 2); ray.setFromCamera(ndc, cam); const k = -ray.ray.origin.z / ray.ray.direction.z; return tmp2.copy(ray.ray.origin).addScaledVector(ray.ray.direction, k) };
const hit = e => { if (!R || e.target.closest && e.target.closest('a,button,input,label,h1,h2,p')) return null; at(e); const h = ray.intersectObjects(tiers.filter(t => t.mesh && t.st === 'on' && (t.role === 'hero' || t.role === 'sv')).map(t => t.mesh), false)[0]; return h ? h.object.userData.t : null };

const LOSS = ['That was hiring. A desk stays empty, and the people beside it do two jobs.', 'That was pay. Two people have just compared payslips.', 'That was managers. Nobody knows who to ask, so they ask you.', 'That was the handbook. Every day off is now a debate.', 'That was goodbyes. It has been dragging on since spring, and everyone is watching.'], say = $('#fell'), back = $('#back'), hero = $('#top');
function told(t) { if (t.role === 'hero') { const off = tiers.filter(x => x.role === 'hero' && !['on', 'pull', 'back'].includes(x.st)); say.textContent = off.length ? off.length > 2 ? 'Now nothing is straight, and it only took ' + (off.length === 5 ? 'five' : off.length === 4 ? 'four' : 'three') + '.' : LOSS[t.s] : 'Pull a piece off. See what moves.'; back.textContent = off.length > 1 ? 'Put them back' : 'Put it back'; back.hidden = !off.length } else { const s = t.el.parentElement, g = !['on', 'pull', 'back'].includes(t.st); s.classList.toggle('gone', g); $('.take', s).textContent = g ? 'Put it back' : 'Take it away' } }
function drop(t, v) { if (t.st === 'off' || t.st === 'fall') return; t.st = 'fall'; v ? t.vel.copy(v).clampLength(0, 14) : t.vel.set(t.sd * 1.2, 1.5, 1.2); t.spin = t.sd * -2.2; t.dth += t.sd * 2.4; told(t) }
function hang(t) { if (t.st === 'on') return; t.st = 'back'; t.k = 0; t.vel.set(0, 0, 0); told(t) }
back.onclick = () => tiers.filter(t => t.role === 'hero' && t.st !== 'on').forEach((t, i) => setTimeout(hang, i * 160, t));
$$('.take').forEach(b => b.onclick = () => { const s = b.closest('section'), t = tiers.find(t => t.el.parentElement === s); if (!t) return s.classList.toggle('gone'); t.st === 'on' ? drop(t) : hang(t) });
let held = null, from = null, over = null, by = '';
addEventListener('pointermove', e => { if (!R) return; const dx = clamp((e.movementX || 0) / 40, -1, 1); if (e.pointerType === 'mouse') { wind = clamp(wind + dx * .14, -1.2, 1.2); if (held) { hand.copy(at(e)); const d = tmp3.subVectors(hand, from); if (held.st === 'pull') { held.pull = clamp(d.y / held.a, -.6, .5) * held.sd; if (d.length() > .75) { held.st = 'held'; held.leaf.position.z = .1; held.dth += held.sd * 2.4; told(held) } } } else { const t = hit(e); if (t !== over) { over = t; document.body.classList.toggle('hot', !!t) } } } });
addEventListener('pointerdown', e => { by = e.pointerType; if (e.pointerType !== 'mouse' || e.button) return; const t = hit(e); if (t) { e.preventDefault(); held = t; t.st = 'pull'; t.pull = 0; from = at(e).clone(); hand.copy(from); t.grab = performance.now(); document.body.classList.add('held') } });
const free = () => { if (!held) return; const t = held; held = null; document.body.classList.remove('held', 'hot'); over = null; if (t.st === 'pull') { t.st = 'on'; drop(t) } else drop(t, t.vel) };
addEventListener('pointerup', free); addEventListener('pointercancel', free); addEventListener('blur', free);
addEventListener('click', e => { if (by === 'mouse') return; const t = hit(e); t && drop(t) });

/* what leaving weighs */
const sum = $('#sum'), usd = n => '$' + Math.round(n).toLocaleString('en-US'), short = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(1).replace('.0', '') + 'm' : '$' + Math.round(n / 1e3) + 'k';
function weigh() { const f = sum.elements, n = +f.n.value; f.l.max = Math.round(n * .6); const l = Math.min(+f.l.value, n), s = +f.s.value, c = l * s / 2, o = $$('output', sum); o[0].textContent = n; o[1].textContent = l; o[2].textContent = usd(s); $('#says').textContent = l ? `${usd(c)} last year. Keep ${l < 3 ? 'one' : 'a third'} of them and you save ${usd(l < 3 ? s / 2 : Math.round(l / 3) * s / 2)}.` : 'Nobody left. Call us anyway, we would like to know how.'; const t = tiers.find(t => t.role === 'cost'); if (t && t.mesh) { t.sizeT = .42 + .58 * clamp(Math.sqrt(c / 9e5)); t.bias = -t.sd * t.lim * (.34 * clamp(c / 7e5) - .1); const w = c ? short(c) : '$0'; if (w !== t.word) { t.word = w; paint(t, w) } } }
sum.oninput = weigh;

/* booking: each answer hangs one more weight until the arm is level */
const book = $('#book'), err = $('.err', book), beads = [];
function level(done) { const f = book.elements, n = done ? 4 : [f.what.value, f.name.value.trim(), /^\S+@\S+\.\S+$/.test(f.email.value.trim()), f.day.value].filter(Boolean).length, t = tiers.find(t => t.role === 'call'); if (t) t.bias = -t.sd * .3 * (t.lim || 1) * (1 - n / 4); beads.forEach((b, i) => b.want = i < n ? 1 : 0) }
book.oninput = () => { err.textContent = ''; level() };
book.onsubmit = e => { e.preventDefault(); const f = book.elements, n = f.name.value.trim(), m = f.email.value.trim(); const bad = !f.what.value ? ['Pick one of the six. “Not sure” is a fine answer.', f.what[0]] : !n ? ['Tell us who to ask for.', f.name] : !/^\S+@\S+\.\S+$/.test(m) ? ['Check the email address, something is missing.', f.email] : !f.day.value ? ['Pick a day for the call.', f.day[0]] : null; if (bad) { err.textContent = bad[0]; return bad[1].focus() } const ok = $('#ok'); $('p', ok).textContent = `Thank you, ${n.split(' ')[0]}. One of us will call on ${f.day.value}${f.what.value === 'Not sure' ? '' : ' about ' + f.what.value.toLowerCase()}, and we have sent the time to ${m}.`; $('#call .tx>h2').hidden = book.hidden = true; ok.hidden = false; level(true); ok.focus({ preventScroll: true }) };

/* run */
const scrolled = () => root.classList.toggle('down', scrollY > 60); addEventListener('scroll', scrolled, { passive: true }); scrolled();
if (R) {
  setup(); hook = new T.Mesh(new T.CylinderGeometry(.055, .055, -WALL, 14), wireM); hook.rotation.x = Math.PI / 2; hook.castShadow = true; scene.add(hook); $$('.peg').forEach(make); for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.CylinderGeometry(.2 + i * .035, .2 + i * .035, .07, 32), mat(['coral', 'sky', 'white', 'ink'][i])); m.rotation.x = Math.PI / 2; m.castShadow = true; const g = new T.Group(); g.add(m); scene.add(g); beads.push({ g, k: 0, want: 0, w: cyl() }) }
  let last = 0, acc = 0, frames = 0, slow = 0, lw = innerWidth, rt;
  const frame = ms => {
    requestAnimationFrame(frame); smooth && smooth.raf(ms); if (document.hidden) return; const raw = Math.min((ms - last) / 1000, .25); last = ms; let left = Math.min(raw, .1); while (left > 0) { const d = Math.min(left, 1 / 60); sim(d, ms / 1000); left -= d }
    cam.position.y = -(scrollY + VH / 2) / ppu; rig.position.y = cam.position.y; const L = tiers[tiers.length - 1]; beads.forEach((b, i) => { b.k += (b.want - b.k) * .14; b.g.visible = b.w.visible = b.k > .02; const y = .42 + i * .56; tmp3.set(L.E.x, L.E.y - y, 0); b.g.position.copy(tmp3); b.g.scale.setScalar(Math.max(b.k, .001)); span(b.w, i ? tmp2.set(L.E.x, L.E.y - y + .56, 0) : L.E, tmp3, L.r) });
    R.render(scene, cam); frames++; acc += raw; if (frames === 40) { const f = acc / 40; if (f > .03 && dpr > .75) { dpr = Math.max(dpr * .75, .75); R.setPixelRatio(dpr); R.setSize(W, VH, false) } frames = acc = 0 }
  };
  document.fonts.load('600 40px Jost').then(() => document.fonts.ready).then(() => { PR(.4); dpr = Math.min(devicePixelRatio || 1, 2); layout(); weigh(); level(); for (let i = 0; i < 240; i++)sim(1 / 60, i / 60); cam.position.y = -(scrollY + VH / 2) / ppu; rig.position.y = cam.position.y; requestAnimationFrame(() => { R.render(scene, cam); PR(1); requestAnimationFrame(t => { last = t; frame(t) }) }) });
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lw || matchMedia('(pointer:fine)').matches) { lw = innerWidth; layout(); weigh() } }, 140) });
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { layout(); weigh() }, 160) }).observe($('main'));
} else { weigh(); if (smooth) requestAnimationFrame(function f(t) { smooth.raf(t); requestAnimationFrame(f) }) }
window.KP = { tiers, drop, hang, get dpr() { return dpr } };
