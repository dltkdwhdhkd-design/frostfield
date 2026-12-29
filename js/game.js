// 놀이 규칙, 조작, 화면
import {ZG,T,V3,PI,TAU,$,clamp,lerp,rr,hyp,turn,scene,cam,ov,sun,SUN,Q,setQ,render,adapt,fps,params,touch,setTouch,ios,EL,cv,ren} from './base.js';
import * as K from './world.js';
import * as X from './fx.js';
import {LOOKS,mkHero,mkJelly,fp,fpL,fpR,F,fpStaff} from './actors.js';
import {seals as seals0,ups,sitesTick,zapWire} from './sites.js';
import {ZN} from './zones.js';
import * as PZ from './puzzles.js';
import {extraTick,deck as deck0,ladder,rail,TOPY} from './extra.js';
import {showMap} from './map.js';
import {S,audio,mute,wake,mood} from './audio.js';
import {initSettings,openSet,isOpen,actOf,kn,josa,OPT} from './settings.js';
import {Net} from './net.js';
import {startWatch,watchTick} from './watch.js';
import * as LB from './lobby.js';
import {E,missile,orient,spellTick,tongue} from './spell.js';
const TV=params.has('teacher')||(()=>{try{return sessionStorage.getItem('ff-tv')==='1'}catch{return false}})(); // 교사용 화면. 주소는 그대로 두고 이 탭에만 기억한다
const {gH,floorAt,paint,at,FROST,WET,CHAR,WL,FIRES,GAPS,COIL,CAMP,GATE,ARENA}=K,o2=ov.getContext('2d'),r2=v=>Math.round(v*100)/100;
const MURT0=['벽화에 비를 맞는 커다란 젤리가 그려져 있다.','벽화에 얼음에 갇힌 젤리와 망치를 든 사람이 그려져 있다.','벽화에 젖은 작은 젤리들 사이로 번개가 내리친다.','벽화에 붉게 달아오른 젤리에게 여럿이 물을 붓고 있다.'];
/* 지역. 놀이 규칙은 늘 지금 지역 Z 를 거친다 */
const ZR=[{...PZ,i:0,SEALS:K.SEALS,seals:seals0,MURALS:K.MURALS,CHESTS:K.CHESTS,TPS:K.TPS,CAVES:K.CAVES,MURT:MURT0,WHY:PZ.WHY,paths:K.paths,mural:'mural',deck:deck0,boss:2,
  zones:[[K.SEALS[0],46],[{x:-93,z:14},34],[{x:-46,z:-76},27],[K.WELL,19],[K.SUND,23],[{x:K.GIANT.x-3,z:K.GIANT.z},17],[{x:K.FALL.x,z:-31},14],[K.NEST,17]],
  quiet:(W,x,z)=>K.SEALS.some((s,i)=>!W.seal[i]&&hyp(x-s.x,z-s.z)<17)||!W.seal[4]&&hyp(x-K.SUND.x,z-K.SUND.z)<20||!W.seal[1]&&hyp(x-K.DRAFT.x,z-K.DRAFT.z)<20||!W.seal[6]&&hyp(x-K.FALL.x,z+30)<14||W.P.nest===1&&hyp(x-K.NEST.x,z-K.NEST.z)<30,
  spawn:q=>q<.42?0:q<.62?1:q<.82?3:4,win:'초원의 봉인을 풀었다',bossN:'대왕 젤리',bossT:'단단한 껍질을 둘렀습니다. 벽화에서 본 것을 떠올려 보세요.',
  tick(dt,time,W){extraTick(dt,time,W,opened);sitesTick(dt,time,W);PZ.puzTick(dt,time,W)}}];let Z=ZR[0];

/* ───── 마법 ───── */
const I={bolt:'M22 2 28 22 22 38 16 22Z',peak:'M4 38 9 18 14 38ZM14 38 21 6 28 38ZM29 38 35 14 41 38Z',way:'M4 30 16 12h12l12 18ZM8 36h28v3H8Z',flame:'M22 2c3 9 12 13 12 23a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-4 4-10 3-17Z',ring:'M22 4a16 16 0 1 0 .1 0ZM22 11a9 9 0 1 1-.1 0Z',camp:'M22 4c2 7 8 9 8 16a8 8 0 0 1-16 0c0-5 6-8 8-16ZM5 32l34 4-1 3-34-4ZM39 32 5 36l1 3 34-4Z',drop:'M22 3c6 11 12 16 12 23a12 12 0 0 1-24 0c0-7 6-12 12-23Z',gey:'M18 38V14l-8 5 12-17 12 17-8-5v24ZM6 38l4-10 3 10ZM31 38l3-10 4 10Z',pool:'M22 18c12 0 18 5 18 10s-8 10-18 10S4 33 4 28s6-10 18-10ZM22 2c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10Z',arrow:'M26 2 10 22h9l-3 16 18-22H24Z',thun:'M8 4h28v7H8ZM26 12 14 26h7l-3 13 14-17h-8l4-10Z',burst:'M22 1 27 14 41 12 32 21 40 33 27 29 22 39 17 29 4 33 12 21 3 12 17 14Z'};
const SK=[[['얼음창',.3,0,I.bolt],['서리 균열',2.4,20,I.peak],['얼음길',3,16,I.way]],[['불씨',.42,0,I.flame],['불꽃 고리',3,22,I.ring],['모닥불',5,20,I.camp]],[['물방울',.5,0,I.drop],['물기둥',3.6,22,I.gey],['웅덩이',3.2,14,I.pool]],[['전기 화살',.36,0,I.arrow],['벼락',3.4,24,I.thun],['방전',3.2,14,I.burst]]];
const HOTC=new T.Color('#c00d05'),later=[],after=(t,f)=>later.push({t,f}),shots=[],spots=[];
const mk=(g,c)=>new T.MeshBasicMaterial({color:new T.Color(...c)}),shotG=new T.IcosahedronGeometry(.15,1),shotM=[X.iceMat(1),mk(0,[2.2,.8,.2]),mk(0,[.35,.75,1.7]),null];
const surf=(x,z)=>Math.max(gH(x,z),WL);
function fire1(el,o,d,own,sp,sz,g=0){const m=el?missile(el):new T.Mesh(X.cryG,shotM[0]);if(el){m.scale.setScalar(sz);orient(m,d)}else{m.scale.set(.55,1.05,.55);m.quaternion.setFromUnitVectors(new V3(0,1,0),d)}m.position.copy(o);scene.add(m);shots.push({m,el,v:d.clone().multiplyScalar(sp),l:1.6,own,g})}
function cast(p,el,sk,o,a,yaw,own){const fx=-Math.sin(yaw),fz=-Math.cos(yaw),d=a.clone().sub(o).normalize(),x0=p.x,z0=p.z,far=p!==me&&hyp(p.x-me.x,p.z-me.z)>45,rgb=EL[el].rgb;
 const hits=(x,z,r,t,dmg,op,done)=>{if(!own)return;for(const f of foes.values())if(!f.dead&&!f.gone&&!(done&&done.has(f))&&hyp(f.x-x,f.z-z)<f.r+r&&Math.abs(f.y-surf(x,z))<7){done?.add(f);hit(f,t,dmg,{...op,kx:f.x-x,kz:f.z-z})}};
 const lim=(q)=>{const w=hyp(a.x-x0,a.z-z0);return w>q?[x0+(a.x-x0)*q/w,z0+(a.z-z0)*q/w]:[a.x,a.z]};
 if(sk===0){if(el===3){const e=a.clone();X.bolt(o,e,.045,.26,.7,far?1:6);if(!far)X.bolt(o,e,.018,.2,1,3);E.zapHit(e.x,e.y,e.z,far);if(own){let b=null;for(const f of foes.values())if(!f.dead&&!f.gone&&hyp(f.x-e.x,f.y+f.r*.7-e.y,f.z-e.z)<f.r*1.2+.2)b=f;if(b)hit(b,3,11,{kx:d.x,kz:d.z});touchAt(3,e.x,e.z,1,e.y)}}
   else if(el===2)for(let i=0;i<3;i++)after(i*.07,()=>fire1(2,o,d.clone().add(new V3(rr(-.02,.02),rr(-.01,.03),rr(-.02,.02))).normalize(),own,30,1,5));
   else fire1(el,o,d,own,el?27:34,1.25,el?4:0);if(!far){S.shot(el);E.muzzle(el,o,d)}X.shards(o.x,o.y,o.z,4,1.4,rgb);return}
 // 땅을 따라 뻗는 마법은 가파른 벽을 만나면 멈춘다
 const run=(n,a,b)=>{let y=surf(x0,z0),k=0;for(;k<n;k++){const v=surf(x0+fx*(a+k*b),z0+fz*(a+k*b));if(v-y>1.4)break;y=v}return k};
 if(el===0&&sk===1){const s=new Set,kn=run(17,1.3,.78);if(!far)S.crack();if(own)shake=Math.max(shake,.25);for(let k=0;k<kn;k++)after(k*.032,()=>{const q=1.3+k*.78,x=x0+fx*q,z=z0+fz*q,w=.6+k*.07;paint(FROST,x,z,1.4+w*.6);for(let c=0;c<4;c++){const e=rr(-w,w)*.75;X.crystal(x-fz*e+rr(-.2,.2),z+fx*e+rr(-.2,.2),rr(.55,1.15)*(1+k*.075)*(1-Math.abs(e)/w*.35),rr(.8,1.5)*(1+k*.04),{tx:fz*.3+rr(-.25,.25),tz:-fx*.3+rr(-.2,.2),life:rr(2.4,3.4)})}X.mist(x,surf(x,z)+.2,z,1,.6,.16);X.shards(x,surf(x,z)+.4,z,2,3);if(k%4==0&&!far)S.crack();hits(x,z,w+.35,0,20,{chill:1.2,up:3},s);if(own&&k%3==0)touchAt(0,x,z,w)})}
 if(el===0&&sk===2){if(!far)S.freeze();let kn=run(30,.6,.95);if(K.zi===1){let l=0;for(let k=0;k<kn;k++)if(gH(x0+fx*(.6+k*.95),z0+fz*(.6+k*.95))<WL-.1&&++l>7){kn=k;break}}for(let k=0;k<kn;k++)after(k*.024,()=>{const q=.6+k*.95,x=x0+fx*q,z=z0+fz*q;paint(FROST,x,z,2.5,1);const y=surf(x,z);for(const s of [-1,1])if(Math.random()<.7)X.crystal(x-fz*s*rr(1.5,2),z+fx*s*rr(1.5,2),rr(.2,.5),rr(.5,.9),{tx:rr(-.3,.3),tz:rr(-.3,.3),life:rr(5,9)});X.mist(x,y+.1,z,1,1,.14);if(own&&k%3==0)touchAt(0,x,z,1.5)})}
 if(el===1&&sk===1){if(!far)S.fire();E.fireRing(x0,z0,far);if(own)shake=Math.max(shake,.25);const s=new Set;for(let k=0;k<7;k++)after(k*.045,()=>{const r=1+k*.9;E.fireStep(x0,z0,r,k);if(k%2==0)paint(CHAR,x0,z0,r+.9);hits(x0,z0,r,1,26,{up:2},s);if(k===6&&own)touchAt(1,x0,z0,6.3)})}
 if(el===1&&sk===2){const [x,z]=lim(14);if(gH(x,z)<WL-.1&&at(FROST,x,z)<.3){X.mist(x,WL+.1,z,8,.8,.25);if(!far)S.steam();return}if(!far)S.lit();paint(CHAR,x,z,2);spots.push({x,z,t:12,v:E.camp(x,z)});ups.push({x,z,r:2.3,top:surf(x,z)+7.5,t:12});hits(x,z,1.8,1,14,{});if(own)touchAt(1,x,z,2.4)}
 if(el===2&&sk===1){const [x,z]=lim(17),y=surf(x,z);if(!far)S.splash();paint(WET,x,z,3.8);E.geyser(x,z,far);if(!far)after(.42,()=>E.geyserFall(x,z));if(hyp(me.x-x,me.z-z)<14)shake=Math.max(shake,.15);hits(x,z,3,2,18,{up:7});if(hyp(me.x-x,me.z-z)<4.4&&!me.down){me.hp=Math.min(100,me.hp+28);me.wetT2=8;E.heal(me.x,me.y,me.z)}if(own)touchAt(2,x,z,3)}
 if(el===2&&sk===2){const [x,z]=lim(16);if(!far)S.splash();E.pool(x,z,far);after(.3,()=>{E.poolHit(x,z,far);if(hyp(me.x-x,me.z-z)<14)shake=Math.max(shake,.15);paint(WET,x,z,5);if(hyp(me.x-x,me.z-z)<4.6)me.wetT2=8;hits(x,z,4.3,2,6,{});if(own)touchAt(2,x,z,4.4)})}
 if(el===3&&sk===1){const [x,z]=lim(24),y=surf(x,z);E.thunderPre(x,z);after(.22,()=>{E.thunder(x,z,far);if(!far){after(.11,()=>E.thunderMore(x,z));after(.22,()=>E.thunderMore(x,z));for(let i=0;i<9;i++)after(.1+i*.09,()=>E.crawl(x,z,4.2))}if(!far)S.thunder();if(at(WET,x,z)>.3)for(let i=0;i<5;i++){const q=rr(0,TAU);X.bolt(new V3(x,y+.1,z),new V3(x+Math.cos(q)*4,y+.15,z+Math.sin(q)*4),.03,.2,.3)}if(hyp(me.x-x,me.z-z)<20)shake=Math.max(shake,.4);hits(x,z,3.1,3,34,{});if(own)touchAt(3,x,z,3.4)})}
 if(el===3&&sk===2){if(!far)S.zap();E.burst(x0,p.y,z0,far);if(own)shake=Math.max(shake,.25);for(let w=0;w<(far?1:3);w++)after(w*.10,()=>{const n=w?6:9;for(let i=0;i<n;i++)E.burstArc(x0,p.y,z0,i,n)});if(!far)for(let i=0;i<8;i++)after(.15+i*.08,()=>E.crawl(x0,z0,6.5));hits(x0,z0,6.6,3,12,{});if(own)touchAt(3,x0,z0,7)}
}
// 마법이 장치에 닿았는지: 쓴 사람의 기기에서 보고 방장에게 알린다
function touchAt(el,x,z,r,y){if(Z.i)return Z.touchP(W,el,x,z,r,(i,b)=>ev('pz',i,el,b),y);FIRES.forEach((f,i)=>{if(hyp(f.x-x,f.z-z)<r+1.3){if(el===1)ev('fire',i,1);else if(el===2&&(W.fire[i]>0||W.P.wood[i]===0)||el===0&&W.fire[i]>0)ev('fire',i,el===2?2:0)}});if(el===2)GAPS.forEach((g,i)=>{if(hyp(g.x-x,g.z-z)<r+1.4)ev('gap',i,1)});if(el===0)GAPS.forEach((g,i)=>{if(W.gap[i]>0&&hyp(g.x-x,g.z-z)<r+.6)ev('gap',i,0)});PZ.touchP(W,el,x,z,r,(i,b)=>ev('pz',i,el,b),y);if(el===3&&hyp(COIL.x-x,COIL.z-z)<r+1.4)ev('coil')}

