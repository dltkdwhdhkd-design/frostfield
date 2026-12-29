// 봉인석 퍼즐: 규칙(방장이 계산)과 장치 모양
// 0 호수 섬  1 바람 언덕  2 멈춘 방앗간  3 마른 우물  4 빛 거울 유적  5 잠든 돌거인
import {T,V3,PI,TAU,clamp,lerp,rr,hyp,ZG} from './base.js';
const scene=ZG[0];
import {gH,solid,SEALS,LAKE,FIRES,COIL,GAPS,LEAK,WELL,SUND,GIANT,FALL,NEST,TPS,toonM,toonP,kit,kitM,part,sph,line,U,WL} from './world.js';
import {iceMat,flame,P as pt,mist,shards,cryG} from './fx.js';
import {seals,grp} from './sites.js';
import {MD,TX} from './models.js';
export const NEED=5,SP=.77; // 관문을 여는 봉인석 수, 우물 물홈 높이
const mp=(a,b)=>({x:SUND.x+(a-2)*5,z:SUND.z+(b-2)*5,a,b}),LAMP=mp(0,0),MIR=[mp(2,0),mp(2,2),mp(0,2),mp(4,0),mp(4,2)],GOAL=mp(0,4);
const TH=[1,2,3],PLT=[-1.35,1.35,0].map(a=>{const r=a?2.75:1.75;return {x:GIANT.x-Math.cos(a)*r,z:GIANT.z+Math.sin(a)*r,a}});
const SPT={x:WELL.x+4.7,z:WELL.z};
export const freshP=()=>({shell:1,wood:[1,0,2],leak:0,well:0,plug:0,up:0,lamp:0,mir:[0,0,0,0,0],ang:[0,2,1,3,0],sun:0,heat:[0,0,0],plate:[1,1,1],wake:0,fall:0,iw:1,nest:0,nl:0,look:0,tp:[0,0,0,0],mur:[0,0,0,0]});
export const openS=(W,i)=>[!W.P.shell,true,!!W.mill,!!W.P.up,!!W.P.sun,!!W.P.wake,!W.P.iw,W.P.nest===2][i];

/* 마법이 닿는 것들. e: 반응하는 원소, ar: 조준이 붙는 크기 */
const gy=(o,h)=>gH(o.x,o.z)+h;
export const LIP={x:FALL.x,z:-18,y:gH(FALL.x,-13.5)+.2}; // 폭포가 시작되는 절벽 끝
const TG=[{x:LAKE.x,z:LAKE.z,y:gy(LAKE,1.3),r:1.6,ar:1.7,e:[1],on:P=>P.shell},{...LEAK,y:gy(LEAK,.1),r:1.5,ar:0,e:[0,1]},{...WELL,y:gH(WELL.x+6,WELL.z)-.4,r:2.4,ar:2.3,e:[2],on:P=>!P.up},{...SPT,y:gH(SPT.x,SPT.z)+.4,r:1.1,ar:.6,e:[0,1],on:P=>!P.up},
 {...LAMP,y:gy(LAMP,1.7),r:1.1,ar:.8,e:[1,2]},...MIR.map(m=>({...m,y:gy(m,1.7),r:1,ar:1,e:[0,1,3]})),...PLT.map((p,i)=>({...p,y:gH(p.x,p.z)+[3.3,3.3,3.2][i],r:1.2,ar:1.15,e:[0,1,2],on:P=>P.plate[i]})),{x:GIANT.x-2.2,z:GIANT.z,y:gH(GIANT.x-2.2,GIANT.z)+3,r:2.6,ar:1.4,e:[3],on:P=>!P.wake&&!P.plate.some(q=>q)},{...LIP,r:2.6,ar:2.8,hi:1,e:[0],on:P=>!(P.fall>0)},{x:FALL.x,z:-23.2,y:gH(FALL.x,-22)+1.5,r:1.8,ar:1.4,e:[1],on:P=>P.iw&&P.fall>0},...TPS.map((t,i)=>({...t,y:gy(t,1.2),r:1,ar:.8,e:[3],on:P=>!P.tp[i]})),{...FALL,y:gH(FALL.x,FALL.z-3)+2.4,r:2.2,ar:2.3,e:[0],on:P=>!(P.fall>0)}];
