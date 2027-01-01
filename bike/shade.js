import * as T from '../shared/js/three.plus.min.js';
/* Soft directional shadows. A shadow is crisp where a thing touches what it falls on and opens up with distance, the way it does under a wide light:
   first look for what is in the way and how far off it is, then blur by that much (percentage-closer soft shadows). */
export const sunU = { uSoft: { value: new T.Vector4() }, uLeast: { value: 0 } };
const WIDE = .2, SPREAD = .046;                            // the widest edge, and how fast edges open, in the units of the road
export const GLSL = (look, fill) => `uniform vec4 uSoft;uniform float uLeast;
vec2 ring(int i,float n,float a){float t=float(i)*2.39996323+a;return vec2(cos(t),sin(t))*sqrt((float(i)+.5)/n);}
float softShadow(sampler2D m,vec2 size,float amount,float bias,float rad,vec4 q){
vec3 p=q.xyz/q.w,dx=dFdx(p),dy=dFdy(p);float det=dx.x*dy.y-dx.y*dy.x;
vec2 g=abs(det)<1e-14?vec2(0.):clamp(vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det,-2.,2.);p.z+=bias;
if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,d=0.,n=0.;
for(int i=0;i<${look};i++){vec2 o=ring(i,${look}.,a)*uSoft.xy;float z=textureLod(m,p.xy+o,0.).r;if(z<p.z+dot(g,o)){d+=z;n+=1.;}}
if(n<.5)return 1.;
vec2 r=uSoft.xy*clamp((p.z-d/n)*uSoft.z,uLeast,1.);float s=0.;
for(int i=0;i<${fill};i++){vec2 o=ring(i,${fill}.,a+1.7)*r;s+=step(p.z+dot(g,o),textureLod(m,p.xy+o,0.).r);}
return mix(1.,s/${fill}.,amount);}`;
// how wide the shadow camera sees decides how big those distances are in its picture
export const fitSun = sun => { const c = sun.shadow.camera, w = c.right - c.left, h = c.top - c.bottom; sunU.uSoft.value.set(WIDE / w, WIDE / h, (c.far - c.near) * SPREAD / WIDE, 0); sunU.uLeast.value = Math.max(.013, 1.4 * w / sun.shadow.mapSize.x) / WIDE };
// puts the soft version in the place of the built-in one; skip is a test in GLSL for surfaces no shadow can reach
export const soften = (s, glsl, skip) => { Object.assign(s.uniforms, sunU); s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>\n${glsl}\n#define getShadow(a,b,c,d,e,f) ${skip ? `(${skip}?1.:softShadow(a,b,c,d,e,f))` : 'softShadow(a,b,c,d,e,f)'}`) };