/* ───── 상태 ───── */
const count=()=>W.seal.reduce((a,b)=>a+b,0),fresh=(z=0)=>({z,P:z?null:PZ.freshP(),seal:ZN[z].seals.map(()=>0),fire:[0,0,0],gap:[0,0],mill:0,phase:0,T:0,kills:0});
let W=fresh(),play=false,time=0,net=null,host=true,foes=new Map,fid=1,boss=null,spT=2,shake=0,first=false,vb=0,dist=3.9,yaw=0,pit=-.12,stop=0,room='';
const me={pid:0,name:'나',el:0,lk:0,wetT2:0,x:CAMP.x,z:CAMP.z-4,y:0,vx:0,vy:0,vz:0,yaw:0,hp:100,mp:100,on:true,cs:0,ct:1,inv:0,down:0,wetT:0,dry:[CAMP.x,CAMP.z-4]};me.y=gH(me.x,me.z);
let hero=mkHero(0);const pals=new Map,cd=[0,0,0],nums=[],marks=[];
const team=()=>TV?[...pals.values()]:[me,...pals.values()];
function setEl(e){if(e===me.el&&hero.el===e&&hero.lk===me.lk)return;me.el=e;hero.dispose();hero=mkHero(e,me.lk);hero.lk=me.lk;fpStaff(e);skUI()}
/* 방장에게 보내기, 모두에게 보내기 */
const ev=(...m)=>host?hostEv(me.pid,m):net?.tell(['e',...m]);
const toAll=(m,no,rel)=>host&&net?.all(m,no,rel);
function hit(f,t,d,o={}){const y=f.y+f.r*.8;X.shards(f.x,y,f.z,8,3,EL[t].rgb);S.hit();const k=hyp(o.kx||0,o.kz||0)||1;ev('hit',f.id,t,d,o.chill||0,o.up||0,r2((o.kx||0)/k),r2((o.kz||0)/k))}

/* ───── 방장: 규칙 계산 ───── */
function hostEv(pid,m){const [k,a,b]=m;
 if(k==='hit')return hostHit(pid,a,b,m[3],m[4],m[5],m[6],m[7]);
 if(k==='fire'){const w=W.P.wood;if(b===2){if(W.seal[1]||w[a]>0&&!(W.fire[a]>0))return;W.fire[a]=0;w[a]=1;say('woodw',FIRES[a])}else if(b&&w[a]>0){if(W.wc?.[a]>W.T)return;(W.wc??=[0,0,0])[a]=W.T+.5;say('wood'+w[a]--,FIRES[a])}else if(!b||!(W.wc?.[a]>W.T))W.fire[a]=b?90:0;sync()}
 if(k==='gap'){W.gap[a]=b?24:0;sync()}
 if(k==='next'&&W.phase===2&&ZN[W.z+1]&&!nxT)return goNext();
 if(k==='pz'){const r=Z.ruleP(W,a,b,m[3]);if(r){if(r!==1)say(r,W.at);sync()}}
 if(k==='look'&&!W.P.look){W.P.look=1;say('look');sync()}if(k==='mur'&&!W.P.mur[a]){W.P.mur[a]=1;sync()}
 if(k==='coil'&&!W.mill&&!(W.busy>W.T)){W.busy=W.T+1.5;const n=W.gap[0]<=0?0:!(W.P.leak>0)?3:W.gap[1]<=0?1:2;const m=['z',n];toAll(m);onMsg(null,m);if(n===2)after(1,()=>{W.mill=1;sync()})}
 if(k==='seal'&&!W.seal[a]&&Z.openS(W,a)){W.seal[a]=1;if(count()>=Z.NEED&&!W.phase)W.phase=1;sync();const m=['sd',a,pid];toAll(m);onMsg(null,m)}}
const wPack=()=>['w',W.seal,W.fire.map(f=>Math.ceil(f)),W.gap.map(f=>Math.ceil(f)),W.mill,W.phase,W.T|0,W.kills,JSON.parse(JSON.stringify(W.P,(k,v)=>typeof v==='number'?r2(v):v)),W.z];const say=(c,at)=>{const m=at?['say',c,at.x|0,at.z|0]:['say',c];toAll(m);onMsg(null,m)};let syT=0;function sync(){syT=0;toAll(wPack())}
function mkFoe(type,x,z,id=fid++){const v=mkJelly(type,id),s=type===2||type===8?3.6:type===5?.8:.95+(id*37%50)/100,f={id,type,v,big:type===2||type===8,S:s,r:.55*s,x,z,y:gH(x,z),vx:0,vy:0,vz:0,hp:1,max:1,pct:1,chill:0,ice:0,wet:type===1?9:0,burn:0,st:rr(.4,1.4),sq:0,sv:0,yaw:rr(0,6),air:false,hurt:0,born:0,hx:x,hz:z,blink:rr(1,4),blk:0,arm:type===4||type===7?1:type===2?2:type===8?3:0,hid:type===3?1:0,hot:0,heat:0,stun:0,gone:0,stage:type===2||type===8?1:0,rust:0,idle:0};if(type===8)f.heat=1;f.max=f.hp=f.big?(type===8?2900:2200)*(.55+.45*team().length):type===4?70:type===7?80:type===5?34:type===6?58:50*s;foes.set(id,f);if(f.big)boss=f;return f}
function drop(f){scene.remove(f.v.g);foes.delete(f.id);if(f===boss)boss=null}
function hostHit(pid,id,t,d,chill,up,kx,kz,chain){const f=foes.get(id);if(!f||f.dead||f.gone)return;let fx=0,mul=1;if(f.hid){f.hid=0;f.st=.3}
 if(f.type===3)mul=t===1?2.3:t===2?.4:1;
 if(f.type===6){if(t===1){toAll(['x',id,8,0,0,pid,0]);return onMsg(null,['x',id,8,0,0,pid,0])}mul=t===2?2.6:t===0?1.7:1}
 if(f.type===7&&f.arm){mul=t===3?1.3:.12;if(t===0)chill*=.3}
 if(f.type===8){const k=kingHit(f,t,d,chill);if(k===null)return;mul=k;chill=0}
 if(f.type===4&&f.arm){mul=.12;if(t===1){if(!(f.hot>0))fx=6;f.hot=6}else if(f.hot>0&&(t===0||t===2)){f.arm=0;f.hot=0;fx=7;mul=1.4;d+=12;chill=0}else if(t===0)chill*=.3}
 if(f.type===2&&f.stage===1){mul=.12;if(t===0&&!(f.wet>0))chill*=.12}
 if(f.type===2&&f.stage===3){if(f.stun>0)mul=1.6;else{mul=.15;if(t===2||t===0){f.heat-=t===2?(d<5.5?.11:.30):chill>=1?.26:.09;if(f.heat<=0){f.heat=0;f.stun=7;bp(4)}}chill=0}}
 const cold=fx;fx=0; // 1 산산조각 2 얼음 3 녹음 4 김 5 감전
 const wet=f.wet>0;if(f.ice>0&&(t===3||t===0&&chill<1)){fx=1;d=d*3+18;f.ice=0;f.chill=0;if(f.type===2&&f.stage===1){mul=0;f.arm--;f.hp=f.max*(f.arm?.86:.72);f.wet=0;after(.05,()=>bp(f.arm?1:2));if(!f.arm)after(.5,()=>split(f))}}
 else if(t===0){f.burn=0;f.chill+=f.big?chill*(wet?1.55:.42):chill*(wet?2:1);if(!(f.ice>0)&&f.chill>=1){f.ice=f.big?5:4.2;f.chill=0;fx=2}}
 else if(t===1){if(f.ice>0){f.ice=0;f.wet=6;d*=1.6;fx=3}else if(wet){f.wet=f.type===1?1:0;d*=.8;fx=4}else if(!f.arm&&!f.big&&f.type!==6)f.burn=4}
 else if(t===2){f.burn=0;f.wet=f.big?14:8}
 else if(t===3&&(wet||f.type===7&&f.arm)){d*=2;fx=5;if(!chain)for(const g of [...foes.values()])if(g!==f&&g.wet>0&&hyp(g.x-f.x,g.z-f.z)<9)after(.07,()=>hostHit(pid,g.id,3,d*.4,0,0,0,0,id))}
 if(cold)fx=cold;d=Math.round(d*mul*rr(.92,1.08));f.hp-=d;if(f.type===8)kingFloor(f);if(f.type===2&&f.stage===1&&!f.gone)f.hp=Math.max(f.hp,f.max*(f.arm>1?.862:.722));f.pct=f.hp/f.max;if(!f.big&&!(f.ice>0)){f.vx+=kx*2;f.vz+=kz*2;if(up){f.vy=Math.max(f.vy,up);f.air=true}}
 const dead=f.hp<=0,m=['x',id,fx,d,dead?1:0,pid,chain||0];toAll(m);onMsg(null,m);if(dead){f.dead=1;W.kills++;if(f.type===5&&boss?.gone)boss.hp=boss.pct*boss.max;if(f.big){W.phase=2;sync();const e=['win',W.T|0];toAll(e);onMsg(null,e)}}}
/* 대왕 젤리: 1 껍질 → 2 분열 → 3 달아오름 */
const bp=n=>{const m=['bp',n];toAll(m);onMsg(null,m)};
function split(f){if(f.dead)return;f.stage=2;f.gone=1;f.ice=0;f.vx=f.vz=0;for(let i=0;i<8;i++){const a=i/8*TAU,g=mkFoe(5,f.x+Math.cos(a)*2,f.z+Math.sin(a)*2);g.y=f.y+1.5;g.vx=Math.cos(a)*5;g.vz=Math.sin(a)*5;g.vy=7;g.air=true;g.mini=1;g.hx=ARENA.x;g.hz=ARENA.z}}
function bossTick(f,dt){if(f.type===8)return kingTick(f,dt);if(f.stage===2){const n=[...foes.values()].filter(g=>g.mini).length;f.hp=f.max*(.42+.0375*n);f.pct=f.hp/f.max;if(!n){f.stage=3;f.gone=0;f.heat=1;f.x=ARENA.x;f.z=ARENA.z-3;f.y=gH(f.x,f.z)+18;f.air=true;f.vy=0;bp(3)}}
 if(f.stage===3){if(f.stun>0){if((f.stun-=dt)<=0){f.heat=1;bp(5)}}else f.heat=Math.min(1,f.heat+dt*.035)}}
/* 용암 대왕 젤리: 1 녹은 몸(식히면 굳는다) → 2 철 갑옷(젖으면 녹슨다) → 3 기름 불길(산소를 막으면 꺼진다) */
const KF=[1,.68,.36,0];
function kingHit(f,t,d,chill){if(f.stun>0)return f.stage===1&&(t===3||t===0)?1.9:1.3;
 if(f.stage===1){if(t===1){f.heat=Math.min(1,f.heat+.1);return .02}if(t===2||t===0){f.heat-=t===2?(d<5.5?.09:.18):chill>=1?.17:.06;if(f.heat<=0){f.heat=0;f.stun=8;bp(11)}}return .04}
 if(f.stage===2){if(t===1)f.wet=0;return .05}
 if(t===2||t===0){if(!(f.flare>W.T)){f.flare=W.T+1.1;bp(16)}return .02}return .07}
function kingFloor(f){const lo=f.max*KF[f.stage];if(f.stage<3&&f.hp<=lo){f.hp=lo;f.stage++;f.stun=0;f.wet=0;f.heat=0;f.rust=0;f.arm=f.stage===2?2:0;bp(f.stage===2?12:14)}}
function kingTick(f,dt){if(f.stun>0){if((f.stun-=dt)<=0){f.heat=f.stage===1?1:0;bp(f.stage===1?17:f.stage===2?18:19)}return}
 if(f.stage===1)f.heat=Math.min(1,f.heat+dt*.03);
 if(f.stage===2){f.heat=clamp(f.heat+(f.wet>0?dt/7:-dt/40));if(f.heat>=1){f.stun=9;bp(13)}}
 if(f.stage===3&&W.P.co?.some((c,i)=>c>7&&hyp(Z.CO[i].x-f.x,Z.CO[i].z-f.z)<8)){f.stun=8;bp(15)}}
/* 모두 함께 다음 지역으로 */
let nxT=0,penZ=null,gthB=null;function goNext(){nxT=3.2;const m=['nx',W.z+1];toAll(m);onMsg(null,m)}
function jumpZone(z){nxT=0;for(const f of [...foes.values()]){toAll(['rm',f.id]);drop(f)}W=fresh(z);sync()}
/* 젤리 둥지: 몇 마리만 잡으면 둥지에서 다시 나온다 */
let nestT=0;function nestTick(dt,ps){const P=W.P,N=K.NEST;if(P.nest===2)return;const near=ps.some(p=>hyp(p.x-N.x,p.z-N.z)<9.5),L=[...foes.values()].filter(f=>f.nest),add=(i,n)=>{const a=i/n*TAU+rr(-.2,.2),g=mkFoe(i%3===1?1:0,N.x+Math.cos(a)*4.6,N.z+Math.sin(a)*4.6);g.nest=1;g.S=.85;g.r=.47;g.max=g.hp=30;g.hx=g.x;g.hz=g.z;g.vy=4;g.air=true};
 if(!P.nest){if(near){P.nest=1;nestT=9;for(let i=0;i<9;i++)add(i,9);say('nestA',N);sync()}return}
 if(!L.length){P.nest=2;say('nestZ',N);sync();return}if(!ps.some(p=>hyp(p.x-N.x,p.z-N.z)<34)){for(const f of L){toAll(['rm',f.id]);drop(f)}P.nest=0;sync();return}
 if((nestT-=dt)<=0){nestT=6;if(L.length<9){const n=Math.min(4,9-L.length);for(let i=0;i<n;i++)add(rr(0,9)|0,9);say('nestR',N)}}}
