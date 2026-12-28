// 마법사와 젤리 (임시 모양. 나중에 그림을 받아 만든 모델로 바꾼다)
import {T,V3,PI,TAU,clamp,lerp,sm,rr,H,hyp,scene,cam,EL} from './base.js';
import {MD,TX} from './models.js';
import {toonM,toonF,toonP,line,LINE,part,sph,xf,ZERO} from './world.js';
import {iceMat} from './fx.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PAL=[{hat:'#1f8a8c',coat:'#e0a23e',hair:'#7d4a2a',scarf:'#d9523f',band:'#f2b43c',wood:'#8a5f3c'},{hat:'#a83c2a',coat:'#5b3a33',hair:'#2a2024',scarf:'#f0b04a',band:'#f3d9a0',wood:'#3c3030'},{hat:'#2f4f9a',coat:'#3c66b4',hair:'#aab4c4',scarf:'#e9eef6',band:'#bfe0f2',wood:'#7b6a5a'},{hat:'#5d3a86',coat:'#8c3f6e',hair:'#8b62c4',scarf:'#f2d14a',band:'#f2d14a',wood:'#8a5f3c'}];
const GEM=[[[.02,.17,.42],[.16,.55,.8]],[[.5,.05,.01],[1.6,.5,.1]],[[.03,.1,.5],[.25,.55,1.4]],[[.5,.32,.02],[1.7,1.3,.3]]];
export const gemM=GEM.map(g=>iceMat(1,...g,.35));
const capeG=(()=>{const g=MD.wizard.torso_coat.clone();g.translate(0,-.42,0);return g})();
const matCache={};const TM_=(c,o,u)=>u?toonM(c,o,u):matCache[c]??=toonM(c,o||{});
function mkStaff(el){const p=PAL[el],s=new T.Group,sh=[[[0,-.55,0],[.015,-.1,.01],[-.015,.35,0],[.03,.62,0],[.11,.76,0],[.06,.92,0],[-.07,.9,0]],[[0,-.55,0],[.02,0,0],[-.02,.4,0],[.05,.6,0],[-.07,.72,0],[-.06,.86,0]],[[0,-.55,0],[.03,-.2,0],[-.03,.1,0],[.03,.4,0],[-.03,.62,0],[.05,.74,0]],[[0,-.55,0],[0,0,0],[.01,.4,0],[-.02,.62,0],[.08,.68,0],[.01,.78,0],[.1,.86,0]]][el];
 part(s,new T.TubeGeometry(new T.CatmullRomCurve3(sh.map(q=>new V3(...q))),34,.027,7),TM_(p.wood));part(s,new T.TorusGeometry(.034,.013,6,12).rotateX(PI/2),TM_(p.band),0,.45,0);
 const g=new T.Mesh(el===2?new T.IcosahedronGeometry(.08,1):new T.OctahedronGeometry(.075).scale(.8,1.5,.8),gemM[el]);g.position.set(.005,el===1?.92:.8,0);s.add(g);s.gem=g;return s}
