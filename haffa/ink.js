/* Perfume in clear liquid: a small Navier-Stokes solver on the GPU. Three dyes are carried by the
   flow; the last pass turns them into light absorbed by coloured liquid, so a change of scent
   recolours everything already on the screen. */
window.Ink = (() => { try {
  const cv = document.getElementById('ink'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) { document.documentElement.classList.add('no-ink'); return null }
  gl.getExtension('OES_texture_float_linear');
  const VS = `#version 300 es
  in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  const H = `#version 300 es
  precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform vec2 t;`;
  const src = {
    splat: `uniform sampler2D u;uniform float r,asp;uniform vec3 c;uniform vec2 at;void main(){vec2 d=v-at;d.x*=asp;o=vec4(texture(u,v).xyz+exp(-dot(d,d)/r)*c,1.);}`,
    adv: `uniform sampler2D u,q;uniform float dt,k;void main(){vec2 c=v-dt*texture(u,v).xy*t;o=texture(q,c)/(1.+k*dt);}`,
    div: `uniform sampler2D u;void main(){float L=texture(u,v-vec2(t.x,0)).x,R=texture(u,v+vec2(t.x,0)).x,B=texture(u,v-vec2(0,t.y)).y,T=texture(u,v+vec2(0,t.y)).y;vec2 C=texture(u,v).xy;if(v.x-t.x<0.)L=-C.x;if(v.x+t.x>1.)R=-C.x;if(v.y+t.y>1.)T=-C.y;if(v.y-t.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0,0,1);}`,
    curl: `uniform sampler2D u;void main(){o=vec4(.5*(texture(u,v+vec2(t.x,0)).y-texture(u,v-vec2(t.x,0)).y-texture(u,v+vec2(0,t.y)).x+texture(u,v-vec2(0,t.y)).x),0,0,1);}`,
    vort: `uniform sampler2D u,w;uniform float dt,e;void main(){float L=texture(w,v-vec2(t.x,0)).x,R=texture(w,v+vec2(t.x,0)).x,B=texture(w,v-vec2(0,t.y)).x,T=texture(w,v+vec2(0,t.y)).x,C=texture(w,v).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=e*C;f.y*=-1.;o=vec4(clamp(texture(u,v).xy+f*dt,-900.,900.),0,1);}`,
    prs: `uniform sampler2D u,w;void main(){o=vec4((texture(u,v-vec2(t.x,0)).x+texture(u,v+vec2(t.x,0)).x+texture(u,v-vec2(0,t.y)).x+texture(u,v+vec2(0,t.y)).x-texture(w,v).x)*.25,0,0,1);}`,
    grad: `uniform sampler2D u,w;void main(){o=vec4(texture(w,v).xy-.5*vec2(texture(u,v+vec2(t.x,0)).x-texture(u,v-vec2(t.x,0)).x,texture(u,v+vec2(0,t.y)).x-texture(u,v-vec2(0,t.y)).x),0,1);}`,
    show: `uniform sampler2D dye,vel,word;uniform vec2 S;uniform vec3 G,K0,K1,K2,D;uniform vec4 B,W;uniform vec4 C[3];uniform float F,tm;
    float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 p=vec2(v.x,1.-v.y)*S,b=(p-B.xy)/B.zw;
      float in_=smoothstep(.035,.05,b.x)*smoothstep(.965,.95,b.x)*smoothstep(.438,.442,b.y)*smoothstep(.852,.842,b.y);
      vec2 r=p;float c=(b.x-.5)/.46;r.x=mix(p.x,B.x+B.z*.5+(p.x-B.x-B.z*.5)*mix(.8,1.7,pow(min(abs(c),1.),5.)),in_);
      vec2 uv=vec2(r.x/S.x,1.-r.y/S.y);vec3 d=max(texture(dye,uv).xyz,0.);vec2 u=texture(vel,uv).xy;
      float m=1.;for(int i=0;i<3;i++){vec2 q=max(max(C[i].xy-p,p-C[i].zw),0.);m=min(m,mix(.2,1.,smoothstep(0.,150.,length(q)))+step(C[i].z-C[i].x,1.));}
      d*=mix(m,1.-F*.93,in_);float s=d.x+d.y+d.z;d*=1.45/(1.45+s);
      vec2 wq=(r-u*vec2(1.,-1.)*.075*clamp(S.x/1300.,.22,1.)-W.xy)/W.zw;float w=(wq.x>0.&&wq.x<1.&&wq.y>0.&&wq.y<1.)?texture(word,wq).a:0.;
      vec3 a=K0*d.x+K1*d.y+K2*d.z;vec3 col=mix(G,D,w)*exp(-a*1.25);
      col*=mix(vec3(1.),exp(-(K0*.5+K1*.5)*.42),in_*(1.-F));
      col=mix(col,vec3(1.),in_*F*.75);
      o=vec4(col+(rnd(gl_FragCoord.xy+tm)-.5)*.014,1.);}`
  };
  // start every compile and link first, ask for results after: drivers can then do them side by side
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x };
  const P = {}, vs = sh(gl.VERTEX_SHADER, VS), made = Object.keys(src).map(n => [n, gl.createProgram(), sh(gl.FRAGMENT_SHADER, H + src[n])]);
  for (const [, g, f] of made) { gl.attachShader(g, vs); gl.attachShader(g, f); gl.bindAttribLocation(g, 0, 'p'); gl.linkProgram(g) }
  const ready = () => { for (const [n, g, f] of made) { if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(f)); const u = {}; for (let i = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i--;) { const a = gl.getActiveUniform(g, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(g, a) } P[n] = { g, u } } };
  ready();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t };
  const fbo = (w, h) => { const t = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h } };
  const two = (w, h) => ({ a: fbo(w, h), b: fbo(w, h), swap() { [this.a, this.b] = [this.b, this.a] } });
  const use = (n, to, o = {}) => { const { g, u } = P[n]; gl.useProgram(g); let i = 0; for (const k in o) { const x = o[k], l = u[k]; if (l == null) continue; if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, i++) } else if (typeof x == 'number') gl.uniform1f(l, x); else if (x.length > 4) gl.uniform4fv(l, x); else gl['uniform' + x.length + 'fv'](l, x) } gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3) };

  let W = 1, Hh = 1, q = 1, V, Dy, Pr, Dv, Cu, ts, asp;
  const word = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const first = !V, turned = V && Math.abs(w / h - asp) > .15; W = w; Hh = h; asp = w / h;
    const dpr = Math.min(devicePixelRatio || 1, 1.5) * q; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if (first || turned) { const n = 112, d = matchMedia('(pointer:coarse)').matches ? 320 : 448, r = (m) => asp > 1 ? [Math.round(m * asp), m] : [m, Math.round(m / asp)]; const s = r(n), e = r(d); ts = [1 / s[0], 1 / s[1]]; V = two(...s); Pr = two(...s); Dv = fbo(...s); Cu = fbo(...s); Dy = two(...e) }
  };
  const api = {
    still, b: [0, 0, 1, 1], w: [0, -9e3, 1, 1], calm: new Float32Array(12), fill: 0, G: [1, .96, .87], D: [.4, .1, 0], K: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
    splat(x, y, dx, dy, dye, r = .0022, amt = 1) { const at = [x / W, 1 - y / Hh]; use('splat', V.b, { u: V.a.t, r: r * 1.4, asp, c: [dx, -dy, 0], at }); V.swap(); if (dye) { use('splat', Dy.b, { u: Dy.a.t, r, asp, c: dye.map(v => v * amt), at }); Dy.swap() } },
    step(dt) {
      use('curl', Cu, { t: ts, u: V.a.t }); use('vort', V.b, { t: ts, u: V.a.t, w: Cu.t, dt, e: 22 }); V.swap();
      use('div', Dv, { t: ts, u: V.a.t }); for (let i = 0; i < 14; i++) { use('prs', Pr.b, { t: ts, u: Pr.a.t, w: Dv.t }); Pr.swap() }
      use('grad', V.b, { t: ts, u: Pr.a.t, w: V.a.t }); V.swap(); use('adv', V.b, { t: ts, u: V.a.t, q: V.a.t, dt, k: .45 }); V.swap();
      use('adv', Dy.b, { t: ts, u: V.a.t, q: Dy.a.t, dt, k: .2 }); Dy.swap();
    },
    show(tm) { use('show', null, { dye: Dy.a.t, vel: V.a.t, word, S: [W, Hh], G: this.G, D: this.D, K0: this.K[0], K1: this.K[1], K2: this.K[2], B: this.b, W: this.w, C: this.calm, F: this.fill, tm: tm % 7 }) },
    text(c) { gl.bindTexture(gl.TEXTURE_2D, word); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c) },
    quality(v) { q = v; size() }, get q() { return q }, get W() { return W }, get H() { return Hh }, size
  };
  size(); cv.addEventListener('webglcontextlost', () => { api.dead = true; document.documentElement.classList.add('no-ink') });
  return api;
} catch (e) { document.documentElement.classList.add('no-ink'); return null } })();
