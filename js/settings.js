// 설정: 소리 크기, 조작 키, 시점. 이 기기에 저장된다
import {$} from './base.js';
import {A,setVol,mute,S,audio} from './audio.js';
const get=k=>{try{return localStorage.getItem('ff-'+k)}catch{}},put=(k,v)=>{try{localStorage.setItem('ff-'+k,v)}catch{}};
/* [이름, 설명, 처음 키] */
const ACT=[['fwd','앞으로','KeyW'],['back','뒤로','KeyS'],['left','왼쪽으로','KeyA'],['right','오른쪽으로','KeyD'],['run','달리기','ShiftLeft'],['jump','점프, 활공','Space'],['s0','기본 마법','Mouse0'],['s1','강한 마법','Mouse2'],['s2','탐험 마법','KeyE'],['e1','얼음으로 바꾸기','Digit1'],['e2','불로 바꾸기','Digit2'],['e3','물로 바꾸기','Digit3'],['e4','번개로 바꾸기','Digit4'],['map','지도','Tab'],['tip','힌트','KeyH'],['mark','위치 표시','KeyF'],['view','시점 바꾸기','KeyV'],['mute','소리 끄기','KeyM'],['set','설정','KeyO']];
export const KB={},OPT={look:1,inv:0,shake:1};
const def=()=>{for(const [a,,k] of ACT)KB[a]=k};def();
{let o={};try{o=JSON.parse(get('keys'))||{}}catch{}const u=new Set;for(const [a] of ACT)if(typeof o[a]==='string'&&!/Enter$/.test(o[a]))KB[a]=o[a];for(const [a] of ACT){if(u.has(KB[a])){def();break}u.add(KB[a])}
 try{Object.assign(OPT,JSON.parse(get('opt')||'{}'))}catch{}if(!(OPT.look>=.3&&OPT.look<=2.5))OPT.look=1}
const ARW={ArrowUp:'fwd',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',ShiftRight:'run'};
/* 눌린 키가 무엇을 하는지. 화살표는 다른 일을 맡기지 않았으면 이동에도 쓴다 */
export const actOf=c=>{for(const a in KB)if(KB[a]===c)return a;return ARW[c]||null};
const NM={Space:'스페이스',Tab:'Tab',ShiftLeft:'Shift',ShiftRight:'오른쪽 Shift',Enter:'Enter',Backspace:'Backspace',CapsLock:'Caps Lock',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Mouse0:'좌클릭',Mouse1:'휠클릭',Mouse2:'우클릭',Mouse3:'옆단추 1',Mouse4:'옆단추 2',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Insert:'Insert',Delete:'Delete',Home:'Home',End:'End',PageUp:'Page Up',PageDown:'Page Down',Lang1:'한/영',Lang2:'한자'};
export const keyName=c=>NM[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'숫자판 ');
export const kn=a=>keyName(KB[a]);
/* 낱말 끝소리에 맞는 조사 */
export const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xac00&&c<=0xd7a3?((c-0xac00)%28?a:b):/[LMNR13678]$/i.test(w)?a:b)};
let cap=null,on=false,H={};const saveK=()=>{put('keys',JSON.stringify(KB));drawKeys();keyHelp();H.keys?.()};
export const isOpen=()=>on;
const row=(l,c)=>`<div class="sr"><span>${l}</span>${c}</div>`,rng=(id,min,max,step)=>`<input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><output id="${id}o"></output>`;
function build(){const d=document.createElement('div');d.id='setw';d.hidden=true;d.innerHTML=`<div role="dialog" aria-labelledby="sth"><div class="sh"><h2 id="sth">설정</h2><button id="stx">닫기</button></div><div class="sb">
 <section><h3>소리</h3>${row('전체 크기',rng('v-all',0,100,5))}${row('효과음',rng('v-sfx',0,100,5))}${row('배경 음악',rng('v-mus',0,100,5))}${row('바람과 주변 소리',rng('v-amb',0,100,5))}<label class="sc"><input type="checkbox" id="v-off"> 소리 모두 끄기</label>
 <h3>시점</h3>${row('시점 도는 빠르기',rng('o-look',30,250,10))}<label class="sc"><input type="checkbox" id="o-inv"> 위아래 반대로</label><label class="sc"><input type="checkbox" id="o-shake"> 화면 흔들림</label></section>
 <section class="tk"><h3>조작 키</h3><p id="stm" role="status"></p><div id="stk"></div><button id="str">처음 키로 되돌리기</button></section></div></div>`;document.body.append(d);
 for(const k of ['all','sfx','mus','amb']){const e=$('v-'+k);e.oninput=()=>{audio();setVol(k,e.value/100);$('v-'+k+'o').textContent=e.value;if(k!=='mus'&&k!=='amb'){clearTimeout(build.t);build.t=setTimeout(()=>S.pop(),90)}}}
 $('v-off').onchange=e=>{if(A.mute!==e.target.checked)mute()};
 $('o-look').oninput=e=>{OPT.look=e.target.value/100;$('o-looko').textContent=e.target.value;put('opt',JSON.stringify(OPT))};$('o-inv').onchange=e=>{OPT.inv=e.target.checked?1:0;put('opt',JSON.stringify(OPT))};$('o-shake').onchange=e=>{OPT.shake=e.target.checked?1:0;put('opt',JSON.stringify(OPT))};
 $('stx').onclick=()=>openSet(false);$('str').onclick=()=>{def();cap=null;saveK();say('처음 키로 되돌렸습니다.')};d.onclick=e=>{if(e.target===d&&!cap)openSet(false)}}