const SKIN='#f6be8c',MW=MD.wizard,heroF=s=>{toonF(s);s.fragmentShader=s.fragmentShader.replace('.78+.42*pn','.9+.2*pn')},faceM=toonM('#ffffff',{map:TX.face},{},toonP),heroM=toonM('#ffffff',{vertexColors:true},{},heroF),gemB=new T.MeshBasicMaterial({color:'#6fd8ff',side:T.DoubleSide});
/* 관절마다 한 덩어리로 묶고 색은 꼭짓점에 칠한다 */
const jc={};function joint(el,j){return jc[el+j]??=(()=>{const p=PAL[el],C={skin:SKIN,hair:p.hair,hat:p.hat,band:p.band,scarf:p.scarf,shirt:'#f0e4cc',pants:p.pants||'#5a5862',boot:p.boot||'#8a4b2b',sole:'#4c2c1e'},gs=[];for(const n in MW){const [a,m]=n.split('_');if(a!==j||!C[m])continue;const g=MW[n].index?MW[n].toNonIndexed():MW[n].clone();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const c=new T.Color(C[m]),q=new Float32Array(g.attributes.position.count*3);for(let i=0;i<q.length;i+=3){q[i]=c.r;q[i+1]=c.g;q[i+2]=c.b}g.setAttribute('color',new T.BufferAttribute(q,3));gs.push(g)}return mergeGeometries(gs)})()}
export function mkHero(el){
 const p=PAL[el],swayU={value:.3},swl=line(.012,{sway:swayU}),lw=line(.011),g=new T.Group,J={},hat=TM_(p.hat),band=TM_(p.band),hair=TM_(p.hair),boot=TM_('#6d4430'),coat=toonM(el?p.coat:'#ffe9cf',{side:T.DoubleSide,...(el?{}:{map:TX.cape})},{sway:swayU},toonP);
 const body=J.body=new T.Group;g.add(body);const torso=J.torso=new T.Group;torso.position.y=.5;body.add(torso);part(torso,joint(el,'torso'),heroM,0,0,0,lw);part(torso,capeG,coat,0,.42,0,swl);
 const head=J.head=new T.Group;head.position.set(0,.45,0);torso.add(head);part(head,MW.head_face,faceM,0,0,0,lw);part(head,joint(el,'head'),heroM,0,0,0,lw);
 const h=J.hat=new T.Group;head.add(h);J.hr=el?.13:.05;if(el===0){h.position.set(0,.53,0);h.rotation.set(.05,0,.03);part(h,joint(el,'hat'),heroM,0,0,0,lw);part(h,MW.hat_gem,gemB,0,0,0,null)}else{h.position.set(0,.455,.02);h.rotation.set(.13,0,.06);h.scale.setScalar(.95)}
 if(el===1){part(h,sph(.31,1,.72,1.02),hat,0,-.02,.02);part(h,new T.TorusGeometry(.29,.035,8,24).rotateX(PI/2-.1),band,0,-.03,-.01);part(h,new T.ConeGeometry(.09,.3,8).rotateX(2.2),hat,0,-.02,.36)}
 if(el===2){part(h,new T.SphereGeometry(.33,22,14,0,TAU,0,PI*.55).scale(1,1.05,1.02),hat,0,-.06,.01);part(h,new T.TorusGeometry(.36,.05,8,26).rotateX(PI/2).scale(1,.7,1),hat,0,-.07,.01);part(h,new T.ConeGeometry(.075,.24,10).translate(0,.1,0),hat,0,.25,.01);part(h,new T.TorusGeometry(.33,.022,8,26).rotateX(PI/2),band,0,.0,.01)}
 if(el===3){for(let i=0;i<9;i++){const a=i/9*TAU,k=part(h,new T.ConeGeometry(.09,.3,6).translate(0,.13,0),hair,Math.cos(a)*.14,-.02,Math.sin(a)*.14);k.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7)}part(h,new T.TorusGeometry(.285,.028,8,26).rotateX(PI/2),boot,0,-.05,-.01);for(const s of [-1,1]){const r=part(h,new T.CylinderGeometry(.085,.085,.05,16).rotateX(PI/2),band,s*.1,-.0,-.29);part(r,new T.CylinderGeometry(.06,.06,.056,16).rotateX(PI/2),new T.MeshBasicMaterial({color:'#9fd8e8'}),0,0,0,null)}}
 const limb=(q,x,y,j,flip)=>{const a=new T.Group;a.position.set(x,y,0);q.add(a);const m=part(a,joint(el,j),heroM,0,0,0,lw);a.e=new T.Group;a.e.position.set(0,-.3,-.035);a.add(a.e);return a};
 J.aL=limb(torso,-.155,.35,'arm');J.aR=limb(torso,.155,.35,'arm');J.lL=limb(body,-.105,.46,'leg');J.lR=limb(body,.105,.46,'leg');
 J.staff=mkStaff(el);J.aR.e.add(J.staff);scene.add(g);let walk=0;
 return {g,J,el,dispose(){scene.remove(g)},get walk(){return walk},
  // s: 속도 v, 땅 on, 시전 진행 cs(1→0), 쓰러짐 down
  anim(dt,time,{v,on,cs,down}){walk+=v*dt*2.55;const run=v>5.5,k=clamp(v/4),sw=Math.sin(walk)*k*(run?.95:.7);J.lL.rotation.x=on?sw:.5;J.lR.rotation.x=on?-sw:-.35;J.body.position.y=Math.abs(Math.cos(walk))*.05*k+Math.sin(time*2)*.006;J.torso.rotation.set(-k*(run?.24:.1),sw*.16,0);J.head.rotation.set(k*.1,-sw*.1,0);J.hat.rotation.x=J.hr+Math.sin(walk*2)*.03*k;
   const cw=Math.sin(Math.min(1,(1-cs)*2.4)*PI*.5)*Math.min(1,cs*3);J.aL.rotation.set(-sw*.9+cw*1.35,0,-.42-cw*.1-(on?0:.6));J.aR.rotation.set(sw*.35+.5+cw*1.05,0,.4+(on?0:.45));J.staff.rotation.set(-.45-cw*1.35-sw*.2,0,-.55+cw*.4);swayU.value=lerp(swayU.value,.22+k*(run?1.05:.6)+cw*.35+(on?0:.9),1-Math.exp(-dt*7));J.staff.gem.rotation.y=time*1.5;
   J.body.rotation.x=lerp(J.body.rotation.x,down?1.45:0,clamp(dt*8));if(down)J.body.position.y=.12}}}
