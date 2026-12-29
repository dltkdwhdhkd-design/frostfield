// 지도: 양피지 위에 지형을 그리고, 찾은 것과 전송석을 표시한다
import {$,clamp,hyp,EL} from './base.js';
import {gH,EDGE,WL,GATE,CAMP,LOOK,roadX} from './world.js';
import {LOOKS} from './actors.js';
import {ZN} from './zones.js';
for(const n of ['map','mural'])new Image().src=`assets/tex/${n}.webp`;
const E=EDGE+6,N=420,pc=(x,z)=>[(x+E)/(2*E)*100,(z+E)/(2*E)*100];
let drawn=-1;function paper(Z){drawn=Z.i;const paths=Z.paths,vol=Z.i===1;const c=$('mc');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,s=2*E/N;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*s-E,z=j*s-E,h=gH(x,z),a=gH(x+s,z)-h,b=gH(x,z+s)-h,r=hyp(x,z),k=(j*N+i)*4,sl=hyp(a,b)/s;let q;
  if(h<WL)q=Z.i===2?[44,36,58,235]:vol?[206,84,30,230]:[92,140,150,Math.min(210,120+(WL-h)*60)];else{const sh=clamp(.5+(a+b)/s*.55),st=clamp((sl-.55)*1.6);q=[lerp3(150,96,st),lerp3(138,70,st)-(vol?34:0),lerp3(Z.i===3?118:78,Z.i===3?92:48,st),40+110*st+60*Math.abs(sh-.5)*(sh>.5?1:.2)];if(Math.abs(h%3)<.10+sl*.10&&sl>.1&&sl<.8)q[3]+=34}
  q[3]*=clamp((EDGE+3-r)/8);d[k]=q[0];d[k+1]=q[1];d[k+2]=q[2];d[k+3]=q[3]}
 g.putImageData(im,0,0);g.lineJoin=g.lineCap='round';g.setLineDash([5,5]);g.strokeStyle='#8a5a2acc';g.lineWidth=2.4;for(const p of [Array.from({length:44},(_,i)=>{const z=112-i*5;return [roadX(z),z]}),...paths]){g.beginPath();p.forEach(([x,z],i)=>g[i?'lineTo':'moveTo']((x+E)/s,(z+E)/s));g.stroke()}}
const lerp3=(a,b,t)=>a+(b-a)*t;
const pin=(x,z,c,t='',tag='i',at='')=>{const [a,b]=pc(x,z);return `<${tag} class="p ${c}" style="left:${a}%;top:${b}%" ${at}>${t?`<s>${t}</s>`:''}</${tag}>`};
/* st: {W, me, team, marks, opened, look, tpNear, go, wear} */
export function showMap(st){const {W,me,Z}=st,{SEALS,TPS,CHESTS,MURALS,CAVES}=Z,P=W.P;if(drawn!==Z.i)paper(Z);document.querySelectorAll('#mside .lg .ch,#mside .lg .tp,#mside .lg .cv').forEach(e=>e.parentNode.hidden=!!Z.i);$('mz').textContent=`${ZN[Z.i].n} 지도`;let h='';
 SEALS.forEach((s,i)=>h+=pin(s.x,s.z,W.seal[i]?'sl on':'sl',s.n));h+=pin(GATE.x,GATE.z,W.phase?'gt on':'gt','관문');if(!Z.i)h+=pin(LOOK.x,LOOK.z,'lo','전망대');h+=pin(CAMP.x,CAMP.z,'cp','야영지');
 TPS.forEach((t,i)=>{const can=P.tp[i]&&st.tpNear>=0&&st.tpNear!==i;h+=pin(t.x,t.z,P.tp[i]?'tp on':'tp',st.tpNear===i?'여기':can?t.n+'로':'',can?'button':'i',can?`data-tp="${i}"`:'')});
 if(P.look)CHESTS.forEach((c,i)=>h+=pin(c.x,c.z,st.opened[i]?'ch on':'ch'));MURALS.forEach((m,i)=>{if(P.look||P.mur[i])h+=pin(m.x,m.z,P.mur[i]?'mu on':'mu')});if(P.look)CAVES.forEach(c=>h+=pin(c.x,c.z,'cv'));
 for(const m of st.marks)h+=pin(m.x,m.z,'mk');for(const p of st.team)h+=pin(p.x,p.z,p===me?'pl me':'pl',p===me?'':p.name,'i',`data-c="${p.el}"`);
 $('mi').innerHTML=h;$('mi').querySelectorAll('[data-c]').forEach(e=>e.style.setProperty('--c',EL[e.dataset.c].c));const m=$('mi').querySelector('.me');if(m)m.style.setProperty('--a',`${-st.yaw}rad`);
 $('mi').querySelectorAll('[data-tp]').forEach(b=>st.tap(b,()=>st.go(+b.dataset.tp)));
 const n=MURALS.length;if(Z.mural.toDataURL)Z.url??=Z.mural.toDataURL('image/webp',.8);$('mw').innerHTML=MURALS.map((_,i)=>P.mur[i]?`<i style="${Z.url?`background-image:url(${Z.url});`:''}background-size:${n*100}% 100%;background-position:${i*100/(n-1)}% 0"></i>`:'<i class="no">?</i>').join('');
 $('mt').textContent=st.note!=null?st.note:st.tpNear>=0?(P.tp.filter(q=>q).length>1?'켜진 전송석을 누르면 그곳으로 갑니다.':'다른 전송석도 깨우면 오갈 수 있습니다.'):Z.i?`봉인석 ${Z.NEED}개를 깨우면 관문이 열립니다.`:P.look?`보물 상자 ${st.opened.filter(q=>q).length} / 8`:'전망대에 오르면 상자와 벽화가 보입니다.';
 const got=LOOKS.map((c,i)=>i===0||st.opened[i-1]);$('mh').innerHTML=LOOKS.map((c,i)=>`<button data-l="${i}" ${got[i]?'':'disabled'} aria-label="${i?`색 ${i}`:'원래 색'}" class="${st.look===i?'on':''}" style="--c:${c||EL[me.el].c}">${i?'':'원래'}</button>`).join('');$('mh').querySelectorAll('button').forEach(b=>st.tap(b,()=>st.wear(+b.dataset.l)))}
