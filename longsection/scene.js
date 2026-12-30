import * as T from '../shared/js/three.plus.min.js';
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
export const BED = 1.1, END = 44, NOW = 31;
/* what the thermal camera reads along the line, in °C */
export const heat = x => { const k = (a, b) => ease(clamp((x - a) / (b - a))); return 520 - 16 * clamp(x / 14) - 330 * k(14, 21) - 116 * k(21, 30) - 25 * k(30, 46) };

export const stage = (canvas, say = () => { }) => {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), gx = R.getContext().getExtension('WEBGL_debug_renderer_info'), soft = /swiftshader|llvmpipe|software|basic render/i.test(gx ? R.getContext().getParameter(gx.UNMASKED_RENDERER_WEBGL) : '');
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const AIR = '#dfe6e7', scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 160); scene.background = new T.Color(AIR); scene.fog = new T.Fog(AIR, 26, 92);
  /* light: rows of long factory lamps, so they draw streaks down the metal */
  { const s = new T.Scene(), pm = new T.PMREMGenerator(R), m = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }), q = (w, h, x, y, z, c, k) => { const b = new T.Mesh(new T.PlaneGeometry(w, h), m(c, k)); b.position.set(x, y, z); b.lookAt(0, 0, 0); s.add(b) };
    s.add(new T.Mesh(new T.SphereGeometry(40, 24, 12), m('#a9b4b8', .62))); q(60, 40, 0, -9, 0, '#7f8a8c', .5); for (const z of [-5, 0, 5]) q(44, .9, 0, 8, z, '#ffffff', 9); q(30, 7, 0, 5, -17, '#eef6ff', 1.7); q(30, 5, 0, 3, 17, '#f5f1ea', 1.2); q(5, 9, 20, 3, 0, '#ffffff', 1.5); q(40, 1.6, 0, .6, 15, '#20262b', 1); q(40, 1.2, 0, 1, -15, '#20262b', 1);
    scene.environment = pm.fromScene(s, soft ? 0 : .012, .1, 100, { size: soft ? 128 : 256 }).texture; pm.dispose() }
  say(.2);

  /* ---------- one material, seen two ways: as it is, and through the thermal camera ---------- */
  const U = { uLens: { value: V(0, 0, 0) }, uTime: { value: 0 }, uRun: { value: 0 }, uFin: { value: new T.Color('#c9ced2') }, uFinK: { value: V(1, .3, 0) }, uBow: { value: 1 }, uAt: { value: 56 } };
  const THERM = `uniform vec3 uLens;uniform float uTime,uT,uLine;varying vec3 vW;
    float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    float line(float x){return 520.-16.*clamp(x/14.,0.,1.)-330.*smoothstep(14.,21.,x)-116.*smoothstep(21.,30.,x)-25.*smoothstep(30.,46.,x);}
    vec3 iron(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.055,.02,.22),vec3(.3,.04,.6),smoothstep(0.,.2,t));c=mix(c,vec3(.78,.06,.5),smoothstep(.2,.45,t));c=mix(c,vec3(.98,.36,.12),smoothstep(.45,.66,t));c=mix(c,vec3(1.,.76,.14),smoothstep(.66,.86,t));return mix(c,vec3(1.,.985,.84),smoothstep(.86,1.,t));}
    vec3 therm(vec3 c,vec2 f){float d=distance(f,uLens.xy),k=1.-smoothstep(uLens.z-1.5,uLens.z,d);if(uLens.z<2.||k<=0.)return c;float l=dot(c,vec3(.3,.59,.11)),t=mix(uT,mix(31.,line(vW.x),uLine),step(.001,uLine));t+=(ns(vW.xz*1.7+vW.y)-.5)*(8.+t*.05);vec3 h=iron(pow(max(t-14.,0.)/520.,.72))*(.62+.55*l);float g=smoothstep(uLens.z-6.,uLens.z-2.,d);return mix(c,mix(h,vec3(1.),g*.9),k);}`;
  const M = (o, t = NOW, line = 0, kind = '') => {
    const m = new T.MeshStandardMaterial({ roughness: .55, metalness: 0, envMapIntensity: 1, ...o }), own = { uT: { value: t }, uLine: { value: line }, uX: { value: V(0, 1, 0) } }; m.userData.u = own;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, own); const pr = kind === 'P', fl = kind === 'F';
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + (pr ? 'attribute float per;attribute float cap;varying vec2 vP;varying vec3 vAx;uniform vec3 uX;uniform float uBow;' : ''))
        .replace('#include <begin_vertex>', pr ? `vec3 transformed=position;transformed.x=mix(uX.x,uX.y,position.x);\n#ifndef USE_INSTANCING\n{float x=transformed.x,k=uBow*smoothstep(21.,28.,x);transformed.y+=k*.1*(1.+sin(x*.42)+.35*sin(x*.97+1.));transformed.z+=k*.2*sin(x*.31+.8);}\n#endif\nvP=vec2(per,cap);vAx=normalMatrix*vec3(1.,0.,0.);` : '#include <begin_vertex>')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + THERM + (pr ? 'varying vec2 vP;varying vec3 vAx;uniform vec3 uFin,uFinK,uX;uniform float uRun,uAt;float fin,cut;' : '') + (fl ? 'uniform vec4 uBox[12];float sh(vec2 p,vec4 b,float s){vec2 d=abs(p-b.xy)-b.zw;return smoothstep(s,-s*.35,d.x)*smoothstep(s,-s*.35,d.y);}' : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + (pr ? `fin=smoothstep(uAt-.05,uAt+.05,vW.x)*uFinK.x;cut=vP.y;diffuseColor.rgb*=.93+.1*ns(vec2(vP.x*46.,1.))+.05*ns(vec2(vP.x*190.,3.));float rl=vW.x-uRun+uX.z;float bar=step(.5,fract(rl*7.))*step(.35,hs(vec2(floor(rl*7.),2.)))*step(fract(rl/5.),.17)*step(.52,fract(vP.x*1.25+.3))*step(fract(vP.x*1.25+.3),.6)*(1.-cut);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.08,.3),bar*.75*(1.-fin));diffuseColor.rgb=mix(diffuseColor.rgb,uFin,fin*(1.-cut));` : '') + (fl ? `float a=1.;for(int i=0;i<12;i++)a*=1.-.5*sh(vW.xz,uBox[i],.9);diffuseColor.rgb*=a*(.96+.06*ns(vW.xz*.8));float z=abs(vW.z);float st=step(2.55,z)*step(z,2.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.66,.1),st*.8*step(-14.,vW.x)*step(vW.x,70.));float jo=smoothstep(.03,.0,abs(fract(vW.x/6.)-.5)*6.)+smoothstep(.03,.0,abs(fract(vW.z/6.+.5)-.5)*6.);diffuseColor.rgb*=1.-.09*min(jo,1.);` : ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (pr ? 'roughnessFactor=mix(.2+.2*ns(vec2(vP.x*70.,7.)),uFinK.y,fin);roughnessFactor=mix(roughnessFactor,.4+.12*ns(vW.zy*vec2(4.,38.)),cut);' : ''))
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (pr ? 'metalnessFactor=mix(1.,uFinK.z,fin*(1.-cut));' : ''))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (pr ? 'normal=normalize(normal+cross(normalize(vAx),normal)*(ns(vec2(vP.x*60.,5.))-.5)*.13*(1.-cut)*(1.-fin));' : ''))
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=therm(gl_FragColor.rgb,gl_FragCoord.xy);');
      if (fl) s.uniforms.uBox = { value: boxes };
    };
    m.customProgramCacheKey = () => 'ls' + kind; return m;
  };
  const boxes = [[-8, 0, 7, 2.6], [22, 0, 22, .75], [55, 0, 11, .75], [17, 0, 3.4, 1.5], [27, 0, .9, 1.5], [37.4, 0, .9, 1.5], [44, 0, .8, 2], [56, 0, 2.4, 1.7], [83, 0, 6.2, 2.5], [-8.6, -4.4, 1.8, 1], [30, -7.4, 5, 1], [0, 0, 1.2, 3.2]].map(b => new T.Vector4(...b));
  const MINT = M({ color: '#8fc9b8', roughness: .42 }), MINT2 = M({ color: '#6fae9d', roughness: .5 }), INK = M({ color: '#2b2150', roughness: .5 }), STEEL = M({ color: '#aab1b5', roughness: .34, metalness: 1 }), DARK = M({ color: '#3a3f47', roughness: .55, metalness: .5 }), RUBBER = M({ color: '#23262d', roughness: .8 }, 60, .22), WHITE = M({ color: '#f3f5f3', roughness: .6 }), YEL = M({ color: '#f2b81e', roughness: .5 }), HOT = M({ color: '#4b4f57', roughness: .5, metalness: .7 }, 430), WARM = M({ color: '#7fbfad', roughness: .45 }, 120), DIE = M({ color: '#565c66', roughness: .3, metalness: 1 }, 470), HOLE = new T.MeshBasicMaterial({ color: '#0c0a14' });
  const add = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o }, rb = (w, h, d, r = .08) => new T.RoundedBoxGeometry(w, h, d, 2, r), cyl = (r, l, n = 40, r2 = r) => { const g = new T.CylinderGeometry(r, r2, l, n); g.rotateZ(Math.PI / 2); return g }, inst = (g, m, a) => { const o = new T.InstancedMesh(g, m, a.length), q = new T.Matrix4(); a.forEach(([x, y, z, s = 1], i) => o.setMatrixAt(i, q.makeScale(s, s, s).setPosition(x, y, z))); o.frustumCulled = false; scene.add(o); return o };
  const text = (t, w, h, px, col = '#2b2150', font = "800 150% 'Anek Latin'") => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024 * h / w; const g = c.getContext('2d'); g.fillStyle = col; g.font = `800 ${px}px 'Anek Latin'`; if ('fontStretch' in g) g.fontStretch = 'expanded'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 512, c.height / 2 + px * .06); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; const m = M({ map: x, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }); return new T.Mesh(new T.PlaneGeometry(w, h), m) };

  /* ---------- the hall ---------- */
  { const g = new T.PlaneGeometry(260, 120); g.rotateX(-Math.PI / 2); add(g, M({ color: '#c3cdcd', roughness: .34 }, 29, 0, 'F'), 40, 0, 0);
    const cols = []; for (let i = -2; i < 13; i++) cols.push([i * 9, 6, -13]); inst(rb(.7, 12, .7, .04), WHITE, cols); inst(rb(9, .5, .9, .04), WHITE, cols.map(c => [c[0] + 4.5, 10.6, -13]));
    const win = add(new T.PlaneGeometry(200, 5), M({ color: '#ffffff', emissive: '#e3f1f6', emissiveIntensity: .62, fog: true }, 38), 40, 7.4, -13.8); win.material.fog = true; add(new T.PlaneGeometry(200, 5), M({ color: '#f1f5f3', roughness: .9 }), 40, 2.4, -13.8);
    inst(new T.BoxGeometry(.12, 5, .1), WHITE, Array.from({ length: 66 }, (_, i) => [-40 + i * 3, 7.4, -13.7])) }

  /* ---------- the press ---------- */
  const CY = 2.05, press = new T.Group(); scene.add(press); const at = (g, m, x, y, z) => add(g, m, x, y, z, press);
  const ring = (() => { const s = new T.Shape(); const w = 3, r = .5; s.moveTo(-w + r, -w); s.lineTo(w - r, -w); s.quadraticCurveTo(w, -w, w, -w + r); s.lineTo(w, w - r); s.quadraticCurveTo(w, w, w - r, w); s.lineTo(-w + r, w); s.quadraticCurveTo(-w, w, -w, w - r); s.lineTo(-w, -w + r); s.quadraticCurveTo(-w, -w, -w + r, -w); const h = new T.Path(); h.absarc(0, 0, 1.32, 0, Math.PI * 2, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 40 }); g.rotateY(Math.PI / 2); return g })();
  const plat = at(ring, WARM, -2.05, CY + .95, 0); at(cyl(1.42, .9, 48), DIE, -.98, CY, 0); at(new T.TorusGeometry(1.33, .1, 10, 56).rotateY(Math.PI / 2), STEEL, -.05, CY, 0); plat.position.y = CY;
  inst(cyl(.3, .16, 6), DARK, [[-.02, CY + 2.3, 2.3], [-.02, CY + 2.3, -2.3], [-.02, CY - 1.65, 2.3], [-.02, CY - 1.65, -2.3]].map(a => a)); inst(cyl(.17, .3, 20), STEEL, [[.1, CY + 2.3, 2.3], [.1, CY + 2.3, -2.3], [.1, CY - 1.65, 2.3], [.1, CY - 1.65, -2.3]]);
  for (const [y, z] of [[2.3, 2.3], [2.3, -2.3], [-1.65, 2.3], [-1.65, -2.3]]) at(cyl(.2, 12, 24), STEEL, -7.5, CY + y, z);
  at(cyl(1.75, 3.1, 56), HOT, -4.1, CY, 0); at(cyl(1.86, .3, 56), MINT2, -2.7, CY, 0); at(cyl(1.86, .3, 56), MINT2, -5.5, CY, 0); const ram = at(cyl(.62, 5, 32), STEEL, -8, CY, 0); at(rb(1.8, 5.8, 5.8, .3), MINT, -12.3, CY, 0); at(cyl(1.9, 4, 48), MINT, -15.2, CY, 0);
  at(rb(16, .5, 4.2, .06), DARK, -8, .25, 0); const signs = Object.fromEntries([18, 25, 40].map(n => { const sign = text(n + ' MN', 2.5, .8, 300); sign.rotation.y = Math.PI / 2; sign.position.set(.06, CY + 2.12, 0); press.add(sign); return [n, sign] }));
  for (const [y, z, r] of [[5.6, 1.1, .11], [5.6, .75, .08], [5.6, -1, .13]]) { const c = new T.CatmullRomCurve3([V(-14, CY + 1.7, z), V(-13.5, y, z), V(-11, y + .1, z), V(-5, y, z), V(-3.2, y - .1, z), V(-2.6, CY + 2.9, z)]); at(new T.TubeGeometry(c, 40, r, 10), z > .9 ? YEL : INK, 0, 0, 0) }
  const billet = at(cyl(.74, 2.3, 40), M({ color: '#c8cdd0', metalness: 1, roughness: .42 }, 480), -8.6, CY, -4.4); at(rb(3.2, .3, 1.7, .05), DARK, -8.6, CY - 1, -4.4); at(rb(.3, 1.2, 1.3, .04), MINT2, -9.6, .7, -4.4); at(rb(.3, 1.2, 1.3, .04), MINT2, -7.6, .7, -4.4);
  say(.4);

  /* ---------- run-out table ---------- */
  { const ro = [], lg = []; for (let x = 1.1; x < 66; x += .92) if (Math.abs(x - 44) > .5) ro.push([x, BED - .17, 0]); inst(new T.CylinderGeometry(.16, .16, 1.9, 14).rotateX(Math.PI / 2), RUBBER, ro); for (let x = 1.6; x < 66; x += 3.7) lg.push([x, .45, .86], [x, .45, -.86]); inst(rb(.14, .9, .14, .02), MINT2, lg); add(rb(64.6, .2, .1, .02), MINT, 33.2, BED - .2, 1.02); add(rb(64.6, .2, .1, .02), MINT, 33.2, BED - .2, -1.02) }
  /* cooling: seven arches of nozzles */
  const mist = []; { const ar = new T.TorusGeometry(1.55, .11, 8, 36, Math.PI); ar.rotateY(Math.PI / 2); inst(ar, MINT, Array.from({ length: 7 }, (_, i) => [14.2 + i * .95, BED + .1, 0])); inst(rb(.24, 1.2, .24, .03), MINT2, Array.from({ length: 14 }, (_, i) => [14.2 + (i >> 1) * .95, .55, i % 2 ? 1.55 : -1.55])); const nz = []; for (let i = 0; i < 7; i++) for (const a of [.5, 1.05, 1.57, 2.1, 2.64]) nz.push([14.2 + i * .95, BED + .1 + Math.sin(a) * 1.4, Math.cos(a) * 1.4]); inst(new T.ConeGeometry(.09, .22, 10), YEL, nz); for (const y of [2.74]) add(cyl(.13, 6.4, 16), INK, 17.05, BED + 1.72, 0);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 62); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.5, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); for (let i = 0; i < 26; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: .5 })); s.userData = { x: 14 + (i * 2.61) % 6.4, k: i * .377 % 1, z: ((i * 7.3) % 2 - 1) * .8 }; scene.add(s); mist.push(s) } }
  /* stretcher */
  const heads = [27, 37.4].map((x, i) => { const g = new T.Group(); g.position.x = x; scene.add(g); add(rb(1.5, 1, 2.5, .08), MINT, 0, .5, 0, g); add(rb(1.3, 2.6, .45, .08), MINT, 0, 1.6, -1.15, g); add(rb(1.3, .8, 2.75, .1), MINT, 0, 3.05, 0, g); add(cyl(.26, 2.2, 24), STEEL, i ? 1.2 : -1.2, 1.3, -1.5, g); const j = add(rb(.9, .7, 1.5, .05), DARK, 0, 2.35, 0, g), p = add(new T.CylinderGeometry(.2, .2, 1, 20), STEEL, 0, 2.75, 0, g); return { g, j, p, x } });
  /* saw */
  const saw = new T.Group(); saw.position.set(44, 0, 0); scene.add(saw); { add(rb(1.1, 4.3, .7, .08), MINT, 0, 2.15, -2, saw); add(rb(1.1, .7, 3.1, .08), MINT, 0, 4.1, -.7, saw); add(rb(1, .8, 2.3, .06), MINT2, 0, .4, 0, saw) }
  const blade = new T.Group(); saw.add(blade); { const s = new T.Shape(), n = 44; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + .72) / n * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 1.12, Math.sin(a) * 1.12); s.lineTo(Math.cos(b) * 1.03, Math.sin(b) * 1.03) } const h = new T.Path(); h.absarc(0, 0, .16, 0, 6.283, true); s.holes.push(h); for (let i = 0; i < 6; i++) { const p = new T.Path(), a = i / 6 * 6.283; p.absarc(Math.cos(a) * .62, Math.sin(a) * .62, .12, 0, 6.283, true); s.holes.push(p) } add(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 16 }).rotateY(Math.PI / 2), M({ color: '#d5dade', metalness: 1, roughness: .22 }, 70), -.025, 0, 0, blade); add(cyl(.3, .4, 24), INK, 0, 0, 0, blade) }
  const guard = add((() => { const g = new T.TorusGeometry(1.2, .2, 10, 36, Math.PI); g.rotateY(Math.PI / 2); g.scale(1.3, 1, 1); return g })(), YEL, 0, 0, 0, saw);
  /* finishing tunnel */
  const STRIPE = M({ color: '#c9ced2', roughness: .35 }); { const s = new T.Shape(); s.moveTo(-1.8, 0); s.lineTo(1.8, 0); s.lineTo(1.8, 3); s.quadraticCurveTo(1.8, 3.7, 1.1, 3.7); s.lineTo(-1.1, 3.7); s.quadraticCurveTo(-1.8, 3.7, -1.8, 3); s.closePath(); const h = new T.Path(); h.moveTo(-1.2, .7); h.lineTo(-1.2, 2.7); h.lineTo(1.2, 2.7); h.lineTo(1.2, .7); h.closePath(); s.holes.push(h); const e = (d, k = 1) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); g.scale(k, k, 1); g.rotateY(Math.PI / 2); return g }; add(e(3), MINT, 53, 0, 0); add(e(.7), STRIPE, 56.15, 0, 0); add(new T.PlaneGeometry(2.4, 2).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#17131f' }), 53.6, 1.7, 0) }
  /* container */
  const box = new T.Group(); box.position.set(77, 0, 0); scene.add(box); const CON = M({ color: '#3a2a8a', roughness: .5 }), CIN = M({ color: '#544a86', roughness: .8 });
  const BW = 4.7, BH = 4.78, B0 = .55; { const rib = []; for (let i = 0; i < 22; i++) rib.push([.4 + i * .55, B0 + BH / 2, BW / 2 + .1], [.4 + i * .55, B0 + BH / 2, -BW / 2 - .1]); add(new T.BoxGeometry(12, BH, .1), CON, 6, B0 + BH / 2, BW / 2 + .05, box); add(new T.BoxGeometry(12, BH, .1), CON, 6, B0 + BH / 2, -BW / 2 - .05, box); add(new T.BoxGeometry(12, .12, BW + .2), CON, 6, B0 + BH + .06, 0, box); add(new T.BoxGeometry(12, .16, BW + .2), CIN, 6, B0 - .08, 0, box); add(new T.PlaneGeometry(BW, BH).rotateY(-Math.PI / 2), CIN, 2.6, B0 + BH / 2, 0, box);
    const rr = inst(rb(.28, BH, .1, .02), CON, rib); box.add(rr); for (const z of [-1, 1]) { add(new T.BoxGeometry(.2, BH + .3, .2), CON, 0, B0 + BH / 2, z * (BW / 2 + .1), box); const d = new T.Group(); d.position.set(0, B0, z * (BW / 2 + .32)); d.rotation.y = Math.PI + z * .12; box.add(d); add(new T.BoxGeometry(BW / 2, BH, .1), CON, -BW / 4, BH / 2, 0, d); for (const x of [-.6, -1.6]) add(new T.CylinderGeometry(.05, .05, BH, 10), STEEL, x, BH / 2, z * .1, d) } add(new T.BoxGeometry(.2, .2, BW + .4), CON, 0, B0 + BH + .06, 0, box); add(new T.BoxGeometry(.2, .2, BW + .4), CON, 0, B0 - .06, 0, box); add(rb(1.2, B0, 1, .04), DARK, 1.4, B0 / 2, 1.6, box); add(rb(1.2, B0, 1, .04), DARK, 1.4, B0 / 2, -1.6, box) }
  say(.6);

  /* ---------- the section, as metal ---------- */
  const build = (s, rows, dir = -1) => {
    const P = [], N = [], C = [], Q = [], I = [], k = 1 / Math.max(s.w, s.h), quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
    for (const r of [s.out, ...s.holes]) { const n = r.length, nm = r.map((p, i) => { const q = r[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, l] }); let u = 0;
      for (let i = 0; i < n; i++) { const a = nm[(i + n - 1) % n], b = nm[i], c = nm[(i + 1) % n], sm = (p, q) => { if (p[0] * q[0] + p[1] * q[1] < .78) return b; const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l] }, n0 = sm(a, b), n1 = sm(b, c), p = r[i], q = r[(i + 1) % n], base = P.length / 3;
        for (let j = 0; j <= rows; j++) { P.push(j / rows, p[1] * k, dir * p[0] * k, j / rows, q[1] * k, dir * q[0] * k); N.push(0, n0[1], dir * n0[0], 0, n1[1], dir * n1[0]); C.push(u * k, (u + b[2]) * k); Q.push(0, 0) }
        for (let j = 0; j < rows; j++) { const v = base + j * 2; dir < 0 ? quad(v, v + 2, v + 3, v + 1) : quad(v, v + 1, v + 3, v + 2) } u += b[2] } }
    const sh = new T.Shape(s.out.map(p => new T.Vector2(...p))); sh.holes = s.holes.map(h => new T.Path(h.map(p => new T.Vector2(...p)))); const g = new T.ShapeGeometry(sh), gp = g.attributes.position, gi = g.index.array;
    for (const e of [0, 1]) { const base = P.length / 3; for (let i = 0; i < gp.count; i++) { P.push(e, gp.getY(i) * k, dir * gp.getX(i) * k); N.push(e ? 1 : -1, 0, 0); C.push(gp.getX(i) * k); Q.push(1) } const f = (dir < 0) === !!e; for (let i = 0; i < gi.length; i += 3) f ? I.push(base + gi[i], base + gi[i + 1], base + gi[i + 2]) : I.push(base + gi[i], base + gi[i + 2], base + gi[i + 1]) }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); o.setAttribute('per', new T.Float32BufferAttribute(C, 1)); o.setAttribute('cap', new T.Float32BufferAttribute(Q, 1)); o.setIndex(I); return o;
  };
  const SC = 1.5, metal = () => M({ color: '#d9dde0', metalness: 1, roughness: .25 }, NOW, 1, 'P'), mA = metal(), mB = metal(), mC = metal(), mD = metal(); mD.userData.u.uLine.value = 0; mD.userData.u.uX.value.set(0, 1, 0); mC.userData.u.uX.value.set(0, 1, 0);
  const A = new T.Mesh(new T.BufferGeometry(), mA), B = new T.Mesh(new T.BufferGeometry(), mB); for (const o of [A, B]) { o.frustumCulled = false; scene.add(o) } B.visible = false;
  let pcs = null, load = null, hole = null, sec = null, rest = 0, lenM = 6, front = 0, want = 5, bN = 0, gone = -1, off = 0, still = false; const q = new T.Matrix4(), qs = V(0, 0, 0), qr = new T.Quaternion();
  const NP = 9, plen = () => 2 + lenM * .42;
  const place = () => { if (!pcs) return; const L = plen(), step = L + .55, s = (U.uRun.value * 1.4) % step; for (let i = 0; i < NP; i++) { const x = END + .35 + s + (i - 1) * step, a = Math.max(x, END + .15), b = Math.min(x + L, 66); pcs.setMatrixAt(i, q.compose(V(a, 0, 0), qr, qs.set(Math.max(b - a, .0001), b > a ? 1 : 0, b > a ? 1 : 0))) } pcs.instanceMatrix.needsUpdate = true };
  const section = (s, first) => {
    const gA = build(s, 90), old = A.geometry; sec = s; const h = s.h / Math.max(s.w, s.h) * SC, y = BED + h / 2;
    if (!first && front > .2) { B.geometry.dispose(); B.geometry = old; B.scale.copy(A.scale); B.position.copy(A.position); B.visible = true; mB.userData.u.uX.value.copy(mA.userData.u.uX.value); gone = mA.userData.u.uX.value.x } else old.dispose();
    A.geometry = gA; A.scale.set(1, SC, SC); A.position.set(0, y, 0); front = first ? 0 : 0; press.position.y = y - CY; billet.parent = press;
    if (pcs) { scene.remove(pcs); pcs.geometry.dispose() } pcs = new T.InstancedMesh(build(s, 1), mC, NP); pcs.scale.set(1, SC, SC); pcs.position.y = y; pcs.frustumCulled = false; scene.add(pcs); place();
    if (hole) { press.remove(hole); hole.geometry.dispose() } const sh = new T.Shape(s.out.map(p => new T.Vector2(...p))); sh.holes = s.holes.map(r => new T.Path(r.map(p => new T.Vector2(...p)))); const g = new T.ShapeGeometry(sh); g.rotateY(Math.PI / 2); const k = SC / Math.max(s.w, s.h) * 1.05; g.scale(k, k, k); hole = new T.Mesh(g, HOLE); hole.position.set(-.52, CY, 0); press.add(hole);
  };
  /* fill the container with the visitor's own section, as many as the scales allow */
  const pack = (s, nx, rows, total) => {
    if (load) { box.remove(load); load.geometry.dispose() } const k = Math.max(s.w, s.h), u = BW / 2350, n = Math.min(total, nx * rows), g = build(s, 1, 1); load = new T.InstancedMesh(g, mD, n); load.frustumCulled = false; const px = (s.w + 4) * u, py = (s.h + 4) * u, x0 = -(nx - 1) / 2 * px;
    for (let i = 0; i < n; i++) { const c = i % nx, r = i / nx | 0, j = (Math.sin(i * 91.7) * .5 + .5); load.setMatrixAt(i, q.compose(V(.25 + j * .1, B0 + .06 + s.h * u / 2 + r * py, x0 + c * px), qr, qs.set(2, k * u, k * u))) } box.add(load);
  };

  /* ---------- camera, clock ---------- */
  let signN = 18, W = 1, H = 1, dpr = 1, q0 = soft ? .7 : 1; const now = { p: V(12, 3, 5), t: V(0, 2, 0), f: 34, x: 0, y: 0 };
  const size = (w, h) => { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, w < 800 ? 1.75 : 1.6) * q0; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; for (const k in signs) signs[k].visible = +k === signN && w > h };
  const pose = o => { now.p.copy(o.p); now.t.copy(o.t); now.f = o.f; now.x = o.x; now.y = o.y };
  const ray = new T.Raycaster(), prox = new T.Group(), pb = (x0, x1, h, d, y) => { const m = new T.Mesh(new T.BoxGeometry(x1 - x0, h, d)); m.position.set((x0 + x1) / 2, y, 0); m.updateMatrixWorld(); return m };
  const read = (x, y) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); let best = 1e9, r = NOW; const hit = (o, f) => { const h = ray.intersectObject(o, false)[0]; if (h && h.distance < best) { best = h.distance; r = f(h.point.x) } }; hit(px, heat); hit(pd, () => 470); hit(pc, () => 430); hit(pw, () => 120); return Math.round(r) };
  const px = pb(0, 66, 1.5, 1.5, 1.8), pd = pb(-.6, 0, 2.6, 2.6, 2), pc = pb(-5.6, -2.4, 3.6, 3.6, 2), pw = pb(-2, 0, 6, 6, 2);
  const lens = (x, y, r) => U.uLens.value.set(x * dpr, (H - y) * dpr, r * dpr);
  let swing = 0, bowTo = 1; const tick = dt => {
    if (!still) { U.uTime.value += dt; U.uRun.value += dt * 1.5 }
    const sp = want > 6 ? Math.max(9, (want - front) * 1.6) : Math.max(.12, (want - front) * 1.5); front = front < want ? Math.min(want, front + sp * dt) : Math.max(want, front - dt * 60); mA.userData.u.uX.value.set(-.5, front, 0);
    if (B.visible) { gone += dt * (14 + gone * 2.5); const u = mB.userData.u.uX.value; u.x = gone; u.y = Math.max(u.y + dt * (14 + gone * 2.5), gone + .5); if (gone > 60) B.visible = false }
    pcs.visible = front > END - .5; place(); ram.position.x = -8 + 2.2 * ((U.uRun.value * .05) % 1);
    for (const s of mist) { const d = s.userData, k = (d.k + U.uTime.value * .32) % 1; s.position.set(d.x + k * .5, BED + 1.5 - k * 1.5, d.z * (.4 + k)); const z = .9 + k * 2; s.scale.set(z, z, 1); s.material.opacity = .95 * Math.sin(k * Math.PI) }
    U.uBow.value += (bowTo - U.uBow.value) * Math.min(1, dt * 5); const pull = 1 - U.uBow.value; heads[1].g.position.x = heads[1].x + pull * .55; for (const h of heads) { const h2 = sec ? sec.h / Math.max(sec.w, sec.h) * SC : 1; h.j.position.y = BED + h2 + .36 + (1 - pull) * .55 }
    const L = plen() + .55, ph = ((U.uRun.value * 1.4) % L) / L, dn = Math.exp(-Math.pow((ph > .5 ? ph - 1 : ph) / .09, 2)); blade.position.set(0, 3.35 - dn * .95, -.1); blade.rotation.x = -U.uTime.value * 16; guard.position.set(0, 3.35 - dn * .95, -.1); swing += dt;
    cam.fov = now.f; cam.position.copy(now.p); cam.lookAt(now.t); if (now.x || now.y) cam.setViewOffset(W, H, -now.x * W, -now.y * H, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); R.render(scene, cam);
  };
  return { size, pose, now, sign: n => { for (const k in signs) signs[k].visible = +k === n && W > H; signN = n }, lens, read, tick, section, pack, V, soft, info: R.info, front: v => { want = v }, jump: v => { want = front = v }, bow: v => { bowTo = v }, len: v => { lenM = v }, still: v => { still = v }, finish: (c, k) => { U.uFin.value.set(c); U.uFinK.value.set(...k); STRIPE.color.set(c); STRIPE.metalness = k[2] * .8; STRIPE.roughness = k[1] + .1 }, get at() { return front } };
};
