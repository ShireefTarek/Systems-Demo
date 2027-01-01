import * as T from '../shared/js/three.plus.min.js';
import { soften } from './shade.js';
/* Asphalt and worn kerb paint made of noise: stones, patches, cracks and stains are worked out on the graphics card once, then tiled.
   The tiling simplex noise is psrnoise from webgl-noise, https://github.com/stegu/webgl-noise
   Copyright (c) 2016 Stefan Gustavson, 2011 Ashima Arts. MIT license: free to use, copy, modify and distribute, provided this notice is kept; provided "as is", without warranty. */
const NOISE = `
vec3 mod289(vec3 x) {
return x - floor(x * (1.0 / 289.0)) * 289.0;
}
vec3 permute(vec3 x) {
return mod289(((x*34.0)+10.0)*x);
}
vec2 rgrad2(vec2 p, float rot) {
float u = permute(vec3(permute(vec3(p.x)).x + p.y)).x * 0.0243902439 + rot; 
u = fract(u) * 6.28318530718; 
return vec2(cos(u), sin(u));
}
float psrnoise(vec2 pos, vec2 per, float rot) {
pos.y += 0.001;
vec2 uv = vec2(pos.x + pos.y*0.5, pos.y);
vec2 i0 = floor(uv);
vec2 f0 = fract(uv);
vec2 i1 = (f0.x > f0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
vec2 p0 = vec2(i0.x - i0.y * 0.5, i0.y);
vec2 p1 = vec2(p0.x + i1.x - i1.y * 0.5, p0.y + i1.y);
vec2 p2 = vec2(p0.x + 0.5, p0.y + 1.0);
i1 = i0 + i1;
vec2 i2 = i0 + vec2(1.0, 1.0);
vec2 d0 = pos - p0;
vec2 d1 = pos - p1;
vec2 d2 = pos - p2;
vec3 xw = mod(vec3(p0.x, p1.x, p2.x), per.x);
vec3 yw = mod(vec3(p0.y, p1.y, p2.y), per.y);
vec3 iuw = xw + 0.5 * yw;
vec3 ivw = yw;
vec2 g0 = rgrad2(vec2(iuw.x, ivw.x), rot);
vec2 g1 = rgrad2(vec2(iuw.y, ivw.y), rot);
vec2 g2 = rgrad2(vec2(iuw.z, ivw.z), rot);
vec3 w = vec3(dot(g0, d0), dot(g1, d1), dot(g2, d2));
vec3 t = 0.8 - vec3(dot(d0, d0), dot(d1, d1), dot(d2, d2));
t = max(t, 0.0);
vec3 t2 = t * t;
vec3 t4 = t2 * t2;
float n = dot(t4, w);
return 11.0*n;
}
float N(vec2 p,float n){return psrnoise(p*n,vec2(n),0.)*.5+.5;}
float fbm(vec2 p,float n){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*N(p,n);n*=2.;a*=.5;}return s*1.03;}
vec3 hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
/* nearest stone and the gap to the next one, on a grid of n cells that repeats */
vec4 cell(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec3 h=hash(mod(i+g,n));float d=length(g+h.xy*.82+.09-f);if(d<a){b=a;a=d;id=mod(i+g,n);}else if(d<b)b=d;}return vec4(a,b-a,id);}
`;
// fine: slope of the surface in rg, colour of every stone in b, height in a
const FINE = `vec2 H(vec2 p){vec4 a=cell(p,46.),b=cell(p+.37,24.);vec3 ha=hash(a.zw+7.),hb=hash(b.zw+31.);
float s=smoothstep(0.,.22,a.y)*(.35+.65*ha.x),big=step(.74,hb.x)*smoothstep(.05,.26,b.y);float g=N(p,150.),h=mix(s*.62,.55+.45*hb.y,big)*.86+g*.14;
float t=mix(.26+.5*ha.y*s+.26*step(.9,ha.z),.42+.5*hb.z,big);return vec2(h,t*(.8+.4*g));}
void main(){float e=1./900.;vec2 h=H(u);gl_FragColor=vec4(.5+(h.x-H(u+vec2(e,0.)).x)*1.1,.5+(h.x-H(u+vec2(0.,e)).x)*1.1,h.y,h.x);}`;
// wide: worn patches in r, cracks in g, stains in b, dust in a
const WIDE = `void main(){vec2 q=u+(vec2(fbm(u+.2,6.),fbm(u+.7,6.))-.5)*.085;vec4 a=cell(q,5.),b=cell(q+.31+(vec2(N(u,40.),N(u+.5,40.))-.5)*.012,13.);
float m=smoothstep(.46,.62,fbm(u+.43,4.)),c=(1.-smoothstep(.0,.021,a.y))*smoothstep(.36,.5,fbm(u+.11,4.)),d=(1.-smoothstep(0.,.05,b.y))*m*.75;
float o=0.;for(int i=0;i<9;i++){vec3 h=hash(vec2(float(i)*7.3+2.,5.));vec2 v=abs(u-h.xy);v=min(v,1.-v);o=max(o,smoothstep(.05+.05*h.z,.0,length(v)+(fbm(u,8.)-.5)*.07));}
gl_FragColor=vec4(fbm(u,4.),max(c,d),o,fbm(u+.6,22.));}`;