// 아직 안 푼 퍼즐 둘레에는 젤리가 나오지도, 들어오지도 않는다
const quiet=(x,z)=>Z.quiet(W,x,z);
function hostTick(dt){W.T+=W.phase<2?dt:0;const ps=team().filter(p=>!p.down);if(nxT>0&&(nxT-=dt)<=0){nxT=0;penZ=W.z+1;return}if(W.phase===2&&!nxT&&ZN[W.z+1]&&W.T>5&&ps.length&&team().every(p=>!p.down&&hyp(p.x-ARENA.x,p.z-ARENA.z)<3.6))goNext();
 for(const k of ['fire','gap'])W[k]=W[k].map(v=>Math.max(0,v-dt));{const r=Z.tickP(W,dt);if(r){if(r!==1)say(r,W.i0||Z.tickAt?.(r)||K.SUND);sync()}}
 if((spT-=dt)<=0){spT=1.5;const n=[...foes.values()].filter(f=>!f.big&&!f.nest).length;if(ps.length&&n<4+ps.length*2&&!boss){const p=ps[Math.random()*ps.length|0];for(let i=0;i<12;i++){const a=rr(0,TAU),d=rr(16,34),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(gH(x,z)<.8||hyp(x,z)>K.EDGE-10||hyp(x-CAMP.x,z-CAMP.z)<22||quiet(x,z)||Math.abs(gH(x+1,z)-gH(x-1,z))>1.6)continue;let c=0;for(const s of K.near(x,z))if(hyp(s.x-x,s.z-z)<s.r+1)c=1;if(c||ps.some(q=>hyp(q.x-x,q.z-z)<13))continue;mkFoe(Z.spawn(Math.random()),x,z);break}}
  for(const f of [...foes.values()])if(!f.big&&!f.mini&&!f.nest&&!team().some(p=>hyp(p.x-f.x,p.z-f.z)<72)){toAll(['rm',f.id]);drop(f)}}
 if(!W.z)nestTick(dt,ps);if(boss)bossTick(boss,dt);
 if(W.phase===1&&!boss&&ps.some(p=>hyp(p.x-ARENA.x,p.z-ARENA.z)<19)){const f=mkFoe(Z.boss,ARENA.x,ARENA.z-3);f.y+=20;f.air=true;const m=['bs'];toAll(m);onMsg(null,m)}
 for(const f of foes.values()){if(f.gone)continue;f.hot=Math.max(0,f.hot-dt);let t=null,d=1e9;for(const p of ps){const q=hyp(p.x-f.x,p.z-f.z);if(q<d){d=q;t=p}}const slow=1-clamp(f.chill)*.6;
  if(f.burn>0){f.burn-=dt;f.hp-=5*dt*(f.big?2:1);f.pct=f.hp/f.max;if(f.hp<=0){f.hp=.1;hostHit(-1,f.id,1,1,0,0,0,0);continue}}
  f.wet=f.type===1?9:Math.max(0,f.wet-dt);if(f.type===7&&f.arm&&f.wet>0&&(f.rust+=dt/3.6)>=1){f.arm=0;const m=['x',f.id,9,0,0,-1,0];toAll(m);onMsg(null,m)}
  if(f.ice>0){f.ice=Math.max(0,f.ice-dt);f.vx=f.vz=0}else{f.chill=Math.max(0,f.chill-dt*(f.big&&f.wet>0?0:.1));const see=t&&d<(f.big||f.mini?42:f.nest?18:14)&&!(f.stun>0);if(f.type===3){if(f.hid){if(t&&d<5.6){f.hid=0;f.st=0}else continue}else if(see)f.idle=0;else if((f.idle+=dt)>7&&!f.air){f.hid=1;f.idle=0;f.vx=f.vz=0}}f.st-=dt*slow*(f.stun>0?0:1);
   if(f.st<=0&&!f.air){let a;const qz=!f.big&&!f.nest&&!f.mini&&quiet(f.x,f.z);if(qz)a=Math.atan2(f.hz-f.z,f.hx-f.x);else if(see)a=Math.atan2(t.z-f.z,t.x-f.x)+rr(-.15,.15);else{a=rr(0,TAU);if(hyp(f.x-f.hx,f.z-f.hz)>7)a=Math.atan2(f.hz-f.z,f.hx-f.x)}const p=see?(f.big?clamp(d*.85,2,8.5):rr(3.6,5)):rr(1.4,2.4);const nx=f.x+Math.cos(a)*p*.6,nz=f.z+Math.sin(a)*p*.6,ok=f.big||(gH(nx,nz)>.05||at(FROST,nx,nz)>.36)&&gH(nx,nz)-f.y<1.8&&(f.nest||f.mini||qz||!quiet(nx,nz));if(ok){f.vx=Math.cos(a)*p*slow;f.vz=Math.sin(a)*p*slow}f.vy=f.big?8.8:rr(4,5.2);f.air=true;f.ty=Math.atan2(-Math.cos(a),-Math.sin(a));f.st=see?(f.big?rr(1.1,1.6):rr(.55,1)):rr(1.4,3.2)}}
  if(f.air||f.vy>0)f.vy-=(f.big?15:14)*dt;let nx=f.x+f.vx*dt,nz=f.z+f.vz*dt;if(gH(nx,nz)>f.y+1.1&&!f.big){f.vx=f.vz=0;nx=f.x;nz=f.z}f.x=nx;f.z=nz;if(!f.air){f.vx*=Math.exp(-dt*6);f.vz*=Math.exp(-dt*6)}K.bump(f,f.big?.6:f.r*.7);
  for(const g of foes.values())if(g!==f&&!f.big){const ex=f.x-g.x,ez=f.z-g.z,e=hyp(ex,ez),m=(f.r+g.r)*.95;if(e<m&&e>.01){f.x+=ex/e*(m-e)*.5;f.z+=ez/e*(m-e)*.5}}
  const h=Math.max(floorAt(f.x,f.z),WL-.25);f.y+=f.vy*dt;if(f.y<=h){f.y=h;if(f.air){f.air=false;if(f.big){const m=['sl',r2(f.x),r2(f.z)];toAll(m);onMsg(null,m)}}f.vy=0}else if(f.y>h+.05)f.air=true}}

/* ───── 받은 소식 처리 (방장도 같은 길을 쓴다) ───── */
function onMsg(l,m){const k=m[0];
 if(host&&l){ // 방장이 참가자에게서 받음
  if(k==='hello')return hostJoin(l,m[1]);if(k==='watch'){if(l.pid==null&&[...net.links.values()].filter(q=>q.w).length>=3)return l.send(JSON.stringify(['full']));const nw=!l.w;l.w=1;l.pid=-1;l.send(JSON.stringify(['hi',-1,0,list(),wPack()]));if(nw)say('tv');return}if(l.pid==null||l.w)return;const p=pals.get(l.pid);if(!p)return;
  if(k==='p'){Object.assign(p,{tx:m[1],ty:m[2],tz:m[3],tyaw:m[4],fl:m[5],hp:m[6],cy:m[7],cp:m[8]});p.down=m[5]&2?1:0;if(hyp(p.tx-p.x,p.tz-p.z)>12){p.x=p.tx;p.z=p.tz}return}
  if(k==='c'){const c=['c',l.pid,...m.slice(1)];toAll(c,l);return onCast(c)}
  if(k==='e')return hostEv(l.pid,m.slice(1));if(k==='el')return hostEl(l.pid,m[1]);if(k==='lk'){p.lk=clamp(m[1]|0,0,8);dress(p);return toAll(['pl',list()])}if(k==='mk'){const q=['mk',l.pid,m[1],m[2]];toAll(q,l);return onMark(q)}
  if(k==='rv'){if(m[1]===me.pid)revive();else for(const q of net.links.values())if(q.pid===m[1])q.send(JSON.stringify(['rv']))}return}
 if(k==='s')return snap(m);if(k==='c')return onCast(m);if(k==='mk')return onMark(m);if(k==='rv')return revive();
 if(k==='w'){const o=W;W={P:m[8],seal:m[1],fire:m[2],gap:m[3],mill:m[4],phase:m[5],T:m[6],kills:m[7],z:m[9]|0};if(o.mill<W.mill)S.lit()}
 if(k==='nx'){msg(`${ZN[m[1]].n}으로 넘어갑니다`,'모둠이 함께 이동합니다.',4);S.rise();X.flash(ARENA.x,gH(0,ARENA.z)+4,ARENA.z,'#ff9a4a',60)}
 if(k==='pl')roster(m[1]);if(k==='end'&&!TV&&!host)return net?.lose();if(k==='rm'){const f=foes.get(m[1]);if(f)drop(f)}
 if(k==='z'){S.zap();zapWire(m[1]);if(m[1]!==2)after(m[1]>2?1:.6,()=>hint(m[1]>2?PZ.SAY.z3:`${m[1]+1}번째 끊긴 곳에서 전기가 멈췄다.`,4))}
 if(k==='say'&&!(m[2]!=null&&hyp(m[2]-me.x,m[3]-me.z)>50)){ // 멀리 있는 친구의 퍼즐 소식은 띄우지 않는다
  const c=m[1],q=c.replace(/\d$/,''),t=Z.SAY[c]||Z.SAY[q]||PZ.SAY[c];Z.onSay?.(c,m,me,ouch);if(t)hint(t,4);({shell:()=>S.steam(),wood:()=>S.steam(),leak:()=>S.freeze(),plug:()=>S.freeze(),over:()=>S.splash(),up:()=>S.seal(),lamp:()=>S.lit(),mir:()=>S.steam(),mir0:()=>S.freeze(),turn:()=>S.pop(),hotok:()=>S.lit(),hotno:()=>S.fire(),sun:()=>S.seal(),weak:()=>S.steam(),crack:()=>S.shatter(),heart:()=>{S.shatter();S.lit()},wake:()=>{S.slam();S.seal();shake=.4},fall:()=>{S.freeze();S.crack()},fallx:()=>S.splash(),woodw:()=>S.splash(),iw:()=>S.steam(),tp:()=>S.lit(),...Z.snd,nestA:()=>S.pop(),nestR:()=>S.pop(),nestZ:()=>S.seal(),look:()=>S.seal()})[q]?.()}
 if(k==='bs'){msg(`${Z.bossN} 등장`,Z.bossT,6);S.slam()}
 if(k==='bp'){const n=m[1];[()=>{},()=>{msg('껍질에 금이 갔다','껍질에 스민 물이 얼면서 부피가 커져 틈이 벌어졌습니다. 한 번 더 하세요.',4.5);S.shatter()},()=>{msg('껍질이 깨지고 여덟 마리로 갈라졌다','작은 젤리를 모두 잡아야 합니다.',4);S.shatter();shake=.6;if(boss)X.shards(boss.x,boss.y+2,boss.z,90,9)},()=>{msg('다시 뭉쳐 달아오른다','가까이 가면 뎁니다. 뜨거운 동안에는 공격이 잘 듣지 않습니다.',4.5);S.fire()},()=>{msg('갑자기 식어 몸에 금이 갔다','지금입니다. 모두 공격하세요.',3);S.steam();S.shatter();if(boss)X.mist(boss.x,boss.y+1.5,boss.z,30,3,.35)},()=>{msg('다시 달아오른다','',2);S.fire()},,,,,,()=>{msg('용암이 식어 돌로 굳었다','지금입니다. 번개와 얼음으로 깨뜨리세요.',3.5);S.steam();S.freeze();if(boss)X.mist(boss.x,boss.y+1.5,boss.z,34,3,.35)},()=>{msg('쇳물이 굳어 철 갑옷이 되었다','무엇으로 때려도 튕겨 냅니다. 철은 물과 공기에 오래 닿으면 어떻게 될까요?',6);S.slam();S.shatter();if(boss)X.shards(boss.x,boss.y+2,boss.z,80,8,[1.6,.6,.1])},()=>{msg('철 갑옷이 녹슬어 부서졌다','지금입니다. 모두 공격하세요.',3.5);S.shatter();if(boss)X.shards(boss.x,boss.y+2,boss.z,90,8,[.7,.3,.12])},()=>{msg('몸에서 기름이 흘러 불길에 휩싸였다','기름불에 물을 뿌리면 더 번집니다. 공기 가운데 산소를 막을 방법을 찾으세요.',7);S.fire();shake=.6},()=>{msg('이산화 탄소에 덮여 불이 꺼졌다','지금입니다. 모두 공격하세요.',3.5);S.steam()},()=>{if(boss){E.fireRing(boss.x,boss.z,false);S.fire();if(hyp(me.x-boss.x,me.z-boss.z)<8)ouch(14,boss.x,boss.z)}hint('물이 닿자 기름이 튀며 불길이 커졌다.',4)},()=>{msg('다시 녹아내린다','',2);S.fire()},()=>{msg('쇳물이 새 갑옷이 되었다','',2);S.slam()},()=>{msg('다시 불이 붙었다','',2);S.fire()}][n]?.()}
 if(k==='sl'){const d=hyp(m[1]-me.x,m[2]-me.z);S.slam();shake=Math.max(shake,clamp(1-d/24)*.8);for(let i=0;i<26;i++){const a=i/26*TAU;X.P(m[1]+Math.cos(a)*1.6,gH(m[1],m[2])+.2,m[2]+Math.sin(a)*1.6,Math.cos(a)*7,rr(.5,2),Math.sin(a)*7,rr(.5,1),.6,[.86,.78,.58],{soft:1,a:.4,dr:.94,gr:1})}if(d<4.6&&me.on)ouch(20,m[1],m[2])}
 if(k==='sd'){const s=Z.seals[m[1]],w=team().find(p=>p.pid===m[2]);if(TV&&w){w.act=6;tvT=0}S.seal();X.flash(s.g.position.x,s.y+3,s.g.position.z,'#bfe8ff',120);for(let i=0;i<60;i++)X.P(s.g.position.x+rr(-1,1),s.y+rr(0,1),s.g.position.z+rr(-1,1),rr(-.6,.6),rr(3,9),rr(-.6,.6),rr(.1,.25),rr(1,2),[1.2,1.3,1.5]);const n=count();n<Z.NEED?msg(`${s.name}의 봉인석이 깨어났다`,`${w&&w!==me?w.name+'님이 찾았습니다. ':''}관문까지 ${Z.NEED-n}개 남았습니다.`,4):n===Z.NEED?msg('관문이 열렸다','북쪽 관문 너머에 무언가 기다리고 있습니다.',5):msg(`${s.name}의 봉인석까지 깨어났다`,n===Z.SEALS.length?`${ZN[Z.i].n}의 봉인석을 모두 찾았습니다.`:'',5);const wi=m[1];const why=n=>after(n===5?5:2.5,()=>{if(n>0&&(zone>=0||hintT>0))return why(n-1);if(zone<0)hint(Z.WHY[wi],9)});why(5)}
 if(k==='win'){S.win();shake=.8;const t=m[1],nx=ZN[W.z+1];msg(Z.win,`${t/60|0}분 ${t%60}초, 젤리 ${W.kills}마리. ${nx?`위쪽 단추를 누르거나 모둠이 모두 싸움터 가운데 빛기둥에 모이면 ${nx.n}으로 넘어갑니다.`:'지금까지 만든 지역을 모두 끝냈습니다.'}`,14)}
 if(k==='rs'){nxT=0;if(!TV)resetMe();msg('다시 시작','',2)}
 if(k==='x'){const f=foes.get(m[1]);if(!f)return;const [,,fx,d,dead,pid,ch]=m;if(fx===2&&f.type===2&&f.stage===1)msg('꽁꽁 얼어붙었다','껍질이 약해졌습니다. 지금 치세요.',2.2);if(fx===8||fx===9){if(fx===9||pid===me.pid)nums.push({x:f.x,y:f.y+f.r*2,z:f.z,v:'',k:1,s:fx===8?'불은 통하지 않는다':'녹슬어 부서졌다',t:0,dx:0});if(fx===9){f.arm=0;S.shatter();X.shards(f.x,f.y+f.r,f.z,40,5,[.7,.3,.12])}return}const y=f.y+f.r*.8,mine=TV||pid===me.pid;f.hurt=.16;f.sv-=2.6;
  if(mine||fx===1)nums.push({x:f.x,y:f.y+f.r*2,z:f.z,v:d,k:fx===1||fx===5||fx===3||fx===7,s:['','산산조각','얼었다','녹았다','김','감전','달궈졌다','갑옷이 깨졌다'][fx],t:0,dx:rr(-14,14)});if(nums.length>40)nums.shift();
  if(fx===1){X.shards(f.x,y,f.z,f.big?90:44,f.big?9:6);X.mist(f.x,y-.3,f.z,6,f.r,.2);S.shatter();if(mine&&!TV){stop=.05;shake=Math.max(shake,.3)}}if(fx===7){S.shatter();X.shards(f.x,y,f.z,40,6,[.6,.52,.45]);X.mist(f.x,y,f.z,8,f.r,.3)}if(fx===6)S.lit();if(fx===2){S.freeze();X.mist(f.x,f.y+.3,f.z,4,f.r,.2);paint(FROST,f.x,f.z,f.r+.9);f.blk=0}if(fx===3||fx===4){S.steam();X.mist(f.x,y,f.z,10,f.r,.3)}if(fx===5){S.zap();const o=foes.get(ch);if(o)X.bolt(new V3(o.x,o.y+o.r*.8,o.z),new V3(f.x,y,f.z),.045,.22,.4);for(let i=0;i<3;i++)X.bolt(new V3(f.x+rr(-1,1)*f.r,y+rr(-.5,.8),f.z+rr(-1,1)*f.r),new V3(f.x+rr(-1,1)*f.r,y+rr(-.5,.8),f.z+rr(-1,1)*f.r),.025,.2,.2)}
  if(dead){if(fx!==1)S.pop();const c=f.v.col;X.shards(f.x,f.y+f.r*.6,f.z,f.big?110:20,f.big?8:4.2,fx===1?null:[c.r*1.2,c.g*1.2,c.b*1.2]);if(hyp(f.x-me.x,f.z-me.z)<30){me.mp=Math.min(100,me.mp+8);if(!me.down)me.hp=Math.min(100,me.hp+3)}drop(f)}}
}
function onCast(m){const p=pals.get(m[1]);if(!p)return;p.cs=.34;p.act=Math.min(4,(p.act||0)+1);cast({x:m[11],y:m[12],z:m[13]},m[2],m[3],new V3(m[4],m[5],m[6]),new V3(m[7],m[8],m[9]),m[10],false)}
function onMark(m){const p=team().find(q=>q.pid===m[1]);marks.push({b:X.beam(m[2],gH(m[2],m[3]),m[3],EL[p?.el||0].c,.35,26),x:m[2],z:m[3],t:6,p});S.pop()}
function snap(m){for(const q of m[1]){if(q[0]===me.pid)continue;const p=pals.get(q[0]);if(!p)continue;Object.assign(p,{tx:q[1],ty:q[2],tz:q[3],tyaw:q[4],fl:q[5],hp:q[6],cy:q[7],cp:q[8],down:q[5]&2?1:0});if(hyp(p.tx-p.x,p.tz-p.z)>12){p.x=p.tx;p.z=p.tz;p.y=p.ty}}
 const seen=new Set;for(const q of m[2]){let f=foes.get(q[0]);if(!f){f=mkFoe(q[1],q[2],q[4],q[0]);f.y=q[3]}seen.add(q[0]);f.tx=q[2];f.ty=q[3];f.tz=q[4];f.tyaw=q[5];f.pct=q[6]/100;f.chill=q[7]/100;f.ice=q[8]/10;f.wet=q[9]&1?1:0;f.burn=q[9]&2?1:0;const ex=q[10]|0;f.arm=ex&3;f.hid=ex&4?1:0;f.hot=ex&8?1:0;f.gone=ex&16?1:0;f.stage=ex>>5&3;f.stun=ex&128?1:0;f.heat=(ex>>8)/20;const a=!!(q[9]&4);if(f.air&&!a)f.sv-=4;if(!f.air&&a)f.sv+=3;f.air=a}
 for(const f of [...foes.values()])if(!seen.has(f.id)&&f.born>1)drop(f)}
