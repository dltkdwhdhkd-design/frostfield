// 마법사와 젤리 (임시 모양. 나중에 그림을 받아 만든 모델로 바꾼다)
import {T,V3,PI,TAU,clamp,lerp,sm,rr,H,hyp,scene,cam,EL} from './base.js';
import {toonM,toonF,line,LINE,part,sph,xf,ZERO} from './world.js';
import {iceMat} from './fx.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PAL=[{hat:'#2f6f73',coat:'#e0a23e',hair:'#5a3a2c',scarf:'#c9563f',band:'#e2ae4a',wood:'#8a5f3c'},{hat:'#a83c2a',coat:'#5b3a33',hair:'#2a2024',scarf:'#f0b04a',band:'#f3d9a0',wood:'#3c3030'},{hat:'#2f4f9a',coat:'#3c66b4',hair:'#aab4c4',scarf:'#e9eef6',band:'#bfe0f2',wood:'#7b6a5a'},{hat:'#5d3a86',coat:'#8c3f6e',hair:'#8b62c4',scarf:'#f2d14a',band:'#f2d14a',wood:'#8a5f3c'}];
const GEM=[[[.02,.17,.42],[.16,.55,.8]],[[.5,.05,.01],[1.6,.5,.1]],[[.03,.1,.5],[.25,.55,1.4]],[[.5,.32,.02],[1.7,1.3,.3]]];
export const gemM=GEM.map(g=>iceMat(1,...g,.35));
const matCache={};const TM_=(c,o,u)=>u?toonM(c,o,u):matCache[c]??=toonM(c,o||{});
function mkStaff(el){const p=PAL[el],s=new T.Group,sh=[[[0,-.55,0],[.015,-.1,.01],[-.015,.35,0],[.03,.62,0],[.11,.76,0],[.06,.92,0],[-.07,.9,0]],[[0,-.55,0],[.02,0,0],[-.02,.4,0],[.05,.6,0],[-.07,.72,0],[-.06,.86,0]],[[0,-.55,0],[.03,-.2,0],[-.03,.1,0],[.03,.4,0],[-.03,.62,0],[.05,.74,0]],[[0,-.55,0],[0,0,0],[.01,.4,0],[-.02,.62,0],[.08,.68,0],[.01,.78,0],[.1,.86,0]]][el];
 part(s,new T.TubeGeometry(new T.CatmullRomCurve3(sh.map(q=>new V3(...q))),34,.027,7),TM_(p.wood));part(s,new T.TorusGeometry(.034,.013,6,12).rotateX(PI/2),TM_(p.band),0,.45,0);
 const g=new T.Mesh(el===2?new T.IcosahedronGeometry(.08,1):new T.OctahedronGeometry(.075).scale(.8,1.5,.8),gemM[el]);g.position.set(.005,el===1?.92:.8,0);s.add(g);s.gem=g;return s}
