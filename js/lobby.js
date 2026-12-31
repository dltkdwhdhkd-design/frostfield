// 학생 쪽 수업 방: 선생님이 연 방에 들어가 모둠을 고르고 시작을 기다린다.
// 놀이가 시작된 뒤에도 선생님과 연결을 이어 두어, 방장이 나가면 새 방장을 안내받는다.
import {$,EL,power,touch,VER,update} from './base.js';
import {Net,hub} from './net.js';
import {ZN} from './zones.js';
import {josa} from './settings.js';
const rid=()=>Math.random().toString(36).slice(2,10),mem={get(k){try{return sessionStorage.getItem(k)}catch{}},set(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};
export const sid=()=>{let s=mem.get('ff-sid');if(!s)mem.set('ff-sid',s=rid());return s};
export const saved=()=>{try{return JSON.parse(mem.get('ff-class'))}catch{}};
addEventListener('pagehide',()=>lob?.close());
/* 탭을 복제하면 두 창이 같은 학생이 되어 서로를 밀어낸다. 먼저 쓰는 창이 이름표를 잡고 있고, 나중 창은 새 이름표를 받는다 */
let tag='',letGo=null,dup=false;
export async function claim(id=sid()){if(tag===id||!navigator.locks)return true;for(let i=0;i<4;i++){const ok=await new Promise(r=>navigator.locks.request('ff-'+id,{ifAvailable:true},l=>{if(!l)return r(false);letGo?.();tag=id;r(true);return new Promise(k=>letGo=k)}).catch(()=>r(true)));if(ok)return true;await wait(250)}return false}
export async function another(){dup=true;mem.set('ff-class',null);mem.set('ff-sid',null);return claim()}
/* 창을 닫았다가 다시 온 학생: 세 시간 안에 있던 수업 방을 이 기기에 적어 두고, 첫 화면에 돌아가기 단추를 보여 준다 */
let kp=null;const keep=o=>{kp=o&&JSON.stringify(o);mem.set('ff-class',kp);try{o?localStorage.setItem('ff-last',JSON.stringify({...o,s:sid(),t:Date.now()})):localStorage.removeItem('ff-last')}catch{}};
export const last=()=>{try{const o=JSON.parse(localStorage.getItem('ff-last'));return o&&/^\d{4}$/.test(o.c)&&Date.now()-o.t<108e5?o:null}catch{return null}};
export const comeBack=o=>mem.set('ff-sid',String(o.s)),dropLast=()=>{try{localStorage.removeItem('ff-last')}catch{}};
/* 있던 모둠: 선생님 화면이 이 학생을 잊었을 때만 쓰인다 */
export const seat=c=>{const o=dup?null:saved()||last();return o&&o.c===c&&o.g?{g:o.g,h:o.h||0}:{}};
export const remember=()=>{if(kp)mem.set('ff-class',kp)};
export const forget=()=>mem.set('ff-class',null); // 들어가지 못하면 다음번에는 첫 화면부터
let lob=null,api=null,my=null,code='',L=null,me=-1,cur=null,host=0,gone=false;
const wait=t=>new Promise(r=>setTimeout(r,t)),stat=t=>$('lbs').textContent=t;
const mine=()=>L?.m.find(q=>q[0]===me),hook=n=>n.on={msg:(l,m)=>got(m),join(){},leave(){},lost:again,note(){}};
export function enter(a,net,c,hello,m){api=a;lob=net;code=c;my=hello;gone=false;keep({c,n:hello.n,e:hello.e});hook(net);hub.tx=(c,s)=>lob?.tell(['hx',c,s]);hub.back=(to,c,s)=>lob?.tell(['hy',to,c,s]);hub.fast=()=>lob?.via==='직접';$('title').style.display='none';$('lobby').hidden=false;apply(m[1]);pf();lob.tell(['in']);if((m[1].v|0)>VER)update()}
let rdy=-1;const pf=()=>lob?.tell(['pf',power()-(touch?250:0)+(rdy>=0?1000:0),rdy]);export const prepared=z=>{rdy=z;pf()},heavy=ms=>lob?.busy(ms);
setInterval(()=>{if(lob&&!gone&&!document.hidden)pf()},9000); // 방장은 빠른 기기가 맡는다
export const inClass=()=>!!lob||!!L&&!gone;
async function again(){if(gone)return;stat('선생님 화면과 연결이 끊겨 다시 잇는 중입니다.');while(!gone){await wait(2500);const n=new Net;hook(n);try{const m=await n.join(code,{...my,g:mine()?.[3]||0,h:mine()?.[5]||0,cur,host});if(m[0]!=='class'){n.close();continue}lob=n;apply(m[1]);pf();n.tell(['in']);if(cur&&api.via())n.tell(['st',api.via()]);return}catch{}}}
function got(m){const k=m[0];if(k==='hx')return hub.toHost(m[1],m[2],m[3]);if(k==='hy')return hub.toGuest(m[1],m[2]);if(k==='gone')return hub.gone(m[1]);if(k==='lb')apply(m[1]);if(k==='go')go(m[1]);if(k==='re'&&api.re(m[1]))lob.tell(['st',api.via()]);if(k==='no'){stat(m[1]);api.say(m[1])}if(k==='home'){gone=true;lob.close();location.reload()}if(k==='kick'){gone=true;keep(null);mem.set('ff-sid',null);mem.set('ff-rl',null);lob?.close();location.href=location.pathname}}
async function go(o){if(o.code===cur&&!o.again)return;cur=o.code;host=o.host?1:0;if(lob)lob.born=performance.now();$('lobby').hidden=true;const c=cur,ok=await api.party(o);if(c!==cur)return;if(ok){if(host)lob.tell(['ready',c]);lob.tell(['st',api.via()])}else if(ok===false)partyLost()}
/* 같이 놀던 방이 끊겼다: 선생님 화면에 새 방장을 물어본다 */
let askT=0;export function partyLost(){clearInterval(askT);const c=cur;cur=null;lob?.tell(['lost',c]);askT=setInterval(()=>{if(cur||gone)return clearInterval(askT);lob?.tell(['lost',c])},4000)}
function apply(o){if(o.i!=null)me=o.i;L={...o,i:undefined};const q=mine();if(q){my.e=q[2];keep({c:code,n:my.n,e:q[2],g:q[3],h:q[5]||0});api.el(q[2])}api.hold(!!o.h);if(o.z!=null&&!o.s)api.prep(o.z);if(!$('lobby').hidden)draw();if(!$('helpw').hidden)helpDraw()}
/* 다른 모둠 돕기 */
export const helping=()=>mine()?.[5]||0,canHelp=won=>!!L?.s&&!!lob&&(helping()>0||won&&L.n>1);
export function openHelp(){if(helping())return lob?.tell(['help',0]);$('helpw').hidden=false;document.exitPointerLock?.();helpDraw()}
export const closeHelp=()=>{if($('helpw').hidden)return;$('helpw').hidden=true;api?.back()};
function helpDraw(){const g=mine()?.[3],box=$('hpg');box.textContent='';let n=0;for(let i=1;i<=L.n;i++){const u=L.m.filter(p=>p[3]===i&&p[4]);if(i===g||!u.length)continue;n++;const cnt=L.m.filter(p=>(p[5]||p[3])===i||p[3]===i).length,p=L.p?.[i],b=document.createElement('button'),h=document.createElement('b'),s=document.createElement('small'),w=document.createElement('small');h.textContent=`${i}모둠`;s.textContent=!p?'들어가는 중':p[2]===2?`${josa(ZN[p[0]].n,'을','를')} 끝냈습니다`:p[2]===1?`${ZN[p[0]].n}, 대왕 젤리와 싸우는 중`:`${ZN[p[0]].n}, 봉인석 ${p[1]} / ${ZN[p[0]].need}`;w.textContent=u.map(q=>q[1]).join(', ');b.append(h,s,w);b.disabled=cnt>=6||!p;api.tap(b,()=>{closeHelp();lob?.tell(['help',i])});box.append(b)}$('hpt').textContent=n?'도와줄 모둠을 누르세요. 언제든 우리 모둠으로 돌아올 수 있습니다.':'지금 놀이 중인 다른 모둠이 없습니다.'}
export const newEl=e=>lob?.tell(['le',e]);
function draw(){const q=mine(),g=q?.[3]||0;$('lbc').textContent=code;const box=$('lbg');box.textContent='';
 for(let i=1;i<=L.n;i++){const u=L.m.filter(p=>(p[5]||p[3])===i),b=document.createElement('button');b.className=i===g?'on':'';b.disabled=i!==g&&(u.filter(p=>p[4]).length>=4||!!L.k&&g>0);b.setAttribute('aria-pressed',i===g);const h=document.createElement('b');h.textContent=`${i}모둠`;const n=document.createElement('small');n.textContent=`${u.filter(p=>p[4]).length} / 4`;b.append(h,n);for(const p of u){const s=document.createElement('span');s.textContent=p[1];s.style.setProperty('--c',EL[p[2]].c);if(p[0]===me)s.className='me';if(!p[4])s.style.opacity=.45;b.append(s)}b.onclick=()=>{api.full();if(i!==g)lob.tell(['g',i])};box.append(b)}
 const used=g?L.m.filter(p=>p[3]===g&&!p[5]&&p[0]!==me).map(p=>p[2]):[];$('lbe').innerHTML=EL.map((e,i)=>`<button data-e="${i}" style="--c:${e.c}" aria-pressed="${q?.[2]===i}" ${used.includes(i)?'disabled':''}>${e.n}</button>`).join('');$('lbe').querySelectorAll('button').forEach(b=>b.onclick=()=>{api.full();lob.tell(['le',+b.dataset.e])});
 stat(!g?'들어갈 모둠을 누르세요.':L.s?'모둠 놀이에 들어가는 중입니다.':L.k?`선생님이 모둠을 정했습니다. ${g}모둠입니다. 마법을 고르고 기다리세요.`:'선생님이 시작을 누르면 모둠이 함께 들어갑니다.')}