/* 들어오고 나가기 */
function hostJoin(l,h){const hp=grp&&h.h?1:0;if(l.pid!=null){l.send(JSON.stringify(['hi',l.pid,pals.get(l.pid)?.el??0,list(),wPack()]));return}if(pals.size>=(grp?5:3))return l.send(JSON.stringify(['full']));const used=team().map(p=>p.pid),es=team().filter(p=>!p.hp2).map(p=>p.el);const pid=[1,2,3,4,5].find(i=>!used.includes(i));let e=clamp(h.e|0,0,3);if(!hp&&es.includes(e))e=[0,1,2,3].find(i=>!es.includes(i))??e;l.pid=pid;addPal(pid,String(h.n||'친구').slice(0,8),e,clamp(h.l|0,0,8));pals.get(pid).hp2=hp;l.send(JSON.stringify(['hi',pid,e,list(),wPack()]));toAll(['pl',list()]);hint(`${pals.get(pid).name}님이 들어왔습니다.`,3);skUI()}
const list=()=>team().map(p=>[p.pid,p.name,p.el,p.lk||0]);
const dress=p=>{p.hero.dispose();p.hero=mkHero(p.el,p.lk)};
function addPal(pid,name,el,lk=0){const p={pid,name,el,lk,x:CAMP.x+pid*1.5,z:CAMP.z-3,y:2,tx:CAMP.x,ty:2,tz:CAMP.z-3,yaw:0,tyaw:0,fl:1,hp:100,cs:0,v:0,hero:mkHero(el,lk)};pals.set(pid,p);return p}
function roster(r){for(const [pid,n,e,l] of r){if(pid===me.pid){if(e!==me.el)setEl(e);continue}const p=pals.get(pid);if(!p)addPal(pid,n,e,l);else if(p.el!==e||p.lk!==l){p.el=e;p.lk=l;dress(p)}}for(const p of [...pals.values()])if(!r.some(q=>q[0]===p.pid)){p.hero.dispose();pals.delete(p.pid)}skUI()}
function hostEl(pid,e){if(team().some(p=>p.el===e))return;if(pid===me.pid)setEl(e);else{const p=pals.get(pid);p.el=e;dress(p)}toAll(['pl',list()]);skUI()}
function pickEl(e){if(e===me.el)return;if(team().some(p=>p!==me&&p.el===e))return hint(`${EL[e].n} 마법은 친구가 쓰고 있습니다.`,2);host?hostEl(me.pid,e):net?.tell(['el',e])}

/* ───── 나 ───── */
const keys={},joy={x:0,y:0};let locked=false,free=false,paused=false,mx=0,my=0,hold=[false,false],rv=0,stuck=Array(9).fill(0),mapO=false,tpN=-1;const opened=Array(8).fill(0);
function resetMe(){Object.assign(me,{x:CAMP.x+rr(-2,2),z:CAMP.z-4,vx:0,vy:0,vz:0,hp:100,mp:100,down:0,inv:2,wetT:0});me.y=gH(me.x,me.z);yaw=0}
function ouch(d,x,z){if(me.inv>0||me.down||!play)return;me.hp-=d;me.inv=.8;shake=.4;S.ow();$('hurt').style.opacity=.75;const a=Math.atan2(me.z-z,me.x-x);me.vx+=Math.cos(a)*7;me.vz+=Math.sin(a)*7;me.vy=3;me.on=false;if(me.hp<=0){me.hp=0;me.down=pals.size?20:4;msg('쓰러졌다',pals.size?'친구가 곁에 오면 일어납니다.':'잠시 뒤 야영지에서 일어납니다.',3)}}
function revive(){if(!me.down)return;me.down=0;me.hp=50;me.inv=2;S.lit();X.shards(me.x,me.y+1,me.z,20,3,[.5,1.4,.8]);msg('다시 일어났다','',1.6)}
const steepAt=(x,z)=>{const gx=(gH(x+.7,z)-gH(x-.7,z))/1.4,gz=(gH(x,z+.7)-gH(x,z-.7))/1.4;return [gx,gz,hyp(gx,gz)]};
function use(i){if(!play||me.down||paused||mapO||frozen)return;const s=SK[me.el][i];if(cd[i]>0)return;if(me.mp<s[2]){S.no();return}cd[i]=s[1];me.mp-=s[2];me.cs=me.ct=.34;me.yaw=yaw;hero.g.rotation.y=yaw;hero.g.updateMatrixWorld(true);cam.updateMatrixWorld(true);const a=aim(),t=new V3;(first?F.st:hero.J.staff).gem.getWorldPosition(t);const m=[me.el,i,...[t.x,t.y,t.z,a.x,a.y,a.z,yaw,me.x,me.y,me.z].map(r2)];if(host)toAll(['c',me.pid,...m]);else net?.tell(['c',...m]);cast(me,me.el,i,t,a,yaw,true)}
// 대왕 젤리는 치맛자락부터 뿔끝까지 눈에 보이는 몸 그대로 맞는다
const inKing=(f,p)=>{const y=p.y-f.y;return y>-.4&&y<f.r*2.25&&hyp(f.x-p.x,f.z-p.z)<f.r*lerp(1.3,.78,clamp((y-.8)/(f.r*1.75)))};
const _d=new V3;function aim(){const o=cam.position;cam.getWorldDirection(_d);const d=_d,s0=first?0:Math.max(0,hyp(o.x-me.x,o.y-me.y-1,o.z-me.z)-.3);let best=null,bl=99,bd=touch?.13:.045; // 살짝 어긋나도 가까운 젤리로 붙는다
 for(const f of foes.values()){if(f.gone||f.hid)continue;const x=f.x-o.x,y=f.y+f.r*.7-o.y,z=f.z-o.z,l=hyp(x,y,z);if(l>48||l<s0)continue;const c=(x*d.x+y*d.y+z*d.z)/l,a=Math.acos(clamp(c,-1,1))-f.r/l;if(a<bd){bd=a;best=f;bl=l}}
 let tb=null,td=64;for(const t of Z.aimT(W)){const x=t.x-o.x,y=t.y-o.y,z=t.z-o.z,u=x*d.x+y*d.y+z*d.z;if(u<s0||u>=td)continue;if(hyp(x-d.x*u,y-d.y*u,z-d.z*u)<t.ar){td=u;tb=t}}if(best&&(!tb||bl<td&&bd<0))return new V3(best.x,best.y+best.r*.7,best.z); // 장치에도 조준이 붙는다
 for(let s=s0;s<64;s+=.35){if(tb&&s>=td-tb.ar)return new V3(tb.x,tb.y,tb.z);const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<surf(x,z))return new V3(x,surf(x,z)+.05,z)}return o.clone().addScaledVector(d,64)}
const flo=(x,z)=>Math.max(floorAt(x,z),Z.deck(x,z,me.y));
function moveMe(dt){let ix=(keys.right?1:0)-(keys.left?1:0)+joy.x,iz=(keys.back?1:0)-(keys.fwd?1:0)+joy.y;const il=hyp(ix,iz);if(il>1){ix/=il;iz/=il}if(!play||me.down||paused||mapO)ix=iz=0;
 const w=K.water(me.x,me.z)&&me.y<WL+.1,ice=gH(me.x,me.z)<WL&&at(FROST,me.x,me.z)>.36,run=keys.run||hyp(joy.x,joy.y)>.93,sp=(run?7.4:4.5)*(w?.5:1),s=Math.sin(yaw),c=Math.cos(yaw),ac=1-Math.exp(-dt*(ice?2.4:me.on?12:4));
 me.vx=lerp(me.vx,(ix*c+iz*s)*sp,ac);me.vz=lerp(me.vz,(-ix*s+iz*c)*sp,ac);
 if(me.on&&!ice){const [gx,gz,g]=steepAt(me.x,me.z);if(g>1.15&&gH(me.x,me.z)>=WL){me.vx-=gx/g*22*dt;me.vz-=gz/g*22*dt}}
 let nx=me.x+me.vx*dt,nz=me.z+me.vz*dt;const ok=(x,z)=>{const f=flo(x,z),d=hyp(x-me.x,z-me.z);return me.on?f-me.y<.02+d*1.15||f-me.y<.5&&steepAt(x,z)[2]<1.15:f<me.y+.3};if(!ok(nx,nz)){if(ok(nx,me.z))nz=me.z,me.vz=0;else if(ok(me.x,nz))nx=me.x,me.vx=0;else{nx=me.x;nz=me.z;me.vx=me.vz=0}}me.x=nx;me.z=nz;K.bump(me,.3);if(!W.phase&&Math.abs(me.x)<3.8&&Math.abs(me.z-GATE.z)<.9){me.z=GATE.z+.9*Math.sign(me.z-GATE.z||1);me.vz=0;if(!(hintT>0))hint(`관문이 닫혀 있다. 봉인석 ${Z.i?'네':'다섯'} 개를 깨워야 열린다.`,3)}Z.blockP(W,me,(d,x,z,t)=>{if(me.inv<=0&&!me.down){ouch(d,x,z);if(t)hint(t,4)}});if(!Z.i)rail(me);
 let up=null;for(const u of ups)if(hyp(me.x-u.x,me.z-u.z)<u.r&&me.y<u.top)up=u;const jumpHeld=keys.jump||joy.j;
 if(up&&!me.down){me.vy=Math.min(9,me.vy+(up.top-me.y>1.5?34:19)*dt);me.on=false;if(!me.up)S.rise();me.up=.4}else{me.vy-=17*dt;if(jumpHeld&&me.vy<-2.2&&!me.on)me.vy=-2.2;me.up=0}
 if(!Z.i&&ladder(me.x,me.z,me.y)&&il>.3&&!me.down){const f=(-ix*s+iz*c)/Math.max(il,.01);if(f<-.3){me.vy=3.6;me.on=false;if(me.y<TOPY-.05){me.x=lerp(me.x,K.LOOK.x,clamp(dt*6));me.z=Math.max(me.z,K.LOOK.z+lerp(2.5,1.55,clamp((me.y-gH(K.LOOK.x,K.LOOK.z))/6.5)))}}}
 me.y+=me.vy*dt;const fl=flo(me.x,me.z);if(me.y<=fl||me.on&&me.y-fl<.4&&me.vy<=0){if(!me.on&&me.vy<-5)X.mist(me.x,fl,me.z,2,.3,.07);me.y=me.on?Math.max(lerp(me.y,fl,1-Math.exp(-dt*25)),fl):fl;me.vy=0;me.on=true}else me.on=false;
 if(K.lava(me.x,me.z)&&me.y<WL+.12&&play&&!me.down){me.hp-=22;S.steam();S.ow();$('hurt').style.opacity=.8;X.mist(me.x,WL+.3,me.z,8,.6,.3);E.fireHit(me.x,WL+.1,me.z,false);me.x=me.dry[0];me.z=me.dry[1];me.y=gH(me.x,me.z);me.vx=me.vz=me.vy=0;me.inv=1;hint('용암에 닿아 뒤로 튕겨 나왔다. 물이나 얼음으로 식혀 굳히면 밟을 수 있다.',4);if(me.hp<=0){me.hp=0;me.down=pals.size?20:4;msg('쓰러졌다',pals.size?'친구가 곁에 오면 일어납니다.':'잠시 뒤 야영지에서 일어납니다.',3)}}
 if(K.deep(me.x,me.z)&&me.y<WL-.6){me.wetT+=dt;if(Math.random()<.4)X.P(me.x+rr(-.3,.3),WL+.05,me.z+rr(-.3,.3),rr(-1,1),rr(1,2.6),rr(-1,1),rr(.06,.14),.5,[.7,.9,.95],{g:9});if(me.wetT>1.7){me.wetT=0;me.x=me.dry[0];me.z=me.dry[1];me.y=gH(me.x,me.z);me.vx=me.vz=me.vy=0;me.hp=Math.max(5,me.hp-10);S.splash();hint('물이 깊어 물가로 밀려났다.',3)}}else{me.wetT=0;if(me.on&&gH(me.x,me.z)>.3&&steepAt(me.x,me.z)[2]<.7)me.dry=[me.x,me.z]}
 me.wetT2-=dt;me.inv-=dt;me.cs=Math.max(0,me.cs-dt);const v=hyp(me.vx,me.vz);me.v=v;if(me.cs>0||first)me.yaw=turn(me.yaw,yaw,dt*18);else if(il>.1&&play)me.yaw=turn(me.yaw,Math.atan2(-me.vx,-me.vz),dt*11);
 if(w&&v>1&&Math.random()<.3)X.P(me.x+rr(-.2,.2),WL+.05,me.z+rr(-.2,.2),rr(-1,1),rr(1,2.4),rr(-1,1),rr(.05,.12),.5,[.7,.9,.95],{g:9});
 if(at(WET,me.x,me.z)>.5&&v>3&&me.on&&Math.random()<.2)X.P(me.x,me.y+.05,me.z,rr(-1,1),rr(.8,2),rr(-1,1),.06,.4,[.6,.85,1.1],{g:9})}

