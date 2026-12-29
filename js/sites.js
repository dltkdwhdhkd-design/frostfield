// 봉인석, 방앗간, 모닥불, 관문, 야영지
import {T,V3,PI,TAU,clamp,lerp,rr,hyp,ZG,cam} from './base.js';
import {solid,gH,FIRES,COIL,GAPS,LEAK,SEALS,MILL,GATE,DRAFT,MESA,CAMP,toonM,toonP,kit,kitM,part,sph,line,U,WL} from './world.js';
import {iceMat,beam,flame,P,mist,shards,bolt,flash} from './fx.js';
import {tongue} from './spell.js';
import {MD,TX} from './models.js';
const scene=ZG[0];
const stone=toonM('#a89f99'),wood=toonM('#7d5a3b'),dark=toonM('#4d3a2c'),thatch=toonM('#cda453'),clay=toonM('#e3d2b0'),copper=toonM('#c4743a'),cloth=toonM('#d9c69c'),red=toonM('#b8503c'),L=line(.03);
export const grp=(x,z,y=gH(x,z),par=scene)=>{const g=new T.Group;g.position.set(x,y,z);par.add(g);return g};
/* 봉인석 */
const onM=iceMat(1,[.1,.35,.6],[.55,1.1,1.5],.8),offM=iceMat(1,[.02,.12,.25],[.12,.35,.5],0);
const sealM=toonM('#ffffff',{map:TX.seal},{},toonP);
export const mkSeal=par=>s=>{const g=grp(s.x,s.z,undefined,par);g.rotation.y=Math.atan2(-s.f[0],-s.f[1]);part(g,MD.seal.seal,sealM,0,-.06,0,L);part(g,MD.seal.seal_ring,stone,0,-.06,0,line(.014));
 const cg=MD.seal.crystal.clone().center(),c=new T.Mesh(cg,offM);c.position.set(0,1.565,-.27);g.add(c);const b=beam(s.x,g.position.y,s.z,'#6fc8ff',.9,70,par);return {g,c,b,name:s.n,y:g.position.y,done:0}};