export function mkHero(el){
 const p=PAL[el],swayU={value:.3},swl=line(.014,{sway:swayU}),g=new T.Group,J={},skin=TM_('#f2c5a0'),hat=TM_(p.hat),band=TM_(p.band),hair=TM_(p.hair),shirt=TM_('#efe6d2'),pants=TM_('#4a4757'),boot=TM_('#6d4430'),sc=TM_(p.scarf),coat=toonM(p.coat,{side:T.DoubleSide},{sway:swayU});
 const body=J.body=new T.Group;g.add(body);const torso=J.torso=new T.Group;torso.position.y=.5;body.add(torso);
 part(torso,sph(.2,1,1.25,.85),shirt,0,.14,0);part(torso,new T.TorusGeometry(.185,.035,8,20).rotateX(PI/2),boot,0,0,0);
 {const c=new T.LatheGeometry([[.1,0],[.2,-.05],[.27,-.17],[.31,-.32],[.36,-.48],[.41,-.6]].map(q=>new T.Vector2(...q)),22,-1.95,3.9),a=c.attributes.position;for(let i=0;i<a.count;i++){const w=Math.atan2(a.getZ(i),a.getX(i)),k=-a.getY(i),f=1+Math.sin(w*9)*.16*k;a.setX(i,a.getX(i)*f);a.setZ(i,a.getZ(i)*f*.92)}c.computeVertexNormals();part(torso,c,coat,0,.4,.02,swl)}
 part(torso,new T.TorusGeometry(.15,.062,8,20).rotateX(PI/2+.15),sc,0,.4,0);part(torso,sph(.07,.9,1.5,.5,10),sc,.1,.3,-.17).rotation.z=.3;
 const head=J.head=new T.Group;head.position.set(0,.45,0);torso.add(head);part(head,sph(.27,1,.94,.95),skin,0,.2,0);
 const hs=[sph(.295,1,.92,.98)],cut=hs[0].attributes.position;for(let i=0;i<cut.count;i++)if(cut.getZ(i)<-.1&&cut.getY(i)<.13)cut.setZ(i,-.1);xf(hs[0],0,.23,.025);const L=[.25,.14,.17,.12][el];
 for(let i=0;i<15;i++){const a=-.35+i/14*(PI+.7),l=L*(1+H(i,el)*.35)+.04,c=new T.ConeGeometry(.085,l,6);xf(c,0,-l/2,0);xf(c,0,0,0,0,0,el===3?.9:.35);xf(c,Math.cos(a)*.245,.15+H(el,i)*.05,Math.sin(a)*.235+.01,0,-a,0);hs.push(c)}
 for(let i=0;i<5;i++)hs.push(xf(new T.ConeGeometry(.07,.2,6),-.17+i*.085,.31,-.235+Math.abs(i-2)*.02,-.25+PI,0,(i-2)*.15));
 if(el===1)for(const s of [-1,1]){hs.push(xf(new T.SphereGeometry(.11,10,8).scale(.8,1.5,.8),s*.32,.08,.08,0,0,s*.35))}
 part(head,mergeGeometries(hs.map(c=>c.index?c.toNonIndexed():c)),hair);
 for(const s of [-1,1]){const e=part(head,sph(.036,1,1.5,.45,12),new T.MeshBasicMaterial({color:'#1d2a3a'}),s*.1,.17,-.252,null);e.rotation.y=-s*.3;part(e,sph(.012,1,1,1,8),new T.MeshBasicMaterial({color:'#fff'}),-.01,.022,-.014,null);part(head,sph(.035,1,.55,.3,10),new T.MeshBasicMaterial({color:'#ea9079'}),s*.165,.1,-.215,null)}
 const h=J.hat=new T.Group;h.position.set(0,.36,.02);h.rotation.set(.13,0,.06);head.add(h);
 if(el===0){const c=new T.CylinderGeometry(.5,.52,.03,30,1),a=c.attributes.position;for(let i=0;i<a.count;i++){const w=Math.atan2(a.getZ(i),a.getX(i)),r=hyp(a.getX(i),a.getZ(i));a.setY(i,a.getY(i)+Math.sin(w*2+.6)*.11*r-.05*r)}c.computeVertexNormals();part(h,c,hat);
  const k=new T.ConeGeometry(.27,.62,20,9,true),b=k.attributes.position;for(let i=0;i<b.count;i++){const t=b.getY(i)/.62+.5;b.setX(i,b.getX(i)*(1+.12*Math.sin(t*16))+t*t*.13);b.setZ(i,b.getZ(i)*(1+.12*Math.sin(t*16))+t*t*t*.3);b.setY(i,b.getY(i)-t*t*t*.12)}k.computeVertexNormals();part(h,k,hat,0,.3,0);part(h,new T.TorusGeometry(.262,.032,8,26).rotateX(PI/2),band,0,.05,0)}
 if(el===1){part(h,sph(.31,1,.72,1.02),hat,0,-.02,.02);part(h,new T.TorusGeometry(.29,.035,8,24).rotateX(PI/2-.1),band,0,-.03,-.01);part(h,new T.ConeGeometry(.09,.3,8).rotateX(2.2),hat,0,-.02,.36)}
 if(el===2){part(h,new T.SphereGeometry(.33,22,14,0,TAU,0,PI*.55).scale(1,1.05,1.02),hat,0,-.06,.01);part(h,new T.TorusGeometry(.36,.05,8,26).rotateX(PI/2).scale(1,.7,1),hat,0,-.07,.01);part(h,new T.ConeGeometry(.075,.24,10).translate(0,.1,0),hat,0,.25,.01);part(h,new T.TorusGeometry(.33,.022,8,26).rotateX(PI/2),band,0,.0,.01)}
 if(el===3){for(let i=0;i<9;i++){const a=i/9*TAU,k=part(h,new T.ConeGeometry(.09,.3,6).translate(0,.13,0),hair,Math.cos(a)*.14,-.02,Math.sin(a)*.14);k.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7)}part(h,new T.TorusGeometry(.285,.028,8,26).rotateX(PI/2),boot,0,-.05,-.01);for(const s of [-1,1]){const r=part(h,new T.CylinderGeometry(.085,.085,.05,16).rotateX(PI/2),band,s*.1,-.0,-.29);part(r,new T.CylinderGeometry(.06,.06,.056,16).rotateX(PI/2),new T.MeshBasicMaterial({color:'#9fd8e8'}),0,0,0,null)}}
 const limb=(q,x,y,l,r,m,end,em)=>{const a=new T.Group;a.position.set(x,y,0);q.add(a);part(a,new T.CapsuleGeometry(r,l,4,10).translate(0,-l/2,0),m);a.e=part(a,end,em,0,-l-r*.6,0);return a},bt=()=>sph(.095,1,.85,1.35).translate(0,-.02,-.035);
 J.aL=limb(torso,-.23,.3,.2,.06,shirt,sph(.07),skin);J.aR=limb(torso,.23,.3,.2,.06,shirt,sph(.07),skin);J.lL=limb(body,-.1,.46,.24,.075,pants,bt(),boot);J.lR=limb(body,.1,.46,.24,.075,pants,bt(),boot);
 J.staff=mkStaff(el);J.aR.e.add(J.staff);scene.add(g);let walk=0;
 return {g,J,el,dispose(){scene.remove(g)},get walk(){return walk},
  // s: 속도 v, 땅 on, 시전 진행 cs(1→0), 쓰러짐 down
  anim(dt,time,{v,on,cs,down}){walk+=v*dt*2.55;const run=v>5.5,k=clamp(v/4),sw=Math.sin(walk)*k*(run?.95:.7);J.lL.rotation.x=on?sw:.5;J.lR.rotation.x=on?-sw:-.35;J.body.position.y=Math.abs(Math.cos(walk))*.05*k+Math.sin(time*2)*.006;J.torso.rotation.set(-k*(run?.24:.1),sw*.16,0);J.head.rotation.set(k*.1,-sw*.1,0);J.hat.rotation.x=.13+Math.sin(walk*2)*.03*k;
   const cw=Math.sin(Math.min(1,(1-cs)*2.4)*PI*.5)*Math.min(1,cs*3);J.aL.rotation.set(-sw*.9+cw*1.35,0,-.18-cw*.2-(on?0:.7));J.aR.rotation.set(sw*.35+.5+cw*1.05,0,.16+(on?0:.5));J.staff.rotation.set(-.45-cw*1.35-sw*.2,0,0);swayU.value=lerp(swayU.value,.22+k*(run?1.05:.6)+cw*.35+(on?0:.9),1-Math.exp(-dt*7));J.staff.gem.rotation.y=time*1.5;
   J.body.rotation.x=lerp(J.body.rotation.x,down?1.45:0,clamp(dt*8));if(down)J.body.position.y=.12}}}