function tick(dt){time+=dt;K.U.t.value=time;for(let i=later.length-1;i>=0;i--){const q=later[i];if((q.t-=dt)<=0){later.splice(i,1);q.f()}}
 for(let i=0;i<3;i++)cd[i]=Math.max(0,cd[i]-dt);
 if(play){me.mp=Math.min(100,me.mp+10*dt);if(me.down){if((me.down-=dt)<=0){resetMe();msg('야영지에서 다시 시작','',2)}}else me.hp=Math.min(100,me.hp+dt);if(hold[0])use(0);if(hold[1])use(1);if(free&&!touch){if(Math.abs(mx)>.72)yaw-=Math.sign(mx)*(Math.abs(mx)-.72)*7*dt;if(Math.abs(my)>.8)pit=clamp(pit-Math.sign(my)*(Math.abs(my)-.8)*4*dt,-1.15,.75)}}
 if(TV)tvTick(dt);else moveMe(dt);hero.g.position.set(me.x,me.y,me.z);hero.g.rotation.y=me.yaw;hero.g.visible=vb<.75&&!TV;hero.anim(dt,time,{v:me.v,on:me.on,cs:me.cs/me.ct,down:me.down});
 if(host&&play)hostTick(dt);
 for(const p of pals.values()){const k=1-Math.exp(-dt*13),ox=p.x,oz=p.z;p.x=lerp(p.x,p.tx,k);p.y=lerp(p.y,p.ty,k);p.z=lerp(p.z,p.tz,k);p.yaw=turn(p.yaw,p.tyaw,k);p.v=lerp(p.v,hyp(p.x-ox,p.z-oz)/Math.max(dt,.001),.2);p.cs=Math.max(0,p.cs-dt);p.hero.g.position.set(p.x,p.y,p.z);p.hero.g.rotation.y=p.yaw;p.hero.anim(dt,time,{v:p.v<.25?0:p.v,on:!!(p.fl&1),cs:p.cs/.34,down:p.down})}
 // 쓰러진 친구 돕기
 const dn=!me.down&&[...pals.values()].find(p=>p.down&&hyp(p.x-me.x,p.z-me.z)<2.4);if(dn){rv+=dt;if(rv>2){rv=0;const m=['rv',dn.pid];if(host){for(const l of net.links.values())if(l.pid===dn.pid)l.send(JSON.stringify(['rv']))}else net?.tell(m)}}else rv=0;
 // 날아가는 마법
 for(let i=shots.length-1;i>=0;i--){const q=shots[i],p=q.m.position;q.l-=dt;let end=q.l<=0;q.v.y-=q.g*dt;for(let n=0;n<3&&!end;n++){p.addScaledVector(q.v,dt/3);for(const f of foes.values())if(!f.dead&&!f.gone&&(f.big?inKing(f,p):hyp(f.x-p.x,f.y+f.r*.75-p.y,f.z-p.z)<f.r*1.12+.14)){end=true;if(q.own){if(q.el===1){for(const g of foes.values())if(hyp(g.x-p.x,g.z-p.z)<g.r+1.5)hit(g,1,g===f?15:8,{kx:q.v.x,kz:q.v.z})}else hit(f,q.el,q.el?5:12,{chill:q.el?0:.34,kx:q.v.x,kz:q.v.z})}break}
   const wy=surf(p.x,p.z);let wall=Z.wallP(W,p)?1:0;if(!end)for(const t of Z.aimT(W))if((!t.e||t.e.includes(q.el))&&hyp(t.x-p.x,t.y-p.y,t.z-p.z)<t.ar*.9){end=true;q.dev=t;break} // 조준이 붙은 장치에는 반드시 맞는다
   for(const s of K.near(p.x,p.z))if(hyp(s.x-p.x,s.z-p.z)<s.r*.85&&p.y<s.q)wall=1;if(!end&&(p.y<wy||wall)){end=true;if(p.y<wy+.2){paint(q.el,p.x,p.z,[1.2,1.4,1.1][q.el]);if(!q.el)for(let c=0;c<3;c++)X.crystal(p.x+rr(-.25,.25),p.z+rr(-.25,.25),rr(.2,.5),rr(.5,.8),{tx:rr(-.5,.5),tz:rr(-.5,.5),life:1.6})}}
   if(end&&q.l>0){if(q.own)q.dev?touchAt(q.el,q.dev.x,q.dev.z,.4,q.dev.y):touchAt(q.el,p.x,p.z,q.el===1?1.3:.9,p.y);const fr=hyp(p.x-me.x,p.z-me.z)>45;if(q.el===1)E.fireHit(p.x,p.y,p.z,fr);else if(q.el===2)E.waterHit(p.x,p.y,p.z,fr);else X.shards(p.x,p.y,p.z,8,3)}}
  if(q.el){orient(q.m,q.v);if(hyp(p.x-me.x,p.z-me.z)<45)E.trail(q.el,p,q.v)}if(q.el===1){if(Math.random()<.7)X.P(p.x,p.y,p.z,rr(-.8,.8),rr(-.2,1),rr(-.8,.8),rr(.05,.1),.6,[2.1,.8,.12])}else if(Math.random()<.8)X.P(p.x,p.y,p.z,rr(-.4,.4),rr(-.2,.5),rr(-.4,.4),rr(.07,.15),.35,q.el?[.4,.8,1.4]:[.6,1,1.3]);if(end){scene.remove(q.m);shots.splice(i,1)}}
 for(let i=spots.length-1;i>=0;i--){const s=spots[i];s.t-=dt;E.campTick(s,dt);if(s.t<=0||at(WET,s.x,s.z)>.7&&s.t<11.5){if(s.t>0){X.mist(s.x,surf(s.x,s.z)+.3,s.z,8,.6,.3);for(const u of ups)if(u.x===s.x&&u.z===s.z)u.t=0;if(s.v.m.visible&&s.v.x===s.x)s.v.t=Math.max(s.v.t,s.v.life-.6)}spots.splice(i,1)}}
 for(let i=marks.length-1;i>=0;i--){const q=marks[i];if((q.t-=dt)<=0){scene.remove(q.b);marks.splice(i,1)}}
 // 젤리 모습
 for(const f of foes.values()){f.born+=dt;f.hurt-=dt;if(!host&&f.tx!=null){const k=1-Math.exp(-dt*13);f.x=lerp(f.x,f.tx,k);f.y=lerp(f.y,f.ty,k);f.z=lerp(f.z,f.tz,k);f.ty2=f.tyaw}
  const d=hyp(me.x-f.x,me.z-f.z);if(f.big&&f.stage===3&&!(f.stun>0)&&!f.gone&&play&&!me.down&&d<5.4){me.hp-=(me.wetT2>0?3:8)*dt;$('hurt').style.opacity=Math.max($('hurt').style.opacity,.35);if(me.hp<=0){me.hp=1;me.inv=0;ouch(5,f.x,f.z)}}if(!f.gone&&!f.hid&&!(f.ice>0)&&d<f.r+.42&&Math.abs(me.y-f.y)<f.r*1.7){if(me.inv<=0&&!me.down&&!f.big&&host){f.vx=-(me.x-f.x)/d*3;f.vz=-(me.z-f.z)/d*3}ouch(f.big?16:9,f.x,f.z)}
  if(host&&!f.air&&!(f.ice>0)){let t=null,b=14;for(const p of team()){const q=hyp(p.x-f.x,p.z-f.z);if(q<b&&!p.down){b=q;t=p}}if(t)f.ty=Math.atan2(-(t.x-f.x),-(t.z-f.z))}f.yaw=turn(f.yaw,(host?f.ty:f.ty2)??f.yaw,dt*(f.ice>0?0:7));
  if(host&&f.air!==f.wa){f.sv+=f.air?3:-4;f.wa=f.air;if(f.air&&d<16&&!f.big)S.hop()}f.sv+=(-f.sq*190-f.sv*9)*dt*(f.ice>0?0:1);f.sq=clamp(f.sq+f.sv*dt,-.45,.5);if(f.ice>0){f.sq*=1-dt*8;f.sv=0}
  const v=f.v,gr=clamp(f.born/.35),q=1+f.sq;v.b.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));v.g.scale.setScalar(f.S*(1-(1-gr)**3)+.001);v.g.position.set(f.x+(f.ice>0&&f.ice<.7?Math.sin(time*60)*.025:0),f.y,f.z);v.g.rotation.y=f.yaw;v.g.visible=!f.gone&&d<(f.big?300:110);f.hk=lerp(f.hk??f.hid,f.hid?1:0,clamp(dt*9));v.b.position.y=-f.hk*.60;if(v.arm){v.arm.visible=!!f.arm;f.hv=lerp(f.hv||0,f.hot>0?1:0,clamp(dt*5));}if(v.king)v.king(f,dt);else if(v.shell){v.shell.visible=f.stage===1&&f.arm>0||f.stage===3;v.shell.material.uniforms.cr.value=f.stage===3?(f.stun>0?3:1.5+.5*Math.min(1,.35+f.heat)):f.arm===1?1:0;const h=f.stage===3?(f.stun>0?.05:.35+.65*f.heat):0;f.hv=lerp(f.hv||0,h,clamp(dt*3));v.m.color.copy(v.base).lerp(HOTC,f.hv);if(h>.3&&Math.random()<dt*24){const a=rr(0,TAU);X.mist(f.x+Math.cos(a)*2,f.y+rr(1.5,3.2),f.z+Math.sin(a)*2,1,.5,.16);X.flame(f.x+Math.cos(a)*2,f.y+.3,f.z+Math.sin(a)*2,.3,.8)}}
  const wi=f.ice>0;if(wi&&!v.blk.visible)f.blk=0;if(!wi&&v.blk.visible)X.shards(f.x,f.y+f.r,f.z,12,3);v.blk.visible=wi;if(wi){f.blk+=dt;const u=clamp(f.blk/.14);v.blk.scale.setScalar((.6+.4*u)*(1+.12*Math.sin(u*PI)))}
  v.uI.value=lerp(v.uI.value,wi?.85:clamp(f.chill)*.6,clamp(dt*12));v.m.emissive.setRGB(...(f.hurt>0?[.45,.45,.45]:f.hv>.05&&(f.big||f.arm)?(f.big?[.22*f.hv*(1+.3*Math.sin(time*6)),.004*f.hv,0]:[.5*f.hv*(1+.2*Math.sin(time*6)),.10*f.hv,0]):f.burn>0?[.4+.15*Math.sin(time*20),.12,0]:f.type===6?[.30+.06*Math.sin(time*7+f.id),.05,0]:[0,0,0]));f.blink-=dt;if(f.blink<-.12)f.blink=rr(1.5,5);v.ey[0].scale.y=v.ey[1].scale.y=f.blink<0&&!wi?.12:1;
  if(d<60){if(f.burn>0&&!f.gone&&Math.random()<dt*9){const a=rr(0,TAU);tongue(f.x+Math.cos(a)*f.r*.6,f.z+Math.sin(a)*f.r*.6,rr(.7,1.1),rr(.5,.75),{y:f.y+f.r*rr(.7,1.2),life:.55})}if(f.type===6&&!f.gone&&!(f.wet>0)&&!(f.ice>0)&&Math.random()<dt*8)tongue(f.x+rr(-.2,.2),f.z+rr(-.2,.2),rr(.6,.95),rr(.4,.6),{y:f.y+f.r*1.55,life:.5});if(f.type===7){f.rv=clamp((f.rv||0)+(f.wet>0?dt/3.6:-dt/12));v.am.color.copy(v.STEEL).lerp(v.RUST,f.rv)}if(f.type===8&&f.stage===3&&!(f.stun>0)&&Math.random()<dt*26){const a=rr(0,TAU),q=rr(.6,2.1);tongue(f.x+Math.cos(a)*q,f.z+Math.sin(a)*q,rr(1.6,2.8),rr(1,1.5),{y:f.y+rr(.2,2.6),life:rr(.5,.8)})}if(f.wet>0&&f.type!==1&&Math.random()<dt*8)X.P(f.x+rr(-1,1)*f.r,f.y+rr(.4,1.4)*f.r,f.z+rr(-1,1)*f.r,0,-.5,0,.09,.5,[.45,.8,1.4],{g:6});if(f.arm&&f.hot>0&&Math.random()<dt*12)X.P(f.x+rr(-1,1)*f.r,f.y+rr(.3,1.4)*f.r,f.z+rr(-1,1)*f.r,0,rr(.5,1.2),0,rr(.05,.1),.6,[1.5,.6,.1])}}
 if(play&&!me.down)Z.SEALS.forEach((s,i)=>{if(!W.seal[i]&&Z.openS(W,i)&&hyp(me.x-s.x,me.z-s.z)<(!Z.i&&i===3?5.4:2.6)&&Math.abs(me.y-Z.seals[i].y)<2.5&&!(me.sT>time)){me.sT=time+1;ev('seal',i)}});
 if(play&&!me.down)explore();Z.tick(dt,time,W,me);X.fxTick(dt);spellTick(dt);K.groundTick(dt);guide(dt);if(msgT>0&&(msgT-=dt)<=0)$('msg').style.opacity=0;if(hintT>0&&(hintT-=dt)<=0)$('hint').style.opacity=0;$('hurt').style.opacity=Math.max(0,$('hurt').style.opacity-dt*1.6);
 if(Math.random()<.2)X.P(me.x+rr(-14,14),me.y+rr(.6,3.4),me.z+rr(-14,14),rr(.4,1.2),rr(-.1,.2),rr(.2,.7),rr(.03,.07),4,Z.i?[1.7,.5,.1]:[1.2,1.1,.7],{a:.8})}