const EX=[{...COIL,y:gy(COIL,1.4),ar:.9},...FIRES.map(f=>({...f,y:gy(f,.4),ar:.7})),...GAPS.map(g=>({...g,y:gy(g,.1),ar:.8}))];
export const aimT=function*(W){for(const t of TG)if(t.ar&&(!t.on||t.on(W.P)))yield t;yield* EX};
// 폭포와 얼음벽은 날아온 마법을 막는다
export const wallP=(W,p)=>{const fl=!(W.P.fall>0);return fl&&hyp(p.x-LIP.x,p.y-LIP.y,p.z-LIP.z)<1.6||Math.abs(p.x-FALL.x)<3&&p.y<gH(FALL.x,-22)+4.6&&(fl&&p.z>-25.7&&p.z<-24.8||!!W.P.iw&&p.z>-23.9&&p.z<-22)};
export function touchP(W,el,x,z,r,send,y=gH(x,z)){TG.forEach((t,i)=>{if((!t.hi||Math.abs(y-t.y)<4)&&t.e.includes(el)&&(!t.on||t.on(W.P))&&hyp(t.x-x,t.z-z)<r+t.r)send(i,r>1.5?1:0)})}
/* 규칙. 돌려주는 말은 모두에게 알림으로 간다 */

export function ruleP(W,id,el,big){const P=W.P,t=TG[id],cool=W.cl??={};if(!t||!t.e.includes(el)||t.on&&!t.on(P))return 0;const c=id+'_'+el;W.at=t;if(cool[c]>W.T)return 0;cool[c]=W.T+(id===20?3:id>9&&id<13?.2:id>4&&id<10||id===0?.3:.12);
 if(id===0){P.shell=0;return 'shell'}
 if(id===1){if(el===1){if(!(P.leak>0))return 0;P.leak=0;return 'leak0'}const n=P.leak>0;P.leak=30;return n?1:'leak1'}
 if(id===2){const cap=P.plug>0?1:SP,o=P.well;P.well=Math.min(cap,o+(big?.16:.03));if(P.well>=1){P.up=1;return 'up'}return P.well===o||o<SP&&P.well===SP?'over':1}
 if(id===3){if(el===1){if(!(P.plug>0))return 0;P.plug=0;return 'plug0'}const n=P.plug>0;P.plug=35;return n?1:'plug1'}
 if(id===4){if(P.sun)return 0;const n=el===1?1:0;if(P.lamp===n)return 0;P.lamp=n;return n?'lamp':1}
 if(id<10){if(P.sun)return 0;const i=id-5;if(el===3){P.ang[i]=(P.ang[i]+1)%4;return 'turn'}const n=el===1?1:0;if(P.mir[i]===n)return 0;P.mir[i]=n;return n?'mir':'mir0'}
 if(id<13){const i=id-10;if(el===1){P.heat[i]=Math.min(3,Math.ceil(P.heat[i]-.01)+1);return P.heat[i]===TH[i]?'hotok':P.heat[i]<TH[i]?'hotno':1}const h=Math.ceil(P.heat[i]-.01);if(h<=0)return 0;P.heat[i]=0;if(h<TH[i])return 'weak'+i;P.plate[i]=0;return P.plate.some(q=>q)?'crack'+i:'heart'}
 if(id===13){P.wake=1;return 'wake'}
 if(id===14){P.fall=34;return 'fall'}
 if(id===15){P.iw=0;return 'iw'}
 if(id===20)return 'fallx';
 P.tp[id-16]=1;return 'tp'}
export function tickP(W,dt){const P=W.P;let r=0;const dn=k=>{if(P[k]>0&&(P[k]=Math.max(0,P[k]-dt))===0)r=1};dn('leak');dn('plug');dn('fall');if(!P.up&&!(P.plug>0)&&P.well>SP){P.well=Math.max(SP,P.well-dt*.1);if(P.well===SP)r=1}P.heat=P.heat.map(h=>Math.max(0,h-dt/8));
 if(!P.sun&&P.lamp&&trace(P).hit){P.sun=1;r='sun'}return r}
/* 빛이 가는 길 */
export function trace(P){let [a,b]=[0,0],d=[1,0];const pts=[[0,0]];for(let n=0;n<14;n++){let best=null,bd=99;MIR.forEach((m,i)=>{const u=(m.a-a)*d[0]+(m.b-b)*d[1],v=(m.a-a)*d[1]-(m.b-b)*d[0];if(Math.abs(v)<.01&&u>.01&&u<bd){bd=u;best=i}});
  const g=(0-a)*d[0]+(4-b)*d[1];if(a===0&&d[1]===1&&g>0&&g<bd){pts.push([0,4]);return {pts,hit:true}}
  const l=(0-a)*d[0]+(0-b)*d[1];if(Math.abs((0-a)*d[1]-(0-b)*d[0])<.01&&l>.01&&l<bd){pts.push([0,0]);return {pts}}
  if(best===null){const f=3.2;pts.push([a+d[0]*f,b+d[1]*f]);return {pts}}
  const m=MIR[best],q=P.ang[best];a=m.a;b=m.b;pts.push([a,b]);const thin=q===0?d[0]!==0:q===2&&d[1]!==0;if(!thin&&!P.mir[best])return {pts,scat:best};if(q===1)d=[d[1],d[0]];else if(q===3)d=[-d[1],-d[0]];else if(q===0?d[0]!==0:d[1]!==0){/* 날을 스쳐 지나간다 */}else d=[-d[0],-d[1]]}
 return {pts}}

