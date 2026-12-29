// 공통 도구, 렌더러, 화질
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export {T};
export const $=i=>document.getElementById(i), V3=T.Vector3, PI=Math.PI, TAU=PI*2;
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
export const sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
let seed=11; export const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}; // 모두에게 같은 지형
export const rr=(a,b)=>a+Math.random()*(b-a);
export const hyp=Math.hypot;
export const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp(k);
export const H=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(H(a,b),H(a+1,b),u),lerp(H(a,b+1),H(a+1,b+1),u),v)};
export const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+5,y*2.1)*.27+vn(x*4.3,y*4.3+9)*.15+vn(x*9,y*9)*.08;
export const params=new URLSearchParams(location.search), ios=/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
export let touch=matchMedia('(pointer:coarse)').matches||ios;export const setTouch=v=>{touch=v;document.body.classList.toggle('touch',v)}; // 터치 노트북은 놀다가도 바뀐다

export const cv=document.createElement('canvas');document.body.prepend(cv);
export const ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
export const ov=document.createElement('canvas');ov.id='ov';cv.after(ov);
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.08,900);scene.add(cam);
// 지역마다 따로 보이는 묶음
export const ZG=[0,1,2,3].map(()=>new T.Group);scene.add(...ZG);ZG.forEach((g,i)=>g.visible=!i);
export const FOG=new T.Color('#b3d0e0');scene.fog=new T.Fog(FOG,70,300);
export const SUN=new V3(-.55,.52,-.5).normalize();
export const sun=new T.DirectionalLight('#ffe2ae',3.6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:150});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
export const hemi=new T.HemisphereLight('#bfe0ff','#7d8a4a',1.5);scene.add(sun,sun.target,hemi);
let comp=null,bloom;
function mkComp(){comp=new EffectComposer(ren,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new T.Vector2(4,4),.32,.6,.92);comp.addPass(bloom);comp.addPass(new OutputPass())}

/* 화질: 0 매우 낮음 1 낮음 2 보통 3 높음 */
const LV=[{px:.55,g:.1,leaf:.4,sh:0,post:0},{px:.8,g:.24,leaf:.6,sh:0,post:0},{px:1,g:.55,leaf:.85,sh:1024,post:0},{px:1.5,g:1,leaf:1,sh:2048,post:1}];
export const Q={lv:touch?1:3,auto:true,px:1,onset:[]};
export function setQ(lv,auto=Q.auto){Q.lv=lv;Q.auto=auto;const q=LV[lv];Q.px=Math.min(devicePixelRatio||1,q.px);Q.g=q.g;Q.leaf=q.leaf;Q.post=q.post;
  sun.castShadow=q.sh>0;if(q.sh){sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null}
  if(q.post&&!comp)mkComp();Q.onset.forEach(f=>f());size()}
export function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Q.px);ren.setSize(w,h,false);if(comp){comp.setPixelRatio(Q.px);comp.setSize(w,h)}cam.aspect=w/h;if(Q.shift)cam.setViewOffset(w,h,-Q.shift/2,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();ov.width=w;ov.height=h}
addEventListener('resize',size);addEventListener('ff-size',size);
export const render=()=>Q.post?comp.render():ren.render(scene,cam);
let fa=0,fn=0,good=0,top=touch?2:3;export let fps=60;
export function adapt(d){if(d>.5)return;fa+=d;fn++;if(fa<2)return;fps=Math.round(fn/fa);fa=fn=0;if(!Q.auto||document.hidden)return;if(fps<33&&Q.lv>0){top=Q.lv-1;good=0;setQ(top)}else if(fps>=56&&Q.lv<top){if(++good>=5){good=0;setQ(Q.lv+1)}}else good=0}

export const tex=(d,w,h,f,t,o={})=>{const x=new T.DataTexture(d,w,h,f,t);x.magFilter=T.LinearFilter;x.minFilter=T.LinearFilter;Object.assign(x,o);x.needsUpdate=true;return x};
export const TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
export const EL=[
 {k:'ice',n:'얼음',c:'#8fe0ff',rgb:[.6,1,1.35]},
 {k:'fire',n:'불',c:'#ff8a3c',rgb:[1.6,.62,.16]},
 {k:'water',n:'물',c:'#5aa6ff',rgb:[.32,.68,1.35]},
 {k:'bolt',n:'번개',c:'#ffe14a',rgb:[1.5,1.25,.35]}];