/* ───── 탐험: 상자, 벽화, 전망대, 전송석, 지도 ───── */
let caveT=0;
function explore(){Z.CHESTS.forEach((c,i)=>{if(!opened[i]&&hyp(me.x-c.x,me.z-c.z)<1.7&&Math.abs(me.y-gH(c.x,c.z))<1.6){opened[i]=1;S.seal();for(let k=0;k<40;k++)X.P(c.x+rr(-.4,.4),gH(c.x,c.z)+.7,c.z+rr(-.4,.4),rr(-1.6,1.6),rr(2,5),rr(-1.6,1.6),rr(.06,.14),rr(.8,1.4),[1.6,1.2,.3],{g:7});save('box',opened.join(''));hint(`새 옷 색을 찾았다. 지도 화면에서 바꿀 수 있다. (${opened.filter(q=>q).length} / 8)`,5)}});
 Z.MURALS.forEach((m,i)=>{if(!W.P.mur[i]&&!(m.w>time)&&hyp(me.x-m.x,me.z-m.z)<4.6){m.w=time+2;ev('mur',i);S.lit();hint(Z.MURT[i]+' 지도에 베껴 두었다.',6)}});
 if(!Z.i&&!W.P.look&&me.on&&me.y>TOPY-.2&&deck0(me.x,me.z,me.y)>0&&!(me.lw>time)){me.lw=time+2;ev('look')}
 const n=Z.TPS.findIndex((t,i)=>W.P.tp[i]&&hyp(me.x-t.x,me.z-t.z)<3);if(n!==tpN){tpN=n;if(n>=0&&W.P.tp.filter(q=>q).length>1&&!mapO)hint(touch?'지도를 누르면 다른 전송석으로 갈 수 있다.':'Tab으로 지도를 열면 다른 전송석으로 갈 수 있다.',4)}
 if(time>caveT&&Z.CAVES.some(c=>hyp(me.x-c.x,me.z-c.z)<5.5)){caveT=time+20;hint('돌문이 꽉 닫혀 있다. 물결무늬 틈으로 뜨거운 바람이 새어 나온다. 지금은 열 방법이 없다.',6)}}
let mapT=0;function mapUI(){if(W.z!==Z.i)return;if(TV)return showMap({Z,W:{...W,P:{...W.P,look:1}},me:{el:0},team:team(),marks,opened:[],look:0,yaw:0,tpNear:-1,tap,note:`${room}번 방 학생들의 지금 위치입니다.`});showMap({Z,W,me,team:team(),marks,opened,look:me.lk,yaw,tpNear:tpN,tap,go:teleport,wear})}
function openMap(v){if(!play||v===mapO)return;mapO=v;$('map').hidden=!v;for(const k in keys)keys[k]=0;hold=[false,false];if(v){mapUI();if(locked)document.exitPointerLock()}else if(!TV&&!touch&&!free&&!locked)lock()}
function teleport(i){if(tpN<0||me.down||!W.P.tp[i])return;const t=Z.TPS[i],a=Math.atan2(-t.z,-t.x),puff=()=>{for(let k=0;k<40;k++)X.P(me.x+rr(-.6,.6),me.y+rr(0,1.8),me.z+rr(-.6,.6),0,rr(1,5),0,rr(.08,.2),rr(.6,1.2),[1.1,.5,1.7])};puff();me.x=t.x+Math.cos(a)*2;me.z=t.z+Math.sin(a)*2;me.y=gH(me.x,me.z);me.vx=me.vy=me.vz=0;me.inv=1.5;tpN=i;puff();S.rise();openMap(false)}
function wear(i){if(i&&!opened[i-1])return;me.lk=i;save('lk',i);setEl(me.el);if(net)host?toAll(['pl',list()]):net.tell(['lk',i]);if(mapO)mapUI()}
/* ───── 길잡이 ───── */
let zone=-1;
function guide(dt){if(!play||TV)return;let z=-1;Z.zones.forEach(([p,r],i)=>{if(!W.seal[i]&&hyp(me.x-p.x,me.z-p.z)<r)z=i});if(z!==zone){zone=z;if(z>=0){hint(Z.TIPS[z][0],7);tipN=0}}if(z>=0){const o=stuck[z];stuck[z]+=dt;if(o<75&&stuck[z]>=75){hint(Z.TIPS[z][1],12);tipN=1}}$('tipb').hidden=z<0}
let msgT=0,hintT=0;function msg(a,b='',s=3){$('msg').textContent=a;if(b){const e=document.createElement('small');e.textContent=b;$('msg').append(e)}$('msg').style.opacity=1;msgT=s}
function hint(a,s=4){$('hint').textContent=String(a).replace('Space를',touch?'점프 단추를':josa(kn('jump'),'을','를'));$('hint').style.opacity=1;hintT=s}
let tipN=0;const showTip=()=>{if(zone<0)return;tipN=Math.min(2,tipN+1);hint(Z.TIPS[zone][tipN],13)};

/* ───── 카메라와 화면 ───── */
const lk=new V3;function camera(dt){vb=lerp(vb,first&&play?1:0,1-Math.exp(-dt*9));if(vb>.995)vb=1;if(vb<.005)vb=0;
 if(!play){const a=.75+Math.sin(time*.12)*.35;cam.position.set(me.x-Math.sin(a)*3.1,me.y+1.15,me.z-Math.cos(a)*3.1);cam.position.y=Math.max(cam.position.y,gH(cam.position.x,cam.position.z)+.5);const s=cam.aspect>1?1.25:0;lk.set(me.x+Math.cos(a)*s,me.y+.95,me.z-Math.sin(a)*s);cam.lookAt(lk);fp.visible=false;return}
 const cp=Math.cos(pit),f=_d.set(-Math.sin(yaw)*cp,Math.sin(pit),-Math.cos(yaw)*cp),rx=Math.cos(yaw),rz=-Math.sin(yaw),o=.85*Math.min(1,cam.aspect)*(1-vb),hx=me.x+rx*o,hy=me.y+lerp(1.42,1.22,vb),hz=me.z+rz*o;let D=dist*(1-vb);for(let s=.5;s<D;s+=.5)if(gH(hx-f.x*s,hz-f.z*s)+.25>hy-f.y*s+.6){D=Math.max(.9,s-.4);break}
 let x=hx-f.x*D,y=hy-f.y*D,z=hz-f.z*D;y=Math.max(y,surf(x,z)+.3);shake=Math.max(0,shake-dt*1.6);const q=Q.shake===false||!OPT.shake?0:shake*shake*.3;cam.position.set(x+rr(-q,q),y+rr(-q,q),z+rr(-q,q));cam.rotation.set(pit,yaw,0,'YXZ');const v=me.v||0;cam.fov=lerp(cam.fov,60+(v>5.5?5:0)+vb*8,clamp(dt*6));cam.updateProjectionMatrix();
 fp.visible=vb>.75;const b=Math.sin(hero.walk)*.012*clamp(v/4),c=me.cs/me.ct,cw=Math.sin(Math.min(1,(1-c)*2.4)*PI*.5)*Math.min(1,c*3),e=1-vb;fpR.position.set(.44-cw*.08+b,-.34-e+Math.abs(b),-.52-cw*.08);fpR.rotation.set(-.12,-.1,.08);F.st.rotation.set(-.26-cw*.6,0,.06+cw*.18);F.st.gem.rotation.y=time*1.5;fpL.position.set(-.2+cw*.1+b,-.32+cw*.13-e-Math.abs(b),-.42-cw*.14)}
const _p=new V3;function overlay(){const w=ov.width,h=ov.height;o2.clearRect(0,0,w,h);if(!play)return;const pr=(x,y,z)=>{_p.set(x,y,z).project(cam);return _p.z<1?[(_p.x*.5+.5)*w,(-_p.y*.5+.5)*h]:null},font=(s,b=600)=>o2.font=`${b} ${s}px "IBM Plex Sans KR","Noto Sans KR",sans-serif`,txt=(t,x,y,c='#fff',l=4)=>{o2.lineJoin='round';o2.lineWidth=l;o2.strokeStyle='#0b2533';o2.strokeText(t,x,y);o2.fillStyle=c;o2.fillText(t,x,y)};o2.textAlign='center';
 for(const f of foes.values()){if(f.big||f.gone||f.hid||f.pct>=1&&f.chill<=0&&!(f.ice>0))continue;const d=hyp(f.x-cam.position.x,f.z-cam.position.z),p=d<34&&pr(f.x,f.y+f.r*2.3,f.z);if(!p)continue;const l=clamp(300/d,28,84);o2.fillStyle='#0b2533b0';o2.fillRect(p[0]-l/2-1,p[1]-1,l+2,8);o2.fillStyle='#f0705a';o2.fillRect(p[0]-l/2,p[1],l*clamp(f.pct),4);o2.fillStyle='#a9e8ff';o2.fillRect(p[0]-l/2,p[1]+4,l*(f.ice>0?clamp(f.ice/4):clamp(f.chill)),2)}
 for(const q of pals.values()){const p=pr(q.x,q.y+2.15,q.z);if(!p)continue;font(15);txt(q.name,p[0],p[1],EL[q.el].c);if(q.down){font(14);txt('도와주세요',p[0],p[1]+18,'#ffb3a0')}else if(q.hp<100){o2.fillStyle='#0b2533b0';o2.fillRect(p[0]-25,p[1]+5,50,5);o2.fillStyle='#f0705a';o2.fillRect(p[0]-24,p[1]+6,48*clamp(q.hp/100),3)}}
 for(let i=nums.length-1;i>=0;i--){const n=nums[i];if(n.t>.95){nums.splice(i,1);continue}const p=pr(n.x,n.y+n.t*1.1,n.z);if(!p)continue;const s=(n.k?36:22)*(1+Math.max(0,.18-n.t)*3.2);o2.globalAlpha=clamp((.95-n.t)*3);font(s,700);txt(n.v,p[0]+n.dx,p[1],n.k?'#d4f4ff':'#fff',5);if(n.s){font(15,600);txt(n.s,p[0]+n.dx,p[1]+18,'#ffe9b0')}}o2.globalAlpha=1;
 if(TV)return;
 // 나침반
 const cx=w/2,cw=Math.min(520,Math.max(w-600,w*.3)),cy=34,R=1.25;o2.fillStyle='#0d2a3a80';o2.fillRect(cx-cw/2,cy-13,cw,26);const tick=(x,z,t,c,s,big)=>{const a=Math.atan2(Math.sin(Math.atan2(-(x-me.x),-(z-me.z))-yaw),Math.cos(Math.atan2(-(x-me.x),-(z-me.z))-yaw));const px=cx-clamp(a/R,-1,1)*(cw/2-14);o2.fillStyle=c;o2.beginPath();if(big){o2.moveTo(px,cy-9);o2.lineTo(px+7,cy);o2.lineTo(px,cy+9);o2.lineTo(px-7,cy)}else o2.arc(px,cy,5,0,7);o2.fill();if(s&&Math.abs(a)<ba){ba=Math.abs(a);bt=[`${t} ${hyp(x-me.x,z-me.z)|0}m`,px]}};let ba=.6,bt=null;
 font(13);for(let i=0;i<4;i++){const a=Math.atan2(Math.sin(-i*PI/2-yaw),Math.cos(-i*PI/2-yaw));if(Math.abs(a)<R){o2.fillStyle='#ffffffb0';o2.fillText('북동남서'[i],cx-a/R*(cw/2-14),cy+5)}}
 if(W.P.look){Z.CHESTS.forEach((c,i)=>{if(!opened[i]&&hyp(c.x-me.x,c.z-me.z)<60)tick(c.x,c.z,'보물 상자','#ffcf5a',false)});Z.MURALS.forEach((c,i)=>{if(!W.P.mur[i]&&hyp(c.x-me.x,c.z-me.z)<60)tick(c.x,c.z,'벽화','#e07a5a',false)})}Z.SEALS.forEach((s,i)=>tick(s.x,s.z,s.n,W.seal[i]?'#ffe29a80':'#7fd4ff',!W.seal[i],true));tick(GATE.x,GATE.z,'관문',W.phase?'#ffb26b':'#ffffff60',W.phase===1,true);for(const p of pals.values())tick(p.x,p.z,p.name,EL[p.el].c,false);for(const q of marks)tick(q.x,q.z,(q.p?.name||'')+' 표시',EL[q.p?.el||0].c,true);if(bt){font(14);txt(bt[0],bt[1],cy+31)}
 const x=w/2,y=h/2;for(const [c,l] of [['#0b2533a0',4],['#fff',2]]){o2.strokeStyle=c;o2.lineWidth=l;o2.beginPath();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){o2.moveTo(x+a*5,y+b*5);o2.lineTo(x+a*11,y+b*11)}o2.stroke()}}
const sEl=[];function skUI(){$('sk').innerHTML=SK[me.el].map((s,i)=>`<button class="s" tabindex="-1" aria-label="${s[0]}">${(k=>k<0?`<svg viewBox="0 0 44 40" fill="${EL[me.el].c}" fill-rule="evenodd"><path d="${s[3]}"/></svg>`:`<i class="ic" style="background-position:${k%4*100/3}% ${(k>>2)*50}%"></i>`)([[0,1,2],[4,5,6],[7,8,9],[10,11,-1]][me.el][i])}<u></u><span><b class="tt">${s[0]}</b><b class="tk">${kn('s'+i)}</b></span></button>`).join('');sEl.length=0;document.querySelectorAll('.s').forEach((b,i)=>{sEl.push(b);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);lt={i:e.pointerId,x:e.clientX,y:e.clientY};if(i<2)hold[i]=true;use(i)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(i<2)hold[i]=false}});
 $('els').innerHTML=EL.map((e,i)=>{const o=team().find(p=>p!==me&&p.el===i);return `<button data-i="${i}" class="${i===me.el?'on':''}" ${o?'disabled':''} style="--c:${e.c}"><span class="tk">${kn('e'+(i+1))} </span>${e.n}</button>`}).join('');document.querySelectorAll('#els button').forEach(b=>tap(b,()=>pickEl(+b.dataset.i)))}