const bake = (rend, frag, n) => {
  const rt = new T.WebGLRenderTarget(n, n, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, anisotropy: Math.min(8, rend.capabilities.getMaxAnisotropy()) });
  const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 u;${NOISE}${frag}`, depthTest: false, depthWrite: false })); m.frustumCulled = false; s.add(m);
  const old = rend.getRenderTarget(); rend.setRenderTarget(rt); rend.render(s, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); rend.setRenderTarget(old); m.geometry.dispose(); m.material.dispose(); return rt.texture
};

/* one material for everything the wheels touch. kd.x: 0 kerb face, 1 kerb top, 2 road behind, 3 road in front, 4 clean studio floor; kd.y: how far down the kerb */
export default (rend, colours, block, shade) => {
  const n = 1024, U = { uM: { value: bake(rend, FINE, n) }, uF: { value: bake(rend, WIDE, n) }, uC: { value: colours }, uB: { value: [0, 0, 0, 0, 0] }, uT: { value: .4 }, uSky: { value: null }, uEye: { value: new T.Vector3() } };
  const m = new T.MeshLambertMaterial({ vertexColors: true, shadowSide: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); soften(s, shade, 'vk.x>2.5&&vk.x<3.5');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 kd;varying vec2 vk;varying vec3 rw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrw=(modelMatrix*vec4(position,1.)).xyz;vk=kd;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vk;varying vec3 rw;uniform sampler2D uM,uF;uniform vec3 uC[6],uSky,uEye;uniform float uB[5],uT;vec4 mi,ma;float wet,paper;vec3 ground;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float x=rw.x+(rw.y+(vk.x>2.5&&vk.x<3.5?uT:0.))*.2,fw=fwidth(x);ground=uC[0];for(int i=0;i<5;i++)ground=mix(ground,uC[i+1],smoothstep(-fw,fw,x-uB[i]));
paper=smoothstep(-fw,fw,x-uB[4]);wet=smoothstep(uB[1]-.02,uB[1]+.02,x)*(1.-smoothstep(uB[2]-.02,uB[2]+.02,x));
vec2 q=vk.x<.5?vec2(rw.x,vk.y*uT):rw.xz;mi=texture2D(uM,q/1.3);ma=texture2D(uF,q/7.7+.13);vec4 far=texture2D(uF,q.yx/3.1+.4);
if(vk.x<1.5){ /* painted concrete, chipped along its edges and joints */
float j=abs(fract(rw.x/${block.toFixed(3)})-.5)*2.,top=vk.x<.5?1.-vk.y:1.,w=far.r*.5+mi.b*.3+far.a*.3+.2*pow(j,10.)+.16*pow(top,5.);w=smoothstep(.79,.83,w);
vec3 stone=vec3(.30,.285,.26)*(.55+.9*mi.b);diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.32*far.r)+.012*far.a,stone,w);
if(vk.x<.5)diffuseColor.rgb*=mix(1.,.42,smoothstep(.5,1.05,vk.y+(far.r-.5)*.7));diffuseColor.rgb*=1.-.75*smoothstep(.972,.99,j);diffuseColor.rgb*=1.-.35*far.b;mi.rg=mix(vec2(.5),mi.rg,.25+.75*w);
}else if(vk.x<2.5){ /* the road behind */
diffuseColor.rgb*=(.38+1.55*mi.b)*(.62+.8*ma.r);diffuseColor.rgb*=1.-.82*max(ma.g,far.g*.8);diffuseColor.rgb*=1.-.45*ma.b;diffuseColor.rgb+=.03*far.a*far.a;}
if(vk.x>1.5&&vk.x<3.5)diffuseColor.rgb*=1.-.5*wet;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(vk.x<3.5){vec2 t=(mi.rg-.5)*2.;normal=normalize(normal+(vk.x<.5?vec3(t.x,t.y,0.)*.5:vec3(t.x,0.,t.y)*1.5));}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
{ vec3 L=normalize(vec3(-.35,.49,.80)),V=normalize(uEye-rw);float hs=pow(max(dot(normal,normalize(L+V)),0.),mix(18.,90.,wet));
if(vk.x>2.5&&vk.x<3.5){ /* the road in front, in the dark shade of each colour, quieter where the words are */
float calm=1.-.45*smoothstep(1.2,4.,rw.z);float g=(.42+1.35*mi.b)*(.68+.62*ma.r)*(1.-.75*ma.g)*(1.-.4*ma.b)*(.62+.75*max(dot(normal,L),0.));float grey=dot(ground,vec3(.3,.5,.2));vec3 tar=mix(ground,vec3(grey)*1.15,.38),c=tar*mix(1.,g*1.22,calm)+(vec3(grey)*.55+.05)*smoothstep(.6,1.,mi.b)*.9*calm;c*=mix(.55,1.,smoothstep(.55,1.05,rw.z));
gl_FragColor.rgb=mix(c,ground,paper);}
if(vk.x>1.5&&vk.x<3.5){float still=wet*smoothstep(.485,.40,ma.r+(mi.a-.5)*.02);vec3 r=reflect(-V,normalize(mix(normal,vec3(0.,1.,0.),still*.85)));gl_FragColor.rgb+=(1.-paper)*(hs*mix(.05,.34,wet)*vec3(1.)+still*uSky*(.05+.42*pow(1.-max(dot(V,vec3(0.,1.,0.)),0.),3.))*(.7+.3*r.y));}
}`)
  };
  m.U = U; return m
};