export const SAY={tv:'교사용 화면이 이 방을 중계하고 있습니다.',shell:'얼음이 녹아 봉인석이 드러났다. 돌아갈 길은 남아 있을까?',wood2:'장작의 얼음이 녹았다. 이제는 흠뻑 젖어 있다.',wood1:'김을 내며 장작이 말랐다.',leak1:'웅덩이가 얼었다. 전기가 흐를 길이 막혔다.',leak0:'웅덩이의 얼음이 녹았다.',z3:'전기가 전선을 벗어나 물웅덩이로 새어 나간다.',over:'물이 옆 돌홈으로 쏟아져 나가 더 차오르지 않는다.',plug1:'돌홈이 얼음으로 막혔다.',plug0:'홈을 막은 얼음이 녹았다.',up:'봉인석이 물에 떠올랐다.',lamp:'등불에서 빛줄기가 뻗어 나온다.',mir:'서리가 녹아 거울이 맑아졌다.',mir0:'거울에 하얗게 서리가 꼈다.',turn:'받침의 코일에 전류가 흘러 거울이 돌아갔다.',sun:'빛이 봉인석에 닿자 돌벽이 내려간다.',hotok:'충분히 달궈졌다. 식기 전에 물이나 얼음을 쏘자.',hotno:'조금 달궈졌다. 이 조각은 두꺼워서 더 달궈야 한다.',weak:'김만 피어오른다. 이 조각은 덜 달궈졌다.',crack:'달궈진 돌이 갑자기 식어 쩍 갈라졌다.',heart:'갑옷이 모두 깨지고 멈춘 심장이 드러났다.',wake:'돌거인이 눈을 뜨고 봉인석을 내어 준다.',fall:'물길이 얼어 막히자 폭포가 멎었다. 안쪽에 동굴이 드러났다.',fallx:'떨어지는 물이 너무 빨라 얼 틈이 없다.',woodw:'장작이 젖었다. 말려야 다시 탄다.',iw:'얼음벽이 녹아내렸다.',tp:'전송석이 깨어났다. 가까이 가면 다른 전송석으로 갈 수 있다.',nestA:'젤리들이 둥지에서 쏟아져 나온다.',nestR:'둥지에서 새 젤리가 기어 나왔다.',nestZ:'둥지가 조용해졌다.',look:'전망대에 올랐다. 보물 상자와 벽화가 지도에 표시된다.'};
/* 풀고 나면 나오는 까닭 */
export const WHY=['물은 얼면 단단해지고, 얼음은 열을 받으면 다시 물이 된다. 모습만 바뀌었을 뿐 둘은 같은 물질이다.','젖은 나무는 물이 다 마른 다음에야 탄다. 데워진 공기는 둘레보다 가벼워져 위로 올라간다.','땅에 고인 물에는 이온이 녹아 있어 전류가 흐른다. 얼면 이온이 움직이기 어려워 전류가 거의 흐르지 않는다.','나무는 물보다 밀도가 작아서 물이 차오르면 함께 떠오른다.','매끈한 거울은 빛을 한쪽으로 반사하고, 서리 낀 거울은 사방으로 흩뜨린다.','뜨거운 돌을 갑자기 식히면 겉이 속보다 먼저 줄어들어 금이 간다.','흐르는 물도 나오는 길이 막히면 멎는다. 얼음은 열을 받으면 녹는다.','이온이 녹은 물에 젖으면 전류가 흐르기 쉬워 번개가 옆으로 번진다.'];
/* 살펴보기, 실마리, 풀이 */
export const TIPS=[
 ['섬 한가운데 봉인석이 얼음에 갇혀 있다. 물은 깊다.','물 위를 걸으려면 물이 단단해져야 합니다. 섬에 닿은 뒤에는 얼음을 없앨 방법도 필요합니다.','얼음길 마법으로 섬까지 길을 내고, 섬에서 봉인석에 불을 쏘세요. 돌아오는 길까지 녹이지 않게 조심하세요.'],
 ['절벽이 가파르다. 아래 모닥불 세 개의 모양이 조금씩 다르다.','셋 다 타올라야 바람이 솟습니다. 언 것은 녹고, 젖은 것은 마르고, 마른 것은 탑니다.','장작마다 불을 쏘세요. 마른 것은 한 번, 젖은 것은 두 번, 언 것은 세 번입니다. 다 켜지면 가운데서 Space를 누르고 있으세요.'],
 ['방아가 멈췄다. 전선은 두 군데가 끊겼고, 중간에 웅덩이로 뻗은 선이 있다.','구리 돌에 번개를 쏴 보고 전기가 어디로 가는지 보세요. 땅에 고인 물에는 전류가 흐르지만, 얼음에는 거의 흐르지 않습니다.','끊긴 두 곳은 물로 적시고, 옆 웅덩이는 얼리세요. 그다음 구리 돌에 번개를 쏘세요.'],
 ['깊은 우물 바닥에 봉인석이 나무 뗏목에 실려 있다.','나무는 물에 뜹니다. 그런데 물이 어느 높이에서 자꾸 새어 나갑니다.','우물에 물을 채우다가 옆 돌홈으로 물이 새면 홈을 얼려 막고 계속 채우세요.'],
 ['꺼진 등불과 서리 낀 거울 다섯 개가 있다. 거울 받침에는 구리 코일과 자석이 있다. 봉인석은 돌벽에 둘러싸여 있다.','등불을 켜면 빛이 곧게 나갑니다. 서리 낀 거울은 빛을 사방으로 흩뜨립니다. 코일에 전류가 흐르면 자석에게서 힘을 받습니다.','등불에 불을 붙이고, 거울의 서리를 불로 녹이고, 번개로 거울을 돌려 빛을 꺾으세요. 거울 세 개면 봉인석까지 닿습니다. 길을 막는 거울은 빛과 나란히 돌려 두면 됩니다.'],
 ['돌거인이 봉인석을 지키다 잠들었다. 거인이 깨어나야 봉인석도 깨어난다. 두께가 다른 돌갑옷 세 조각을 둘렀다.','뜨거운 돌을 갑자기 식히면 갈라집니다. 두꺼울수록 더 뜨거워야 합니다. 조각마다 박힌 구리 못의 수가 다릅니다.','갑옷에 불을 쏴 빛이 밝아지면 바로 물이나 얼음을 쏘세요. 왼쪽 어깨의 얇은 것은 한 번, 오른쪽 어깨는 두 번, 가슴은 세 번입니다. 충분히 달궈지면 알려 줍니다. 다 깨지면 번개로 깨우세요.'],
 ['절벽 꼭대기에서 폭포가 쏟아진다. 물줄기 뒤가 어둡다.','떨어지는 물은 빨라서 얼 틈이 없습니다. 물이 어디에서 나오는지 올려다보세요. 안쪽에도 막힌 것이 있습니다.','고개를 들어 폭포가 시작되는 절벽 끝에 얼음을 쏘세요. 물길이 얼어 막히면 폭포가 멎습니다. 녹기 전에 들어가 안쪽 얼음벽을 불로 녹이세요.'],
 ['젤리 둥지다. 봉인석이 말랑한 막에 싸여 있다. 다가가면 젤리들이 깨어날 것 같다.','하나씩 잡으면 둥지에서 또 나옵니다. 한꺼번에 잡아야 합니다. 젖은 젤리끼리는 전기가 번집니다.','젤리를 모은 뒤 물 웅덩이로 적시고 번개로 벼락을 치세요. 얼려서 세게 쳐도 됩니다.']];