let hT=0;function hud(dt){if(W.z!==Z.i)return;if(mapO&&(mapT-=dt)<=0&&!document.querySelector('#map :active')){mapT=TV?.4:1;mapUI()}$('hp').style.transform=`scaleX(${me.hp/100})`;$('mp').style.transform=`scaleX(${me.mp/100})`;$('boss').style.display=boss?'block':'none';if(boss){$('bh').style.transform=`scaleX(${clamp(boss.pct)})`;const b=boss,t=b.type!==2?'':b.stage===1?(b.ice>0?'얼어붙음':b.wet>0?(b.chill>.3?'젖음, 절반쯤 얼었음':'젖음'):b.chill>.3?'마른 채로 조금 차가움':''):b.stage===3?(b.stun>0?'금이 감':b.heat>.65?'아주 뜨거움':b.heat>.3?'식는 중':'거의 식음'):'';if(b.wt!==t)$('bw').textContent=b.wt=t}SK[me.el].forEach((s,i)=>{const e=sEl[i];e.children[1].style.transform=`scaleY(${cd[i]/s[1]})`;e.style.opacity=me.mp<s[2]?.5:1});if((hT-=dt)>0)return;hT=.4;mood(Z.i,!!boss);$('again').hidden=!(host&&W.phase===2);const nz=ZN[W.z+1];$('next').hidden=!(W.phase===2&&nz);if(nz)$('next').textContent=`${nz.n}으로 가기`;$('help').hidden=!(grp&&LB.canHelp(W.phase===2));$('help').textContent=LB.helping()?'우리 모둠으로 돌아가기':'다른 모둠 돕기';if($('bn').textContent!==Z.bossN)$('bn').textContent=Z.bossN;
 $('qt').innerHTML=W.phase<2?`<i>${count()} / ${Z.SEALS.length}${W.phase?'':` · 관문까지 ${Z.NEED-count()}개`}</i>`+Z.SEALS.map((s,i)=>`<span class="${W.seal[i]?'d':''}">${s.n}</span>`).join('')+(W.phase?'<span class="g">관문 너머로</span>':''):`<span class="d">${ZN[Z.i].n}을 끝냈습니다</span>`;
 $('net').textContent=net?`${grp?grp+'모둠':'방 '+room} · ${team().length}명 · ${host?'방장':`${net.via} ${Math.round(net.ping)}ms`} · ${fps}fps`:`혼자 하기 · ${fps}fps`}
function draw(){const f=cam.getWorldDirection(_d);K.U.cc.value.set(cam.position.x+f.x*K.grassC,cam.position.z+f.z*K.grassC);const pu=K.U.push.value,ps=team(),fs=[...foes.values()].sort((a,b)=>hyp(a.x-me.x,a.z-me.z)-hyp(b.x-me.x,b.z-me.z));pu.forEach((p,i)=>{const o=i<4?ps[i]:fs[i-4],r=i<4?.75:o?o.r*1.35:0;o&&o.y-gH(o.x,o.z)<.5?p.set(o.x,o.z,r,0):p.set(0,0,.01,0)});
 const s=play?_p.set(me.x+f.x*12,me.y,me.z+f.z*12):_p.set(me.x,me.y,me.z),g=56/2048;s.x=Math.round(s.x/g)*g;s.z=Math.round(s.z/g)*g;sun.target.position.copy(s);sun.position.copy(s).addScaledVector(SUN,70);X.pUni.h.value=innerHeight*Q.px*.9;render();overlay()}

/* ───── 보내기 ───── */
let nT=0,nN=0;function netTick(dt){if(!net||!play||TV)return;if((nT-=dt)>0)return;nT=host?.1:.08;nN++;const fl=p=>(p.on?1:0)|(p.down?2:0);
 if(!host)return net.tell(['p',r2(me.x),r2(me.y),r2(me.z),r2(me.yaw),fl(me),me.hp|0,r2(yaw),r2(pit)]);
 const ps=[[0,r2(me.x),r2(me.y),r2(me.z),r2(me.yaw),fl(me),me.hp|0,r2(yaw),r2(pit)],...[...pals.values()].map(p=>[p.pid,p.tx,p.ty,p.tz,p.tyaw,p.fl,p.hp,p.cy,p.cp])];
 net.all(['s',ps,[...foes.values()].filter(f=>!f.dead).map(f=>[f.id,f.type,r2(f.x),r2(f.y),r2(f.z),r2(f.yaw),Math.ceil(f.pct*100),f.chill*100|0,f.ice*10|0,(f.wet>0?1:0)|(f.burn>0?2:0)|(f.air?4:0),f.arm&3|(f.hid?4:0)|(f.hot>0?8:0)|(f.gone?16:0)|f.stage<<5|(f.stun>0?128:0)|Math.round(f.heat*20)<<8])],null,nN%2);if((syT+=.1)>1.5)sync()}

/* 멀리 있는 물건은 외곽선을 그리지 않는다 (낮은 화질일수록 가까이에서만) */
const outl=[];const addOut=par=>{par.updateMatrixWorld(true);par.traverse(o=>{if(!o.isMesh||o.material.side!==T.BackSide||!o.parent?.isMesh||o.parent.isInstancedMesh)return;o.geometry.boundingSphere??o.geometry.computeBoundingSphere();const b=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(b.radius<16)outl.push([o,b])})};addOut(scene);let oT=0;
function outlines(d){if((oT-=d)>0)return;oT=.35;const R=[26,42,70,110][Q.lv],c=cam.position;for(const [o,b] of outl)o.visible=hyp(b.center.x-c.x,b.center.y-c.y,b.center.z-c.z)-b.radius<R}
/* ───── 돌리기 ───── */
/* 지역이 달라졌으면 불러와서 갈아 끼운다. 그동안 놀이는 멈춘다 */
let zBusy=false;const fixW=()=>{if(W.P==null)W.P=ZR[W.z].freshP()};
async function toZone(z){if(zBusy)return;zBusy=true;$('zl').textContent=`${ZN[z].n}으로 가는 중입니다.`;$('zl').hidden=false;await new Promise(r=>setTimeout(r,60));
 try{if(!ZR[z]){const v=await import('./volcano.js');ZR[z]=v.build();addOut(ZG[z])}for(const f of [...foes.values()])drop(f);ups.length=0;spots.length=later.length=shots.length=0;K.setZone(z);Z=ZR[z];fixW();stuck.fill(0);zone=-1;tpN=-1;if(!TV&&play){resetMe();me.dry=[me.x,me.z];msg(ZN[z].n,`봉인석 ${Z.i?'네':'다섯'} 개를 깨우고 관문을 여세요.`,5)}hero.g.position.set(me.x,me.y,me.z)}
 catch(e){console.error(e);$('zl').textContent='지역을 불러오지 못했습니다. 새로고침해 주세요.';return}
 zBusy=false;$('zl').hidden=true}
let last=0;let frozen=false;function step(d){if(penZ!==null){const z=penZ;penZ=null;jumpZone(z)}{const w=W.phase===2&&W.z===Z.i&&!!ZN[W.z+1];if(w&&!gthB)gthB=X.beam(ARENA.x,gH(ARENA.x,ARENA.z),ARENA.z,'#ffb04a',3.6,46,ZG[Z.i]);if(!w&&gthB){gthB.removeFromParent();gthB.geometry.dispose();gthB.material.dispose();gthB=null}}if(W.z!==Z.i){toZone(W.z);netTick(d);return}if(frozen){netTick(d);return}if(paused&&free){paused=false;msgT=.01}const solo=(paused||mapO)&&!net;pad(d);if(!solo){let dt=d;if(stop>0){stop-=d;if(!net)dt=d*.12}tick(dt);for(const q of nums)q.t+=d}netTick(d)}
function frame(n){requestAnimationFrame(frame);const d=Math.min(.05,(n-last)/1000||.016);adapt((n-last)/1000||.016);last=n;if(TV)watchTick(d);step(d);camera(d);outlines(d);draw();if(play)hud(d)}
// 다른 창을 보고 있어도 방장의 계산은 멈추지 않는다
const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'])));let wl=performance.now();wk.onmessage=()=>{const n=performance.now(),d=Math.min(.2,(n-wl)/1000);wl=n;if(document.hidden&&net&&play&&!self.TEST){step(d/2);step(d/2)}};

/* ───── 조작 ───── */
let had=false;const nolock=()=>{if(!had)return free=true;paused=true;msg(net?'조작 멈춤':'잠시 멈춤','화면을 클릭하면 이어집니다.',1e9)};
function lock(){if(touch||TV)return;if(!cv.requestPointerLock)return free=true;try{cv.requestPointerLock()?.catch?.(nolock)}catch{nolock()}}
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===cv;if(locked){free=false;had=true}paused=was&&!locked&&!mapO&&!touch&&$('helpw').hidden;if(isOpen())paused=true;else if(paused){for(const k in keys)keys[k]=0;hold=[false,false];msg(net?'조작 멈춤':'잠시 멈춤','화면을 클릭하면 이어집니다.',1e9)}else if(was!==locked&&msgT>1e6)msgT=.01});document.addEventListener('pointerlockerror',nolock);
const jump=()=>{if(play&&me.on&&!me.down&&!paused&&!mapO&&!frozen&&steepAt(me.x,me.z)[2]<1.4){me.vy=6.8;me.on=false;S.hop()}},view=()=>first=!first;
function mark(){if(!play||paused||mapO)return;const a=aim(),m=['mk',r2(a.x),r2(a.z)];onMark(['mk',me.pid,m[1],m[2]]);if(net)host?toAll(['mk',me.pid,m[1],m[2]]):net.tell(m)}
function restart(){if(!host||W.phase<2)return;W=fresh(W.z);fixW();for(const f of [...foes.values()]){toAll(['rm',f.id]);drop(f)}stuck.fill(0);sync();const m=['rs'];toAll(m);onMsg(null,m)}
/* 키와 마우스 단추는 settings.js 의 이름(fwd, jump, s0 …)으로 바뀌어 들어온다 */
const press=a=>{if(a==='map')return openMap(!mapO);if(mapO)return;keys[a]=1;if(a==='s0')hold[0]=true;else if(a==='s1')hold[1]=true;else if(a==='s2')use(2);else if(a==='jump')jump();else if(a==='view')view();else if(a==='mute')mute();else if(a==='mark')mark();else if(a==='tip')showTip();else if(a==='set')openSet(true);else if(/^e\d$/.test(a))pickEl(a[1]-1)};
const letgo=a=>{keys[a]=0;if(a==='s0')hold[0]=false;if(a==='s1')hold[1]=false};
const setOpened=v=>{if(!play||TV)return;for(const k in keys)keys[k]=0;hold=[false,false];if(v){paused=true;if(locked)document.exitPointerLock();return}paused=false;if(msgT>1e6)msgT=.01;if(!touch&&!free&&!locked)lock()};
initSettings({open:setOpened,keys:()=>skUI()});
addEventListener('keydown',e=>{const t=e.target;if(TV||t.tagName==='INPUT'&&t.type!=='range'&&t.type!=='checkbox')return;const a=actOf(e.code);if(isOpen()){if(e.code==='Escape'||a==='set'&&!e.repeat){e.preventDefault();openSet(false)}return}if(!play||paused&&a!=='set'||e.ctrlKey||e.altKey||e.metaKey)return;if(mapO&&e.code==='Escape'){e.preventDefault();return openMap(false)}if(!a)return;e.preventDefault();if(!e.repeat)press(a)});
addEventListener('keyup',e=>{const a=actOf(e.code);if(a)letgo(a)});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;hold=[false,false]});addEventListener('contextmenu',e=>e.preventDefault());
const look=(x,y,k=.0023)=>{k*=OPT.look;yaw-=x*k;pit=clamp(pit-(OPT.inv?-y:y)*k,-1.15,.75)};
cv.addEventListener('mousedown',e=>{if(!play||touch||mapO)return;if(isOpen())return;if(!locked&&!free)return lock();if(e.button)e.preventDefault();if(!paused&&!TV){const a=actOf('Mouse'+e.button);if(a)press(a)}});addEventListener('mouseup',e=>{if(play&&e.button>2)e.preventDefault();const a=actOf('Mouse'+e.button);if(a)letgo(a)});
addEventListener('mousemove',e=>{if(!play||touch||mapO||isOpen())return;if(locked)look(clamp(e.movementX,-200,200),clamp(e.movementY,-200,200));else if(free){look(e.movementX,e.movementY,.004);mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});addEventListener('wheel',e=>{if(TV&&e.target!==cv)return;if(TV)tvD=clamp((tvD||dist)+Math.sign(e.deltaY)*.8,2.4,22);else dist=clamp(dist+Math.sign(e.deltaY)*.4,2.4,8)},{passive:true});
/* 손가락: 왼쪽 절반은 이동, 오른쪽 절반은 시점. 마법 단추를 누른 채 끌어도 시점이 돈다 */
let lt=null,mv=null;const stk=$('stick'),knob=stk.firstElementChild;
const tap=(b,f)=>{let t=0;b.onpointerdown=e=>{if(e.pointerType==='mouse')return;e.preventDefault();t=performance.now();f()};b.onclick=()=>{b.blur();if(performance.now()-t>700)f()}}; // 두 손가락째는 click이 오지 않는다
const stickEnd=()=>{mv=null;joy.x=joy.y=0;knob.style.transform=stk.style.cssText='';stk.classList.remove('on')};
cv.addEventListener('pointerdown',e=>{if(TV||e.pointerType==='mouse'||!play)return;e.preventDefault();if(e.clientX<innerWidth*.42&&!mv){mv={i:e.pointerId,x:e.clientX,y:e.clientY};stk.style.left=e.clientX-65+'px';stk.style.top=e.clientY-65+'px';stk.style.bottom='auto';stk.classList.add('on')}else if(e.clientX>=innerWidth*.42)lt={i:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return;if(mv?.i===e.pointerId){let x=(e.clientX-mv.x)/58,y=(e.clientY-mv.y)/58;const l=hyp(x,y);if(l>1){x/=l;y/=l}joy.x=l<.12?0:x;joy.y=l<.12?0:y;knob.style.transform=`translate(${x*42}px,${y*42}px)`}else if(lt?.i===e.pointerId){look(e.clientX-lt.x,e.clientY-lt.y,4.2/Math.max(innerWidth,700));lt.x=e.clientX;lt.y=e.clientY}});
for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(lt?.i===e.pointerId)lt=null;if(mv?.i===e.pointerId)stickEnd()});
{const j=$('jump');j.onpointerdown=e=>{e.preventDefault();j.setPointerCapture(e.pointerId);joy.j=1;jump()};j.onpointerup=j.onpointercancel=()=>joy.j=0}
addEventListener('pointerdown',e=>{wake();if(e.pointerType==='touch'&&!touch){setTouch(true);if(locked)document.exitPointerLock();paused=false;if(msgT>1e6)msgT=.01}else if(e.pointerType==='mouse'&&touch&&!ios&&!matchMedia('(pointer:coarse)').matches){setTouch(false);stickEnd()}},true);
for(const k of ['gesturestart','dblclick'])addEventListener(k,e=>e.preventDefault(),{passive:false});
for(const [i,f] of [['bV',view],['bS',()=>openSet(true)],['tset',()=>openSet(true)],['bF',mark],['tipb',showTip],['bT',()=>openMap(true)],['mx',()=>openMap(false)],['again',restart],['next',()=>ev('next')],['help',()=>LB.openHelp()],['hpx',()=>LB.closeHelp()]])tap($(i),f);setTouch(touch);
/* 화면이 꺼지지 않게, 되는 기기에서는 전체 화면으로 */
const awake=()=>{if(play&&(touch||TV)&&!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})};document.addEventListener('visibilitychange',()=>{awake();wake();if(document.hidden){stickEnd();hold=[false,false];joy.j=0}});
const full=()=>{if(!touch)return;awake();if(ios||params.has('nofull')||document.fullscreenElement)return;document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})};
/* 게임 패드: 왼스틱 이동, 오른스틱 시점, RT 기본, LT 강한 마법, RB 탐험 마법, A 점프, X 지도, Y 시점, B 표시, 십자키 원소, LB 힌트 */
let gb=[],gu=false;function pad(d){if(TV)return;const g=[...(navigator.getGamepads?.()||[])].find(q=>q?.connected&&q.mapping==='standard');if(!g||!play)return;const z=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,ax=z(g.axes[0]),ay=z(g.axes[1]),b=g.buttons.map(q=>q.pressed||q.value>.4),hit=i=>b[i]&&!gb[i],act=ax||ay||b.some(q=>q);if(act&&!gu){gu=true;free=true;paused=false;if(msgT>1e6)msgT=.01}if(!gu)return;
 if(!mv){joy.x=ax;joy.y=ay}if(!mapO)look(z(g.axes[2])*Math.abs(z(g.axes[2]))*d*3.4,z(g.axes[3])*d*2,1);if(b[0]!==gb[0])joy.j=b[0]?1:0;if(hit(0))jump();for(const [i,k] of [[7,0],[6,1]])if(b[i]!==!!gb[i])hold[k]=b[i];if(hit(5))use(2);if(hit(2)||hit(9))openMap(!mapO);if(hit(3))view();if(hit(1))mapO?openMap(false):mark();if(hit(4))showTip();[12,15,13,14].forEach((i,k)=>{if(hit(i))pickEl(k)});gb=b}

