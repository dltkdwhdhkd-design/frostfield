// 선생님 쪽 수업 방: 번호 하나로 모두 들어오고, 모둠을 나누고, 한꺼번에 시작한다.
// 놀이 계산은 모둠마다 방장 학생이 맡는다. 방장이 나가면 여기서 다음 방장을 정한다.
import {$,EL,VER} from './base.js';
import {Net,hub} from './net.js';
import {ZN} from './zones.js';
const MAXG=10,S=new Map,G=Array.from({length:MAXG+1},()=>({code:null,host:null,k:0,ready:false}));
let Z0=0,net=null,code='',N=6,on=false,hold=false,lock=false,W=null,pick=null,ids=0;const now=()=>performance.now();
const mem={get(k){try{return sessionStorage.getItem(k)}catch{}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}}};
// s.h: 다른 모둠을 돕는 동안 비워 둔 자기 모둠 번호. 그 자리는 남겨 둔다
const full=g=>new Set([...seats(g),...inG(g)]).size>=6; // 돕는 사람까지 여섯 명. 도우러 나간 학생의 자리도 센다
/* 자기 모둠 자리가 먼저다. 자리가 모자라면 돕던 학생이 자기 모둠으로 돌아간다 */
const room=g=>{if(!g||!full(g))return;const h=inG(g).filter(s=>s.h).pop();if(h){tell(h,['no','모둠 자리가 모자라 우리 모둠으로 돌아왔습니다.']);help(h,0)}};
const seats=g=>[...S.values()].filter(s=>(s.h||s.g)===g),prog=g=>W?.last(g)||G[g]?.keep||null;
const inG=g=>[...S.values()].filter(s=>s.g===g),live=g=>inG(g).filter(s=>s.on),tell=(s,m)=>{if(s.on)s.link.send(JSON.stringify(m))};
const state=()=>({n:N,s:on?1:0,h:hold?1:0,k:lock?1:0,v:VER,z:Z0,p:Array.from({length:N+1},(_,g)=>{const w=g&&prog(g);return w?[w[9]|0,w[1].reduce((a,b)=>a+b,0),w[5]]:0}),m:[...S.values()].map(s=>[s.i,s.n,s.e,s.g,s.on?1:0,s.h||0])});
let pt=0;function push(){draw();if(pt)return;pt=setTimeout(()=>{pt=0;net?.all(['lb',state()])},120)}
const freeEl=(s,want)=>{if(s.h)return want;const u=s.g?seats(s.g).filter(q=>q!==s).map(q=>q.e):[];return u.includes(want)?[0,1,2,3].find(e=>!u.includes(e))??0:want};
const clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,8)||'이름 없음';
function msg(l,m){const [k,a]=m;if(k==='hello'){const id=String(a?.sid||l.id).slice(0,14);let s=S.get(id);if(out.has(id)){l.send(JSON.stringify(['class',{i:0,...state()}]));l.send(JSON.stringify(['kick']));return}
   /* 새 탭이나 다른 기기로 다시 온 학생: 끊긴 채 남아 있는 같은 이름의 자리를 그대로 이어받는다 */
   if(!s){const nm=clean(a.n),o=/^(얼음|불|물|번개)이$/.test(nm)?null:[...S.values()].find(q=>!q.on&&q.n===nm);if(o){S.delete(o.id);o.id=id;S.set(id,s=o)}}
   if(!s){if(S.size>=48)return l.send(JSON.stringify(['full','class']));s={id,i:++ids,g:0,e:Math.min(3,Math.max(0,a.e|0)),cur:null};S.set(id,s);if(a.h>0&&a.h<=MAXG&&a.g>0&&a.g<=MAXG&&seats(a.h).length<4&&!full(a.g)){s.g=a.g|0;s.h=a.h|0;N=Math.max(N,s.g,s.h)}else if(a.g>0&&a.g<=MAXG&&seats(a.g).length<4){room(a.g|0);s.g=a.g|0;if(s.g>N)N=s.g}}
   if(s.link&&s.link!==l)s.link.pid=null;s.link=l;l.pid=id;s.on=true;s.n=clean(a.n);s.cur=typeof a.cur==='string'&&a.cur.startsWith(code+'-')?a.cur:null;s.e=freeEl(s,s.e);if(s.cur&&s.g)adopt(s,a.host);l.send(JSON.stringify(['class',{i:s.i,...state()}]));return push()}
 const s=S.get(l.pid);if(!s||s.link!==l)return;
 /* 학생끼리 이어지지 않으면 여기서 건네준다 */
 if(k==='hx'){const q=G[+String(a).split('-')[1]];if(q&&q.code===a&&q.host?.on)tell(q.host,['hx',s.id,a,m[2]]);return}
 if(k==='hy'){const q=G[+String(m[2]).split('-')[1]];if(!q||q.code!==m[2]||q.host!==s)return;if(!a)return hub.toGuest(m[2],m[3]);const t=S.get(a);if(t)tell(t,['hy',m[2],m[3]]);return}
 if(k==='st'){s.via=String(a).slice(0,6);s.vc=s.cur;return draw()}
 if(k==='pf'){s.pf=+a||0;if(s.rd!==m[2]){s.rd=m[2];draw()}return}if(k==='in'&&on&&s.g)place(s);
 if(k==='help')return help(s,a|0);
 if(k==='g'){if(on&&s.cur||lock&&s.g)return;move(s,a|0)}
 if(k==='le'&&a>=0&&a<4){s.e=freeEl(s,a|0);push()}
 if(k==='ready'){const g=G[s.g];if(g.code!==a||g.host!==s)return;g.ready=true;clearTimeout(g.tm);W.room(s.g,a);for(const q of live(s.g)){q.bad=0;place(q)}}
 if(k==='lost'){const g=G[s.g];s.cur=null;if(!on||!g.code)return;if(a!==g.code)return place(s);if(W.alive(s.g)&&g.host?.on){s.bad=(s.bad||0)+1;/* 다른 친구는 잘 놀고 있으면 이 학생만 계속 다시 부른다. 방장을 바꾸면 모두 튕긴다 */if(s.bad<4||live(s.g).some(q=>q!==s&&q!==g.host&&!late(q)))return setTimeout(()=>place(s,true),Math.min(4000,600*s.bad))}else if(g.ready&&g.host&&!g.host.on&&!g.host.link?.bye&&now()-g.host.link.last<14000)return setTimeout(()=>{if(g.code===a&&!s.cur)place(s,true)},3000);if(g.ready)choose(s.g)}}
