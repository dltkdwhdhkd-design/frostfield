// 마법사와 젤리 (임시 모양. 나중에 그림을 받아 만든 모델로 바꾼다)
import {T,V3,PI,TAU,clamp,lerp,sm,rr,H,hyp,scene,cam,EL} from './base.js';
import {MD,TX} from './models.js';
import {U,kit,kitM,toonM,toonF,toonP,line,LINE,part,sph,xf,ZERO} from './world.js';
import {iceMat} from './fx.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PAL=[{hat:'#2b7a80',hair:'#7c4a33',scarf:'#bd4a3f',band:'#dda43c',shirt:'#dccdb0',shirt2:'#c9b48c',skin:'#f2b384',wood:'#c98a35',cloth:'#1f6f66',gold:'#e8ac30'},{hat:'#b0403a',hair:'#463b3e',band:'#dfa540',glove:'#cf9034',shirt:'#dccdb0',shirt2:'#cbb890',skin:'#e8985a',wood:'#40353a',cloth:'#b8382b',gold:'#e8ac30'},{hat:'#2a4c8c',hair:'#a19a96',band:'#6fb9cf',shirt:'#dccfb4',shirt2:'#c8b792',skin:'#f4bd90',wood:'#b99c78',cloth:'#2b4670',gold:'#e8ac30',wave:'#2c7ea8',foam:'#93e0e4'},{hat:'#662c46',hair:'#733f7a',band:'#e0b02c',strap:'#7d4a26',lens:'#62cfe0',skin:'#f2b488',wood:'#a5622f',cloth:'#6b2f5d',gold:'#de8a4e'}];
export const LOOKS=[null,'#c8473f','#e08a2e','#d9b52e','#4f9a45','#3a7fc4','#7a55b8','#d4709c','#3d4350'];const lkKey=el=>el===3?'hair':'hat';
const HEAD=[.95,1.07,.95,1],SHO=[.335,.47,.36,.43];
const GEM=[[[.02,.17,.42],[.16,.55,.8]],[[.5,.02,.02],[1.6,.28,.18]],[[.03,.1,.5],[.25,.55,1.4]],[[.5,.32,.02],[1.7,1.3,.3]]];
export const gemM=GEM.map(g=>iceMat(1,...g,.35));
const capeG=(()=>{const g=MD.wiz0.torso_coat.clone();g.translate(0,-.42,0);return g})();
const matCache={};const TM_=(c,o,u)=>u?toonM(c,o,u):matCache[c]??=toonM(c,o||{});
const lensM=new T.MeshBasicMaterial({color:'#7fdcea'}),pearl=toonM('#fbf3e6');
const heroF=s=>{toonF(s);s.fragmentShader=s.fragmentShader.replace('.78+.42*pn','.92+.16*pn')},heroM=toonM('#d2cac6',{vertexColors:true},{},heroF),faceM=[0,1,2,3].map(i=>toonM('#e2c8ba',{map:TX['face'+i]},{},toonP)),bodyM=[0,1,2,3].map(i=>toonM('#dad3cf',{map:TX['body'+i]},{},toonP)),gemB=new T.MeshBasicMaterial({color:'#62d4ff',side:T.DoubleSide});
/* 관절마다 한 덩어리로 묶는다. 색은 재료 색 × 모델에 적힌 명암(uv.x) */
const jc={};function joint(src,el,j,lk=0){return jc[j+el+'_'+lk]??=(()=>{const pal=lk?{...PAL[el],[lkKey(el)]:LOOKS[lk]}:PAL[el],gs=[];for(const n in src){const [a,m]=n.split('_');if(a!==j||!pal[m])continue;const s=src[n],g=s.index?s.toNonIndexed():s.clone(),u=g.attributes.uv,c=new T.Color(pal[m]),N=g.attributes.position.count,q=new Float32Array(N*3);for(let i=0;i<N;i++){const k=u?u.getX(i)*2:1;q[i*3]=c.r*k;q[i*3+1]=c.g*k;q[i*3+2]=c.b*k}for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.setAttribute('color',new T.BufferAttribute(q,3));gs.push(g)}return gs.length?mergeGeometries(gs):null})()}
const gemG=[0,1,2,3].map(i=>{const g=MD.staff[`s${i}_gem`].clone();g.computeBoundingBox();const y=(g.boundingBox.max.y+g.boundingBox.min.y)/2;g.translate(0,-y,0);return {g,y}});
function mkStaff(el){const s=new T.Group;part(s,joint(MD.staff,el,'s'+el),heroM,0,0,0,line(.007));const g=new T.Mesh(gemG[el].g,el===2?pearl:gemM[el]);g.position.y=gemG[el].y;s.add(g);s.gem=g;return s}
export function mkHero(el,lk=0){
 const M=MD['wiz'+el],swayU={value:.3},lw=line(.0075),g=new T.Group,J={},add=(q,n)=>{const m=joint(M,el,n,(n==='hat'&&el<3||n==='head'&&el===3)?lk:0);if(m)part(q,m,heroM,0,0,0,lw)};
 const body=J.body=new T.Group;g.add(body);const torso=J.torso=new T.Group;torso.position.y=.5;body.add(torso);add(torso,'torso');part(torso,M.torso_body,bodyM[el],0,0,0,lw);if(M.torso_coat)part(torso,capeG,toonM('#d9bd92',{side:T.DoubleSide,map:TX.cape},{sway:swayU},toonP),0,.42,0,line(.008,{sway:swayU}));
 const head=J.head=new T.Group;head.position.set(0,HEAD[el]-.5,0);torso.add(head);part(head,M.head_face,faceM[el],0,0,0,lw);add(head,'head');if(M.head_lens)part(head,M.head_lens,lensM,0,0,0,null);
 const h=J.hat=new T.Group,hi=new T.Group;head.add(h);h.position.y=1.5-HEAD[el];hi.position.y=-1.5;h.add(hi);add(hi,'hat');if(M.hat_gem)part(hi,M.hat_gem,gemB,0,0,0,null);
 const limb=(q,x,y,f)=>{const a=new T.Group;a.position.set(x,y,0);q.add(a);const b=new T.Group;b.scale.x=x<0?-1:1;a.add(b);f(b);a.e=new T.Group;a.e.position.set(0,-.3,-.033);a.add(a.e);return a},ar=b=>add(b,'arm'),lg=b=>part(b,M.leg_body,bodyM[el],0,0,0,lw);
 J.aL=limb(torso,-.158,SHO[el],ar);J.aR=limb(torso,.158,SHO[el],ar);J.lL=limb(body,-.105,.46,lg);J.lR=limb(body,.105,.46,lg);
 J.staff=mkStaff(el);J.aR.e.add(J.staff);scene.add(g);let walk=0;
 return {g,J,el,dispose(){scene.remove(g)},get walk(){return walk},
  // s: 속도 v, 땅 on, 시전 진행 cs(1→0), 쓰러짐 down
  anim(dt,time,{v,on,cs,down}){walk+=v*dt*2.55;const run=v>5.5,k=clamp(v/4),sw=Math.sin(walk)*k*(run?.95:.7);J.lL.rotation.x=on?sw:.5;J.lR.rotation.x=on?-sw:-.35;J.body.position.y=Math.abs(Math.cos(walk))*.05*k+Math.sin(time*2)*.006;J.torso.rotation.set(-k*(run?.24:.1),sw*.16,0);J.head.rotation.set(k*.1,-sw*.1,0);J.hat.rotation.x=Math.sin(walk*2)*.02*k;
   const cw=Math.sin(Math.min(1,(1-cs)*2.4)*PI*.5)*Math.min(1,cs*3);J.aL.rotation.set(-sw*.9+cw*1.35,0,-.42-cw*.1-(on?0:.6));J.aR.rotation.set(sw*.35+.62+cw*.95,0,(el?.45:.62)+(on?0:.45));J.staff.rotation.set(-.42-cw*1.35-sw*.2,0,-.86-(el?0:.18)+cw*.8);swayU.value=lerp(swayU.value,.22+k*(run?1.05:.6)+cw*.35+(on?0:.9),1-Math.exp(-dt*7));J.staff.gem.rotation.y=time*1.5;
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
const splashG=kit(MD.camp,'splash',{water:'#8fd6f2'}),crownG=kit(MD.camp,'crown',{gold:'#e6a72e',ruby:'#c4202c'}),hm2=toonM('#d8f3ff',{vertexColors:true});
const JD=MD.jd,mossG=kit(JD,'moss',{moss:'#86a821',stem:'#ecdcb8',cap:'#c9432f',dot:'#f6e9d0'}),armG=kit(JD,'stone',{rock:'#96908e',moss:'#86a821'});
const shF='varying vec3 n,v,o;uniform float cr,t;uniform sampler2D nT;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float a=texture2D(nT,o.xy*.55+o.z*.35).g,b=texture2D(nT,o.zy*.5+o.x*.4+.3).r;float k=min(abs(a-.5),abs(b-.52));if(cr>2.5){float w=1.-smoothstep(.0,.03,k);if(w<.05)discard;gl_FragColor=vec4(mix(vec3(.16,.07,.06),vec3(.55,.75,.8),.25*f),w);return;}if(cr>1.5){float w=1.-smoothstep(.0,.05,k),p=.75+.25*sin(t*6.+o.y*9.);gl_FragColor=vec4(mix(vec3(1.,.16,.02),vec3(1.,.86,.30),w*p),clamp((.22+.75*f*f+w*.7)*p,0.,1.)*(cr-1.5)*2.);return;}float line=cr>.5?1.-smoothstep(.0,.022,k):0.;if(cr>.5&&o.x>.34&&o.y>.12&&o.y<.52&&o.z<.35&&a+b>.86)discard;vec3 c=mix(vec3(.45,.80,.88),vec3(.93,1.,1.),clamp(f*f+line,0.,1.));gl_FragColor=vec4(c,clamp(.16+.62*f*f+line*.9,0.,1.));}';
const mkShell=()=>{const m=new T.Mesh(jelG,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cr:{value:0},t:U.t,nT:U.nT},vertexShader:'varying vec3 n,v,o;void main(){o=position;vec3 p=position*vec3(1.13,1.10,1.13)-vec3(0.,.015,0.);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:shF}));return m};
const steelG=kit(JD,'stone',{rock:'#8e99a6',moss:'#5f6b78'}),STEEL=new T.Color('#e4eaf2'),RUST=new T.Color('#b0522a');
export function mkJelly(type,id){const big=type===2||type===8,g=new T.Group,uI={value:0},b=new T.Group,c=type===8?'#e0480f':big?'#e85c1a':type===6?'#f0400f':type===7?'#8fa3b8':type===1?'#4fa8e8':type===3?'#7fae1e':COL[id%4],m=toonM(c,{},{iceK:uI},jelF);part(b,jelG,m,0,0,0,big?LB:LJ);const ey=[],hm=toonM('#f3e3c2',{},{iceK:uI});
 for(const s of [-1,1]){const e=part(b,sph(.066,1,1.36,.4,16),dk,s*.195,.5,-.476,null);e.rotation.y=-s*.38;part(e,sph(.024,1,1.15,.6,8),wt,.018,.04,-.02,null);part(e,sph(.012,1,1,.6,8),wt,-.02,-.035,-.023,null);ey.push(e);part(b,sph(.064,1.15,.85,.25,14),bl,s*.285,.385,-.462,null).rotation.y=-s*.58}
 {part(b,JM.horn,hm,0,0,0,big?LB:LJ);part(b,JM.gold,gold,0,0,0,null)}
 if(type===1){const q=part(b,splashG,hm2,0,.80,0,LJ);q.scale.setScalar(1.25)}
 part(b,JM.mouth,mo,0,0,0,null);for(const [x,y,z,r] of [[.35,.24,-.435,.024],[.41,.2,-.38,.015],[-.38,.27,-.41,.017],[-.33,.2,-.455,.022],[.1,.3,.54,.024],[-.2,.24,.52,.017]])part(b,sph(r,1,1,.4,10),bb,x,y,z,null);
 if(big){const q=part(b,crownG,kitM,0,.80,.02,LB);q.scale.setScalar(1.15);q.rotation.x=-.06}
 let arm=null,shell=null;if(type===3)part(b,mossG,kitM,0,0,0,LJ);if(type===4)arm=part(b,armG,kitM,0,0,0,LJ);let am=null,king=null;if(type===7||type===8){am=toonM('#e4eaf2',{vertexColors:true});arm=part(b,steelG,am,0,0,0,type===8?LB:LJ);if(type===8)arm.scale.setScalar(1.04)}if(big)shell=b.add(mkShell())&&b.children[b.children.length-1];
 const blk=new T.Mesh(blkG,blkM);blk.visible=false;blk.rotation.y=rr(0,6);g.add(b,blk);g.scale.setScalar(.01);scene.add(g);
 // 용암 대왕: 녹은 몸, 굳은 돌, 철 갑옷과 녹, 불길
 const HOT=new T.Color('#c81e04'),SOL=new T.Color('#5d5350'),OILC=new T.Color('#3a2420');if(type===8)king=(f,dt)=>{const st=f.stage,s=f.stun>0,h=st===1?(s?0:.35+.65*f.heat):st===3&&!s?.55:0;f.hv=lerp(f.hv||0,h,clamp(dt*4));f.so=lerp(f.so||0,st===1&&s?1:0,clamp(dt*6));m.color.copy(st===3?OILC:HOT).lerp(SOL,f.so);arm.visible=st===2&&!s;am.color.copy(STEEL).lerp(RUST,st===2?f.heat:0);shell.visible=st===1||st===3&&!s;shell.material.uniforms.cr.value=st===1?(s?3:1.5+.5*h):1.85};
 return {g,b,blk,uI,ey,m,arm,am,king,STEEL,RUST,shell,base:new T.Color(c),col:new T.Color(c)}}
