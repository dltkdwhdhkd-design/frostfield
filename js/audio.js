// 소리: 모두 그때그때 만들어 낸다. 효과음, 주변 소리, 배경 음악의 크기를 따로 바꿀 수 있다
import {rr} from './base.js';
let AC=null,MG,SG,BG,UG,nb,wf=null,rum=null;export const A={mute:false,vol:{all:.7,sfx:.8,mus:.45,amb:.6}};
try{Object.assign(A.vol,JSON.parse(localStorage.getItem('ff-vol')||'{}'))}catch{}for(const k in A.vol)if(!(A.vol[k]>=0&&A.vol[k]<=1))A.vol[k]=.8;
const apply=()=>{if(!AC)return;const t=AC.currentTime,v=A.vol;MG.gain.setTargetAtTime(A.mute?0:v.all*v.all,t,.02);SG.gain.setTargetAtTime(v.sfx*1.1,t,.02);BG.gain.setTargetAtTime(v.amb*1.6,t,.02);UG.gain.setTargetAtTime(v.mus,t,.05)};
export function setVol(k,v){A.vol[k]=v;try{localStorage.setItem('ff-vol',JSON.stringify(A.vol))}catch{}apply()}
export function audio(){if(AC){AC.resume?.();return}try{AC=new (window.AudioContext||webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=6;cp.connect(AC.destination);[MG,SG,BG,UG]=[0,0,0,0].map(()=>AC.createGain());MG.gain.value=0;MG.connect(cp);for(const g of [SG,BG,UG])g.connect(MG);apply();nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=AC.createBufferSource(),f=wf=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.6;g.gain.value=.05;l.frequency.value=.11;lg.gain.value=.03;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(BG);s.start();l.start();
 const r=AC.createBufferSource(),rf=AC.createBiquadFilter();rum=AC.createGain();r.buffer=nb;r.loop=true;r.playbackRate.value=.35;rf.type='lowpass';rf.frequency.value=90;rum.gain.value=0;r.connect(rf).connect(rum).connect(BG);r.start();mood(mz,mb,true);music()}catch(e){console.warn(e);AC=null}}
export const wake=()=>{if(AC&&AC.state!=='running')AC.resume?.()};
export function mute(){A.mute=!A.mute;apply()}
/* 배경 음악: 지역마다 음계와 화음이 다르고, 대왕 젤리와 싸울 때는 북이 들어온다 */
let mz=0,mb=false,mt=0,ms=0,dl=null;
const MU=[{bpm:76,root:57,sc:[0,2,4,7,9,12,14,16],ch:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],w:'triangle',wind:420,rum:0},
 {bpm:70,root:50,sc:[0,2,3,7,8,12,14,15],ch:[[0,3,7],[-4,0,3],[3,7,10],[-5,-1,2]],w:'triangle',wind:260,rum:.5},
 {bpm:92,root:54,sc:[0,3,5,7,10,12,15,17],ch:[[0,3,7],[-2,2,5],[-4,0,3],[-2,2,5]],w:'square',wind:760,rum:.28},
 {bpm:62,root:62,sc:[0,2,4,6,7,11,12,14],ch:[[0,4,7],[2,6,9],[-1,2,7],[-5,-1,2]],w:'sine',wind:980,rum:0}];
