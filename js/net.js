// 네 명 접속. 방장 기기가 젤리와 봉인석을 계산하고, 나머지는 방장과 직접 연결한다.
// 직접 연결(WebRTC)을 먼저 쓰고, 막히면 공개 중계(MQTT)로 넘어간다. 서버와 가입이 필요 없다.
// 수업 방에서는 둘 다 막혀도 이미 이어져 있는 선생님 화면을 거쳐 모둠 방장과 이어진다(hub).
import {params} from './base.js';
const PRE='frostfield-v1-',TOP='frostfield/v1/';
const BR=params.get('mq')?params.get('mq').split(','):['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt']; // 셋째는 443 포트만 열린 망을 위한 것
const load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error(u));document.head.append(s)});
let pjs,mqs;const peerLib=()=>pjs??=load('lib/peerjs.min.js'),mqttLib=()=>mqs??=load('lib/mqtt.min.js');
const opts=()=>{const p=params.get('ps');if(p){const [host,port]=p.split(':');return{host,port:+port,path:'/',secure:false,debug:0,config:{iceServers:[]}}}return{debug:0,config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}}};
const rid=()=>Math.random().toString(36).slice(2,10);
const broker=url=>mqttLib().then(()=>new Promise((ok,no)=>{const c=mqtt.connect(url,{connectTimeout:6000,reconnectPeriod:3000,keepalive:20,clean:true});const t=setTimeout(()=>{c.end(true);no(new Error('중계 시간 초과'))},8000);c.once('connect',()=>{clearTimeout(t);ok(c)});c.on('error',()=>{})}));
/* 선생님 화면을 거치는 길. tx: 참가자가 방장에게, back: 방장이 참가자에게. 모둠 방(번호에 - 가 있다)에만 쓴다 */
export const hub={tx:null,back:null,fast:()=>true,hosts:new Map,guests:new Map,
 /* 나간 것이 확실한 학생은 방장 쪽 자리도 바로 비운다 */
 gone(id){for(const n of this.hosts.values())for(const l of [...n.links.values()])if(l.sid===id)n.drop(l.id)},
 toHost(from,code,s){const n=this.hosts.get(code);if(!n||n.dead)return;const id='hub'+from;let l=n.links.get(id);if(!l&&from&&!s.startsWith('["hello"'))l=[...n.links.values()].find(q=>q.sid===from&&q.pid!=null);if(!l){l={id,via:'선생님',send:t=>this.back?.(from,code,t),close(){}};n.links.set(id,l)}n.rx(l,s)},
 toGuest(code,s){const n=this.guests.get(code);if(n&&!n.dead)n.hubRx?.(s)}};