function leave(l){const s=S.get(l.pid);if(!s||s.link!==l)return;s.on=false;s.cur=null;if(l.bye)gone(s);push();/* 창을 닫은 것이면 바로, 갑자기 끊긴 것이면 마지막 소식에서 14초를 채운 뒤에 방장을 바꾼다 */if(on)setTimeout(()=>check(s.g),l.bye?1500:Math.max(1000,14000-(now()-l.last)));else setTimeout(()=>{if(!s.on&&!on){S.delete(s.id);push()}},on===false&&s.g?90000:20000)}
/* 방장이 정말 나갔는지 보고, 나갔으면 바꾼다 */
function check(g){const q=G[g];if(!on||!g||!q.code||!live(g).length)return;if(q.host?.on&&q.host.g===g)return;if(q.ready&&W.alive(g)&&q.host?.g===g)return setTimeout(()=>check(g),3000);choose(g)}
function choose(g,not=null){const q=G[g],L=live(g).sort((a,b)=>(a.h?1:0)-(b.h?1:0)||(b.pf||0)-(a.pf||0));if(!on||!L.length){q.code=q.host=null;q.ready=false;return}const old=q.host;const h=L.find(s=>s!==old&&s!==not)||L.find(s=>s!==not)||L[0];q.host=h;q.k++;q.code=`${code}-${g}-${q.k}`;q.ready=false;h.cur=q.code;h.bad=0;W.expect(g);tell(h,['go',{g,code:q.code,host:1,w:q.fresh?null:prog(g),z:Z0,help:h.h?1:0}]);q.fresh=false;clearTimeout(q.tm);q.tm=setTimeout(()=>{if(on&&!q.ready)choose(g,h)},30000);draw()}
function place(s,re){const q=G[s.g];if(!on||!s.g||!s.on)return;if(q.code&&!q.host&&q.wait)return;if(!q.code||!q.host)return choose(s.g);if(!q.ready)return;if(q.host===s){if(s.cur!==q.code)choose(s.g);return}if(s.cur===q.code&&!re)return;s.cur=q.code;tell(s,['go',{g:s.g,code:q.code,again:re?1:0,help:s.h?1:0}])}
function adopt(s,host){on=true;const q=G[s.g];const k=+s.cur.split('-')[2]||1;if(k<q.k)return s.cur=null;q.code=s.cur;q.k=k;if(host){q.host=s;q.ready=true;W.room(s.g,q.code)}q.wait=!q.host;clearTimeout(q.ck);q.ck=setTimeout(()=>{q.wait=false;if(!q.host)choose(s.g)},26000);if(!host&&!q.host)return;show(false)}
function move(s,g){if(g<0||g>N||g===s.g)return;if(g&&seats(g).filter(q=>q!==s).length>=4){const x=seats(g).find(q=>!q.on);if(!x)return tell(s,['no','그 모둠은 네 명이 찼습니다.']);x.g=x.h=0}room(g);const o=s.g;s.h=0;s.g=g;s.e=freeEl(s,s.e);s.cur=null;push();if(on){if(g)place(s);if(o&&G[o].host===s){if(live(o).length)choose(o);else{G[o].code=G[o].host=null;G[o].fresh=true;G[o].keep=null;W.gone(o)}}}}
/* 자기 모둠이 지역을 끝낸 학생이 다른 모둠을 도우러 가거나 돌아온다 */
function help(s,g){if(!on)return;const o=s.g;if(!g){if(!s.h)return;g=s.h;s.h=0}else{if(s.h||g===o||g>N||!o)return;if(prog(o)?.[5]!==2)return tell(s,['no','우리 모둠이 지금 지역을 끝낸 뒤에 도우러 갈 수 있습니다.']);if(!live(g).length||full(g))return tell(s,['no','그 모둠에는 지금 들어갈 수 없습니다.']);s.h=o}
 G[o].keep=prog(o);s.g=g;s.cur=null;if(!s.h)s.e=freeEl(s,s.e);push();place(s);if(G[o].host===s){if(live(o).length)choose(o,s);else{G[o].code=G[o].host=null;G[o].ready=false;W.gone(o)}}}