export function mood(z,b,force){if(z===mz&&b===mb&&!force)return;mz=z;mb=b;if(!AC)return;const m=MU[z]||MU[0],t=AC.currentTime;wf.frequency.setTargetAtTime(m.wind,t,1.5);rum.gain.setTargetAtTime(m.rum,t,1.5)}
const hz=n=>440*Math.pow(2,(n-69)/12);
function note(f,t,d,v,ty,cut,at=.01,out=dl.i){const o=AC.createOscillator(),g=AC.createGain(),q=AC.createBiquadFilter();o.type=ty;o.frequency.value=f;q.type='lowpass';q.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(q).connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function drum(t,f,v,d){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(UG);o.start(t);o.stop(t+d)}
function music(){const i=AC.createGain(),D=AC.createDelay(1.5),fb=AC.createGain(),w=AC.createGain();D.delayTime.value=.42;fb.gain.value=.38;w.gain.value=.4;i.connect(UG);i.connect(D);D.connect(fb).connect(D);D.connect(w).connect(UG);dl={i};mt=AC.currentTime+.6;let last=2;
 setInterval(()=>{if(AC.state!=='running'||A.mute||!A.vol.mus||document.hidden){mt=Math.max(mt,AC.currentTime+.2);return}const m=MU[mz]||MU[0],B=60/(m.bpm*(mb?1.45:1))/2;if(mt<AC.currentTime)mt=AC.currentTime+.05;while(mt<AC.currentTime+.5){const s=ms%32,c=m.ch[(ms>>4)%4],r=m.root;
  if(ms%16===0)for(const n of c){note(hz(r+n),mt,B*17,.045,'sine',900,B*3);note(hz(r+n-12)*1.003,mt,B*17,.028,'triangle',500,B*3)}
  if(ms%8===0)note(hz(r+c[0]-24),mt,B*7,.12,'sine',300,.03);
  if(mb){if(ms%4===0)drum(mt,52,.5,.3);if(ms%8===6)drum(mt,70,.3,.22);if(ms%2===1&&Math.random()<.6)drum(mt,190,.06,.05);note(hz(r+c[ms%3]+12),mt,B*1.6,.05,m.w,1500)}
  else if(Math.random()<[.75,.12,.38,.2][s%4]*(s<24?1:.5)){last=Math.max(0,Math.min(7,last+(Math.random()*5|0)-2));note(hz(r+m.sc[last]+12),mt,B*rr(3,6),m.w==='square'?.035:.075,m.w,m.w==='square'?1100:2400)}
  ms++;mt+=B}},150)}
function tone(f,d,v=.2,ty='sine',to=f,de=0){if(!AC)return;const t=AC.currentTime+de,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(SG);o.start(t);o.stop(t+d+.02)}
function hiss(f,d,v=.3,to=f,q=1,ty='bandpass',de=0){if(!AC)return;const t=AC.currentTime+de,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b).connect(g).connect(SG);s.start(t,Math.random());s.stop(t+d)}
export const S={note(f,v=.16,dl=0){tone(f,.7,v,'triangle',f,dl);tone(f*2,.4,v*.25,'sine',f*2,dl)},shot(e){[()=>{hiss(2600,.16,.22,5200);tone(1250,.14,.07,'triangle',2100)},()=>{hiss(700,.25,.3,260);tone(180,.2,.12,'triangle',90)},()=>{tone(520,.09,.12,'sine',900);hiss(1200,.08,.12,2400)},()=>{hiss(5200,.1,.25,1800,2);tone(1900,.09,.06,'square',500)}][e]()},
 hit(){hiss(1700,.09,.25,700);tone(320,.1,.14,'triangle',130)},crack(){hiss(900,.28,.35,220);hiss(5200,.18,.15,2600,3);tone(95,.22,.25,'sine',45)},freeze(){[1568,2093,2637].forEach((f,i)=>tone(f,.35,.05,'sine',f,i*.035));hiss(6500,.3,.12,3000,4)},
 shatter(){hiss(4800,.4,.4,1500,.7,'highpass');[2350,3150,2790,3730,4400].forEach((f,i)=>tone(f*rr(.95,1.05),.3,.05,'sine',f,i*.028));tone(140,.16,.3,'sine',50)},fire(){hiss(420,.7,.45,150,.6);tone(80,.4,.25,'sine',40)},splash(){hiss(900,.5,.4,2600,.6);hiss(300,.35,.3,700)},thunder(){hiss(3800,.12,.6,600,.5);hiss(180,1.1,.7,50,.6);tone(60,.6,.45,'sine',26)},zap(){hiss(4200,.18,.35,1500,3);tone(1400,.12,.1,'square',300)},steam(){hiss(5200,.6,.18,2500,.8)},
 ow(){tone(210,.2,.25,'sawtooth',90);hiss(500,.12,.3,200)},hop(){tone(190,.13,.04,'sine',340)},pop(){tone(420,.12,.14,'sine',900)},slam(){tone(80,.5,.55,'sine',28);hiss(300,.4,.5,90)},no(){tone(160,.12,.1,'square',120)},rise(){hiss(300,.9,.25,1600,.6)},
 seal(){[523,784,1047,1568].forEach((f,i)=>tone(f,.9,.1,'triangle',f,i*.12));tone(130,1.2,.2,'sine',130)},win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.8,.12,'triangle',f,i*.14))},lit(){hiss(500,.5,.35,1600,.7);tone(330,.4,.08,'triangle',660)}};
