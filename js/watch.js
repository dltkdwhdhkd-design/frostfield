// 교사용 중계 화면: 여러 방을 참가하지 않고 지켜본다. ?teacher 로 연다
import {$,hyp,EL,rr,params} from './base.js';
import {GATE,ARENA,CAMP,LOOK} from './world.js';
import {ZN} from './zones.js';
import {josa} from './settings.js';
import {Net} from './net.js';
import {A,mute,audio} from './audio.js';
import {startClass,setHold,held,running,show,lateNames,retryLate} from './class.js';
const TVID='tv'+Math.random().toString(36).slice(2,9),rooms=[];let act=null,api=null,turnOn=false,turnT=0,uiT=0;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const mmss=t=>`${t/60|0}분 ${String(t%60).padStart(2,'0')}초`,cnt=r=>r.w?r.w[1].reduce((a,b)=>a+b,0):0;
const store=()=>{try{sessionStorage.setItem('ff-rooms',rooms.filter(r=>!r.g).map(r=>r.code).join(','))}catch{}};
const zn=r=>ZN[r.w?.[9]|0],where=(x,z)=>{const Z=api.Z();for(const s of Z.SEALS)if(hyp(s.x-x,s.z-z)<22)return s.n;if(hyp(x-ARENA.x,z-ARENA.z)<24)return '관문 너머';if(hyp(x-GATE.x,z-GATE.z)<14)return '관문 앞';if(hyp(x-CAMP.x,z-CAMP.z)<18)return '야영지';if(!Z.i&&hyp(x-LOOK.x,z-LOOK.z)<8)return '전망대';return ['들판','협곡','고원','얼음 바다'][Z.i]};
/* 방에서 온 소식. 보고 있는 방만 3D로 넘기고, 나머지는 요약만 남긴다 */
function got(r,m){r.seen=performance.now();const k=m[0];if(k==='w'){const n=m[1].reduce((a,b)=>a+b,0);if(r.n==null||n!==r.n||r.w&&(r.w[9]|0)!==(m[9]|0)||m[6]<r.w?.[6]-5)r.at=n?m[6]:0;r.n=n;r.w=m}
 if(k==='pl')r.pl=m[1];if(k==='s'){r.s=m;r.boss=m[2].find(f=>f[1]===2||f[1]===8||f[1]>11)}if(k==='end'){r.end=true;r.st='end';r.net?.close()}
 if(r===act)api.msg(m);if(k==='pl'||k==='end')draw()}
async function connect(r){if(r.busy&&!r.g||r.gone)return;clearTimeout(r.try);r.busy=true;const code=r.code;r.end=false;r.st='wait';draw();const n=r.net=new Net;n.on={msg:(l,m)=>r.net===n&&got(r,m),hi(m){if(r.net!==n)return;r.pl=m[3];got(r,m[4]);if(r===act)api.msg(['pl',m[3]])},leave(){},lost(){if(r.gone||r.end||r.net!==n||r.code!==code)return;r.st='lost';if(r===act)api.off();draw();r.try=setTimeout(()=>connect(r),2500)}};
 try{const m=await n.join(code,{sid:TVID},'watch');if(r.gone||r.net!==n){n.close();return}r.busy=false;r.fail=0;r.st='on';r.pl=m[3];r.n=null;got(r,m[4]);if(!act||act.st!=='on'||act===r)select(r)}
 catch(e){if(r.gone||r.net!==n)return;r.busy=false;r.st='no';r.err=e.message;r.fail=(r.fail||0)+1;if(r.g?r.fail<20:r.was&&r.fail<4)r.try=setTimeout(()=>connect(r),4000)}
 if(r.st==='on')r.was=true;draw()}