/* 1인칭 손 */
export const fp=new T.Group;fp.visible=false;cam.add(fp);export const fpR=new T.Group,fpL=new T.Group;fp.add(fpR,fpL);export const F={st:null};
{const skin=TM_('#f2c5a0'),shirt=TM_('#efe6d2'),ln=line(.005);part(fpL,sph(.055,1,.55,1.1,14),skin,0,0,0,ln);for(let i=0;i<4;i++)part(fpL,new T.CapsuleGeometry(.0125,.05,3,8).rotateX(PI/2),skin,(i-1.5)*.026,.005,-.078+Math.abs(i-1.6)*.006,ln).rotation.x=.18;part(fpL,new T.CapsuleGeometry(.014,.04,3,8).rotateX(PI/2),skin,.058,.004,-.03,ln).rotation.y=-.7;part(fpL,new T.CylinderGeometry(.052,.075,.3,14).rotateX(PI/2),shirt,0,-.012,.2,ln);fpL.rotation.set(.75,-.15,.1);
 part(fpR,sph(.055,.9,.8,1,14),skin,0,0,0,ln);for(let i=0;i<4;i++)part(fpR,new T.CapsuleGeometry(.013,.035,3,8).rotateZ(PI/2),skin,-.012,.034-i*.025,-.035,ln);part(fpR,new T.CylinderGeometry(.044,.07,.34,14).translate(0,-.19,0).rotateX(-1),shirt,.005,-.015,.02,ln)}
