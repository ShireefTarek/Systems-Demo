/* The car and the three places it stands in: a dark garage, a white inspection bay, a road at dusk. */
import * as T from '../shared/js/three.plus.min.js';
const V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

async function load(url, say) {
  const r = await fetch(url), n = +r.headers.get('content-length') || 971504, rd = r.body.getReader(), bits = []; let got = 0;
  for (; ;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); got += value.length; say(clamp(got / n) * .8) }
  return new Response(new Blob(bits).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export async function stage(canvas, say) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 120), tl = new T.TextureLoader();
  const tex = (u, srgb, rep) => tl.loadAsync('assets/' + u).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t });
  const [buf, wallT, roadT, plateT] = await Promise.all([load('assets/car.bin', say), tex('concrete.webp', 0, 1), tex('asphalt.webp', 0, 1), tex('plate.webp', 1)]);
  say(.85);

  /* ---------- light: each place is a small room of lamps the paint can reflect ---------- */
  const pm = new T.PMREMGenerator(R), t00 = performance.now(), log = []; const lap = n => log.push(n + ' ' + Math.round(performance.now() - t00));
  const gi = R.getContext().getExtension('WEBGL_debug_renderer_info'), soft = /swiftshader|llvmpipe|software|basic render/i.test(gi ? R.getContext().getParameter(gi.UNMASKED_RENDERER_WEBGL) : ''), fine = soft ? 128 : innerWidth < 800 ? 256 : 512;
  const room = (fill, lamps, size = fine, blur = soft ? 0 : .008) => {
    const s = new T.Scene(), g = new T.SphereGeometry(40, 32, 20), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;void main(){float y=normalize(d).y;${fill}gl_FragColor=vec4(c,1.);}` });
    s.add(new T.Mesh(g, m));
    for (const [w, h, x, y, z, k, c = '#ffffff'] of lamps) { const b = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); b.position.set(x, y, z); b.lookAt(0, .4, 0); s.add(b) }
    return pm.fromScene(s, blur, .1, 100, { size }).texture;
  };
  const envs = {
    off: room('vec3 c=vec3(.006,.008,.011)+vec3(.01,.012,.016)*max(y,0.);', [[.42, 9, 2.6, 4.6, 0, 1.5, '#cfe2ff'], [.42, 9, -3.4, 4.2, 0, 1.1, '#cfe2ff'], [7, .3, 0, 2.6, -9, .9, '#bfd6ff']]),
    on: room('vec3 c=vec3(.012,.015,.02)+vec3(.02,.026,.034)*max(y,0.);', [[.42, 9, 2.6, 4.6, 0, 3.4, '#cfe2ff'], [.42, 9, -3.4, 4.2, 0, 2.6, '#cfe2ff'], [15, 4.4, 0, 2.4, 9, 2.6, '#e4f0ff'], [7, .34, 0, 2.6, -9, 2.2, '#bfd6ff']]),
    bay: room('vec3 c=mix(vec3(.5,.52,.54),vec3(.34,.35,.365),smoothstep(-.1,.9,y));', [[.5, 9, 0, 4.2, 0, 9], [.5, 9, 2.6, 3.5, 0, 8], [.5, 9, -2.6, 3.5, 0, 8], [2.2, 12, 6, 1, 0, .02], [2.2, 12, -6, 1, 0, .02], [8, 2, 0, 1.2, 8, .03], [8, 2, 0, 1.2, -8, .03]]),
    road: room('vec3 c=mix(vec3(.05,.035,.075),vec3(.16,.11,.22),smoothstep(-.7,.8,y));', Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return [2.4, .5, i % 2 ? 1.6 : -1.6, Math.sin(a) * 5, Math.cos(a) * 5, 11, i % 2 ? '#ffb45e' : '#ff9a3c'] }))
  };
  pm.dispose(); lap('env'); say(.92);

  /* ---------- the car ---------- */
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
  const std = (o) => new T.MeshStandardMaterial(o), paint = new T.MeshPhysicalMaterial({ color: '#b4552a', metalness: .62, roughness: .36, clearcoat: 1, clearcoatRoughness: .03 });
  const glass = new T.MeshStandardMaterial({ color: '#0b1013', metalness: .55, roughness: .03, transparent: true, opacity: .55, side: T.DoubleSide });
  const M = {
    'Paint 1 Carmine': paint, 'Paint 2 Carmine': new T.MeshPhysicalMaterial({ color: '#101316', metalness: .4, roughness: .34, clearcoat: 1, clearcoatRoughness: .04 }),
    Trim: std({ color: '#0d0f10', roughness: .55 }), Rim1: std({ color: '#a9aeb2', metalness: 1, roughness: .26 }), Rim2: std({ color: '#22262a', metalness: .9, roughness: .34 }), Brake: std({ color: '#c8381b', roughness: .4 }), Glass: glass,
    'Interior 1': std({ color: '#191b1d', roughness: .8 }), 'Interior 2': std({ color: '#2b2e31', roughness: .7 }), 'Interior 3 Carmine': std({ color: '#a87c55', roughness: .62 }), Hardware: std({ color: '#9da2a6', metalness: 1, roughness: .3 }), Mechanical: std({ color: '#2b2e31', metalness: .7, roughness: .5 }),
    Disc: std({ color: '#7c8083', metalness: 1, roughness: .34 }), Tireside: std({ color: '#141516', roughness: .82 }), Tiretread: std({ color: '#121314', roughness: .92 }),
    Headlight: std({ color: '#cfd8de', metalness: .3, roughness: .12, emissive: '#eaf4ff', emissiveIntensity: 0 }), Brakelight: std({ color: '#5c0a0a', roughness: .2, emissive: '#ff1f14', emissiveIntensity: 0 }), Signallight: std({ color: '#7a3b06', roughness: .2, emissive: '#ff8a1c', emissiveIntensity: 0 }),
    Dashboard: std({ color: '#08090a', roughness: .3 }), Mirror: std({ color: '#dfe5e8', metalness: 1, roughness: .02 }), 'Panel Sides': std({ color: '#1b1d1f', roughness: .6 }), Floormat: std({ color: '#101112', roughness: .95 }), Plate: std({ color: '#d6dad9', roughness: .5 })
  };
  for (const m of new Set(Object.values(M))) m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float ao;varying float vAo;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vAo=ao;\n#include <begin_vertex>');
    s.fragmentShader = 'varying float vAo;\n' + s.fragmentShader.replace('#include <aomap_fragment>', `float oc=vAo*vAo*(1.6-.6*vAo);reflectedLight.indirectDiffuse*=oc;float os=mix(oc*.7,1.,smoothstep(.35,.95,vAo));reflectedLight.indirectSpecular*=os;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=os;
#endif`);
  };
  const geo = head.parts.map(p => {
    const g = new T.BufferGeometry(), nn = new Int8Array(buf, at + p.N, p.v * 4), ao = new Float32Array(p.v); for (let i = 0; i < p.v; i++) ao[i] = nn[i * 4 + 3] / 127;
    g.setAttribute('position', new T.BufferAttribute(new Int16Array(buf, at + p.P, p.v * 4), 4, true)); g.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); g.setAttribute('ao', new T.BufferAttribute(ao, 1));
    g.setIndex(new T.BufferAttribute(p.v > 65535 ? new Uint32Array(buf, at + p.I, p.i) : new Uint16Array(buf, at + p.I, p.i), 1));
    if (p.U !== undefined) { const u = new Uint16Array(buf, at + p.U, p.v * 2), f = new Float32Array(p.v * 2); for (let i = 0; i < p.v; i++) { f[i * 2] = u[i * 2] / 65535 * p.uk[0] + p.um[0]; f[i * 2 + 1] = u[i * 2 + 1] / 65535 * p.uk[1] + p.um[1] } g.setAttribute('uv', new T.BufferAttribute(f, 2)) }
    g.computeBoundingSphere(); return g;
  });
  const lampAt = V(.7, .62, 2.1), plateAt = { p: V(0, .5, -2.3), w: .5 };
  { const box = (k, side) => { const i = head.parts.findIndex(p => p.m === k), p = head.parts[i], a = geo[i].attributes.position, o = head.piv[p.g], b = [9, 9, 9, -9, -9, -9]; for (let j = 0; j < a.count; j++) { const q = [a.getX(j), a.getY(j), a.getZ(j)].map((v, t) => v * p.s + o[t]); if (side && q[0] < 0) continue; q.forEach((v, t) => { b[t] = Math.min(b[t], v); b[t + 3] = Math.max(b[t + 3], v) }) } return b };
    const h = box('Headlight', 1), pl = box('Plate'); lampAt.set((h[0] + h[3]) / 2, (h[1] + h[4]) / 2, h[5]); plateAt.b = pl }
  const build = () => {
    const root = new T.Group(), g = {}; for (const k in head.piv) { g[k] = new T.Group(); g[k].position.fromArray(head.piv[k]); root.add(g[k]) }
    head.parts.forEach((p, i) => { const m = new T.Mesh(geo[i], M[p.m] || M.Trim); m.scale.setScalar(p.s); if (p.m === 'Glass') m.renderOrder = 3; g[p.g].add(m) }); return { root, g };
  };
  const plateM = new T.MeshBasicMaterial({ map: plateT, color: '#777' });
  const car = build(), twin = build(); twin.root.scale.y = -1; twin.root.traverse(o => { if (o.isMesh) o.renderOrder = o.material === glass ? -4 : -5 }); scene.add(car.root, twin.root);
  { const b = plateAt.b, m = new T.Mesh(new T.PlaneGeometry(.46, .105), plateM); m.position.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2] - .006); m.rotation.y = Math.PI; car.g.body.add(m) }

  /* ---------- the place ---------- */
  const U = { mode: { value: V(1, 0, 0) }, lamp: { value: 0 }, brake: { value: 0 }, run: { value: 0 }, L: { value: lampAt }, tWall: { value: wallT }, tRoad: { value: roadT }, tName: { value: null }, nameAt: { value: new T.Vector4(0, 2.8, 9, 3) }, bg: { value: new T.Color() } };
  const common = 'uniform vec3 mode,L,bg;uniform float lamp,brake,run;uniform sampler2D tWall,tRoad,tName;uniform vec4 nameAt;varying vec3 w;vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}';
  const vs = 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
  const sky = new T.Mesh(new T.SphereGeometry(60, 40, 24), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, vertexShader: vs, fragmentShader: common + `
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){vec3 d=normalize(w-vec3(0,1.,0));float y=d.y;
    vec3 n=vec3(.0045,.0062,.0085)*(1.+1.5*smoothstep(.5,0.,abs(y)));
    vec3 b=mix(vec3(.80,.82,.835),vec3(.93,.945,.955),smoothstep(-.02,.5,y));
    vec3 r=mix(vec3(.62,.2,.09),vec3(.2,.075,.13),smoothstep(0.,.13,y));r=mix(r,vec3(.028,.02,.062),smoothstep(.08,.55,y));r=mix(r,vec3(.02,.014,.03),smoothstep(0.,-.03,y));
    float a=atan(d.x,d.z)*36.;vec2 c=floor(vec2(a,y*70.));vec2 f=fract(vec2(a,y*70.))-.5;float on=step(.72,h(c))*step(0.,c.y)*step(c.y,1.5+2.5*h(vec2(floor(a*.34),3.)));r+=on*smoothstep(.42,.1,length(f))*mix(vec3(1.2,.62,.2),vec3(.9,.95,1.1),step(.6,h(c+7.)))*.55;
    gl_FragColor=vec4(srgb(n*mode.x+b*mode.y+r*mode.z),1.);}` })); sky.renderOrder = -9; scene.add(sky);
  const floor = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: common + `
    float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    float beam(vec3 p,float s){float z=p.z-L.z;if(z<.05)return 0.;float x=(p.x-s*L.x)/z,dn=L.y/z;return exp(-x*x*5.5)*smoothstep(.5,.13,dn)*min(1.,3.2/z)*smoothstep(.1,.9,z);}
    void main(){vec2 p=w.xz;float R=length(p);
    float sh=smoothstep(.55,-.42,bx(p-vec2(0,.05),vec2(.98,2.28),.5));for(int i=0;i<4;i++){vec2 q=vec2(i<2?.98:-.98,(i==0||i==2)?1.485:-1.314);sh=max(sh,.96*smoothstep(.34,.05,length((p-q)*vec2(1.25,.95))));}
    float t=texture2D(tWall,p*.13).r,t2=texture2D(tWall,p.yx*.041+.3).r;
    vec3 night=vec3(.021,.026,.032)*(.45+1.1*t*t2*2.);float B=(beam(w,1.)+beam(w,-1.))*lamp;night+=vec3(.86,.94,1.)*B*(.25+.75*t)*.62;
    float back=-w.z-2.1;night+=vec3(1.,.05,.03)*brake*.22*exp(-p.x*p.x*.5)*smoothstep(0.,.5,back)*exp(-back*.75);
    night*=1.-.94*sh;float wet=.8+.13*t;
    vec3 bay=vec3(.8,.82,.835)*(.965+.05*t);bay=mix(bay,vec3(.93,.945,.955),smoothstep(8.,34.,R)*.0);bay*=1.-.93*sh*(.75+.25*smoothstep(.0,.4,sh));
    vec2 q=vec2(p.x,p.y+run);float ta=texture2D(tRoad,q*.17).r;vec3 road=vec3(.05,.042,.055)*(.4+1.5*ta);
    for(int i=-3;i<5;i++){float z=mod(-run,12.)+float(i)*12.;for(int s=0;s<2;s++){vec2 k=vec2(s==0?4.4:-4.4,z+(s==0?0.:6.));float l=length((p-k)*vec2(.8,1.));road+=vec3(1.,.5,.16)*.34*exp(-l*l*.12)*(.35+1.1*ta);}}
    road+=vec3(1.,.95,.86)*(beam(w,1.)+beam(w,-1.))*lamp*.3*(.3+ta);
    float dash=smoothstep(.09,.06,abs(abs(p.x)-2.15))*step(.45,fract(q.y/6.));road=mix(road,(road*3.+.1)*vec3(1.,.95,.88),dash*.8);
    road+=vec3(1.,.05,.03)*brake*.12*exp(-p.x*p.x*.5)*smoothstep(0.,.5,back)*exp(-back*.6);road*=1.-.93*sh;
    vec3 c=night*mode.x+bay*mode.y+road*mode.z;float a=mode.x*wet+mode.y*mix(.9,.975,smoothstep(.0,.6,sh))+mode.z*.93;
    float edge=smoothstep(12.,34.,R)*(mode.x+mode.y)+smoothstep(26.,44.,R)*mode.z;
    vec3 far=vec3(.0045,.0062,.0085)*2.5*mode.x+vec3(.80,.82,.835)*mode.y+vec3(.1,.04,.045)*mode.z;c=mix(c,far,edge);a=mix(a,1.,max(edge,smoothstep(3.2,5.,R)));
    gl_FragColor=vec4(srgb(c),a);}` })); floor.renderOrder = -2; scene.add(floor);
  const wall = new T.Mesh(new T.PlaneGeometry(46, 9).rotateY(Math.PI).translate(0, 4.5, 9.2), new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: common + `
    float lampOn(float s){float z=w.z-L.z,x=(w.x-s*L.x)/z,y=(w.y-L.y)/z;float cut=.6+.1*smoothstep(-.1,.35,-x);
      float wide=exp(-x*x*.85)*smoothstep(cut,cut-.09,y)*(.55+.45*smoothstep(-.2,.2,y));float hot=exp(-(x*x*14.+(y-.1)*(y-.1)*34.));return wide*.62+hot*.75;}
    void main(){vec2 u=w.xy*vec2(.16,.16);float t=texture2D(tWall,u).r,t2=texture2D(tWall,u.yx*.31+.2).r;float conc=(.42+.72*t)*(.55+.8*t2);
    vec2 q=(vec2(nameAt.x-w.x,w.y-nameAt.y))/nameAt.zw+.5;float nm=0.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)nm=texture2D(tName,q).r;nm*=smoothstep(.12,.4,t+.12);
    float I=(lampOn(1.)+lampOn(-1.))*lamp;vec3 base=mix(vec3(.27,.285,.3)*conc,vec3(.92,.95,.98)*(.72+.36*t),nm);
    vec3 c=base*(vec3(.0075,.0095,.0125)*(1.+nm*.9)+vec3(.93,.97,1.)*I*.95);c*=.35+.65*smoothstep(0.,1.1,w.y);c*=smoothstep(23.,9.,abs(w.x));
    gl_FragColor=vec4(srgb(c*mode.x),1.);}` })); scene.add(wall);
  const nameC = document.createElement('canvas'), nameT = new T.CanvasTexture(nameC); U.tName.value = nameT; nameT.anisotropy = 8;
  const letter = () => { nameC.width = 1500; nameC.height = 720; const c = nameC.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1500, 720); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = 'rtl'; let f = 520; c.font = `800 ${f}px Alexandria`; f *= 1440 / c.measureText('كشّاف').width; f = Math.min(f, 560); c.font = `800 ${f}px Alexandria`; c.fillText('كشّاف', 750, 520); nameT.needsUpdate = true };
  letter();

  /* beams in the air and the glare of each lamp */
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, c: { value: new T.Color('#dcecff') } }, vertexShader: 'varying vec3 n,v;varying float t;void main(){t=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying float t;uniform float a;uniform vec3 c;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,a*f*f*pow(t,2.2)*.17);}' });
  const cone = new T.ConeGeometry(1.75, 6.9, 40, 1, true).translate(0, -3.45, 0).rotateX(-Math.PI / 2), beams = [1, -1].map(s => { const m = new T.Mesh(cone, beamM); m.position.set(s * lampAt.x, lampAt.y, lampAt.z); m.renderOrder = 5; scene.add(m); return m });
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.08, 'rgba(255,255,255,.9)'); g.addColorStop(.25, 'rgba(255,255,255,.22)'); g.addColorStop(.6, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
  const flare = [1, -1].map(s => { const m = new T.Sprite(new T.SpriteMaterial({ map: dot, color: '#e6f2ff', blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.position.set(s * lampAt.x, lampAt.y, lampAt.z + .05); m.renderOrder = 6; scene.add(m); return m });
  const posts = Array.from({ length: 10 }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: dot, color: '#ffa648', blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.scale.setScalar(1.7); m.renderOrder = 6; scene.add(m); return m });

  /* ---------- moving between places ---------- */
  const at0 = { T: V(0, .8, .4), th: Math.PI - .3, el: .1, r: 7, f: 36, x: 0, y: 0 }, cur = { ...at0, T: at0.T.clone() }; let to = cur, uth = 0, uel = 0, vth = 0, place = 'night', wantPlace = 'night', dip = 1, W = 1, H = 1, dirty = 9, last = 0, cover = false, lampK = 0, tubeK = -.2, tubeC = -.2, spd = 0, wantSpd = 0, gone = 0, going = false, dpr = 1, slow = 0;
  const open = { hood: 0, door: 0 }, want = { hood: 0, door: 0 }, S = { lights: false, q: soft ? .7 : 1 };
  const size = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.75, 2600 / W) * (S.q || 1); R.setPixelRatio(dpr); R.setSize(W, H, false); dirty = 9 };
  const pose = { night: { off: 1, set: [1, 0, 0] }, bay: { set: [0, 1, 0] }, road: { set: [0, 0, 1] } };
  function dress() { U.mode.value.fromArray(pose[place].set); wall.visible = place === 'night'; posts.forEach(p => p.visible = place === 'road'); twin.root.visible = place !== 'bay' || W > 900 }
  const step = now => {
    requestAnimationFrame(step); const dt = Math.min((now - last) / 1000 || .016, .05); last = now; if (cover || document.hidden) return;
    const k = 1 - Math.exp(-dt * (still ? 60 : 4.2)); let mv = 0; const go = (o, p, v, kk = k) => { const d = v - o[p]; if (Math.abs(d) > 1e-4) { o[p] += d * kk; mv += Math.abs(d) } };
    if (wantPlace !== place) { dip -= dt * 3.4; mv = 1; if (dip <= 0) { place = wantPlace; dip = 0; dress(); if (place !== 'night') { cur.th = ((cur.th + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI } } } else if (dip < 1) { dip = Math.min(1, dip + dt * 2.6); mv = 1 }
    for (const p of ['th', 'el', 'r', 'f', 'x', 'y']) go(cur, p, to[p]); for (const p of 'xyz') go(cur.T, p, to.T[p]);
    if (!drag) { uth += vth * dt; vth *= Math.exp(-dt * 3); if (Math.abs(vth) > .01) mv = 1; if (to.hold !== 1) { uth -= uth * k * .25; uel -= uel * k * .25; if (Math.abs(uth) > .002) mv = 1 } }
    const L = { v: lampK }; const wl = place === 'road' ? 1 : S.lights && place === 'night' ? 1 : 0; if (lampK !== wl) { lampK = still ? wl : clamp(lampK + (wl > lampK ? dt * 3.2 : -dt * 5)); mv = 1 }
    go(open, 'hood', want.hood, k * .8); go(open, 'door', want.door, k * .8); const tw = { v: tubeC }; go(tw, 'v', tubeK, k * 1.6); tubeC = tw.v;
    const sp = { v: spd }; go(sp, 'v', still ? 0 : wantSpd, 1 - Math.exp(-dt * 1.3)); spd = sp.v; if (going) { gone += dt * (4 + gone * 1.6); mv = 1 } else if (gone) gone = 0;
    if (spd > .02 && place === 'road') mv = 1; if (mv > .0008) dirty = Math.max(dirty, 2); if (dirty <= 0) return; dirty--;
    if (log && log.length < 6) lap('frame'); const flick = place === 'night' && lampK > 0 && lampK < 1 ? (Math.sin(lampK * 40) > -.2 ? 1 : .35) : 1, lk = ease(lampK) * flick;
    U.run.value += spd * dt; const run = U.run.value;
    for (const c of [car, twin]) { c.root.position.z = gone; c.g.hood.rotation.x = open.hood * .62; c.g.doorL.rotation.y = -open.door * 1.05; c.g.doorR.rotation.y = open.door * 1.05; for (const w of ['wFL', 'wFR', 'wRL', 'wRR']) c.g[w].rotation.x = run / .384 }
    const nightK = place === 'night'; scene.environment = place === 'bay' ? envs.bay : place === 'road' ? envs.road : lk > .5 ? envs.on : envs.off;
    const bayFlick = place === 'bay' && dip < 1 ? (dip < .25 ? 0 : dip < .4 ? .8 : dip < .52 ? .12 : dip < .7 ? 1 : .55 + .45 * dip) : ease(dip);
    scene.environmentIntensity = (place === 'bay' ? 1.02 : place === 'road' ? 1.15 : lk > .5 ? .35 + .85 * lk : 1) * bayFlick; scene.environmentRotation.set(place === 'road' ? run / 12 * Math.PI / 3 * 2 : 0, 0, place === 'bay' ? tubeC * 1.05 : 0);
    U.mode.value.fromArray(pose[place].set).multiplyScalar(bayFlick); U.lamp.value = lk; U.brake.value = nightK ? lk : .8;
    M.Headlight.emissiveIntensity = lk * 7; M.Brakelight.emissiveIntensity = nightK ? .06 + lk * 7 : place === 'road' ? 5 : .0; plateM.color.setScalar(place === 'bay' ? .92 : place === 'road' ? .4 : .1 + lk * .5);
    const th = cur.th + uth, el = clamp(cur.el + uel, .02, .9), r = cur.r, ce = Math.cos(el); cam.position.set(cur.T.x + Math.sin(th) * r * ce, Math.max(.22, cur.T.y + Math.sin(el) * r), cur.T.z + Math.cos(th) * r * ce); if (nightK) cam.position.z = Math.min(cam.position.z, 8.6);
    cam.up.set(0, 1, 0); cam.lookAt(cur.T); if (cam.fov !== cur.f || 1) { cam.fov = cur.f; cam.aspect = W / H; cam.setViewOffset(W, H, cur.x * W, cur.y * H, W, H) }
    const toCam = Math.cos(Math.atan2(cam.position.x, cam.position.z - lampAt.z)); beamM.uniforms.a.value = lk * (nightK ? 1 : .35); beams.forEach((b, i) => { b.visible = lk > .02; b.position.z = lampAt.z + gone }); flare.forEach((f, i) => { const s = clamp(toCam) ** 3 * lk; f.visible = s > .01; f.scale.setScalar(.35 + 1.5 * s); f.position.z = lampAt.z + .05 + gone });
    if (place === 'road') posts.forEach((p, i) => { const s = i % 2 ? -1 : 1; let z = ((-run + (i >> 1) * 12 + (s < 0 ? 6 : 0)) % 60 + 60) % 60 - 24; p.position.set(s * 5.2, 4.6, z); p.material.opacity = clamp((34 - Math.abs(z)) / 14) });
    const t0 = performance.now(); R.render(scene, cam); if (S.tick) S.tick();
    if (spd > .5) { slow = mix(slow, now - (S.prev || now - 16), .06); if (slow > 42 && (S.q || 1) > .6) { S.q = (S.q || 1) * .8; slow = 16; size() } } S.prev = now;
  };
  let drag = null;
  const api = {
    lampAt, size, letter, place(p) { if (p !== wantPlace) { wantPlace = p; dirty = 9; if (dip > 1) dip = 1 } }, pose(p) { to = p; vth = 0; dirty = 9 }, jump(p) { Object.assign(cur, p, { T: p.T.clone() }); to = p; uth = uel = 0; dirty = 9 },
    lights(v) { S.lights = v; dirty = 9 }, get lit() { return S.lights }, paint(c) { paint.color.set(c); dirty = 9 }, tube(v) { tubeK = v; dirty = 9 }, open(o) { Object.assign(want, o); dirty = 9 }, speed(v) { wantSpd = v; dirty = 9 }, go(v) { going = v; dirty = 9 },
    cover(v) { if (v !== cover) { cover = v; last = performance.now(); S.prev = 0; dirty = 9 } }, tick(f) { S.tick = f }, name(x, y, w, h) { U.nameAt.value.set(x, y, w, h); dirty = 9 }, get now() { return place }, get dirty() { return dirty },
    grab(x, y) { drag = { x, y, uth, uel, t: performance.now() }; vth = 0 }, drag(x, y) { if (!drag) return; const n = drag.uth - (x - drag.x) / W * 4.4, t = performance.now(); vth = clamp((n - uth) / Math.max(.008, (t - drag.t) / 1000), -4, 4); drag.t = t; uth = n; uel = drag.uel + (y - drag.y) / H * .9; dirty = 9 }, drop() { drag = null; dirty = 9 },
    spot(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z, cam: cam.position } }, V
  };
  size(); dress(); lap('built'); for (const [p, e] of [['bay', envs.bay], ['road', envs.road], ['night', envs.on]]) { place = p; dress(); scene.environment = e; cam.position.set(4, 2, -6); cam.lookAt(0, .5, 0); R.render(scene, cam); lap(p); say(p === 'night' ? .99 : .95); await new Promise(r => setTimeout(r, 0)) } lap('warm'); say(1); requestAnimationFrame(step); window.KS = api; api.log = log; api.info = R.info; return api;
}