function add(text){const L=(text.match(/\d{4}/g)||[]);if(!L.length)return tell('네 자리 방 번호를 적어 주세요.');tell('');for(const c of L)if(!rooms.some(r=>r.code===c)){if(rooms.length>=12){tell('한 화면에서 열두 방까지 볼 수 있습니다.');break}const r={code:c,st:'wait'};rooms.push(r);connect(r)}store();draw()}
function remove(r){r.gone=true;clearTimeout(r.try);r.net?.close();rooms.splice(rooms.indexOf(r),1);if(act===r){act=null;api.off();const n=rooms.find(q=>q.st==='on');if(n)select(n)}store();draw()}
/* 수업 방의 모둠 */
const byG=g=>rooms.find(r=>r.g===g),cls={room(g,code){let r=byG(g);if(!r){r={g,label:`${g}모둠`};rooms.push(r);rooms.sort((a,b)=>(a.g||99)-(b.g||99))}else{const n=r.net;r.net=null;n?.close()}r.code=code;r.fail=0;connect(r)},expect(g){const r=byG(g);if(r){r.st='wait';draw()}},alive(g){const r=byG(g);return !!r&&r.st==='on'&&performance.now()-r.seen<4500},last:g=>byG(g)?.w||null,gone(g){const r=byG(g);if(r)remove(r)},clear(){for(const r of [...rooms])if(r.g)remove(r)},redraw:()=>draw()};
function select(r){act=r;turnT=0;if(r.st==='on')api.on(r);else api.off();draw()}
const tell=t=>$('tverr').textContent=t;
const status=r=>{if(r.g&&r.st!=='on')return [r.w?'방장을 바꾸는 중입니다.':'모둠이 들어가는 중입니다.',r.w?'bad':''];if(r.st==='wait')return ['연결하는 중입니다. 최대 15초쯤 걸립니다.',''];if(r.st==='no')return [r.err,'bad'];if(r.st==='lost')return ['연결이 끊겨 다시 잇는 중입니다.','bad'];if(r.st==='end')return ['방장이 방을 닫았습니다.','bad'];const w=r.w,b=r.boss;if(!w)return ['',''];if(w[5]===2)return [`${josa(zn(r).n,'을','를')} 끝냈습니다. ${mmss(w[6])}`,'good'];if(b){const s=(b[10]|0)>>5&3;return [`대왕 젤리 ${s||1}단계, 체력 ${b[6]}%`,'hot']}if(w[5]===1)return ['관문이 열렸습니다.','hot'];const q=w[6]-(r.at||0);return q>=300?[`${q/60|0}분째 새 봉인석이 없습니다.`,'bad']:[`관문까지 ${Math.max(0,zn(r).need-cnt(r))}개`,'']};
function draw(){const box=$('tvl');box.textContent='';$('tve').hidden=rooms.length>0;{const L=lateNames(),e=$('tvw');e.hidden=$('tvre').hidden=!L.length;e.textContent=L.length?`아직 모둠에 못 들어간 학생 ${L.length}명: ${L.join(', ')}`:''}$('tvhold').hidden=!running();$('tvhold').textContent=held()?'이어서 하기':'모두 잠깐 멈추기';$('tvhold').setAttribute('aria-pressed',held());
 for(const r of rooms){const on=r===act,c=el('div','rm'+(on?' on':'')),b=el('button','rh');b.append(el('b','',r.label||r.code),el('span','',r.st==='on'&&r.w?mmss(r.w[6]):''));b.setAttribute('aria-pressed',on);b.onclick=()=>{select(r);b.blur()};c.append(b);
  const x=el('button','rx','빼기');x.setAttribute('aria-label',`${r.code} 방 빼기`);x.onclick=()=>remove(r);if(!r.g)c.append(x);
  if(r.w&&(r.st==='on'||r.st==='lost')){const d=el('div','dots');r.w[1].forEach((v,i)=>{const q=el('i',v?'d':'');q.title=zn(r).seals[i];d.append(q)});d.append(el('span','',`${zn(r).n} ${cnt(r)} / ${zn(r).seals.length}`));c.append(d)}
  const [t,k]=status(r);if(t)c.append(el('p',k,t));if(!r.g&&['no','end'].includes(r.st)){const q=el('button','rt','다시 연결');q.onclick=()=>{r.fail=0;connect(r)};c.append(q)}
  if(r.st==='on'){const u=el('div','who');for(const [pid,n,e] of r.pl||[]){const s=r.s?.[1].find(q=>q[0]===pid),w=el(on?'div':'span','');const nm=el('b','',n);nm.style.color=EL[e]?.c;w.append(nm);if(on&&s)w.append(el('small','',s[5]&2?'쓰러짐':where(s[1],s[3])));u.append(w)}c.append(u)}
  box.append(c)}
 $('tvturn').disabled=rooms.filter(r=>r.st==='on').length<2;$('tvturn').setAttribute('aria-pressed',turnOn);tabs()}