/* 1인칭 손 */
export const fp=new T.Group;fp.visible=false;cam.add(fp);export const fpR=new T.Group,fpL=new T.Group;fp.add(fpR,fpL);export const F={st:null};
{const skin=TM_('#f2c5a0'),shirt=TM_('#efe6d2'),ln=line(.005);part(fpL,sph(.055,1,.55,1.1,14),skin,0,0,0,ln);for(let i=0;i<4;i++)part(fpL,new T.CapsuleGeometry(.0125,.05,3,8).rotateX(PI/2),skin,(i-1.5)*.026,.005,-.078+Math.abs(i-1.6)*.006,ln).rotation.x=.18;part(fpL,new T.CapsuleGeometry(.014,.04,3,8).rotateX(PI/2),skin,.058,.004,-.03,ln).rotation.y=-.7;part(fpL,new T.CylinderGeometry(.052,.075,.3,14).rotateX(PI/2),shirt,0,-.012,.2,ln);fpL.rotation.set(.75,-.15,.1);
 part(fpR,sph(.055,.9,.8,1,14),skin,0,0,0,ln);for(let i=0;i<4;i++)part(fpR,new T.CapsuleGeometry(.013,.035,3,8).rotateZ(PI/2),skin,-.012,.034-i*.025,-.035,ln);part(fpR,new T.CylinderGeometry(.044,.07,.34,14).translate(0,-.19,0).rotateX(-1),shirt,.005,-.015,.02,ln)}
export function fpStaff(el){if(F.st)fpR.remove(F.st);F.st=mkStaff(el);F.st.scale.setScalar(.62);F.st.position.y=.06;fpR.add(F.st);fp.traverse(o=>o.castShadow=false)}fpStaff(0);