/* 내보낸 학생. 연결이 끊긴 채 멈춰 있던 학생도 다시 붙는 순간 첫 화면으로 보낸다 */
const gone=s=>{const h=G[s.g]?.host;if(on&&s.g&&h&&h!==s)tell(h,['gone',s.id])};const out=new Set;function kick(s){out.add(s.id);gone(s);tell(s,['kick']);const g=s.g;S.delete(s.id);if(s.link)s.link.pid=null;s.on=false;if(on&&g&&G[g].host===s)setTimeout(()=>choose(g),400);pick=null;push()}
let pk='';setInterval(()=>{if(!on)return;const k=JSON.stringify(state().p);if(k!==pk){pk=k;push()}},2000);
function spread(){for(const s of S.values())if(!s.g&&s.on){let b=0,n=9;for(let g=1;g<=N;g++){const c=seats(g).length;if(c<4&&c<n){n=c;b=g}}if(b){room(b);s.g=b;s.e=freeEl(s,s.e);if(on)place(s)}}push()}
/* 조원 섞기. 한 번이라도 같은 모둠이었던 사이는 되도록 떨어뜨린다. 놀이 중이면 지금 노는 모둠끼리만 섞고, 봉인석과 퍼즐은 그 번호 모둠에 남는다 */
const met=new Map,duo=(a,b)=>a.i<b.i?a.i+'-'+b.i:b.i+'-'+a.i,mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pairs=function*(L){for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)yield duo(L[i],L[j])};
function shuffle(){const A=[...S.values()].filter(s=>s.on),B=[...S.values()].filter(s=>!s.on&&s.g);if(A.length<2)return;
 let U=[];for(let g=1;g<=N;g++)if(!on||live(g).length)U.push(g);if(!on&&U.length>A.length/2)U.length=Math.max(1,A.length>>1); // 혼자 남는 모둠이 없게 한다
 for(let g=1;U.length*4<A.length&&g<=MAXG;g++)if(!U.includes(g)){U.push(g);N=Math.max(N,g)}
 for(let g=1;g<=N;g++)for(const k of pairs(seats(g)))met.set(k,(met.get(k)||0)+1);
 let best=null,low=1e9;for(let t=0;t<200&&low;t++){const q=mix(U).map(g=>({g,L:[]}));mix(A).slice(0,U.length*4).forEach((s,i)=>q[i%q.length].L.push(s));let c=0;for(const x of q)for(const k of pairs(x.L))c+=(met.get(k)||0)**2;if(c<low){low=c;best=q}}
 for(const s of B){const x=[...best].sort((a,b)=>a.L.length-b.L.length)[0];if(x.L.length<4)x.L.push(s)}
 const kp=on?G.map((_,g)=>g?prog(g):null):[];for(const s of S.values()){s.g=s.h=0;if(on)s.cur=null}
 for(const {g,L} of best)for(const s of L)s.g=g;for(const s of mix(S.values()))s.e=freeEl(s,s.e);lock=true;mem.set('ff-clock','1');pick=null;
 if(on)for(let g=1;g<=N;g++){const q=G[g];clearTimeout(q.tm);clearTimeout(q.ck);q.code=q.host=null;q.ready=q.wait=false;if(!live(g).length)continue;q.keep=kp[g];choose(g)}if(on)setTimeout(()=>{for(const s of S.values())if(s.g)tell(s,['no',`선생님이 조원을 섞었습니다. 이제 ${s.g}모둠입니다.`])},2500);push()}