/* ───── 모양 ───── */
const L=line(.03),stone=toonM('#a39a90'),stone2=toonM('#8b827a'),stone3=toonM('#9a8f86'),wood=toonM('#7f5f43'),dark=toonM('#4d3a2c'),copper=toonM('#cf7d42'),moss=toonM('#8fb52e'),glow=c=>new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const cr=(g,n,r,s,m)=>{for(let i=0;i<n;i++){const a=i/n*TAU+rr(-.2,.2),c=new T.Mesh(cryG,m);c.position.set(Math.cos(a)*r,-.1,Math.sin(a)*r);c.rotation.set(Math.sin(a)*.22,rr(0,6),-Math.cos(a)*.22);const k=s*rr(.75,1.2);c.scale.set(k*1.5,k,k*1.5);g.add(c)}};
const iceS=iceMat(.72),iceA=iceMat(.85);
/* 호수: 얼음 껍질 */
const shell=grp(LAKE.x,LAKE.z);const iceT=iceMat(.5);cr(shell,8,1.15,2.5,iceT);cr(shell,8,1.6,1.3,iceT);
/* 장작 상태 */
const iceW=FIRES.map(f=>{const g=grp(f.x,f.z);cr(g,7,.42,1.35,iceS);return g}),wetW=FIRES.map(f=>{const m=new T.Mesh(new T.CircleGeometry(1.15,24).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#24506e',transparent:true,opacity:.55,depthWrite:false}));m.position.set(f.x,gH(f.x,f.z)+.07,f.z);scene.add(m);return m});
/* 전기가 새는 웅덩이 */
const pud=new T.Mesh(new T.CircleGeometry(1.7,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#2f7fa8',transparent:true,opacity:.78,depthWrite:false})),pudI=new T.Mesh(new T.CylinderGeometry(1.65,1.75,.16,11),iceA);{const y=gH(LEAK.x,LEAK.z);pud.position.set(LEAK.x,y+.09,LEAK.z);pudI.position.set(LEAK.x,y+.1,LEAK.z);scene.add(pud,pudI);const r=grp(LEAK.x,LEAK.z);part(r,new T.CylinderGeometry(.07,.09,1.5,8),copper,0,.6,0,L);part(r,sph(.15),copper,0,1.4,0,L)}
/* 우물 */
const wy=gH(WELL.x+6.5,WELL.z),wb=wy-4.3,wh=wy+1.15-wb,well=grp(WELL.x,WELL.z,wb),wmat=new T.ShaderMaterial({transparent:true,uniforms:U,vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',fragmentShader:'varying vec3 v;uniform float t;uniform sampler2D nT;void main(){float a=texture2D(nT,v.xz*.16+t*.03).g,b=texture2D(nT,v.xz*.3-t*.04).r;gl_FragColor=vec4(pow(mix(vec3(.02,.30,.42),vec3(.35,.85,.95),smoothstep(.45,.75,a*.6+b*.4)),vec3(1./2.2)),.88);}'}),wat=new T.Mesh(new T.CircleGeometry(2.62,32).rotateX(-PI/2),wmat);
{const prof=[[2.6,-.3],[2.6,wh],[3.15,wh+.02],[3.2,wh-.35],[3,wh-.4],[3.1,wh-1.1],[5,wh-1.12],[5.1,wh-1.4]].map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(prof.reverse(),24),m=toonM('#7d746e',{side:T.DoubleSide}),w=part(well,g,m,0,0,0,null);w.receiveShadow=true;
 for(let j=0;j<3;j++)for(let i=0;i<16;i++){const a=(i+(j%2)*.5)/16*TAU,q=part(well,new T.BoxGeometry(1.17+.03*(i%2),.43,.62),[stone,stone2,stone3][(i*5+j*3)%3],Math.cos(a)*2.98,wh-.86+j*.45,Math.sin(a)*2.98,L);q.rotation.y=-a+PI/2;if((i*7+j)%11===0)part(well,sph(.28,1.4,.5,1,10),moss,Math.cos(a)*3.1,wh-.62+j*.45,Math.sin(a)*3.1,null)}
 for(const s of [-1,1]){part(well,new T.CylinderGeometry(.13,.16,3.4,8),wood,0,wh+1.6,s*2.95,L)}{const sm=toonM('#b98a58',{map:TX.shingle},{},toonP);for(const k of [-1,1]){const g=new T.BoxGeometry(3,.16,7.4),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getZ(i)/2.4,-p.getX(i)*k/2.4);const q=part(well,g,sm,k*1.12,wh+3.75,0,L);q.rotation.z=-k*.72}part(well,new T.CylinderGeometry(.17,.17,7.5,10).rotateX(PI/2),wood,0,wh+4.72,0,L);for(const z of [-2.95,2.95])for(const k of [-1,1]){const q=part(well,new T.BoxGeometry(.2,1.9,.2),wood,k*.7,wh+3.25,z,L);q.rotation.z=k*.85}part(well,new T.CylinderGeometry(.16,.16,6.2,10).rotateX(PI/2),wood,0,wh+2.5,0,L);part(well,new T.CylinderGeometry(.27,.27,1.4,12).rotateX(PI/2),toonM('#cfa96a'),0,wh+2.5,0,L)}
 part(well,new T.CircleGeometry(2.7,24).rotateX(-PI/2),dark,0,.02,0,null);part(well,new T.BoxGeometry(2.3,.22,.95),stone2,3.9,wh-.86,0,L);for(const s of [-1,1])part(well,new T.BoxGeometry(2.3,.34,.2),stone,3.9,wh-.68,s*.46,L);well.add(wat);
 for(let i=0;i<18;i++){const a=i/18*TAU;solid(WELL.x+Math.cos(a)*2.9,WELL.z+Math.sin(a)*2.9,.62,12,.1)}}
const plug=grp(WELL.x+4.6,WELL.z,wy+.2);cr(plug,6,.3,.9,iceS);cr(plug,1,0,1.15,iceS);
const raft=new T.Group;for(let i=0;i<5;i++)part(raft,new T.CylinderGeometry(.24,.24,3.6-Math.abs(i-2)*.35,9).rotateX(PI/2),wood,(i-2)*.5,0,0,L);for(const s of [-1,1])part(raft,new T.BoxGeometry(2.6,.12,.24),dark,0,.24,s*1.1,null);well.add(raft);
/* 빛 거울 유적 */
const sy=gH(SUND.x,SUND.z),beamY=sy+1.7;
{const f=part(scene,new T.CylinderGeometry(.8,.95,.35,10),stone2,LAMP.x,sy+.12,LAMP.z,L);part(scene,new T.CylinderGeometry(.3,.4,1.1,8),stone,LAMP.x,sy+.8,LAMP.z,L);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])part(scene,new T.CylinderGeometry(.05,.05,.8,6),copper,LAMP.x+a*.33,sy+1.7,LAMP.z+b*.33,null);part(scene,new T.ConeGeometry(.72,.5,4).rotateY(PI/4),copper,LAMP.x,sy+2.35,LAMP.z,L);solid(LAMP.x,LAMP.z,.5,2.6)}
const core=new T.Mesh(new T.OctahedronGeometry(.24),new T.MeshBasicMaterial({color:'#5a4a3c'}));core.position.set(LAMP.x,beamY,LAMP.z);scene.add(core);
const magN=toonM('#c8402f'),magS=toonM('#3a6fb8'),frostM=toonM('#eef6fb',{side:T.DoubleSide}),silver=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 u;varying vec3 n,v;void main(){vec3 r=reflect(-normalize(v),normalize(n));float h=smoothstep(-.35,.55,r.y),s=smoothstep(.05,.0,abs(fract(u.x*1.1+u.y*.9+r.x*.6)-.5)-.07);vec3 c=mix(vec3(.22,.36,.26),vec3(.62,.80,.95),h);gl_FragColor=vec4(pow(mix(c,vec3(1.),s*.55),vec3(1./2.2)),1.);}'}),frG=(()=>{const g=new T.CircleGeometry(.85,40,0,TAU),q=new T.BufferGeometry(),p=[],R=(i)=>.80+.055*Math.sin(i*5.3)+.03*Math.sin(i*2.1);for(let i=0;i<40;i++){const a=i/40*TAU,b=(i+1)/40*TAU;for(const z of [.035,-.035])p.push(0,0,z,Math.cos(a)*R(i),Math.sin(a)*R(i),z,Math.cos(b)*R((i+1)%40),Math.sin(b)*R((i+1)%40),z)}q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.computeVertexNormals();return q})(),flakeM=toonM('#ffffff');
const mirs=MIR.map(m=>{part(scene,new T.CylinderGeometry(.62,.85,.4,8),stone2,m.x,sy+.14,m.z,L);part(scene,new T.CylinderGeometry(.24,.34,.55,8),stone,m.x,sy+.55,m.z,L);const g=grp(m.x,m.z,beamY);part(g,new T.TorusGeometry(.92,.1,8,30),copper,0,0,0,L);part(g,new T.ConeGeometry(.12,.35,6),copper,0,1.12,0,null);for(let k=0;k<4;k++)part(scene,new T.TorusGeometry(.33,.055,7,20).rotateX(PI/2),copper,m.x,sy+.42+k*.11,m.z,null);for(const s of [-1,1])part(scene,new T.BoxGeometry(.22,.46,.34),s<0?magN:magS,m.x+s*.56,sy+.58,m.z,L);for(const s of [-1,1])part(g,sph(.15),copper,s*1,0,0,null);g.add(new T.Mesh(new T.CircleGeometry(.86,32),silver));const i=new T.Group;g.add(i);i.add(new T.Mesh(frG,frostM));for(let k=0;k<9;k++){const a=k/9*TAU+.4,c=new T.Mesh(cryG,flakeM);c.position.set(Math.cos(a)*.82,Math.sin(a)*.82,0);c.rotation.z=a-PI/2+PI;c.scale.set(.42,.34+.12*(k%3),.42);i.add(c)}solid(m.x,m.z,.45,3);return {g,i,a:0,k:0}});
const bG=new T.CylinderGeometry(.07,.07,1,8,1,true).rotateX(PI/2).translate(0,0,.5),bG2=new T.CylinderGeometry(.24,.24,1,10,1,true).rotateX(PI/2).translate(0,0,.5),bM=new T.MeshBasicMaterial({color:'#fff6cf'}),bM2=glow('#ffb84a');bM2.opacity=.4;const segs=Array.from({length:9},()=>{const g=new T.Group;g.add(new T.Mesh(bG,bM),new T.Mesh(bG2,bM2));g.visible=false;scene.add(g);return g});
const slab=grp(SEALS[4].x,SEALS[4].z);for(let i=0;i<9;i++){const a=i/9*TAU,q=part(slab,new T.BoxGeometry(1.32,2.9,.38),i%2?stone:stone2,Math.cos(a)*2.05,1.4+(i%3)*.12,Math.sin(a)*2.05,L);q.rotation.y=-a+PI/2;if(i%4===0)part(slab,sph(.3,1.6,.6,1,10),moss,Math.cos(a)*2.05,2.95,Math.sin(a)*2.05,null)}
{const y=sy;for(const [a,b] of [[-.9,-.9],[4.9,-.9],[4.9,4.6]]){part(scene,new T.CylinderGeometry(.42,.5,2.6,9),stone,SUND.x+(a-2)*5,y+1.2,SUND.z+(b-2)*5,L);part(scene,new T.BoxGeometry(1.3,.3,1.3),stone2,SUND.x+(a-2)*5,y+2.6,SUND.z+(b-2)*5,L);solid(SUND.x+(a-2)*5,SUND.z+(b-2)*5,.6,3)}}
/* 돌거인 */
const gi=grp(GIANT.x,GIANT.z);gi.rotation.y=-PI/2;const gm=toonM('#978e84'),gb=new T.Group;gi.add(gb); // 앞은 +z
const lump=(r,sx,sy,sz,sd)=>{const g=new T.IcosahedronGeometry(r,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*3.1+sd)+.06*Math.sin(y*4+sd*2)+.05*Math.sin(z*3.7-sd);p.setXYZ(i,x*k*sx,y*k*sy,z*k*sz)}g.computeVertexNormals();return g};
const GM=MD.giant,gs=toonM('#e2dad4',{map:TX.giant},{},toonP),GL=line(.045);part(gb,GM.body,gs,0,0,0,GL);const gh=new T.Group;gh.position.set(0,3.9,.4);gb.add(gh);part(gh,GM.head,gs,0,-3.9,-.4,GL);
part(gb,kit(GM,'',{trunk:'#9a6a3e'}),kitM,0,0,0,GL);{const all=kit(GM,'',{moss:'#86a821',leaf:'#7fa51f'});part(gb,all,kitM,0,0,0,line(.03))}
const eyC=new T.MeshBasicMaterial({color:'#3a3230'}),eys=[-1,1].map(s=>part(gh,sph(.20,1.05,1.25,.35,14),eyC,s*.60+.03,.40,1.26,null));
const arms=[-1,1].map(s=>{const a=new T.Group;a.position.set(s*1.95,3.9,-.45);gb.add(a);part(a,s<0?GM.armR:GM.armL,gs,0,0,0,GL);return a});
const heart=new T.Mesh(new T.OctahedronGeometry(.42).scale(.85,1.2,.6),iceMat(1,[.2,.18,.1],[.4,.36,.2],0)),heartOn=iceMat(1,[.6,.4,.05],[1.8,1.4,.4],.5),heartOff=heart.material;heart.scale.setScalar(1.15);heart.position.set(0,3.15,1.12);gb.add(heart);
const plM=TH.map(()=>toonM('#5a5157')),plates=PLT.map((p,i)=>{const g=new T.Group;g.position.set(p.x-GIANT.x,0,p.z-GIANT.z).applyAxisAngle(new V3(0,1,0),PI/2);g.position.y=[3.3,3.3,3.2][i];g.rotation.y=Math.atan2(g.position.x,g.position.z);gb.add(g);const d=.16+.17*i;part(g,lump(1.02,1,1.05,d,i+6),plM[i],0,0,.02,L);for(let k=0;k<=i;k++)part(g,sph(.09,1,1,.6,8),copper,(k-i/2)*.34,.72,d*.95,null);return {g,k:1}});
solid(GIANT.x+.6,GIANT.z,2.7,7,5.4);for(const s of [-1,1]){solid(GIANT.x-1.9,GIANT.z+s*1.2,1.2,3.4,1.2);solid(GIANT.x-.4,GIANT.z+s*1.9,1.1,3.6,2)}

/* ───── 움직임 ───── */
let lv=0,sl=0,wk=0,tr='',lp=0,sc=-1;const col=new T.Color,HOT=[[0,0,0],[.55,.1,0],[1.05,.36,.02],[1.5,1,.45]];
export function puzTick(dt,time,W){const P=W.P,k=clamp(dt*3);
 shell.visible=!!P.shell;FIRES.forEach((f,i)=>{const w=P.wood[i];iceW[i].visible=w>1;wetW[i].visible=w===1&&!(W.fire[i]>0);if(w===1&&Math.random()<dt*2.5)pt(f.x+rr(-.35,.35),gH(f.x,f.z)+rr(.5,.9),f.z+rr(-.35,.35),0,-.2,0,.08,.6,[.2,.55,1.1],{g:5})});
 pudI.visible=P.leak>0;
 // 우물
 lv=lerp(lv,P.well,clamp(dt*2.5));const wl=lv*(wh-.12);wat.visible=lv>.015;wat.position.y=wl;raft.position.y=Math.max(.24,wl+.08)+Math.sin(time*1.7)*.03*(lv>.05?1:0);raft.rotation.z=lv>.05?Math.sin(time*1.1)*.02:0;const s=seals[3],y=wb+raft.position.y+.2;s.g.position.y=y;s.y=y;s.b.position.y=Math.max(y,wy-1);
 plug.visible=P.plug>0;if(P.plug>0&&P.plug<7)plug.scale.setScalar(.4+P.plug/12);else plug.scale.setScalar(1);if(lv>=SP-.02&&!P.up&&!(P.plug>0))for(let i=0;i<2;i++)pt(WELL.x+5.05,wy+.38,WELL.z+rr(-.3,.3),rr(1,1.8),rr(0,.4),rr(-.15,.15),rr(.14,.3),.7,[.2,.65,1.2],{g:9});
 // 빛
 lp=lerp(lp,P.lamp,k);core.material.color.setRGB(.3+lp*1.6,.24+lp*1.2,.2+lp*.5);core.rotation.y=time;if(P.lamp&&Math.random()<dt*14)flame(LAMP.x,beamY-.15,LAMP.z,.1,.35);
 mirs.forEach((m,i)=>{const t=-P.ang[i]*PI/4;let d=(t-m.a)%PI;if(d>PI/2)d-=PI;if(d<-PI/2)d+=PI;m.a+=d*clamp(dt*9);m.g.rotation.y=m.a;m.k=lerp(m.k,P.mir[i],clamp(dt*8));const f=1-m.k;m.i.visible=f>.03;m.i.scale.set(f,f,1)});
 const key=P.lamp+P.mir.join('')+P.ang.join('');if(key!==tr){tr=key;const T0=P.lamp?trace(P):{pts:[]},p=T0.pts;sc=T0.scat??-1;segs.forEach((g,i)=>{g.visible=i<p.length-1;if(!g.visible)return;const w=q=>new V3(SUND.x+(q[0]-2)*5,beamY,SUND.z+(q[1]-2)*5),a=w(p[i]),b=w(p[i+1]);g.position.copy(a);g.lookAt(b);g.scale.set(1,1,a.distanceTo(b))})}bM2.opacity=.32+.08*Math.sin(time*5);if(sc>=0&&!P.sun){const m=MIR[sc],a=rr(0,TAU),b=rr(-.6,1);if(Math.random()<dt*40)pt(m.x,beamY,m.z,Math.cos(a)*2.6,b*2.2,Math.sin(a)*2.6,rr(.10,.24),.5,[1.5,1.25,.7],{a:.8})}
 sl=lerp(sl,P.sun?-3.6:0,clamp(dt*.9));slab.position.y=gH(slab.position.x,slab.position.z)+sl;
 // 돌거인
 wk=lerp(wk,P.wake,clamp(dt*1.4));gb.position.y=wk*.25+Math.sin(time*(P.wake?2:1))*.03;gh.rotation.x=lerp(0,-.16,wk);arms.forEach((a,i)=>{a.rotation.x=-wk*.75;a.rotation.z=(i?1:-1)*wk*.30});eys.forEach(e=>{e.visible=wk>.05;e.scale.setScalar(Math.max(.01,wk))});eyC.color.setRGB(.23+wk*1.3,.2+wk*1.1,.19+wk*.3);heart.material=P.wake?heartOn:heartOff;
 plates.forEach((p,i)=>{if(p.k&&!P.plate[i]){const v=p.g.getWorldPosition(new V3);shards(v.x,v.y,v.z,46,6,[.6,.52,.45]);mist(v.x,v.y,v.z,10,.8,.3)}p.k=P.plate[i];p.g.visible=!!P.plate[i];const h=P.heat[i],n=Math.floor(h),f=h-n,a=HOT[n],b=HOT[Math.min(3,n+1)];plM[i].emissive.setRGB(lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f));if(h>.2&&Math.random()<dt*h*5){const v=p.g.getWorldPosition(new V3);pt(v.x+rr(-.5,.5),v.y+rr(-.3,.6),v.z+rr(-.5,.5),0,rr(.6,1.4),0,rr(.05,.12),.7,[1.5,.6,.1])}})}
/* 막힌 봉인석에 다가가면 밀어낸다 */
export function blockP(W,m){const P=W.P;if(P.nest!==2){const d=hyp(m.x-NEST.x,m.z-NEST.z);if(d<2.5&&d>.01){m.x=NEST.x+(m.x-NEST.x)/d*2.5;m.z=NEST.z+(m.z-NEST.z)/d*2.5}}if(Math.abs(m.x-FALL.x)<3.5&&m.y<LIP.y-8){if(!(P.fall>0)&&m.z>-26&&m.z<-24.5)m.z=-26;else if(P.iw&&m.z>-24&&m.z<-21.8)m.z=-24}for(const [i,r] of [[2,2.5],[4,2.7]])if(!openS(W,i)){const s=SEALS[i],d=hyp(m.x-s.x,m.z-s.z);if(d<r&&d>.01){m.x=s.x+(m.x-s.x)/d*r;m.z=s.z+(m.z-s.z)/d*r}}const d=hyp(m.x-WELL.x,m.z-WELL.z);if(d<2.6){m.x=WELL.x+5;m.z=WELL.z+3}}