export function fpStaff(el){if(F.st)fpR.remove(F.st);F.st=mkStaff(el);F.st.scale.setScalar(.62);F.st.position.y=.06;fpR.add(F.st);fp.traverse(o=>o.castShadow=false)}fpStaff(0);

/* 젤리 */
const jelF=s=>{toonF(s);s.fragmentShader=s.fragmentShader.replace('float rim=pow',`float dn=clamp(vO.y*.9+.45,0.,1.);outgoingLight*=mix(vec3(.62,.5,.62),vec3(1.12),dn);outgoingLight+=vec3(1.,.95,.85)*smoothstep(.93,.97,dot(normal,normalize((viewMatrix*vec4(-.35,.75,-.2,0.)).xyz)))*.7;float rim=pow`).replace('normal),0.),3.);outgoingLight+=diffuseColor.rgb*rim*.55','normal),0.),2.);outgoingLight+=(diffuseColor.rgb+.12)*rim*.9')};
const jelG=(()=>{const g=new T.SphereGeometry(.5,32,20),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),low=sm(.05,-.4,y);if(y<0)y*=.72;const f=1+low*(.2+.07*Math.sin(a*7));p.setXYZ(i,x*f,Math.max(y,-.34)+.34,z*f)}g.computeVertexNormals();return g})();
const blkG=(()=>{const g=new T.IcosahedronGeometry(.74,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.34*H(Math.round(x*50),Math.round(y*50+z*31));p.setXYZ(i,x*k,Math.max(y*k*.95,-.42)+.42,z*k)}return g})();
const COL=['#ff8f6b','#ffb04f','#e87fa8','#ff7f7a'],dk=new T.MeshBasicMaterial({color:'#3a1a26'}),wt=new T.MeshBasicMaterial({color:'#fff'}),bl=new T.MeshBasicMaterial({color:'#ff5f6d',transparent:true,opacity:.55}),mo=new T.MeshBasicMaterial({color:'#8c2136'}),blkM=iceMat(.62),LB=line(.008),LJ=line(.013);
export function mkJelly(type,id){const big=type===2,g=new T.Group,uI={value:0},b=new T.Group,c=big?'#f08a3c':type===1?'#4fa8e8':COL[id%4],m=toonM(c,{},{iceK:uI},jelF);part(b,jelG,m,0,0,0,big?LB:LJ);const ey=[],hm=toonM(type===1?'#d9f3ff':'#fff0cf',{},{iceK:uI});
 for(const s of [-1,1]){const e=part(b,sph(.062,1,1.35,.5,14),dk,s*.17,.42,-.465,null);e.rotation.y=-s*.34;part(e,sph(.022,1,1,.6,8),wt,-.016,.035,-.024,null);part(e,sph(.011,1,1,.6,8),wt,.02,-.03,-.027,null);ey.push(e);part(b,sph(.05,1.2,.6,.3,10),bl,s*.29,.33,-.42,null).rotation.y=-s*.6;
  if(type!==1){const h=new T.ConeGeometry(.06,.19,9,3),p=h.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+s*(p.getY(i)+.1)**2*1.6);part(b,h,hm,s*.21,.86,-.02).rotation.z=-s*.42}}
 if(type===1)for(let i=0;i<5;i++){const a=i/5*TAU;part(b,sph(.055,1,1.5,1,10),hm,Math.cos(a)*.15,.9,Math.sin(a)*.15)}
 part(b,sph(.045,1,.75,.35,12),mo,0,.335,-.523,null);
 if(big){for(let i=0;i<7;i++){const a=i/7*TAU,q=part(b,new T.ConeGeometry(.055,.2,5),TM_('#ffd763'),Math.cos(a)*.2,.94,Math.sin(a)*.2);q.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25)}part(b,new T.TorusGeometry(.2,.04,8,20).rotateX(PI/2),TM_('#ffd763'),0,.86,0)}
 const blk=new T.Mesh(blkG,blkM);blk.visible=false;blk.rotation.y=rr(0,6);g.add(b,blk);g.scale.setScalar(.01);scene.add(g);return {g,b,blk,uI,ey,m,col:new T.Color(c)}}