/* 아래쪽 단추: 자동, 학생 이름, 지도 */
function tabs(){const box=$('tvt');box.textContent='';const live=act?.st==='on',v=api.view();const B=(t,on,f,c)=>{const b=el('button',on?'on':'',t);if(c)b.style.setProperty('--c',c);b.onclick=()=>{f();b.blur();tabs()};box.append(b)};
 if(live){B('자동',v==='auto',()=>api.look('auto'));for(const [pid,n,e] of act.pl||[])B(n,v===pid,()=>api.look(pid),EL[e]?.c);B('지도',api.mapOpen(),()=>api.map())}
 B(A.mute?'소리 켜기':'소리 끄기',false,()=>{audio();mute()});B('단추 숨기기',false,()=>clean(true));cap()}
const cap=()=>{const p=api.who();$('tvc').textContent=act?.st==='on'?`${act.label||act.code+'번 방'}${p?' · '+p:''}`:''};
function clean(v){document.body.classList.toggle('clean',v);api.shift(v?0:$('tv').offsetWidth);$('tvs').hidden=!v}
export function watchTick(dt){if(!$('cls').hidden)return;if((uiT-=dt)<=0){uiT=1;if(!document.querySelector('#tvl button:active,#tvt button:active,#tvl button:focus-visible,#tvt button:focus-visible'))draw()}cap();if(!turnOn)return;const L=rooms.filter(r=>r.st==='on');if(L.length>1&&(turnT+=dt)>20){select(L[(L.indexOf(act)+1)%L.length])}}
export function startWatch(a){api=a;if(!A.mute)mute();$('tv').hidden=$('tvb').hidden=false;$('tvf').onsubmit=e=>{e.preventDefault();add($('tvi').value);$('tvi').value=''};$('tvturn').onclick=e=>{turnOn=!turnOn;turnT=0;e.target.blur();draw()};$('tvs').onclick=()=>clean(false);$('tvre').onclick=e=>{retryLate();e.target.blur()};$('tvcls').onclick=()=>show(true);$('tvhold').onclick=()=>{setHold(!held());draw()};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat||!$('cls').hidden)return;const c=e.code,on=rooms.filter(r=>r.st==='on');if(c==='Tab'&&!act)return;if(c==='KeyH')clean(!document.body.classList.contains('clean'));if(c==='KeyM'||c==='Tab'&&document.body.classList.contains('clean')){e.preventDefault();if(act)api.map()}if(c==='Digit0')api.look('auto');if(/Digit[1-4]/.test(c)&&act?.pl?.[c[5]-1])api.look(act.pl[c[5]-1][0]);if((c==='ArrowDown'||c==='ArrowUp')&&on.length){e.preventDefault();select(on[(on.indexOf(act)+(c==='ArrowDown'?1:on.length-1)+on.length)%on.length])}tabs()});
 addEventListener('resize',()=>clean(document.body.classList.contains('clean')));addEventListener('pagehide',()=>rooms.forEach(r=>r.net?.close()));clean(false);let s=params.get('rooms')||'';try{s+=','+(sessionStorage.getItem('ff-rooms')||'')}catch{}if(/\d{4}/.test(s))add(s);draw();startClass(cls)}
export const roomsNow=()=>rooms;