/* ───── 교사용 중계: 카메라가 학생을 따라간다 ───── */
let tvV='auto',tvF=null,tvT=0,tvS=0,tvD=0,tvM=false,tvY=0,tvO=0,tvC=0;
const tvBest=p=>{let s=(p.act||0)+(p.down?2:0);if(Z.SEALS.some((q,i)=>!W.seal[i]&&hyp(q.x-p.x,q.z-p.z)<14))s+=1.2;if(boss&&hyp(boss.x-p.x,boss.z-p.z)<40)s+=1.5;return s};
function tvTick(dt){me.down=1e9;tvT-=dt;tvS+=dt;const ps=team();for(const p of ps)p.act=Math.max(0,(p.act||0)-dt*.25);
 if(tvV==='auto'){if(!ps.includes(tvF)||tvT<=0){tvT=8;const o=ps.filter(p=>p!==tvF).sort((a,b)=>tvBest(b)-tvBest(a))[0];if(o&&(!ps.includes(tvF)||tvBest(o)>tvBest(tvF)+.4||tvS>18&&tvBest(o)>=tvBest(tvF)-1)){tvF=o;tvS=0;if(!tvM){tvY=yaw=o.yaw;tvC=0}}else if(!ps.length)tvF=null}}else tvF=pals.get(tvV)||null,tvF||(tvV='auto');
 const p=tvF;if(!p){me.x=0;me.z=64;me.y=gH(0,64)+7;me.v=0;if(!tvM){yaw+=dt*.05;pit=-.2}return}
 me.x=p.x;me.y=p.y;me.z=p.z;me.v=p.v;p.vy=turn(p.vy??p.yaw,p.cy??p.yaw,dt*9);p.vp=lerp(p.vp??-.12,p.cp??-.12,clamp(dt*9));dist=lerp(dist,tvD||(tvV==='auto'?(boss&&!boss.gone&&hyp(boss.x-p.x,boss.z-p.z)<15?12:6.2):3.9),clamp(dt*4));if(tvM)return;
 if(tvV==='auto'){if(p.v>.6||p.cs>0)tvY=p.yaw;const c=tvY+tvO;if((tvC-=dt)<=0){tvC=.4;tvO=[0,.5,-.5,1,-1,1.6,-1.6].find(o=>tvSee(p,tvY+o))??0}yaw=turn(yaw,c,dt*1.8);pit=lerp(pit,-.22,clamp(dt*2))}else{yaw=turn(yaw,p.vy,dt*14);pit=lerp(pit,p.vp,clamp(dt*14))}}
// 학생과 카메라 사이를 나무나 돌이 막는지
function tvSee(p,a){for(let s=1.2;s<dist+1;s+=.8){const x=p.x+Math.sin(a)*s,z=p.z+Math.cos(a)*s;if(gH(x,z)>p.y+1.5+s*.22)return false;for(const q of K.near(x,z))if((q.q??9)>p.y+1.4&&hyp(q.x-x,q.z-z)<q.r+.55)return false}return true}
const tvClear=()=>{for(const p of pals.values())p.hero.dispose();pals.clear();for(const f of [...foes.values()])drop(f);for(const q of marks)scene.remove(q.b);marks.length=0;for(const q of shots)scene.remove(q.m);shots.length=later.length=nums.length=spots.length=0;for(const u of ups)if(u.t<1e6)u.t=0;$('msg').style.opacity=$('hint').style.opacity=0;msgT=hintT=0;tvF=null;tvV='auto';tvT=0;tvM=false;tvD=0};
if(TV){me.pid=-9;host=false;let pt=null;cv.addEventListener('pointerdown',e=>{pt={i:e.pointerId,x:e.clientX,y:e.clientY}});addEventListener('pointermove',e=>{if(pt?.i!==e.pointerId)return;const x=e.clientX-pt.x,y=e.clientY-pt.y;if(!tvM&&hyp(x,y)<6)return;tvM=true;look(x,y,.005);pt.x=e.clientX;pt.y=e.clientY});for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(pt?.i===e.pointerId)pt=null})}
const tvApi={Z:()=>Z,msg:m=>onMsg(null,m),off(){tvClear();net=null;room='';W=fresh();if(mapO)openMap(false)},on(r){tvClear();net=r.net;room=r.code;W=fresh();onMsg(null,r.w);roster(r.pl);if(r.s){onMsg(null,r.s);for(const p of pals.values()){p.x=p.tx;p.y=p.ty;p.z=p.tz;p.yaw=p.tyaw}for(const f of foes.values())f.born=1}if(mapO)mapUI()},view:()=>tvV,look(v){tvV=v;tvM=false;tvD=0;tvT=0;tvS=0;if(v!=='auto')tvF=pals.get(v)||null;if(mapO)openMap(false)},who:()=>tvF?.name||'',map:()=>openMap(!mapO),mapOpen:()=>mapO,shift(w){Q.shift=w;document.documentElement.style.setProperty('--tv',w+'px');dispatchEvent(new Event('ff-size'))}};
/* ───── 첫 화면 ───── */
let pick=0;const save=(k,v)=>{try{localStorage.setItem('ff-'+k,v)}catch{}},get=k=>{try{return localStorage.getItem('ff-'+k)}catch{}};
$('pick').innerHTML=EL.map((e,i)=>`<button type="button" data-i="${i}" style="--c:${e.c}"><i class="fc" style="background-position:${i*100/3}% 0"></i><b>${e.n}</b><small>${['물길을 얼려 건넌다','불을 붙여 떠오른다','적시고 치료한다','장치를 깨운다'][i]}</small></button>`).join('');
const setPick=i=>{pick=i;document.querySelectorAll('#pick button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(!play)setEl(i)};document.querySelectorAll('#pick button').forEach(b=>b.onclick=()=>setPick(+b.dataset.i));
$('name').value=get('name')||'';if(params.get('r')){$('code').value=params.get('r');document.body.classList.add('inv')}$('qual').value=get('q')||'auto';$('qual').onchange=e=>{const v=e.target.value;save('q',v);v==='auto'?setQ(touch?1:3,true):setQ(+v,false)};
function begin(tapd=true){audio();setTimeout(full);play=true;$('title').style.display='none';$('hud').classList.add('on');document.activeElement?.blur();document.body.classList.add('play');resetMe();skUI();if(tapd||touch)lock();else{paused=true;msg('화면을 클릭하면 시작합니다','봉인석 다섯 개를 깨우고 관문을 여세요.',1e9);return}msg('봉인석 다섯 개를 찾으세요','하늘로 솟은 푸른 빛기둥 아래에 있습니다.',5)}
const err=t=>{$('err').textContent=t;busy(false)},busy=b=>document.querySelectorAll('#title button').forEach(x=>x.disabled=b);
addEventListener('pagehide',()=>net?.close());
const wire=()=>{net.on={msg:onMsg,leave(l){const p=pals.get(l.pid);if(!p)return;hint(`${p.name}님이 나갔습니다.`,3);p.hero.dispose();pals.delete(l.pid);toAll(['pl',list()]);skUI()},lost(){if(grp){for(const p of pals.values())p.hero.dispose();pals.clear();for(const f of [...foes.values()])drop(f);net=null;host=false;msg('방장이 바뀌는 중입니다','선생님 화면이 새 방장을 정하고 있습니다. 잠깐만 기다리세요.',1e9);LB.partyLost();skUI();return}msg('방과 연결이 끊겼습니다','방장이 나갔거나 인터넷이 끊겼습니다. 새로고침하면 다시 들어갈 수 있습니다.',1e9);for(const p of pals.values())p.hero.dispose();pals.clear();net=null;host=true;foes.forEach(f=>drop(f))}}};
/* 수업 방에서 온 안내대로 모둠에 들어간다. host 면 방장이 되고, w 는 이어받을 진행 상황 */
let grp=0,ptk=0;async function party(o){const tk=++ptk,same=grp===o.g,own=W,q=net;grp=o.g;if(q){q.on={msg(){},leave(){},lost(){},join(){},note(){}};q.close()}for(const p of pals.values())p.hero.dispose();pals.clear();for(const f of [...foes.values()])drop(f);host=!!o.host;me.hp2=o.help?1:0;room=o.code;const n=net=new Net;wire();
 if(!play)begin(false);else if(!same){resetMe();msg(me.hp2?`${grp}모둠을 도우러 왔습니다`:`${grp}모둠으로 왔습니다`,me.hp2?'위쪽 단추를 누르면 우리 모둠으로 돌아갑니다.':'',4)}
 if(host){me.pid=0;const w=o.w,old=w&&!(same&&own.T>=w[6])?{P:w[8],seal:w[1],fire:w[2],gap:w[3],mill:w[4],phase:w[5],T:w[6],kills:w[7],z:w[9]|0}:same?own:null;W=old||fresh(o.z|0);if(W.P?.nest===1)W.P.nest=0;try{await n.open(0,o.code)}catch{return tk===ptk?false:null}}
 else{let m=null;for(let i=0;i<2&&!m&&tk===ptk;i++)try{const a=i?net=new Net:n;if(i)wire();m=await a.join(o.code,{n:me.name,e:me.el,l:me.lk,h:me.hp2})}catch{}if(tk!==ptk)return null;if(!m||m[0]!=='hi'){net=null;return false}me.pid=m[1];setEl(m[2]);onMsg(null,m[4]);roster(m[3])}
 if(tk!==ptk)return null;if(paused){if(same)msg('화면을 클릭하면 이어집니다',host?'이제 이 기기가 방장입니다.':'',1e9)}else if(msgT>1e6)same?msg('다시 이어졌습니다',host?'이제 이 기기가 방장입니다.':'',2.5):msgT=.01;skUI();return true}
const lobApi={party,say:t=>hint(t,5),back(){if(play&&!TV&&!touch&&!free&&!locked)lock()},el:e=>{if(!play)setEl(e)},tap,full:()=>full(),hold(v){if(v===frozen)return;frozen=v;$('hold').hidden=!v;for(const k in keys)keys[k]=0;hold=[false,false]}};
const nick=()=>{const n=$('name').value.trim().slice(0,8)||['얼음','불','물','번개'][pick]+'이';save('name',$('name').value.trim());me.name=n;return n};
if(get('box'))get('box').split('').slice(0,8).forEach((c,i)=>opened[i]=+c);{const l=+get('lk')||0;if(l&&opened[l-1])me.lk=l}
$('solo').onclick=()=>{nick();W=fresh(+$('zsel').value);begin()};
$('make').onclick=async()=>{busy(true);$('err').textContent='방을 만드는 중입니다.';nick();audio();net=new Net;wire();try{room=await net.open();host=true;W=fresh(+$('zsel').value);begin();msg(`방 번호 ${room}`,'친구에게 번호를 알려 주세요. 네 명까지 들어올 수 있습니다.',8)}catch(e){net=null;err(e.message)}};
$('join').onclick=async()=>{const c=$('code').value.trim();if(!/^\d{4}$/.test(c))return err('네 자리 방 번호를 적어 주세요.');busy(true);$('err').textContent='방을 찾는 중입니다. 최대 15초쯤 걸립니다.';const n=nick(),hi={n,e:pick,l:me.lk,sid:LB.sid()};audio();net=new Net;wire();try{const m=await net.join(c,hi);if(m[0]==='class'){const q=net;net=null;busy(false);$('err').textContent='';return LB.enter(lobApi,q,c,hi,m)}host=false;room=c;me.pid=m[1];setEl(m[2]);begin();onMsg(null,m[4]);roster(m[3]);if(m[2]!==pick)hint(`${EL[pick].n}은 친구가 먼저 골라서 ${EL[m[2]].n} 마법을 받았습니다.`,5)}catch(e){net=null;host=true;err(e.message)}};
$('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};addEventListener('beforeunload',()=>net?.close());

{const q=$('qual').value;q==='auto'?setQ(touch?1:3,true):setQ(+q,false)}setPick(0);skUI();busy(false);$('load').remove();{const s=LB.saved();if(!TV&&s&&(!params.get('r')||params.get('r')===s.c)){$('name').value=s.n;$('code').value=s.c;setPick(s.e|0);$('join').click();LB.forget()}}$('tmake').onclick=()=>{try{sessionStorage.setItem('ff-tv','1');location.reload()}catch{location.search='?teacher'}};if(TV){play=true;$('title').style.display='none';$('hud').classList.add('on');document.body.classList.add('play','watch');awake();startWatch(tvApi)}$('title').classList.remove('wait');
if(params.has('debug')||self.TEST)self.G={tv:tvApi,watchTick,tvF:()=>tvF,cam,hero:()=>hero,tick:step,camera,draw,hud,use,me,foes,team,W:()=>W,set:o=>{if('yaw'in o)yaw=o.yaw;if('pit'in o)pit=o.pit;if('first'in o)first=o.first;if('free'in o)free=o.free},keys,begin,setEl,ev,net:()=>net,host:()=>host,hostHit,gH,ups,pals,SEALS:K.SEALS,Z:()=>Z,toZone,ZR,jumpZone,setW:w=>W=w,fresh,E,hintT:()=>$('hint').textContent,mkFoe,K,X,Q,setQ,ren,joy,outlines,LIP:PZ.LIP,trace:PZ.trace,opened,openMap,teleport,wear,explore,zone:()=>zone,boss:()=>boss,later};
if(!self.TEST)requestAnimationFrame(frame);