/* 젤리 */
const jelF=s=>{toonF(s);s.fragmentShader=s.fragmentShader.replace('float rim=pow',`float fc=max(dot(normalize(vViewPosition),normal),0.),dn=smoothstep(0.,.3,vO.y);outgoingLight*=mix(vec3(.93,.52,.42),vec3(1.04),smoothstep(.12,.62,fc)*mix(.55,1.,dn));outgoingLight+=diffuseColor.rgb*vec3(.12,.42,.55)*smoothstep(.62,1.,fc)*dn;outgoingLight+=vec3(1.,.95,.85)*smoothstep(.93,.97,dot(normal,normalize((viewMatrix*vec4(-.35,.75,-.2,0.)).xyz)))*.7;float rim=pow`).replace('normal),0.),3.);outgoingLight+=diffuseColor.rgb*rim*.55','normal),0.),2.);outgoingLight+=(diffuseColor.rgb+.12)*rim*.9')};
const JM=MD.jelly,jelG=JM.body;
const blkG=(()=>{const g=new T.IcosahedronGeometry(.74,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.34*H(Math.round(x*50),Math.round(y*50+z*31));p.setXYZ(i,x*k,Math.max(y*k*.95,-.42)+.42,z*k)}return g})();
const COL=['#ee6a14','#f07c1c','#ea5a2a','#ee7416'],gold=toonM('#f0b545'),dk=new T.MeshBasicMaterial({color:'#3a1712'}),wt=new T.MeshBasicMaterial({color:'#fff'}),bl=new T.MeshBasicMaterial({color:'#ff5f6d',transparent:true,opacity:.55}),mo=new T.MeshBasicMaterial({color:'#5a2016'}),bb=new T.MeshBasicMaterial({color:'#ffe9b8',transparent:true,opacity:.6}),blkM=iceMat(.62),LB=line(.008),LJ=line(.013);
export function mkJelly(type,id){const big=type===2,g=new T.Group,uI={value:0},b=new T.Group,c=big?'#e85c1a':type===1?'#4fa8e8':COL[id%4],m=toonM(c,{},{iceK:uI},jelF);part(b,jelG,m,0,0,0,big?LB:LJ);const ey=[],hm=toonM(type===1?'#d9f3ff':'#fff0cf',{},{iceK:uI});
 for(const s of [-1,1]){const e=part(b,sph(.066,1,1.36,.4,16),dk,s*.195,.5,-.476,null);e.rotation.y=-s*.38;part(e,sph(.024,1,1.15,.6,8),wt,.018,.04,-.02,null);part(e,sph(.012,1,1,.6,8),wt,-.02,-.035,-.023,null);ey.push(e);part(b,sph(.064,1.15,.85,.25,14),bl,s*.285,.385,-.462,null).rotation.y=-s*.58}
 if(type!==1){part(b,JM.horn,hm,0,0,0,big?LB:LJ);part(b,JM.gold,gold,0,0,0,null)}
 if(type===1)for(let i=0;i<5;i++){const a=i/5*TAU;part(b,sph(.055,1,1.5,1,10),hm,Math.cos(a)*.15,.9,Math.sin(a)*.15)}
 part(b,JM.mouth,mo,0,0,0,null);for(const [x,y,z,r] of [[.35,.24,-.435,.024],[.41,.2,-.38,.015],[-.38,.27,-.41,.017],[-.33,.2,-.455,.022],[.1,.3,.54,.024],[-.2,.24,.52,.017]])part(b,sph(r,1,1,.4,10),bb,x,y,z,null);
 if(big){for(let i=0;i<7;i++){const a=i/7*TAU,q=part(b,new T.ConeGeometry(.055,.2,5),TM_('#ffd763'),Math.cos(a)*.2,.94,Math.sin(a)*.2);q.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25)}part(b,new T.TorusGeometry(.2,.04,8,20).rotateX(PI/2),TM_('#ffd763'),0,.86,0)}
 const blk=new T.Mesh(blkG,blkM);blk.visible=false;blk.rotation.y=rr(0,6);g.add(b,blk);g.scale.setScalar(.01);scene.add(g);return {g,b,blk,uI,ey,m,col:new T.Color(c)}}