/* 꽉 찬 모둠의 학생과 자리를 바꾼다 */
function swap(a,b){const x=a.g,y=b.g;if(!y||x===y||on&&!x)return;a.h=b.h=0;a.g=y;b.g=x;a.e=freeEl(a,a.e);b.e=freeEl(b,b.e);a.cur=b.cur=null;push();if(on)for(const [s,o] of [[a,x],[b,y]])if(G[o].host===s)choose(o);if(on){place(a);place(b)}}
/* 모둠 수를 줄이면 마지막 모둠 학생은 인원이 적은 모둠으로 들어간다 */
function fewer(){const L=[...new Set([...seats(N),...inG(N)])];if(N<2||L.length&&(on||[...S.values()].filter(s=>s.g).length>(N-1)*4))return;N--;for(const s of L)s.g=0;for(const s of L){let b=1;for(let g=2;g<=N;g++)if(seats(g).length<seats(b).length)b=g;s.g=b;s.e=freeEl(s,s.e)}push()}
function start(){if(on||![...S.values()].some(s=>s.on&&s.g))return;on=true;net.born=now();for(const s of [...S.values()])if(!s.on)S.delete(s.id);for(let g=1;g<=N;g++){Object.assign(G[g],{host:null,code:null,ready:false,fresh:true,keep:null});if(live(g).length)choose(g)}push();show(false)}
function home(){on=false;hold=false;mem.set('ff-chold','');net.all(['home']);for(const g of G){clearTimeout(g.tm);clearTimeout(g.ck);g.code=g.host=g.keep=null;g.ready=false}for(const s of S.values()){s.cur=null;if(s.h){s.g=s.h;s.h=0}}W.clear();show(true);push()}
export function setHold(v){hold=v;mem.set('ff-chold',v?1:'');push()}export const held=()=>hold;export const running=()=>on;
export function show(v){$('cls').hidden=!v;draw();W.redraw()}
/* 수업 중에 화면이 꺼졌다 켜져도 번호는 바뀌지 않는다. 번호가 바뀌면 학생이 돌아올 수 없다. 먼저 있던 창이 완전히 끊길 때까지 계속 두드린다 */
const note=()=>{try{localStorage.setItem('ff-tlast',JSON.stringify({c:code,t:Date.now()}))}catch{}};let fresh=false;
async function open(){const old=fresh?null:mem.get('ff-ccode');$('clr').hidden=true;$('cle').textContent=old?`${old}번 수업 방을 다시 여는 중입니다. 1분쯤 걸릴 수 있습니다.`:'수업 방을 여는 중입니다.';if(old)$('clc').textContent=old;
 for(let t=0;t<(old?40:9);t++){const c=old||String(1000+Math.random()*9000|0);net=new Net;net.on={msg,leave,join(){},lost(){},note(){}};try{await net.open(0,c);code=c;hold=!!old&&mem.get('ff-chold')==='1';lock=!!old&&mem.get('ff-clock')==='1';mem.set('ff-ccode',c);note();break}catch(e){net.dead=true;net.peer?.destroy();net.mq.forEach(q=>q.end(true));net=null;if(!old&&!e.taken){$('cle').textContent=e.message;$('clr').hidden=false;return}if(old){if(t>=4){$('clr').hidden=false;$('clr').textContent='새 번호로 열기 (학생이 다시 들어와야 합니다)'}await new Promise(r=>setTimeout(r,2000));if(fresh)return}}}
 if(!net){$('cle').textContent='수업 방을 열지 못했습니다. 인터넷 연결을 확인해 주세요.';$('clr').hidden=false;return}fresh=false;$('clr').textContent='다시 열기';
 $('cle').textContent='';$('clr').hidden=true;const u=new URL(location.href);u.searchParams.delete('teacher');u.searchParams.delete('rooms');u.searchParams.set('r',code);$('clc').textContent=code;$('clu').textContent=(u.host+u.pathname).replace(/index\.html$/,'');
 const s=document.createElement('script');s.src='lib/qrcode.js';s.onload=()=>{const q=qrcode(0,'M');q.addData(u.href);q.make();$('clq').innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true})};document.head.append(s);draw()}