const say=t=>$('stm').textContent=t;
function drawKeys(){$('stk').innerHTML=ACT.map(([a,l])=>`<div class="sk1"><span>${l}</span><button data-a="${a}" class="${cap===a?'on':''}">${cap===a?'새 키를 누르세요':keyName(KB[a])}</button></div>`).join('');$('stk').querySelectorAll('button').forEach(b=>b.onclick=()=>{b.blur();if(performance.now()-capT<250)return;cap=b.dataset.a;say('바꿀 키나 마우스 단추를 누르세요. Esc를 누르면 그대로 둡니다.');drawKeys()})}
let capT=0;function assign(c){const a=cap,n=ACT.find(q=>q[0]===a)[1];if(/^(Control|Alt|Meta|F\d|ContextMenu|Escape)/.test(c))return say('Ctrl, Alt, 윈도, F 키는 브라우저가 쓰는 키라 고를 수 없습니다. 다른 키를 누르세요.');if(/Enter$/.test(c))return say('Enter는 다음 지역으로 갈 때 쓰는 키라 고를 수 없습니다. 다른 키를 누르세요.');const o=actOf(c),own=o&&KB[o]===c?o:null;if(own&&own!==a){KB[own]=KB[a];say(`${n}: ${keyName(c)}. ${ACT.find(q=>q[0]===own)[1]}에 쓰던 키라서 서로 맞바꾸었습니다.`)}else say(`${n}: ${keyName(c)}`);KB[a]=c;cap=null;capT=performance.now();saveK()}
addEventListener('keydown',e=>{if(!cap)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){cap=null;say('');drawKeys();return}assign(e.code||'')},true);
addEventListener('mousedown',e=>{if(!cap)return;e.preventDefault();e.stopImmediatePropagation();assign('Mouse'+e.button)},true);
export function openSet(v){if(v===on)return;on=v;cap=null;$('setw').hidden=!v;if(v){for(const k of ['all','sfx','mus','amb']){const n=Math.round(A.vol[k]*100);$('v-'+k).value=n;$('v-'+k+'o').textContent=n}$('v-off').checked=A.mute;$('o-look').value=OPT.look*100;$('o-looko').textContent=Math.round(OPT.look*100);$('o-inv').checked=!!OPT.inv;$('o-shake').checked=!!OPT.shake;say('바꾸고 싶은 키를 누른 다음 새 키를 누르세요.');drawKeys()}H.open?.(v)}
export function keyHelp(){$('keys').innerHTML=[[`${kn('fwd')} ${kn('left')} ${kn('back')} ${kn('right')}`,`이동, ${kn('run')} 달리기`],[kn('jump'),'점프, 공중에서 누르고 있으면 천천히 내려오기'],[`${kn('s0')}, ${kn('s1')}`,'기본 마법, 강한 마법'],[kn('s2'),'탐험 마법'],[['e1','e2','e3','e4'].map(kn).join(' '),'아무도 안 쓰는 마법으로 바꾸기'],[kn('map'),'지도, 전송석 이동, 옷 색 바꾸기'],[['mark','tip','view'].map(kn).join(', '),'친구에게 위치 표시, 힌트, 1인칭 전환'],[kn('set'),'설정']].map(([a,b])=>`<b></b><span>${b}</span>`).join('');const T=[`${kn('fwd')} ${kn('left')} ${kn('back')} ${kn('right')}`,kn('jump'),`${kn('s0')}, ${kn('s1')}`,kn('s2'),['e1','e2','e3','e4'].map(kn).join(' '),kn('map'),['mark','tip','view'].map(kn).join(', '),kn('set')];$('keys').querySelectorAll('b').forEach((b,i)=>b.textContent=T[i]);const t=$('tipb').querySelector('.tk');if(t)t.textContent=` (${kn('tip')})`}
export function initSettings(h){H=h;build();keyHelp()}