const isG=c=>c.includes('-'),nap=t=>new Promise(r=>setTimeout(r,t));
/* 시작하고 1분 동안은 기기가 준비하느라 오래 멈출 수 있다. 그동안은 소식이 없어도 내보내지 않는다 */
const lim=(n,b)=>n.born&&performance.now()-n.born<60000?Math.max(b,25000):b;
export class Net{
 constructor(){this.host=false;this.code='';this.links=new Map;this.up=null;this.id=rid();this.on={msg(){},join(){},leave(){},lost(){},note(){}};this.ping=0;this.via='';this.dead=false;this.mq=[]}
 /* 방장 */
 async open(tries=0,fixed=''){this.host=true;this.code=fixed||params.get('code')||String(1000+Math.random()*9000|0);
  const mk=()=>peerLib().then(()=>new Promise((ok,no)=>{const p=this.peer=new Peer(PRE+this.code,opts());const t=setTimeout(()=>no(new Error('시간 초과')),5000);p.on('open',()=>{clearTimeout(t);ok('직접')});p.on('error',e=>{if(e.type==='unavailable-id'){clearTimeout(t);no(Object.assign(new Error('쓰는 번호'),{taken:1}))}});p.on('disconnected',()=>{if(!this.dead)setTimeout(()=>{try{p.reconnect()}catch{}},2000)});
    p.on('connection',c=>{const l={id:c.peer,via:'직접',send:s=>{if(c.open)c.send(s)},close:()=>c.close()};c.on('open',()=>this.links.set(l.id,l));c.on('data',d=>this.rx(l,d));const cut=()=>{if(isG(this.code)&&l.pid!=null)l.last=Math.min(l.last,performance.now()-1500);else this.drop(l.id)};c.on('close',cut);c.on('error',cut)})}));
  /* 오래 멈췄다가 돌아온 직후에는 밀린 소식을 먼저 읽는다. 그러지 않으면 멀쩡한 사람을 모두 내보낸다 */
  const watch=()=>{let t=performance.now();this.timer=setInterval(()=>{const n=performance.now();if(n-t>4000)for(const l of this.links.values())l.last=n;t=n;for(const l of this.links.values())if(l.pid!=null&&n-l.last>lim(this,l.via==='선생님'?26000:14000))this.drop(l.id)},2000)};
  const quick=hub.tx&&isG(this.code);if(quick){this.born=performance.now();hub.hosts.set(this.code,this);watch();(async()=>{await nap(500+Math.random()*2500);for(let i=0;i<10&&!this.dead;i++){try{await mk();return}catch{this.peer?.destroy();await nap(2500)}}})()}
  let first;if(quick)first='선생님';else try{first=await mk()}catch(e){if(e.taken&&fixed)throw e;if(e.taken&&tries<6&&!params.get('code')){this.peer?.destroy();return this.open(tries+1)}}
  /* 모둠 방은 선생님 화면으로 바로 이어지므로 공개 중계에 붙지 않는다 */
  if(quick)return this.code;
  const relays=BR.map(u=>broker(u).then(c=>{if(this.dead)return c.end(true);this.mq.push(c);c.subscribe(TOP+this.code+'/h');c.on('message',(_,b)=>{let m;try{m=JSON.parse(b)}catch{return}if(!m||!m.f)return;let l=this.links.get(m.f);if(!l){l={id:m.f,via:'중계',send:s=>c.publish(TOP+this.code+'/c/'+m.f,s),close(){}};this.links.set(m.f,l)}this.rx(l,m.d)});return'중계'}));
  if(!first)first=await Promise.any(relays).catch(()=>null);else Promise.allSettled(relays);
  if(!first)throw new Error('인터넷 연결을 확인해 주세요. 직접 연결과 중계가 모두 막혀 있습니다.');
  watch();return this.code}
 rx(l,d){let m;try{m=JSON.parse(d)}catch{return}l.last=performance.now();if(m[0]==='zz')return void(l.last+=Math.min(m[1]|0,60000));if(m[0]==='pi')return l.send(JSON.stringify(l.pid==null?['who']:['po',m[1]]));if(m[0]==='bye'){l.bye=true;return this.drop(l.id)}this.on.msg(l,m)}
 drop(id){const l=this.links.get(id);if(!l)return;this.links.delete(id);l.close();if(l.pid!=null)this.on.leave(l)}
 all(m,no,rel=1){const s=JSON.stringify(m);for(const l of this.links.values())if(l.pid!=null&&l!==no&&(l.via==='직접'||l.via==='선생님'&&hub.fast()||rel))l.send(s)}
 /* 참가자 */
 async join(code,hello,kind='hello'){this.code=code;this.dg={sig:0,rel:0};let done;const got=new Promise(ok=>done=ok);this.first=m=>{if(m[0]==='hi'||m[0]==='full'||m[0]==='class'){done(m);return true}};
  const use=(via,send,close)=>{if(this.up){close();return}this.up={via,send,close};this.via=via};
  const goDirect=(q=rid())=>peerLib().then(()=>new Promise((ok,no)=>{const p=this.peer=new Peer(PRE+'p-'+q,opts());let mineUp=null;p.on('error',e=>{if(e.type==='peer-unavailable'&&!this.up&&!this.dead)setTimeout(()=>{if(!this.up&&!this.dead&&!p.destroyed)dial()},1300);else no(e)});const dial=()=>{this.dg.sig=1;const c=p.connect(PRE+code,{serialization:'raw',reliable:true});if(!c)return;setTimeout(()=>{if(!this.up&&!this.dead&&!c.open&&!p.destroyed){c.close();dial()}},12000);c.on('open',()=>{if(this.up){p.destroy();return ok()}use('직접',s=>c.open&&c.send(s),()=>p.destroy());mineUp=this.up;c.send(JSON.stringify([kind,hello]));ok()});c.on('data',d=>this.crx(d));c.on('close',()=>{if(mineUp&&this.up===mineUp)this.lose()})};p.on('open',dial)}));
  const relay=async u=>{await new Promise(r=>setTimeout(r,params.has('nodirect')?0:6000+BR.indexOf(u)*1000));if(this.up||this.dead)return;const c=await broker(u);this.dg.rel++;if(this.up||this.dead)return c.end(true);const t=TOP+code+'/h',pub=s=>c.publish(t,JSON.stringify({f:this.id,d:s}));await new Promise(r=>c.subscribe(TOP+code+'/c/'+this.id,r));c.on('message',(_,b)=>{const s=String(b);if(!this.up)use('중계',pub,()=>c.end(true));if(this.up.send===pub)this.crx(s)});for(let i=0;i<7&&!this.up&&!this.dead;i++){pub(JSON.stringify([kind,hello]));await new Promise(r=>setTimeout(r,1500))}if(this.up?.send!==pub)c.end(true)};
  /* 모둠에는 선생님 화면을 거쳐 바로 들어가고, 직접 연결은 들어간 뒤에 천천히 바꿔 단다 */
  const viaT=hub.tx&&isG(code);const tryDirect=params.has('nodirect')||viaT?Promise.resolve():goDirect(this.id);
  const viaHub=async()=>{if(!viaT||this.up||this.dead)return;const pub=s=>hub.tx?.(code,s);hub.guests.set(code,this);this.hubRx=s=>{if(!this.up)use('선생님',pub,()=>{});if(this.up.send===pub)this.crx(s)};for(let i=0;i<30&&!this.up&&!this.dead;i++){pub(JSON.stringify([kind,hello]));await nap(1500)}};viaHub();
  /* 모둠 놀이 중에 끊기면 조용히 다시 잇는다. 방장은 14초 동안 자리를 남겨 둔다 */
  this.revive=()=>{this.first=m=>{if(m[0]!=='hi')return false;this.re=0;this.last=performance.now();this.on.hi?.(m);return true};viaHub();if(!params.has('nodirect')&&kind==='hello')setTimeout(()=>{if(!this.up&&!this.dead)goDirect().catch(()=>{})},3000);const t=this.re;setTimeout(()=>{if(this.re===t&&!this.dead){this.close();this.on.lost()}},25000)};
  const list=[...(params.has('nodirect')?[]:[tryDirect]),...(viaT?[]:BR.map(relay))];list.forEach(p=>p.catch(()=>{}));
  const m=await Promise.race([got,new Promise((_,no)=>setTimeout(()=>no(new Error('방을 찾지 못했습니다. 번호를 확인하고, 방장 화면이 켜져 있는지 봐 주세요. '+`(연결 ${this.dg.sig?'됨':'안 됨'}, 중계 ${this.dg.rel})`)),viaT?46000:28000))]).catch(e=>{this.close();throw e});
  if(m[0]==='full'){this.close();throw new Error(m[1]==='class'?'수업 방이 가득 찼습니다.':kind==='watch'?'이미 다른 교사용 화면 세 개가 이 방을 보고 있습니다.':'방이 가득 찼습니다. 한 방은 네 명까지입니다.')}
  if(viaT)this.born=performance.now();if(viaT&&kind==='hello'&&!params.has('nodirect'))for(const t of [5000,30000])setTimeout(()=>this.better(code,hello),t+Math.random()*12000);
  this.last=performance.now();let pt=this.last;this.timer=setInterval(()=>{const n=performance.now();if(n-pt>4000)this.last=n;pt=n;this.tell(['pi',n|0]);if(n-this.last>lim(this,this.via==='선생님'?24000:isG(this.code)&&hub.tx?6500:11000))this.lose()},1500);return m}
 /* 선생님 화면을 거쳐 놀던 학생을 방장과의 직접 연결로 옮긴다. 안 되면 그대로 둔다. 놀이는 끊기지 않는다 */
 better(code,hello){if(this.dead||this.re||!this.up||this.via!=='선생님')return;const p=new Peer(PRE+'p-'+rid(),opts());let mine=null;const t=setTimeout(()=>{if(!mine)p.destroy()},15000);p.on('error',()=>{if(!mine)p.destroy()});
  p.on('open',()=>{const c=p.connect(PRE+code,{serialization:'raw',reliable:true});if(!c)return;c.on('open',()=>c.send(JSON.stringify(['hello',hello])));c.on('close',()=>{if(mine&&this.up===mine)this.lose()});
   c.on('data',d=>{if(mine)return this.up===mine&&this.crx(d);let m;try{m=JSON.parse(d)}catch{return}if(m[0]!=='hi')return;if(this.dead||this.re||this.via!=='선생님'){p.destroy();return}clearTimeout(t);mine=this.up={via:'직접',send:s=>c.open&&c.send(s),close:()=>p.destroy()};this.via='직접';this.last=performance.now();this.on.hi?.(m)})})}
 crx(d){let m;try{m=JSON.parse(d)}catch{return}this.last=performance.now();if(m[0]==='zz')return void(this.last+=Math.min(m[1]|0,60000));if(m[0]==='who'&&!this.first)return this.lose(); // 방장 화면이 새로 켜져 나를 모른다
  if(m[0]==='po'){const p=performance.now()-m[1];this.ping=this.ping?this.ping*.6+p*.4:p;return}if(this.first&&this.first(m)){this.first=null;return}if(!this.first)this.on.msg(null,m)}
 /* 곧 무거운 준비로 잠깐 멈춘다고 미리 알린다 */
 busy(ms){this.host?this.all(['zz',ms]):this.tell(['zz',ms])}
 tell(m){this.up?.send(JSON.stringify(m))}
 lose(hard){if(this.dead||!this.up&&!hard)return;if(!hard&&this.revive&&!this.host&&isG(this.code)&&hub.tx){const u=this.up;this.up=null;this.re=performance.now();try{u.close()}catch{}return this.revive()}this.close();this.on.lost()}
 close(){if(this.dead)return;this.dead=true;clearInterval(this.timer);for(const M of [hub.hosts,hub.guests])if(M.get(this.code)===this)M.delete(this.code);try{this.host?this.all(['end']):this.tell(['bye'])}catch{}setTimeout(()=>{this.up?.close();this.peer?.destroy();this.mq.forEach(c=>c.end(true))},150)}
}