export const seals=SEALS.map(mkSeal(scene));
/* 방앗간 */
const mill=grp(MILL.x,MILL.z,1.1);mill.rotation.y=.12;const MM=MD.mill,PW={timber:'#8f6b45',rope:'#a9793f',wheelW:'#8c6741',wheelI:'#55525a'},tm=(c,t)=>toonM(c,{map:t},{},toonP);
part(mill,MM.gable,tm('#e6dfda',TX.mill),0,0,0,L);part(mill,MM.walls,tm('#b3a49b',TX.wall),0,0,0,L);part(mill,MM.plinth,tm('#a99d95',TX.wall),0,0,0,L);part(mill,MM.thatch,tm('#e8ddc8',TX.thatch),0,0,0,L);part(mill,kit(MM,'',{timber:PW.timber,rope:PW.rope}),kitM,0,0,0,L);
const wheel=new T.Group;wheel.position.set(-.3,1.2,-3.35);wheel.scale.set(1.1,1.1,1.1);mill.add(wheel);part(wheel,kit(MM,'',{wheelW:PW.wheelW,wheelI:PW.wheelI}),kitM,0,0,0,L);
for(const o of [-1.7,0,1.7])solid(MILL.x+o,MILL.z-o*.12,2.5,6);SEALS.forEach((s,i)=>solid(s.x,s.z,.75,4,i===5?1.1:2.3)); // 돌거인 앞 비석은 가슴을 쏘는 마법을 가리지 않게 낮춘다solid(COIL.x,COIL.z,.6,2);
/* 봉인석을 가둔 철창: 방아가 돌면 내려간다 */
const cage=grp(SEALS[2].x,SEALS[2].z);for(let i=0;i<14;i++){const a=i/14*TAU;part(cage,new T.CylinderGeometry(.07,.07,3.2,6),copper,Math.cos(a)*2,1.6,Math.sin(a)*2,null)}for(const y of [.3,3.1])part(cage,new T.TorusGeometry(2,.09,6,28).rotateX(PI/2),copper,0,y,0,null);
/* 전선 */
const coil=grp(COIL.x,COIL.z);part(coil,new T.CylinderGeometry(.5,.8,1.1,8),stone,0,.5,0,L);for(let i=0;i<4;i++)part(coil,new T.TorusGeometry(.42-.05*i,.07,6,18).rotateX(PI/2),copper,0,1.15+i*.17,0,null);const spark=new T.Mesh(new T.OctahedronGeometry(.3),iceMat(1,[.5,.32,.02],[1.7,1.3,.3],.3));spark.position.y=2.15;coil.add(spark);
const wires=[];const wm=()=>new T.MeshStandardMaterial({color:'#b86a34',roughness:.6,emissive:'#ffd95a',emissiveIntensity:0});
function wire(a,b){const p=[];for(let i=0;i<=6;i++){const t=i/6,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);p.push(new V3(x,gH(x,z)+.13+Math.sin(t*PI)*.05,z))}const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),18,.075,6),wm());m.castShadow=true;scene.add(m);wires.push(m)}
const G=GAPS,gap=1.7;wire([COIL.x+.7,COIL.z],[G[0].x-gap,G[0].z]);wire([G[0].x+gap,G[0].z],[G[1].x-gap,G[1].z]);wire([G[1].x+gap,G[1].z],[MILL.x-3,MILL.z]);wire([(G[0].x+G[1].x)/2,(G[0].z+G[1].z)/2],[LEAK.x,LEAK.z]);
for(const q of G)for(const s of [-1,1]){const x=q.x+s*gap,p=grp(x,q.z);part(p,new T.CylinderGeometry(.22,.3,.5,8),stone,0,.15,0,null);part(p,sph(.15),copper,0,.45,0,null)}
/* 모닥불 */
const fires=FIRES.map(f=>{const g=grp(f.x,f.z);for(let i=0;i<5;i++){const a=i/5*TAU,m=part(g,new T.CylinderGeometry(.09,.11,1.15,7),dark,Math.cos(a)*.27,.42,Math.sin(a)*.27,null);m.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6)}return g});
/* 관문 결계 */
export function mkGate(par,at){const veil=new T.Mesh(new T.PlaneGeometry(6.9,9.9),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...U,a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float a,t;uniform sampler2D nT;void main(){float n=texture2D(nT,u*vec2(.7,.9)+vec2(t*.02,-t*.05)).r*.6+texture2D(nT,u*2.+t*.04).g*.4;float e=smoothstep(.0,.12,u.x)*smoothstep(1.,.88,u.x);vec2 p=(u-vec2(.5,.62))*vec2(2.,2.6);float top=1.-smoothstep(.85,1.,length(max(p,vec2(-9.,0.))));gl_FragColor=vec4(mix(vec3(.12,.4,.75),vec3(.7,1.,1.3),smoothstep(.45,.7,n)),(.35+.5*n)*e*top*a);}'}));veil.position.set(GATE.x,gH(GATE.x,GATE.z)+4.9,GATE.z);par.add(veil);
const gems=at.map(([x,y])=>{const m=new T.Mesh(new T.OctahedronGeometry(.5).scale(.75,1.1,.75),offM);m.position.set(x,gH(0,GATE.z)-.12+y,GATE.z+1);par.add(m);return m});return {veil,gems}}
const gate0=mkGate(scene,[[-4.32,7.7],[-2.92,10.3],[0,11.3],[2.92,10.3],[4.32,7.7]]);
/* 야영지 */
export function mkCamp(par){const CP=MD.camp,tent=kit(CP,'tent',{cloth:'#256f70',flap:'#ddcda8',gold:'#dba43a',wood:'#80603f',rope:'#c4a878'}),sign=kit(CP,'sign',{wood:'#8c6842',iron:'#5d5a60'}),log=kit(CP,'log',{wood:'#6f5540',cut:'#d6a467'});
 for(const [x,z,r] of [[-5.2,2,-1.05],[6.4,3.6,.42]]){const g=grp(CAMP.x+x,CAMP.z+z,undefined,par);g.rotation.y=r+PI;part(g,tent,kitM,0,0,0,line(.018));solid(CAMP.x+x,CAMP.z+z,1.5,2.2)}
 const b=grp(CAMP.x-2.6,CAMP.z-7,undefined,par);b.rotation.y=.25;part(b,sign,kitM,0,0,0,line(.016));solid(CAMP.x-2.6,CAMP.z-7,.25,2);
 for(const [x,z,r] of [[3.6,-.7,.1],[5.6,-3.2,1.6]]){const l=grp(CAMP.x+x,CAMP.z+z,undefined,par);l.rotation.y=r;part(l,log,kitM,0,0,0,line(.014))}}
mkCamp(scene);
export const ups=[]; // 상승 기류 {x,z,r,top,t}
const hill={x:DRAFT.x,z:DRAFT.z,r:DRAFT.r,top:MESA.top+5,t:0};let cageY=0,spin=0,zap=null;
export function zapWire(k,done){zap={t:0,k,done}}
/* 봉인석, 관문, 야영지 불: 모든 지역이 같이 쓴다 */
export function commonTick(dt,time,W,seals,{veil,gems}){seals.forEach((s,i)=>{const d=W.seal[i];s.c.material=d?onM:offM;s.c.scale.setScalar(1+(d?.06:.02)*Math.sin(time*(d?4:1.6)));s.b.material.uniforms.a.value=lerp(s.b.material.uniforms.a.value,(d?.28:1)*clamp((hyp(cam.position.x-s.b.position.x,cam.position.z-s.b.position.z)-14)/26,.08),clamp(dt*2));s.b.material.uniforms.c.value.set(d?'#ffe29a':'#6fc8ff')});
 const n=W.seal.reduce((a,b)=>a+b,0);gems.forEach((g,i)=>{g.material=i<n?onM:offM;g.rotation.y=time});veil.material.uniforms.a.value=lerp(veil.material.uniforms.a.value,W.phase?0:1,clamp(dt*1.5));veil.visible=veil.material.uniforms.a.value>.02;
 if(Math.random()<dt*10)tongue(CAMP.x+3.2+rr(-.2,.2),CAMP.z-3+rr(-.2,.2),rr(.7,1.15),rr(.5,.7),{y:gH(CAMP.x+3.2,CAMP.z-3)+.2,life:rr(.5,.85)})}
/* 상승 기류 */
export function upsTick(dt){for(let i=ups.length-1;i>=0;i--){const u=ups[i];if(u!==hill&&(u.t-=dt)<=0){ups.splice(i,1);continue}const b=gH(u.x,u.z);for(let j=0;j<(u===hill?3:1);j++)if(Math.random()<dt*42){const a=rr(0,TAU),d=Math.sqrt(Math.random())*u.r;P(u.x+Math.cos(a)*d,b+rr(0,(u.top-b)*.7),u.z+Math.sin(a)*d,-Math.sin(a)*1.6,rr(5,8),Math.cos(a)*1.6,rr(.06,.13),rr(.7,1.2),[1.5,1.05,.6],{a:.8})}if(Math.random()<dt*7)mist(u.x,b+rr(1,(u.top-b)*.8),u.z,1,u.r*.6,.055,[1,.93,.82])}}
export function sitesTick(dt,time,W){commonTick(dt,time,W,seals,gate0);
 spin=lerp(spin,W.mill?1:0,clamp(dt*.6));wheel.rotation.z-=spin*dt*1.4;cageY=lerp(cageY,W.mill?-3.6:0,clamp(dt*.9));cage.position.y=gH(cage.position.x,cage.position.z)+cageY;
 if(spin>.2&&Math.random()<spin*.7){const p=new V3(rr(-2.2,1.6),-1.3,rr(-.5,.5)).add(wheel.position).applyMatrix4(mill.matrixWorld);P(p.x,Math.max(p.y,WL),p.z,rr(-1,1),rr(1,2.6),rr(-1,1),rr(.06,.14),.6,[.7,.9,.95],{g:9})}
 spark.rotation.y=time*2;const all=W.fire.every(f=>f>0);
 fires.forEach((g,i)=>{if(W.fire[i]>0){const f=FIRES[i];const w=W.fire[i]<6?.6:1;if(Math.random()<dt*13)tongue(f.x+rr(-.32,.32),f.z+rr(-.32,.32),rr(1.1,1.9)*w,rr(.75,1.05)*w,{y:g.position.y+.22,life:rr(.55,.9)});if(Math.random()<dt*7)P(f.x,g.position.y+.8,f.z,rr(-.5,.5),rr(1.5,3.4),rr(-.5,.5),.07,rr(.8,1.5),[2,.9,.2])}});
 const k=ups.indexOf(hill);if(all&&k<0)ups.push(hill);if(!all&&k>=0)ups.splice(k,1);
 upsTick(dt);
 GAPS.forEach((q,i)=>{if(W.gap[i]>0&&Math.random()<dt*8)P(q.x+rr(-1.3,1.3),gH(q.x,q.z)+.08,q.z+rr(-.5,.5),0,rr(.3,.8),0,.07,.5,[.5,.8,1.4])});
 wires.forEach((w,i)=>w.material.emissiveIntensity=W.mill?.55+.25*Math.sin(time*9-i*2):Math.max(0,w.material.emissiveIntensity-dt*2.5));
 if(zap){zap.t+=dt*3.2;const s=Math.floor(zap.t),e=zap.k>2?2:zap.k;if(s<=e&&s<3)wires[s===2&&zap.k>2?3:s].material.emissiveIntensity=2.4;if(zap.t>e+.9){if(zap.k!==2){const q=zap.k>2?{x:LEAK.x+1.6,z:LEAK.z}:GAPS[zap.k];shards(q.x-1.6,gH(q.x,q.z)+.5,q.z,zap.k>2?34:14,3,[1.8,1.5,.4]);if(zap.k>2)for(let i=0;i<5;i++){const a=rr(0,TAU);bolt(new V3(LEAK.x,gH(LEAK.x,LEAK.z)+1.2,LEAK.z),new V3(LEAK.x+Math.cos(a)*1.5,gH(LEAK.x,LEAK.z)+.12,LEAK.z+Math.sin(a)*1.5),.03,.3,.3)}}zap.done?.();zap=null}}
}
