// 폭포 동굴, 젤리 둥지, 전망대, 전송석, 보물 상자, 벽화, 닫힌 동굴
import {T,V3,PI,TAU,clamp,lerp,rr,hyp,ZG} from './base.js';
const scene=ZG[0];
import {gH,solid,FALL,NEST,LOOK,TPS,CHESTS,MURALS,CAVES,MESA,toonM,toonP,kit,kitM,part,sph,line,U,WL} from './world.js';
import {iceMat,P as pt,mist,shards,cryG} from './fx.js';
import {MD,TX} from './models.js';
import {grp} from './sites.js';
const L=line(.022),L2=line(.016),rk=toonM('#8e8691'),rk2=toonM('#7d7682');
/* ───── 폭포 뒤 동굴 ───── */
const fy=gH(FALL.x,-22),cave=grp(FALL.x,-22,fy);
const boul=(x,y,z,r,sx=1,sy=1,sz=1,m=rk)=>{const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.10*Math.sin(a*2.3+x*3)+.09*Math.sin(b*2.9+z*2)+.08*Math.sin(c*2.6+y);p.setXYZ(i,a*k*sx,b*k*sy,c*k*sz)}g.computeVertexNormals();return part(cave,g,m,x,y,z,L)};
for(const s of [-1,1]){boul(s*4.1,1.4,-1.4,1.9,.85,1.35,1.3);boul(s*4.3,1.6,1.4,2,.85,1.3,1.1,rk2);boul(s*3.9,4.4,-.6,1.8,1,.9,1.4,rk2);boul(s*5.5,.6,-2.6,1.1,1,1,1);for(let z=-3.2;z<2;z+=1.1)solid(FALL.x+s*3.7,-22+z,.95,7)}
boul(0,5.6,-.4,2.2,2,.62,1.35);boul(-1.8,6.9,.9,1.9,1.4,.8,1.1,rk2);boul(2,6.8,1,1.8,1.4,.85,1.1);
{const m=new T.MeshBasicMaterial({color:'#2c2833',side:T.DoubleSide});const b=new T.Mesh(new T.PlaneGeometry(7,5.4),m);b.position.set(0,2.2,2.6);cave.add(b)} // 안쪽 어둠
/* 물줄기: 위에서 절벽을 타고 내려와 동굴 앞에 커튼처럼 떨어진다 */
const fu={t:U.t,nT:U.nT,ice:{value:0},lo:{value:0},hi:{value:1.2}},top=gH(MESA.x,-14)-fy,fg=(()=>{const g=new T.PlaneGeometry(5.8,1,18,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i),x=p.getX(i),a=clamp(v/.12),y=v<.12?lerp(top+.35,top-.9,a*a):lerp(top-.9,-1.4,(v-.12)/.88),z=lerp(8.4,-3.35,1-Math.pow(1-clamp(v/.42),2.2))-.25*Math.cos(x*.55);p.setXYZ(i,x*(1+.10*v),y,z)}g.computeVertexNormals();return g})();
const fall=new T.Mesh(fg,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:fu,vertexShader:'varying vec2 u;varying vec3 o;void main(){u=uv;o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;varying vec3 o;uniform float t,ice,lo,hi;uniform sampler2D nT;void main(){float v=1.-u.y;float a=texture2D(nT,vec2(u.x*1.3,v*.9-t*.55)).g,b=texture2D(nT,vec2(u.x*3.1+.3,v*1.7-t*.9)).r,c=a*.6+b*.4,q=v+(b-.5)*.10;
 float dam=ice*(1.-smoothstep(.08,.12,v));if(v>.10&&q>hi&&q<lo)discard; // 물길이 막히면 남은 물이 다 떨어지고 빈다
 float e=smoothstep(.5,.40,abs(u.x-.5)+(a-.5)*.16);vec3 w=mix(vec3(.10,.50,.66),vec3(.86,.98,1.),smoothstep(.42,.66,c));w=mix(w,vec3(1.),smoothstep(.86,1.,v)*.6);
 vec3 i=mix(vec3(.42,.78,.95),vec3(.93,.99,1.),smoothstep(.40,.62,texture2D(nT,vec2(u.x*4.,v*3.)).g));float al=e*mix(.80,.96,dam);if(al<.03)discard;gl_FragColor=vec4(mix(w,i,dam),al);}`}));cave.add(fall);
{ // 언덕 위 샘과 물길: 폭포가 여기서 시작한다
 const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{t:U.t,nT:U.nT},vertexShader:'varying vec3 w;varying vec2 u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 w;varying vec2 u;uniform float t;uniform sampler2D nT;void main(){float a=texture2D(nT,vec2(w.x*.35,w.z*.18+t*.22)).g,b=texture2D(nT,vec2(w.x*.6+.3,w.z*.3+t*.34)).r;float e=smoothstep(.5,.38,abs(u.x-.5)+(a-.5)*.14);if(e<.05)discard;gl_FragColor=vec4(mix(vec3(.10,.50,.66),vec3(.86,.98,1.),smoothstep(.46,.68,a*.6+b*.4)),.88*e);}'});
 const g=new T.PlaneGeometry(1,1,10,22),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i),z=lerp(-5.6,-14.2,v),w=v<.36?5.4*Math.sqrt(Math.max(.03,1-Math.pow((v-.18)/.2,2)))*.62+1.2*clamp((v-.2)/.16):lerp(2.9,5.6,(v-.36)/.64),x=FALL.x+p.getX(i)*w;p.setXYZ(i,x,Math.max(gH(x,z),gH(FALL.x,z)-.15)+.10,z)}g.computeVertexNormals();const q=new T.Mesh(g,m);scene.add(q);for(let i=0;i<7;i++){const a=-2.4+i*.8+.2,s=part(scene,new T.IcosahedronGeometry(.42+.12*(i%3),1),i%2?rk:rk2,FALL.x+Math.sin(a)*2.5,gH(FALL.x+Math.sin(a)*2.5,-7.1+Math.cos(a)*1.9)+.05,-7.1+Math.cos(a)*1.9,L);s.scale.y=.6}}
const damG=new T.Group;{const m=iceMat(.9);for(let i=0;i<15;i++){const c=new T.Mesh(cryG,m),r=i%2;c.position.set((i-7)*.37,top-.35-r*.45,5.6-r*1.7);c.scale.set(1.7+.5*(i%3),1.3+.5*Math.sin(i*2.3)+r*.3,1.7);c.rotation.set(-.35-r*.35,i,(i-7)*.05);damG.add(c)}cave.add(damG)}
const wall=new T.Group;{const m=iceMat(.8);for(let i=0;i<9;i++){const c=new T.Mesh(cryG,m);c.position.set((i-4)*.72,-.2,-1.2+.18*Math.sin(i*2.1));c.scale.set(1.9,3.5+.7*Math.sin(i*1.7),1.9);c.rotation.set(0,i,(i-4)*.03);wall.add(c)}cave.add(wall)}
/* ───── 젤리 둥지 ───── */
const nest=grp(NEST.x,NEST.z);nest.position.y-=.5;part(nest,kit(MD.nest,'',{twig:'#8a6a48'}),kitM,0,0,0,line(.02));
const eggs=[];for(let i=0;i<7;i++){const a=i/7*TAU+.3,c=['#ff9a4a','#6cc4f2','#ffb35c','#9ccf4a'][i%4],e=part(nest,sph(.42,1,1.25,1,16),toonM(c),Math.cos(a)*2.85,.55,Math.sin(a)*2.85,L2);e.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);eggs.push(e)}
const dU={t:U.t,k:{value:1}},dome=new T.Mesh(new T.SphereGeometry(2.25,32,20,0,TAU,0,PI*.58),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:dU,vertexShader:'varying vec3 n,v;uniform float t,k;void main(){vec3 p=position*(1.+.03*sin(t*2.+position.y*3.))*vec3(k,1.35*k,k);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(mix(vec3(1.,.55,.18),vec3(1.,.86,.55),f),.28+.55*f*f);}'}));dome.position.y=.1;nest.add(dome);
/* ───── 전망대 ───── */
const lg=grp(LOOK.x,LOOK.z),LY=lg.position.y;part(lg,kit(MD.look,'',{wood:'#8f6b45',iron:'#5b585e',rope:'#c4a878'}),kitM,0,0,0,L);
for(const a of [-1,1])for(const b of [-1,1])solid(LOOK.x+a*1.6,LOOK.z+b*1.6,.25,5,5);
export const TOPY=LY+LOOK.h+.04;
// 발밑 높이: 전망대 위에 올라섰을 때만 마루를 밟는다
export const deck=(x,z,y)=>Math.abs(x-LOOK.x)<1.42&&Math.abs(z-LOOK.z)<1.42&&y>TOPY-.7?TOPY:-99;
export const ladder=(x,z,y)=>Math.abs(x-LOOK.x)<.75&&z>LOOK.z+1.1&&z<LOOK.z+3&&y<TOPY+.25;
export function rail(m){if(m.y>TOPY-.6&&m.y<TOPY+1&&Math.abs(m.x-LOOK.x)<1.7&&m.z>LOOK.z-1.7&&m.z<LOOK.z+1.5){m.x=clamp(m.x,LOOK.x-1.05,LOOK.x+1.05);m.z=Math.max(m.z,LOOK.z-1.05);if(Math.abs(m.x-LOOK.x)>.45)m.z=Math.min(m.z,LOOK.z+1.05)}}
/* ───── 전송석 ───── */
const tpOn=iceMat(1,[.35,.08,.6],[1.3,.6,1.9],.6),tpOff=toonM('#6d5a86'),tps=TPS.map((t,i)=>{const g=grp(t.x,t.z);g.rotation.y=Math.atan2(-t.x,-t.z);part(g,kit(MD.tp,'',{stone:'#97908c',dark:'#3c2850',moss:'#86a821'}),kitM,0,0,0,L);const c=part(g,MD.tp.gem,tpOff,0,0,0,null);solid(t.x,t.z,.7,2.2,1.9);return {g,c}});
/* ───── 보물 상자 ───── */
const cb=kit(MD.chest,'b',{wood:'#8d3f36',gold:'#d9a137',coin:'#f2c144'}),cl=kit(MD.chest,'l',{wood:'#8d3f36',gold:'#d9a137',iron:'#55525a'});
export const boxes=CHESTS.map(c=>{const g=grp(c.x,c.z);g.rotation.y=Math.atan2(-c.x,-c.z);part(g,cb,kitM,0,0,0,L2);const l=new T.Group;l.position.set(0,.46,-.42);g.add(l);part(l,cl,kitM,0,0,0,L2);solid(c.x,c.z,.55,1.1);return {g,l,k:0,open:false}});
/* ───── 벽화 ───── */
const ms=toonM('#8f8783');MURALS.forEach((m,i)=>{const g=grp(m.x,m.z);g.rotation.y=m.r;part(g,new T.BoxGeometry(3.3,.45,1),ms,0,.1,0,L);const s=part(g,new T.BoxGeometry(2.8,3.7,.42),ms,0,1.95,0,L);const q=new T.PlaneGeometry(2.62,3.5),u=q.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(i+.012+u.getX(k)*.976)/4,1-u.getY(k));part(g,q,toonM('#e9ddd2',{map:TX.mural},{},toonP),0,1.95,.225,null);for(const a of [-1,1])part(g,sph(.3,1.5,.6,1,10),toonM('#86a821'),a*1.15,a>0?3.8:.42,.1,L2);for(const a of [-1,0,1])solid(m.x+Math.cos(m.r)*a,m.z-Math.sin(m.r)*a,.5,3.8)});
/* ───── 아직 열리지 않는 동굴 ───── */
CAVES.forEach(c=>{const g=grp(c.x,c.z,gH(c.x,c.z)-.4);g.rotation.y=Math.atan2(-c.x,-c.z);const d=new T.CircleGeometry(3,40),u=d.attributes.uv;for(let k=0;k<u.count;k++)u.setY(k,1-u.getY(k));part(g,new T.CylinderGeometry(3.05,3.05,.9,40).rotateX(PI/2),ms,0,1.7,-.5,L);part(g,d,toonM('#e0d8d2',{map:TX.door},{},toonP),0,1.7,0,null);for(const a of [-1,1]){const q=new T.IcosahedronGeometry(1.5,1);part(g,q,rk,a*2.7,.3,.2,L)}part(g,new T.IcosahedronGeometry(1.1,1),rk2,.9,-.2,.6,L);for(let a=-2;a<3;a++){const r=g.rotation.y;solid(c.x+Math.cos(r)*a,c.z-Math.sin(r)*a,.8,5)}});

let ic=0,ow=0,dk=1,was=false;
export function extraTick(dt,time,W,opened){const P=W.P;const fz=P.fall>0;ic=lerp(ic,fz?1:0,clamp(dt*7));fu.ice.value=ic;damG.visible=ic>.03;damG.scale.set(1,1,1);damG.position.y=(ic-1)*1.6;if(fz){if(!was){fu.lo.value=.1;fu.hi.value=.1}fu.lo.value=Math.min(1.3,fu.lo.value+dt*.95)}else{if(was)fu.hi.value=.1;if(fu.hi.value<1.2)fu.hi.value+=dt*.95;else fu.lo.value=0}was=fz;if(!fz&&fu.hi.value>.9&&Math.random()<dt*26)mist(FALL.x+rr(-2.4,2.4),WL+.2,-26.2+rr(-.5,.5),1,.5,.12);
 if(wall.visible&&!P.iw){for(let i=0;i<3;i++)mist(FALL.x+rr(-2,2),fy+rr(.5,2),-23.2,6,1,.3)}wall.visible=!!P.iw;
 dk=lerp(dk,P.nest===2?0:1,clamp(dt*(P.nest===2?6:3)));dU.k.value=Math.max(.001,dk);dome.visible=dk>.02;eggs.forEach((e,i)=>{const a=P.nest===1?.10:.03;e.scale.set(1+a*Math.sin(time*(P.nest===1?9:2)+i),1-a*Math.sin(time*(P.nest===1?9:2)+i),1)});
 tps.forEach((t,i)=>{t.c.material=P.tp[i]?tpOn:tpOff;if(P.tp[i]&&Math.random()<dt*5)pt(TPS[i].x+rr(-.5,.5),t.g.position.y+rr(.4,1.6),TPS[i].z+rr(-.5,.5),0,rr(.4,1),0,rr(.05,.1),1.2,[1.1,.5,1.6],{a:.8})});
 boxes.forEach((b,i)=>{b.k=lerp(b.k,opened[i]?1:0,clamp(dt*5));b.l.rotation.x=-b.k*1.75})}
