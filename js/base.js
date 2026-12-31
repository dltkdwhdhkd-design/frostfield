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

/* 패드에 저장된 예전 화면이 뜨면 스스로 새 버전으로 바꾼다. 버전이 섞이면 모둠에 못 들어가는 학생이 생긴다 */
export const VER=+new URL(import.meta.url).searchParams.get('v')||0;
let upd=null;export const update=()=>upd??=check();
async function check(){try{const r=await Promise.race([fetch(location.href.split('#')[0],{cache:'reload'}),new Promise((_,n)=>setTimeout(n,5000))]),v=+((await r.text()).match(/base\.js\?v=(\d+)/)||[])[1]||0;if(v>VER&&sessionStorage.getItem('ff-ver')!==String(v)){sessionStorage.setItem('ff-ver',v);location.reload();return true}}catch{}return false}
export const cv=document.createElement('canvas');document.body.prepend(cv);
/* 그래픽을 켤 수 없는 기기에서도 교사 화면은 수업 방을 이어 가야 하므로, 그리지 않는 가짜로 대신한다 */
export let noGL=false;const mkRen=()=>{try{return new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){noGL=true;const f=()=>{};return {shadowMap:{},info:{},setPixelRatio:f,setSize:f,render:f,setRenderTarget:f,compileAsync:async()=>{},getContext:()=>({getExtension:()=>null,getParameter:()=>'',isContextLost:()=>true})}}};
export const ren=mkRen();
ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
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
export const Q={lv:touch?1:3,auto:true,rs:1,px:1,onset:[]};
export function setQ(lv,auto=Q.auto){Q.lv=lv;Q.auto=auto;const q=LV[lv];if(!auto)Q.rs=1;Q.px=Math.min(devicePixelRatio||1,q.px)*Q.rs;Q.g=q.g;Q.leaf=q.leaf;Q.post=q.post;
  sun.castShadow=q.sh>0;if(q.sh){sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null}
  if(q.post&&!comp&&!noGL)mkComp();Q.onset.forEach(f=>f());size()}
export function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Q.px);ren.setSize(w,h,false);if(comp){comp.setPixelRatio(Q.px);comp.setSize(w,h)}cam.aspect=w/h;if(Q.shift)cam.setViewOffset(w,h,-Q.shift/2,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();ov.width=w;ov.height=h}
addEventListener('resize',size);addEventListener('ff-size',size);
let fr=0;export const render=()=>{ren.shadowMap.needsUpdate=!sun.shadow.map||++fr%2===0;Q.post&&comp?comp.render():ren.render(scene,cam)}; // 그림자는 두 번에 한 번 새로 그린다
/* 처음 쓰는 마법이나 젤리에서 멈칫하지 않게 미리 준비한다 */
export const ready=(o,ms=1500)=>{if(noGL||ren.getContext().isContextLost())return Promise.resolve();ren.setRenderTarget(Q.post&&comp?comp.renderTarget1:null);const p=o?ren.compileAsync(o,cam,scene):ren.compileAsync(scene,cam);ren.setRenderTarget(null);return Promise.race([p,new Promise(r=>setTimeout(r,o?ms:5000))]).catch(()=>{})};
/* 자동 화질. 먼저 해상도를 조금 낮추고, 그래도 느리면 화질 단계를 낮춘다. 단계를 바꾸면 잠깐 멈추므로 알맞은 단계를 기기에 적어 두고 다음에는 거기서 시작한다 */
const ST=[[0,.86],[0,1],[1,.74],[1,.87],[1,1],[2,.86],[2,1],[3,1]];
let fa=0,fn=0,good=0,si=7,top=7,skip=0,goal=46,was=0,flat=0;export let fps=60;
export const power=()=>si*100+Math.min(fps,99); // 방장을 고를 때 쓴다
function go(i){si=clamp(i,0,7);const [l,r]=ST[si];Q.rs=r;skip=1;if(l!==Q.lv)setQ(l,true);else{Q.px=Math.min(devicePixelRatio||1,LV[l].px)*r;size()}}
function guess(){if(self.TEST)return touch?4:7;let n='';try{const g=ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{}
 return /swiftshader|llvmpipe|basic render|software/i.test(n)?0:/NVIDIA|GeForce|RTX|GTX|Radeon (RX|Pro)|Apple M/i.test(n)?7:(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4?2:touch||/Mali|Adreno|PowerVR|UHD|HD Graphics|Celeron/i.test(n)?4:5}
export function autoQ(){let k=null;try{k=localStorage.getItem('ff-qs')}catch{}Q.auto=true;Q.lv=-1;top=touch?6:7;good=flat=0;goal=46;go(k!=null&&k>=0&&k<8?Math.min(+k,top):guess())}
/* 그래픽이 끊기면 화질을 낮춰 두고, 돌아오면 이어서 그린다 */
export function glWatch(f){cv.addEventListener('webglcontextlost',()=>{top=Math.min(top,Math.max(0,si-2),4);try{localStorage.setItem('ff-qs',top);if(!Q.auto){localStorage.setItem('ff-q','auto')}}catch{}f(true)});cv.addEventListener('webglcontextrestored',()=>{Q.auto=true;Q.lv=-1;go(top);f(false)});if(noGL)f(true)}
export function adapt(d){if(noGL||ren.getContext().isContextLost())return;if(d>.5)return;fa+=d;fn++;if(fa<1.5)return;fps=Math.round(fn/fa);fa=fn=0;if(!Q.auto||document.hidden)return;if(skip>0){skip--;return}
 if(fps<goal&&si>0){if(was){flat=fps<was*1.07?flat+1:0;if(flat>1&&fps>24){goal=fps-6;top=Math.min(7,si+2);was=flat=0;return go(si+2)}}was=fps;good=0;top=si-1;return go(si-(fps<goal*.5?2:1))} // 낮춰도 빨라지지 않으면 화질 탓이 아니다
 was=flat=0;if(++good===3)try{localStorage.setItem('ff-qs',si)}catch{}if(fps>=57&&si<top&&good>=6&&ST[si+1][0]===Q.lv){good=0;go(si+1)}}

export const tex=(d,w,h,f,t,o={})=>{const x=new T.DataTexture(d,w,h,f,t);x.magFilter=T.LinearFilter;x.minFilter=T.LinearFilter;Object.assign(x,o);x.needsUpdate=true;return x};
export const TM='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
export const EL=[
 {k:'ice',n:'얼음',c:'#8fe0ff',rgb:[.6,1,1.35]},
 {k:'fire',n:'불',c:'#ff8a3c',rgb:[1.6,.62,.16]},
 {k:'water',n:'물',c:'#5aa6ff',rgb:[.32,.68,1.35]},
 {k:'bolt',n:'번개',c:'#ffe14a',rgb:[1.5,1.25,.35]}];
update(); // 받는 동안 다른 준비를 함께 한다