function draw(){if(!W||$('cls').hidden)return;const all=[...S.values()],box=$('clg');$('cln').textContent=`${N}모둠`;$('clw').textContent='';
 const chip=s=>{const b=document.createElement('button');b.className='st'+(pick===s?' on':'')+(s.on?'':' off');b.textContent=s.h?`${s.n} (${s.h}모둠에서 도우러 옴)`:s.n;if(late(s))b.textContent+=' (들어가는 중)';else if(!on&&s.on&&s.rd!==Z0)b.textContent+=' (준비 중)';b.style.setProperty('--c',EL[s.e].c);b.draggable=true;b.ondragstart=e=>{pick=s;e.dataTransfer.setData('text','s')};const sw=()=>pick&&pick!==s&&s.g&&pick.g!==s.g&&seats(s.g).length>=4&&!(on&&!pick.g);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{if(!sw())return;e.preventDefault();e.stopPropagation();const p=pick;pick=null;swap(p,s);draw()};b.onclick=e=>{if(pick&&s.g&&pick.g!==s.g&&seats(s.g).length<4)return;e.stopPropagation();if(sw()){const p=pick;pick=null;swap(p,s);return draw()}pick=pick===s?null:s;draw()};return b};
 const free=all.filter(s=>!s.g);for(const s of free)$('clw').append(chip(s));$('clwt').textContent=all.length?(free.length?`모둠을 아직 안 고른 학생 ${free.length}명`:'모두 모둠에 들어갔습니다.')+(()=>{const n=on?0:all.filter(s=>s.on&&s.rd!==Z0).length;return n?` 기기를 준비하는 학생 ${n}명. 다 되면 시작하세요.`:''})()+(lock?' 학생은 모둠을 바꿀 수 없습니다.':''):'학생을 기다리는 중입니다.';
 box.textContent='';for(let g=1;g<=N;g++){const u=inG(g),d=document.createElement('div');d.className='gp'+(pick&&pick.g!==g&&seats(g).length<4?' can':'');const h=document.createElement('h3');h.textContent=`${g}모둠`;const n=document.createElement('small');n.textContent=`${seats(g).length} / 4`;h.append(n);d.append(h);for(const s of u)d.append(chip(s));const put=()=>{if(pick&&pick.g!==g){const s=pick;pick=null;move(s,g);draw()}};d.onclick=put;d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();put()};box.append(d)}
 const r=all.filter(s=>s.on&&s.g).length;$('clst').textContent=on?'중계 화면으로':r?`시작 (${r}명)`:'시작';$('clst').disabled=!on&&!r;$('clsf').disabled=all.filter(s=>s.on).length<2;$('clk2').textContent=lock?'모둠 잠금 풀기':'모둠 잠그기';$('clk2').setAttribute('aria-pressed',lock);$('clsp').disabled=!free.length;$('clp').hidden=!pick;$('clre').hidden=!on;if(pick)$('clpn').textContent=`${pick.n} 학생을 옮길 모둠을 누르세요. 네 명이 찬 모둠이면 자리를 바꿀 학생을 누르세요.`;$('clh').hidden=!on;$('clzl').hidden=on;$('clx').hidden=on}
export function startClass(w){W=w;$('clz').innerHTML=ZN.map((z,i)=>`<option value="${i}">${z.n}</option>`).join('');$('clz').onchange=e=>{Z0=+e.target.value;push();e.target.blur()};$('clst').onclick=()=>on?show(false):start();$('clm').onclick=fewer;$('clk2').onclick=()=>{lock=!lock;mem.set('ff-clock',lock?'1':'');push()};{const b=$('clsf');let t=0;const off=()=>{clearTimeout(t);t=0;b.textContent='조원 섞기'};b.onclick=()=>{if(!on||t){off();return shuffle()}b.textContent='한 번 더 누르면 놀이 중인 조원을 섞습니다';t=setTimeout(off,4000)}}$('cla').onclick=()=>{if(N<MAXG){N++;push()}};$('clsp').onclick=spread;$('clk').onclick=()=>pick&&kick(pick);$('clre').onclick=()=>{if(pick){retry(pick);pick=null;draw()}};$('clr').onclick=()=>{if(mem.get('ff-ccode'))fresh=true;open()};setInterval(()=>{if(code&&net)note()},60000);$('clx').onclick=()=>{net?.close();try{localStorage.removeItem('ff-tlast');sessionStorage.removeItem('ff-tv');sessionStorage.removeItem('ff-ccode');sessionStorage.removeItem('ff-chold');sessionStorage.removeItem('ff-clock');sessionStorage.removeItem('ff-rooms')}catch{}setTimeout(()=>{const u=new URL(location.href);if(!u.searchParams.has('teacher'))return location.reload();u.searchParams.delete('teacher');location.href=u},250)};let arm=0;$('clh').onclick=e=>{if(now()-arm<4000){e.target.textContent='놀이 끝내고 다시 모으기';arm=0;home()}else{arm=now();e.target.textContent='한 번 더 누르면 모두 끝납니다';setTimeout(()=>{if(arm)e.target.textContent='놀이 끝내고 다시 모으기';arm=0},4000)}};addEventListener('pagehide',()=>net?.close());show(true);open()}
hub.tx=(c,s)=>{const q=G[+c.split('-')[1]];if(q?.code===c&&q.host)tell(q.host,['hx',0,c,s])};
/* 시작했는데 아직 모둠 놀이에 못 들어간 학생 */
const late=s=>on&&s.on&&s.g&&!(s.via&&s.cur&&s.vc===s.cur);export const lateNames=()=>[...S.values()].filter(late).map(s=>s.n);
/* 못 들어간 학생을 다시 부른다. 화면을 새로 켜는 것은 선생님이 단추를 눌렀을 때만 한다. 느린 기기는 새로 켜면 더 늦어진다 */
export const retry=s=>{s.lt=now();tell(s,['re',1])};export const retryLate=()=>{for(const s of S.values())if(late(s))retry(s)};
setInterval(()=>{if(hold)return;for(const s of S.values()){if(!late(s)){s.lt=0;continue}if(!s.lt)s.lt=now();else if(now()-s.lt>25000&&G[s.g].ready&&!s.cur){s.lt=now();place(s,true)}}},3000);
if(self.TEST)self.CLS={S,G,state};
