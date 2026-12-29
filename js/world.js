// 초원: 지형, 풀, 물, 나무, 유적, 장치
import {T,V3,PI,TAU,clamp,lerp,sm,R,H,vn,fbm,hyp,scene as root,ZG,hemi,sun as sunL,FOG,SUN,Q,tex,TM} from './base.js';
const scene=ZG[0]; // 초원에만 있는 것
import {MD,TX} from './models.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const W=320,N=257,EDGE=142,WL=0;
/* 장소 */
export const CAMP={x:0,z:117},LAKE={x:76,z:-22,r:30},MESA={x:-93,z:0,r:16,top:18},DRAFT={x:-93,z:27,r:4.5},MILL={x:-36,z:-78},GATE={x:0,z:-112},ARENA={x:0,z:-131};
export const FIRES=[{x:-101,z:31},{x:-85,z:31},{x:-93,z:18.5+17}],COIL={x:-66,z:-76},GAPS=[{x:-57.5,z:-77},{x:-47,z:-78.5}];
export const LEAK={x:-52.3,z:-83.5},WELL={x:-44,z:90},SUND={x:80,z:74},GIANT={x:38,z:-100},FALL={x:-93,z:-25.2},NEST={x:-34,z:-26},LOOK={x:30,z:22,h:6.5};
export const TPS=[{n:'야영지',x:-13,z:101},{n:'서쪽 들',x:-64,z:10},{n:'동쪽 들',x:52,z:24},{n:'북쪽 들',x:13,z:-74}];
export const CHESTS=[[-22,113],[113,-34],[-100,-7],[31,67],[-112,60],[53,-108],[108,44],[-117,-50]].map(([x,z])=>({x,z}));
export const MURALS=[{x:-15,z:68,r:.9},{x:-70,z:-46,r:.5},{x:45,z:50,r:-.5},{x:11,z:-100,r:-.4}],CAVES=[{x:129,z:22},{x:-72,z:110}];
// f: 봉인석이 바라보는 쪽
export const SEALS=[{n:'호수 섬',x:LAKE.x,z:LAKE.z,f:[-1,.2]},{n:'바람 언덕',x:MESA.x,z:MESA.z,f:[0,1]},{n:'멈춘 방앗간',x:-27.5,z:-73,f:[1,.25]},{n:'마른 우물',x:WELL.x,z:WELL.z,f:[1,0]},{n:'빛 거울 유적',x:SUND.x-10,z:SUND.z+10,f:[0,-1]},{n:'잠든 돌거인',x:GIANT.x-4.3,z:GIANT.z,f:[-1,0]},{n:'폭포 뒤 동굴',x:FALL.x,z:-21.2,f:[0,-1]},{n:'젤리 둥지',x:NEST.x,z:NEST.z,f:[1,0]}];
const RIV=[[-128,-122],[-108,-116],[-72,-108],[-36,-94],[8,-90],[40,-62],[60,-42]];
export const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return hyp(x-a[0]-dx*t,z-a[1]-dz*t)};
const rivD=(x,z)=>{let d=1e9;for(let i=1;i<RIV.length;i++)d=Math.min(d,segD(x,z,RIV[i-1],RIV[i]));return d+(vn(x*.3,z*.3)-.5)*1.6};
export const roadX=z=>Math.sin((z-117)*.042)*8*sm(-112,-80,z)*sm(117,90,z);
export const paths=[[[0,60],[-40,44],[-80,38],[-93,34]],[[2,8],[24,2],[46,-8]],[[-2,-62],[-18,-66],[-36,-70],[-62,-73]],[[-7,88],[-22,92],[-37,90]],[[-7,72],[28,69],[52,74],[64,74]],[[-3,-99],[16,-104],[30,-100]],[[2,-26],[-14,-28],[-27,-26]],[[-62,-73],[-80,-54],[-92,-36]],[[14,5],[24,16],[29,27]]];
const pathD=(x,z)=>{let d=z>-128&&z<122?Math.abs(x-roadX(z)):99;for(const p of paths)for(let i=1;i<p.length;i++)d=Math.min(d,segD(x,z,p[i-1],p[i])+.5);return d};
export const flat=(h,x,z,s,r,t)=>lerp(t,h,sm(r,r*2,hyp(x-s.x,z-s.z)));
const _rh=new Map,rh0=t=>{if(!_rh.has(t))_rh.set(t,Math.max(1,3.2+(fbm(t.x*.014+20,t.z*.014+20)-.5)*13));return _rh.get(t)};
function rawH(x,z){let h=3.2+(fbm(x*.014+20,z*.014+20)-.5)*13+(fbm(x*.06,z*.06)-.5)*1.6;h=Math.max(h,1+h*.12);
  h=flat(h,x,z,CAMP,13,2);h=flat(h,x,z,{x:-46,z:-76},16,1.3);h=flat(h,x,z,GATE,9,2.6);h=flat(h,x,z,ARENA,20,2.8);h=flat(h,x,z,DRAFT,10,2.4);h=flat(h,x,z,WELL,9,5.6);h=flat(h,x,z,SUND,17,3.4);h=flat(h,x,z,GIANT,9,3.2);h=flat(h,x,z,{x:FALL.x,z:-29},8,1.15);h=flat(h,x,z,NEST,9,3.4);h=flat(h,x,z,LOOK,4,4.2);for(const t of [...TPS,...MURALS])h=flat(h,x,z,t,2.2,Math.max(1.6,rh0(t)));for(const t of CHESTS)if(t.x!==-100)h=flat(h,x,z,t,1.2,Math.max(1.4,rh0(t)));
  const p=pathD(x,z);h=lerp(h,h*.85-.1,1-sm(1,3.4,p));
  const ld=hyp(x-LAKE.x,z-LAKE.z)+(vn(x*.16,z*.16)-.5)*5;h=lerp(.75,h,sm(LAKE.r+1,LAKE.r+14,ld));h=lerp(-4.2,h,sm(LAKE.r-9,LAKE.r+2.5,ld));
  const rd=rivD(x,z),ford=1-sm(4,9,Math.abs(x-roadX(z)));h=lerp(Math.min(h,.8),h,sm(6,15,rd));h=lerp(lerp(-2.6,-.32,ford),h,sm(2.2,6,rd));
  const id=hyp(x-LAKE.x,z-LAKE.z);h=Math.max(h,lerp(1.5,-4,sm(5,10.5,id)));
  const md=hyp(x-MESA.x,z-MESA.z)+(vn(x*.22,z*.22)-.5)*2.4;h=lerp(MESA.top+(vn(x*.2,z*.2)-.5)*.6,h,sm(MESA.r-1,MESA.r+3.4,md));h=lerp(-.42,h,sm(2.6,5,hyp((x-FALL.x)*.8,z+28.2)));
  return h+Math.pow(sm(126,160,hyp(x,z)),1.5)*26*(.6+fbm(x*.05,z*.05))}
const fillH=f=>{const a=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)a[j*N+i]=f((i/(N-1)-.5)*W,(j/(N-1)-.5)*W);return a};
let hg=fillH(rawH);
export function gH(x,z){const u=clamp((x/W+.5)*(N-1),0,N-1.001),v=clamp((z/W+.5)*(N-1),0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return a+b<1?hg[k]+(hg[k+1]-hg[k])*a+(hg[k+N]-hg[k])*b:hg[k+N+1]+(hg[k+N]-hg[k+N+1])*(1-a)+(hg[k+1]-hg[k+N+1])*(1-b)}
const hT=tex(Uint16Array.from(hg,v=>T.DataUtils.toHalfFloat(v)),N,N,T.RedFormat,T.HalfFloatType);
/* 땅 색, 알파는 풀 길이 */
const CN=512;let cd=new Uint8Array(CN*CN*4);export const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const x=(i/CN-.5)*W,z=(j/CN-.5)*W,n=fbm(x*.05+3,z*.05),m=fbm(x*.12+40,z*.12),k=(j*CN+i)*4;
  let c=mix3([82,138,34],[150,188,44],sm(.32,.62,n));c=mix3(c,[196,190,70],sm(.54,.74,m)*.6);c=mix3(c,[46,108,52],sm(.44,.3,m)*.55);
  const p=1-sm(.8,2.3,pathD(x,z)+(vn(x*.8,z*.8)-.5)*1.6);c=mix3(c,mix3([188,140,88],[216,174,118],vn(x*2.4,z*2.4)),p);
  const h=gH(x,z),sh=sm(.95,.35,h);c=mix3(c,[206,182,128],sh);
  const sl=hyp(gH(x+.9,z)-gH(x-.9,z),gH(x,z+.9)-gH(x,z-.9))/1.8,rk=sm(.95,1.5,sl);c=mix3(c,mix3([116,110,112],[164,156,150],vn(x*.7,z*.7+h*.5)),rk);
  const cp=Math.max(1-sm(4,8,hyp(x-CAMP.x,z-CAMP.z)),1-sm(4.5,6.5,hyp(x-WELL.x,z-WELL.z)),(1-sm(10,16,Math.max(Math.abs(x-SUND.x),Math.abs(z-SUND.z))))*.75);c=mix3(c,[204,162,108],cp*.8);
  let bare=1-sm(1.2,2.6,Math.min(segD(x,z,[COIL.x,COIL.z],[MILL.x-3,MILL.z]),segD(x,z,[-52.3,-77.7],[LEAK.x,LEAK.z])+.4,hyp(x-LEAK.x,z-LEAK.z)-1.4,hyp(x-GIANT.x+3,z-GIANT.z)-3.4,hyp(x-NEST.x,z-NEST.z)-4.4,hyp(x-LOOK.x,z-LOOK.z)-1.6,hyp((x-FALL.x)*.8,z+22)-3,segD(x,z,[FALL.x,-15],[FALL.x,-7])-1.7,...[...TPS,...CHESTS,...MURALS].map(t=>hyp(x-t.x,z-t.z)-.6),...FIRES.map(f=>hyp(x-f.x,z-f.z)-1.2)));c=mix3(c,[164,138,84],bare*.55);
  const l=clamp((1-p)*(1-sh)*(1-rk)*(1-cp)*(1-bare*.93))*(.5+.75*fbm(x*.09+9,z*.09+2));cd[k]=c[0];cd[k+1]=c[1];cd[k+2]=c[2];cd[k+3]=clamp(l)*255}
export const dens=(x,z)=>cd[(clamp((z/W+.5)*CN|0,0,CN-1)*CN+clamp((x/W+.5)*CN|0,0,CN-1))*4+3]/255;
const cT=tex(cd,CN,CN,T.RGBAFormat,T.UnsignedByteType,{colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const nd=new Uint8Array(256*256*4);{const per=(x,y,f)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>H((i%f)+f*3,(j%f)+f*7);return lerp(lerp(q(a,b),q(a+1,b),u),lerp(q(a,b+1),q(a+1,b+1),u),v)};
for(let j=0;j<256;j++)for(let i=0;i<256;i++){const k=(j*256+i)*4,s=f=>per(i/256*f,j/256*f,f);nd[k]=(s(4)*.5+s(8)*.3+s(16)*.2)*255;nd[k+1]=(s(16)*.45+s(32)*.35+s(64)*.2)*255;nd[k+2]=s(128)*255;nd[k+3]=255}}
export const nT=tex(nd,256,256,T.RGBAFormat,T.UnsignedByteType,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});

/* 원소 지도: 땅, 풀, 물이 함께 얼고 젖고 그을린다. R 서리 G 젖음 B 그을음 */
const SN=640,SC=SN/W,TS=16,TN=SN/TS,st=[0,1,2,3].map(()=>new Float32Array(SN*SN)),sb=new Uint8Array(SN*SN*4),hot=new Float32Array(TN*TN);
const sT=tex(sb,SN,SN,T.RGBAFormat,T.UnsignedByteType);
export const FROST=0,WET=1,CHAR=2,BURN=3;const LIFE=[19,16,24,5]; // BURN 은 풀이 타는 자리. 밟은 젤리에 불이 옮는다
export function burn(x,z,r){const cx=(x/W+.5)*SN,cz=(z/W+.5)*SN,q=r*SC;for(let j=Math.max(0,cz-q|0);j<=Math.min(SN-1,cz+q);j++)for(let i=Math.max(0,cx-q|0);i<=Math.min(SN-1,cx+q);i++){const d=hyp(i+.5-cx,j+.5-cz)/q,k=j*SN+i;if(d>=1||st[0][k]>.1||st[1][k]>.3)continue;const v=Math.min(1,(1-d)*2.2);if(v>st[2][k])st[2][k]=v;if(v>st[3][k])st[3][k]=v;hot[(j/TS|0)*TN+(i/TS|0)]=25}}
export function paint(ch,x,z,r,s=1){const cx=(x/W+.5)*SN,cz=(z/W+.5)*SN,q=r*SC,[F,G,B]=st;
  for(let j=Math.max(0,cz-q|0);j<=Math.min(SN-1,cz+q);j++)for(let i=Math.max(0,cx-q|0);i<=Math.min(SN-1,cx+q);i++){const d=hyp(i+.5-cx,j+.5-cz)/q;if(d>=1)continue;const v=s*Math.min(1,(1-d)*2),k=j*SN+i;
    if(ch===FROST){if(v>F[k])F[k]=v;G[k]*=.3;B[k]=st[3][k]=0}else if(ch===WET){if(v>G[k])G[k]=v;B[k]=st[3][k]=0}else{if(F[k]>.1){F[k]=0;G[k]=Math.max(G[k],.8)}else if(G[k]>.3)G[k]=0;else if(v>B[k])B[k]=v}
    hot[(j/TS|0)*TN+(i/TS|0)]=25}}
export const at=(ch,x,z)=>st[ch][clamp((z/W+.5)*SN|0,0,SN-1)*SN+clamp((x/W+.5)*SN|0,0,SN-1)];
let sAcc=0;export function groundTick(dt){sAcc+=dt;if(sAcc<(Q.lv>1?.07:.14))return;const e=sAcc;sAcc=0;const D=LIFE.map(l=>e/l);sT.clearUpdateRanges();let any=0;
  for(let t=0;t<hot.length;t++){if(hot[t]<=0)continue;hot[t]-=e;any=1;const ty=(t/TN|0)*TS,tx=t%TN*TS;for(let j=ty;j<ty+TS;j++){for(let i=tx;i<tx+TS;i++){const k=j*SN+i;for(let c=0;c<4;c++){const v=st[c][k];if(v>0)st[c][k]=v>D[c]?v-D[c]:0;sb[k*4+c]=st[c][k]*255}}sT.addUpdateRange((j*SN+tx)*4,TS*4)}}
  if(any)sT.needsUpdate=true}

export const U={t:{value:0},hT:{value:hT},cT:{value:cT},nT:{value:nT},sT:{value:sT},tG:{value:TX.grass},tD:{value:TX.dirt},tR:{value:TX.rock},zk:{value:0},lo:{value:0},well:{value:new T.Vector2(WELL.x,WELL.z)},cc:{value:new T.Vector2},push:{value:Array.from({length:12},()=>new T.Vector4(0,0,.01,0))},sun:{value:SUN},fogC:{value:FOG},fogR:{value:new T.Vector2(70,300)}};
export const patch=(m,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});f(s)};m.customProgramCacheKey=()=>f.toString();return m};
export const GST=`vec3 gst(vec2 w){vec4 s=texture2D(sT,w/${W}.+.5);if(max(s.r,max(s.g,s.b))<.08)return vec3(0.);float n=texture2D(nT,w*.11).g*.6+texture2D(nT,w*.4).g*.4;return smoothstep(vec3(.22,.12,.18),vec3(.42,.42,.6),s.rgb*(.55+n*.95));}
float gbn(vec2 w){return texture2D(sT,w/${W}.+.5).a;}\n`;
const HUV=`(w/${W}.+.5)*${(N-1)/N}+${.5/N}`;

/* 땅 */
const LCN=8,landI=[];{const q=(N-1)/LCN;for(let cj=0;cj<LCN;cj++)for(let ci=0;ci<LCN;ci++){const id=new Uint32Array(q*q*6);let k=0;for(let j=cj*q;j<(cj+1)*q;j++)for(let i=ci*q;i<(ci+1)*q;i++){const a=j*N+i;id.set([a,a+N,a+1,a+N,a+N+1,a+1],k);k+=6}landI.push([new T.BufferAttribute(id,1),((ci+.5)/LCN-.5)*W,((cj+.5)/LCN-.5)*W])}}
const landG=h=>{const g=new T.PlaneGeometry(W,W,N-1,N-1);g.rotateX(-PI/2);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,h[k]);g.computeVertexNormals();
/* 땅은 64조각이다. 점은 함께 쓰고, 화면에 걸리는 조각만 그린다 */
return landI.map(([ix,x,z],c)=>{const q=new T.BufferGeometry();q.setAttribute('position',p);q.setAttribute('normal',g.attributes.normal);q.setIndex(ix);let lo=1e9,hi=-1e9;for(const k of ix.array){const y=h[k];if(y<lo)lo=y;if(y>hi)hi=y}const r=W/LCN/2;q.boundingSphere=new T.Sphere(new V3(x,(lo+hi)/2,z),Math.hypot(r,r,(hi-lo)/2)+.5);return q})};
const landMat=patch(new T.MeshLambertMaterial(),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;uniform sampler2D cT,nT,sT,tG,tD,tR;uniform float zk,t,lo;uniform vec2 well;\n${GST}`)
  .replace('#include <emissivemap_fragment>',`if(zk>.5&&zk<1.5){float lk=1.-smoothstep(.0,.05,abs(texture2D(nT,vW.xz*.09).g-.5));totalEmissiveRadiance+=vec3(1.6,.32,.03)*lk*smoothstep(1.5,.05,vW.y)*(.75+.25*sin(t*1.7+vW.x*.4));}
   {float cz=g.z;if(cz>.01){float bz=gbn(vW.xz);float e1=texture2D(nT,vW.xz*.55).g,e2=texture2D(nT,vW.xz*1.7+.3).r;float eb=smoothstep(.60-.22*bz,.74-.20*bz,e1*.65+e2*.35)*cz*max(bz,.35*smoothstep(.45,.95,cz));totalEmissiveRadiance+=mix(vec3(1.0,.07,.0),vec3(2.2,.75,.08),smoothstep(.5,.75,e2)*bz)*eb*(.75+.25*sin(t*5.+e1*30.));}}`)
  .replace('#include <color_fragment>',`vec2 w=vW.xz;vec4 q=texture2D(cT,w/${W}.+.5);vec3 fn=abs(normalize(cross(dFdx(vW),dFdy(vW))));float st=smoothstep(.75,.45,fn.y);
   float n=mix(texture2D(nT,w*.35).g,texture2D(nT,vec2(w.x+w.y,vW.y*1.6)*.12).g,st),n2=texture2D(nT,w*.9).b;float far=smoothstep(14.,40.,distance(w,cameraPosition.xz));
   vec3 k=vec3(1.);if(lo<.5){vec3 k1=mix(texture2D(tD,w*.24).rgb*2.,texture2D(tG,w*.3).rgb*2.,smoothstep(.08,.4,q.a)),k2=texture2D(tR,vec2((w.x+w.y)*.13,vW.y*.17)).rgb*2.;k=mix(k1,k2,st);}k=mix(k,vec3(1.),far*.45);
   vec3 c=q.rgb*(.84+.32*n)*mix(vec3(1.),k*k,.85);c*=mix(1.,mix(.62,1.12,far),q.a);vec3 g=gst(w);
   c=mix(c,c*vec3(.5,.52,.58),g.y*.85);c=mix(c,vec3(.05,.04,.035)*(.6+n),g.z*.8);c=mix(c,mix(vec3(.22,.47,.70),vec3(.62,.82,.95),n*.8+n2*.35),g.x*.92);diffuseColor.rgb=c;if(distance(w,well)<2.9)discard;`)});
const landGs=landG(hg),lands=landGs.map(g=>{const m=new T.Mesh(g,landMat);m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m);return m});

/* 풀 */
const PS=58,GMAX=50000,gg=new T.InstancedBufferGeometry();
{const pos=[],id=[];for(let b=0;b<3;b++){const a=b*2.2+.3,ox=Math.cos(a)*.1,oz=Math.sin(a)*.1,cx=Math.cos(a*1.7),cz=Math.sin(a*1.7),k=pos.length/3;for(const [u,y] of [[-.5,0],[.5,0],[-.38,.5],[.38,.5],[0,1]])pos.push(ox+cx*u*.09,y*(1-b*.17),oz+cz*u*.09);id.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
 gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));gg.setIndex(id);const o=new Float32Array(GMAX*4);for(let i=0;i<o.length;i++)o[i]=Math.random();gg.setAttribute('ofs',new T.InstancedBufferAttribute(o,4))}
const wide={value:1};
const grass=new T.Mesh(gg,patch(Object.assign(new T.MeshLambertMaterial({side:T.DoubleSide}),{userData:{u:{wide}}}),s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
  attribute vec4 ofs;varying vec3 vC;uniform sampler2D hT,cT,nT,sT;uniform float t,wide;uniform vec2 cc;uniform vec4 push[12];float hh(vec2 w){return texture2D(hT,${HUV}).r;}\n${GST}`)
  .replace('#include <beginnormal_vertex>',`vec2 w=ofs.xy*${PS}.;w+=floor((cc-w)/${PS}.+.5)*${PS}.;float h0=hh(w);vec3 objectNormal=normalize(vec3(h0-hh(w+vec2(1.2,0.)),1.2,h0-hh(w+vec2(0.,1.2))));`)
  .replace('#include <begin_vertex>',`vec4 q=texture2D(cT,w/${W}.+.5);float y=position.y;vec3 g=gst(w);float f=g.x;
   float ed=1.-smoothstep(${PS*.36},${PS*.49},distance(w,cc));ed*=smoothstep(.5,1.7,distance(w,cameraPosition.xz));float bn=gbn(w),hb=smoothstep(.10,.55,bn+(ofs.z-.5)*.35)*g.z;float len=q.a*(.44+.5*ofs.z)*ed*step(max(abs(w.x),abs(w.y)),${W/2-2}.)*(1.-g.z*.74*(1.-hb*.75))*(1.-g.y*.62*(1.-f));if(q.a<.12)len=0.;
   float an=ofs.w*6.283,ca=cos(an),sa=sin(an);vec3 p=vec3(position.x*ca-position.z*sa,0.,position.x*sa+position.z*ca)*(1.+ofs.z*.5)*wide*smoothstep(0.,.15,len);
   float gust=texture2D(nT,w*.018+vec2(t*.035,t*.02)).r;vec2 bend=vec2(.75,.45)*(gust*gust*1.5-.1)+vec2(sin(t*2.3+w.x*1.3+an),cos(t*1.9+w.y*1.7))*.09;bend*=1.-f*.85;bend+=vec2(ca,sa)*(.22+g.y*.35);
   for(int i=0;i<12;i++){vec2 d=w-push[i].xy;float l=length(d),k=1.-smoothstep(push[i].z*.35,push[i].z,l);bend+=d/max(l,.01)*k*1.5;len*=1.-k*.45;}
   vec3 transformed=vec3(w.x,h0-.04,w.y)+p;transformed.y+=y*len*(1.-.22*dot(bend,bend)*y);transformed.xz+=bend*y*y*len;
   vec3 c=q.rgb*mix(.42,1.5,y)*(.84+.32*ofs.z);c+=vec3(.10,.10,.02)*y*smoothstep(.5,.75,gust);c=mix(c,c*vec3(1.35,.92,.6),step(.93,ofs.w)*y);c=mix(c,c*vec3(.55,.68,.72),g.y*.7);c=mix(c,vec3(.045,.03,.025),g.z*.94);c=mix(c,mix(vec3(.95,.07,.0),vec3(2.6,.85,.07),smoothstep(.25,.9,y+(ofs.w-.5)*.6)),hb*(.35+.65*step(.35,fract(ofs.w*7.3+t*(.6+ofs.z)))));
   vC=mix(c,mix(vec3(.10,.32,.55),vec3(.58,.82,.98),y),f);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>','diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}));
grass.frustumCulled=false;grass.receiveShadow=true;root.add(grass);
export const grassC=PS*.33;

/* 하늘, 먼 산 */
const sky=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform sampler2D nT;uniform float t,zk;uniform vec3 sun,fogC;void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.66,.83,.90),vec3(.16,.50,.86),smoothstep(0.,.30,y));c=mix(c,vec3(.03,.22,.62),smoothstep(.2,.9,y));if(zk>.5){c=mix(vec3(1.05,.42,.18),vec3(.34,.14,.15),smoothstep(0.,.32,y));c=mix(c,vec3(.10,.06,.09),smoothstep(.25,.9,y));}
 if(zk>1.5){c=mix(vec3(.24,.30,.52),vec3(.09,.10,.24),smoothstep(0.,.34,y));c=mix(c,vec3(.03,.03,.09),smoothstep(.25,.9,y));}
 if(zk>2.5){c=mix(vec3(.62,.60,.78),vec3(.10,.20,.42),smoothstep(0.,.30,y));c=mix(c,vec3(.015,.035,.14),smoothstep(.2,.8,y));vec2 st=n.xz/(n.y+.05)*26.;float sd=fract(sin(dot(floor(st),vec2(12.9898,78.233)))*43758.5453);c+=vec3(.9,.95,1.1)*step(.985,sd)*smoothstep(.5,.0,length(fract(st)-.5))*smoothstep(.18,.5,y);
  for(int i=0;i<3;i++){float I=float(i);vec2 A=n.xz/(n.y+.30);float w=A.y*.9+A.x*.25-I*.42+.55+.30*(texture2D(nT,vec2(A.x*.10+I*.37,t*.004+I*.2)).r-.5)*3.;float cu=exp(-abs(w)*mix(5.,16.,step(0.,w)));float ray=.45+.9*texture2D(nT,vec2(A.x*.55+t*.006*(1.+I),I*.31+t*.003)).g;c+=mix(vec3(.10,1.05,.55),vec3(.55,.20,1.05),smoothstep(0.,.32,w+.10+I*.05))*cu*ray*ray*.62*smoothstep(.06,.26,y);}}
 float s=max(dot(n,sun),0.);c+=(zk>2.5?vec3(.75,.60,.62)*(pow(s,10.)*.30+pow(s,900.)*3.):zk>1.5?vec3(.45,.50,.80)*pow(s,6.)*.22:vec3(1.,.72,.36)*(pow(s,8.)*.35+pow(s,600.)*8.));vec2 p=n.xz/(n.y+.16);float k=texture2D(nT,p*.07+t*.0012).r*.62+texture2D(nT,p*.21+t*.002).r*.28+texture2D(nT,p*.6).g*.1;
 float a=smoothstep(.53,.68,k)*smoothstep(.02,.2,n.y);float l=smoothstep(.6,.85,k);if(zk>1.5&&zk<2.5)a=smoothstep(.34,.60,k)*smoothstep(.0,.10,n.y);if(zk>2.5)a*=.30;c=mix(c,zk>2.5?vec3(.52,.55,.74):zk>1.5?mix(vec3(.15,.17,.30),vec3(.025,.027,.07),smoothstep(.40,.70,k)):zk>.5?mix(vec3(.62,.26,.17),vec3(.12,.08,.10),l*.8+.1):mix(vec3(1.06,1.02,.95),vec3(.62,.72,.84),l*.7),a*.9);c=mix(fogC,c,smoothstep(-.01,.09,n.y));gl_FragColor=vec4(c,1.);${TM}\n}`}));root.add(sky);const mts=[];
for(const [r,h,c,s] of [[520,105,'#93b4dc',1],[400,62,'#7fa3c4',5]]){const n=160,p=[],id=[];for(let i=0;i<=n;i++){const a=i/n*TAU,q=(i%n)/n*24,y=h*(.25+1.5*Math.pow(fbm(q+s*9,s),1.5));p.push(Math.cos(a)*r,-20,Math.sin(a)*r,Math.cos(a)*r,y,Math.sin(a)*r);if(i<n){const k=i*2;id.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false}));mts.push(m);root.add(m)}

/* 물: 수면 하나, 언 곳은 얼음이 된다 */
export function sea(par,w,h,x,z){const g=new T.PlaneGeometry(w,h);g.rotateX(-PI/2);const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,uniforms:U,vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
fragmentShader:`varying vec3 v;uniform sampler2D nT,sT,hT;uniform float t,zk;uniform vec3 sun,fogC;uniform vec2 fogR;\n${GST}void main(){vec2 w=v.xz;float dep=v.y-texture2D(hT,${HUV}).r;if(dep<-.12)discard;vec3 V=normalize(cameraPosition-v);
 vec2 a=texture2D(nT,w*.09+t*.02).rg-.5,b=texture2D(nT,w*.17-t*.025).rg-.5;vec3 n=normalize(vec3((a.x+b.y)*.45,1.,(a.y+b.x)*.45));float f=pow(1.-max(dot(n,V),0.),4.);dep=clamp(dep*.55,0.,1.);
 vec3 c=zk>2.5?mix(vec3(.10,.42,.56),vec3(.008,.09,.21),dep):mix(vec3(.14,.62,.62),vec3(.01,.27,.42),dep);c=mix(c,vec3(.45,.66,.80),f*.9+.08);c+=vec3(1.,.85,.6)*pow(max(dot(reflect(-sun,n),V),0.),180.)*3.;float al=mix(.5,.95,smoothstep(0.,.7,dep));c+=(1.-smoothstep(.02,.1,dep+a.x*.08))*.35;
 float ic=gst(w).x,cr=abs(texture2D(nT,w*.13).g-.5),cr2=abs(texture2D(nT,w*.31+.3).g-.5);vec3 ice=mix(vec3(.30,.62,.80),vec3(.72,.90,.98),texture2D(nT,w*.06).r);ice+=((1.-smoothstep(0.,.02,cr))+(1.-smoothstep(0.,.014,cr2))*.6)*.5;ice=mix(ice,vec3(.8,.88,.92),pow(1.-V.y,3.)*.5);
 c=mix(c,ice,ic);c=mix(c,fogC,smoothstep(fogR.x,fogR.y,distance(cameraPosition,v)));gl_FragColor=vec4(c,mix(al,.97,ic));${TM}\n}`}));m.position.set(x,WL,z);m.renderOrder=1;par.add(m)}
sea(scene,250,150,-10,-62);

/* 툰 재질 */
const grad=tex(new Uint8Array([105,170,235,255]),4,1,T.RedFormat,T.UnsignedByteType,{magFilter:T.NearestFilter,minFilter:T.NearestFilter,unpackAlignment:1});
export const toonF=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float sway,t;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;{float k=clamp(-position.y,0.,1.);transformed.z+=sway*k*(.35*k+.09*sin(t*7.+position.x*7.+k*4.));transformed.x+=sway*k*.04*sin(t*5.+k*5.);}');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform sampler2D nT;uniform float iceK;').replace('#include <color_fragment>','#include <color_fragment>\nfloat pn=texture2D(nT,vO.xy*.55+vO.z*.4).g;diffuseColor.rgb*=.78+.42*pn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.50,.86),iceK*.85);')
 .replace('#include <opaque_fragment>','float rim=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=diffuseColor.rgb*rim*.55;\n#include <opaque_fragment>')};
// 그림을 입힌 것은 붓자국이 이미 있어 얼룩을 약하게 준다
export const toonP=s=>{toonF(s);s.fragmentShader=s.fragmentShader.replace('.78+.42*pn','.98+.1*pn')};
export const ZERO={value:0};
export const toonM=(c,o={},u={},f=toonF)=>{const m=new T.MeshToonMaterial({color:c,gradientMap:grad,...o});m.userData.u={sway:ZERO,iceK:ZERO,...u};return patch(m,f)};
export const line=(lw,u={})=>{const m=new T.MeshBasicMaterial({color:'#2a1c20',side:T.BackSide});m.userData.u={sway:ZERO,lw:{value:lw},...u};return patch(m,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float sway,t,lw;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float k=clamp(-position.y,0.,1.);transformed.z+=sway*k*(.35*k+.09*sin(t*7.+position.x*7.+k*4.));transformed.x+=sway*k*.04*sin(t*5.+k*5.);}transformed+=normalize(normal)*lw;')})};
export const LINE=line(.014);
export function part(par,g,m,x=0,y=0,z=0,ln=LINE){const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;if(ln)a.add(new T.Mesh(g,ln));par.add(a);return a}
/* 이름이 앞말_재료 인 모델 조각을 한 덩어리로 묶는다 */
export const kitM=toonM('#d6cfca',{vertexColors:true});
export function kit(src,pre,pal){const gs=[];for(const n in src){const m=pre?(n.startsWith(pre+'_')?n.slice(pre.length+1):null):n;if(!pal[m])continue;const s=src[n],g=s.index?s.toNonIndexed():s.clone(),u=g.attributes.uv,c=new T.Color(pal[m]),N=g.attributes.position.count,q=new Float32Array(N*3);for(let i=0;i<N;i++){const k=u?u.getX(i)*2:1;q.set([c.r*k,c.g*k,c.b*k],i*3)}for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.setAttribute('color',new T.BufferAttribute(q,3));gs.push(g)}return mergeGeometries(gs)}
export const sph=(r,sx=1,sy=1,sz=1,d=20)=>new T.SphereGeometry(r,d,Math.ceil(d*.7)).scale(sx,sy,sz);
export const xf=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>g.applyMatrix4(new T.Matrix4().compose(new V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V3(1,1,1)));

/* 나무, 덤불, 바위, 유적, 꽃 */
export const solids=[];let cell=new Map();const ck=(x,z)=>(Math.floor(x/8)+99)*999+Math.floor(z/8)+99;
export const near=function*(x,z){const a=Math.floor(x/8),b=Math.floor(z/8);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const c=cell.get((i+99)*999+j+99);if(c)yield* c}};
export const solid=(x,z,r,h=9,q=h)=>{const s={x,z,r,h:gH(x,z)+h,q:gH(x,z)+q};solids.push(s);const k=ck(x,z);cell.has(k)?cell.get(k).push(s):cell.set(k,[s])};
const leafT=TX.leaf;
const LP=[],LN=[],LU=[],LC=[],LQ=[];
function blob(cx,cy,cz,r,n,col,sq=.8){const c=new T.Color(col);for(let i=0;i<n;i++){const a=R()*TAU,y=R()*1.75-.75,q=Math.sqrt(Math.max(0,1-y*y)),nx=Math.cos(a)*q,nz=Math.sin(a)*q,k=r*(.68+R()*.32),s=r*(.4+R()*.26);const nn=new V3(nx,y,nz).normalize(),u=new V3(R()-.5,R()-.5,R()-.5).cross(nn).normalize(),v=nn.clone().add(new V3((R()-.5)*.9,(R()-.5)*.9,(R()-.5)*.9)).cross(u).normalize(),b=LP.length/3,l=.55+.5*(y*.5+.5)+R()*.12;
  for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,1]]){LP.push(cx+nx*k+(u.x*e+v.x*f)*s,cy+y*k*sq+(u.y*e+v.y*f)*s,cz+nz*k+(u.z*e+v.z*f)*s);LN.push(nx,y+.25,nz);LU.push(e*.5+.5,.5-f*.5);LC.push(c.r*l,c.g*l,c.b*l)}LQ.push([b,b+1,b+2,b,b+2,b+3])}}
const trunk=[],stones=[];
function tree(x,z,s,col){const y=gH(x,z)-.15,h=(2.6+R()*1.2)*s,g=new T.CylinderGeometry(.17*s,.42*s,h,8,5),p=g.attributes.position,lx=(R()-.5)*.9,lz=(R()-.5)*.9;for(let i=0;i<p.count;i++){const t=p.getY(i)/h+.5,a=Math.atan2(p.getZ(i),p.getX(i)),f=1+(1-t)**3*(.5+.5*Math.sin(a*5+x));p.setXYZ(i,p.getX(i)*f+lx*t*t*s,p.getY(i)+h/2,p.getZ(i)*f+lz*t*t*s)}
  g.translate(x,y,z);trunk.push(g);const tx=x+lx*s,tz=z+lz*s,ty=y+h;blob(tx,ty+.9*s,tz,1.75*s,52,col);for(let i=0;i<5;i++){const a=i*1.257+R(),d=1.35*s;blob(tx+Math.cos(a)*d,ty+(.1+R()*.9)*s,tz+Math.sin(a)*d,(1+R()*.35)*s,28,col)}solid(x,z,.5*s)}
const greens=['#6f8f2c','#88962f','#4f7f35','#a3932f','#5d8a3a'];
const busy=(x,z,m=0)=>gH(x,z)<.7+m||pathD(x,z)<4||hyp(x-CAMP.x,z-CAMP.z)<17||hyp(x-DRAFT.x,z-DRAFT.z)<14||hyp(x+46,z+76)<24||hyp(x-GATE.x,z-GATE.z)<10||hyp(x-ARENA.x,z-ARENA.z)<21||hyp(x-LAKE.x,z-LAKE.z)<13||hyp(x-WELL.x,z-WELL.z)<13||hyp(x-SUND.x,z-SUND.z)<19||hyp(x-GIANT.x,z-GIANT.z)<13||hyp(x-FALL.x,z+28)<12||hyp(x-NEST.x,z-NEST.z)<15||hyp(x-LOOK.x,z-LOOK.z)<7||[...TPS,...CHESTS,...MURALS].some(t=>hyp(x-t.x,z-t.z)<4.5);
const steep=(x,z)=>hyp(gH(x+1,z)-gH(x-1,z),gH(x,z+1)-gH(x,z-1))>1.5;
for(let i=0,n=0;i<2600&&n<135;i++){const a=R()*TAU,d=Math.sqrt(R())*146,x=Math.cos(a)*d,z=Math.sin(a)*d;if(busy(x,z)||steep(x,z))continue;let c=0;for(const q of near(x,z))if(hyp(q.x-x,q.z-z)<5.5)c=1;if(c||vn(x*.03+7,z*.03)<.42&&R()<.75)continue;tree(x,z,1.05+R()*.85,greens[R()*5|0]);n++}
for(let i=0;i<150;i++){const a=R()*TAU,d=Math.sqrt(R())*140,x=Math.cos(a)*d,z=Math.sin(a)*d;if(busy(x,z)||steep(x,z))continue;blob(x,gH(x,z)+.35,z,.75+R()*.55,26,greens[R()*5|0],.75)}
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LP,3));g.setAttribute('normal',new T.Float32BufferAttribute(LN,3));g.setAttribute('uv',new T.Float32BufferAttribute(LU,2));g.setAttribute('color',new T.Float32BufferAttribute(LC,3));for(let i=LQ.length-1;i>0;i--){const j=R()*(i+1)|0;[LQ[i],LQ[j]]=[LQ[j],LQ[i]]}g.setIndex(LQ.flat());
 const m=patch(new T.MeshLambertMaterial({map:leafT,alphaTest:.5,vertexColors:true,side:T.DoubleSide}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float t;uniform sampler2D sT;varying vec3 vF;').replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.xz+=vec2(sin(t*1.4+position.x*.8+position.y),cos(t*1.2+position.z*.9))*.045;vF=smoothstep(.3,.6,texture2D(sT,position.xz/${W}.+.5).rgb);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*2.6,vec3(.8,.93,1.),vF.x*.8);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')});
 const l=new T.Mesh(g,m);l.castShadow=l.receiveShadow=true;scene.add(l);
 Q.onset.push(()=>{g.setDrawRange(0,Math.floor(LQ.length*Q.leaf)*6);gg.instanceCount=GMAX*Q.g|0;U.lo.value=Q.lv?0:1;wide.value=Q.g>.7?1:Q.g>.3?1.35:2})}
{const m=new T.Mesh(mergeGeometries(trunk),toonM('#96a39b',{map:TX.bark},{},toonP));m.castShadow=m.receiveShadow=true;scene.add(m)}
function rock(x,z,s,y0=0,sy=.75,col=true){const g=new T.IcosahedronGeometry(s,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.72+.55*vn(X/s*1.7+x+9,Z/s*1.7+Y/s*1.3+z+9);p.setXYZ(i,X*k,Y*k*sy,Z*k)}g.rotateY(R()*6);g.translate(x,gH(x,z)+y0,z);g.deleteAttribute('uv');g.computeVertexNormals();stones.push(g);if(col&&s>.5)solid(x,z,s*.85,s*sy+y0)}
for(let i=0;i<110;i++){const a=R()*TAU,d=Math.sqrt(R())*140,x=Math.cos(a)*d,z=Math.sin(a)*d;if(busy(x,z,-9)&&gH(x,z)>.7)continue;rock(x,z,.22+R()*R()*1.4)}
for(let i=0;i<26;i++){const a=i/26*TAU+R()*.1,d=MESA.r+2.6+R()*1.2;if(Math.abs(Math.sin(a)-1)<.12||Math.sin(a)<-.93)continue;rock(MESA.x+Math.cos(a)*d,MESA.z+Math.sin(a)*d,.8+R()*1.5,.2,1.1)}
for(let i=0;i<18;i++){const a=R()*TAU,d=7+R()*2.4;rock(LAKE.x+Math.cos(a)*d,LAKE.z+Math.sin(a)*d,.3+R()*.5,0,.75,false)}
function brick(x,y,z,w,h,d,ry){const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i),e=[Math.abs(v.x/w)>.49,Math.abs(v.y/h)>.49,Math.abs(v.z/d)>.49].filter(Boolean).length;v.multiplyScalar(1-(e-1)*.05);v.x+=(H(v.x*9+x,v.y*7+z)-.5)*.05;v.y+=(H(v.z*9+z,v.x*5+y)-.5)*.05;p.setXYZ(i,v.x,v.y,v.z)}xf(g,x,y,z,(R()-.5)*.06,ry+(R()-.5)*.09,(R()-.5)*.06);const q=g.toNonIndexed();q.deleteAttribute('uv');q.computeVertexNormals();stones.push(q)}
function wall(x,z,a,n,hg){for(let i=0;i<n;i++){const px=x+Math.cos(a)*i*.92,pz=z-Math.sin(a)*i*.92,k=Math.max(1,Math.round(hg*(1-.75*Math.abs(vn(i*.6+x,z)*1.4-.35)))),b=gH(px,pz);for(let j=0;j<k;j++)brick(px+Math.cos(a)*(j%2?.45:0),b+.15+j*.4,pz-Math.sin(a)*(j%2?.45:0),.86,.38,.62,a);solid(px,pz,.6,k*.4)}}
function pillar(x,z,h){const b=gH(x,z);for(let j=0;j<h/.62;j++){const g=xf(new T.CylinderGeometry(.46,.5,.6,9,1),x+(R()-.5)*.07,b+.25+j*.6,z+(R()-.5)*.07,(R()-.5)*.05,R()*3,(R()-.5)*.05),q=g.toNonIndexed();q.deleteAttribute('uv');stones.push(q)}brick(x,b+.05,z,1.4,.4,1.4,.2);solid(x,z,.65,h)}
wall(24,60,.4,9,3);wall(24,59,-1.2,6,4);pillar(33,52,4);pillar(36,57,2.6);wall(-30,16,.9,8,3);pillar(-24,8,3.4);wall(70,40,-.3,9,3);pillar(66,48,4.4);wall(60,-92,.5,8,4);pillar(70,-100,4.8);pillar(64,-103,3);wall(-70,72,-.6,8,3);pillar(-62,62,3.8);
/* 관문 */
for(const s of [-1,1]){solid(s*4.3,GATE.z,1.1);for(let i=0;i<7;i++){const x=s*(6.6+i*1.5),b=gH(x,GATE.z+Math.abs(i)*.5);for(let j=0;j<Math.max(1,6-i+(i%2));j++)brick(x+(j%2?.4:0),b+.2+j*.55,GATE.z+i*.5,1.45,.52,1,-s*.32);solid(x,GATE.z+i*.5,.9,5)}}
{const g=new T.Mesh(MD.gate.gate,toonM('#ffffff',{map:TX.gate},{},toonP));g.add(new T.Mesh(MD.gate.gate,line(.05)));g.castShadow=g.receiveShadow=true;g.position.set(GATE.x,gH(GATE.x,GATE.z)-.12,GATE.z);scene.add(g)}
/* 야영지 불자리와 모닥불 돌 */
for(const f of [...FIRES,{x:CAMP.x+3.2,z:CAMP.z-3}])for(let i=0;i<9;i++){const a=i/9*TAU;rock(f.x+Math.cos(a)*.95,f.z+Math.sin(a)*.95,.24,.05,.8,false)}
{const g=mergeGeometries(stones.map(s=>s.index?s.toNonIndexed():s)),m=patch(new T.MeshLambertMaterial({color:'#a79d96'}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;uniform sampler2D nT,sT;\n${GST}`).replace('#include <color_fragment>',`float a=texture2D(nT,vO.xy*.3+vO.z*.17).g,b=texture2D(nT,vO.zy*.8+vO.x*.4).g;vec3 fn=normalize(cross(dFdx(vO),dFdy(vO)));vec3 c=diffuseColor.rgb*(.55+.8*a)*(.8+.4*b);c=mix(c,vec3(.30,.44,.05)*(.7+.7*b),smoothstep(.46,.68,a+fn.y*.22)*.6);vec3 g=gst(vO.xz);c*=1.-g.y*.4;c=mix(c,vec3(.78,.92,1.),g.x*(.55+.4*b));diffuseColor.rgb=c;`)});
 const s=new T.Mesh(g,m);s.castShadow=s.receiveShadow=true;scene.add(s)}
/* 꽃 */
{const n=4200,g=new T.InstancedBufferGeometry();
 const p=new T.PlaneGeometry(1.35,2.7);p.translate(0,-.75,0);g.index=p.index;g.attributes.position=p.attributes.position;g.attributes.uv=p.attributes.uv;const o=[],q=[];
 while(o.length<n*4){const a=R()*TAU,d=Math.sqrt(R())*138,cx=Math.cos(a)*d,cz=Math.sin(a)*d,co=[R()*4|0,.88+R()*.2,0];for(let i=0;i<9;i++){const X=cx+(R()+R()-1)*2.6,Z=cz+(R()+R()-1)*2.6,l=dens(X,Z);if(l<.2)continue;o.push(X,gH(X,Z)+.24+l*.42*(.5+R()*.6),Z,.13+R()*.07);q.push(...co,R()*TAU)}}
 g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(o),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(q),4));g.instanceCount=q.length/4;
 const f=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,m:{value:TX.flower}},vertexShader:`attribute vec4 a,b;varying vec2 u;varying vec4 c;uniform float t;uniform sampler2D nT,sT;void main(){u=vec2((uv.x+b.x)*.25,1.-uv.y);float s=sin(b.w),k=cos(b.w);vec3 p=position*a.w*1.15;p.xz=mat2(k,s,-s,k)*p.xz;float g=texture2D(nT,a.xz*.018+vec2(t*.035,t*.02)).r;vec3 e=smoothstep(.3,.5,texture2D(sT,a.xz/${W}.+.5).rgb);p.xz+=(vec2(.22,.13)*g+vec2(sin(t*2.3+a.x),cos(t*2.+a.z))*.04)*(1.-e.x);p*=1.-e.z;vec4 v=viewMatrix*vec4(p+a.xyz,1.);c=vec4(mix(vec3(b.y),vec3(.7,.92,1.),e.x),smoothstep(70.,220.,-v.z));gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec2 u;varying vec4 c;uniform sampler2D m;uniform vec3 fogC;void main(){vec4 q=texture2D(m,u);if(q.a<.5)discard;gl_FragColor=vec4(mix(q.rgb*c.rgb*.95,fogC,c.a),1.);${TM}\n}`}));f.frustumCulled=false;scene.add(f)}

/* 걸을 수 있는 높이 */
export let zi=0;const crust=(x,z)=>at(FROST,x,z)>.36||zi===1&&at(WET,x,z)>.36; // 용암은 물이나 얼음에 식으면 굳는다
export const lava=(x,z)=>zi===1&&gH(x,z)<WL-.12&&!crust(x,z);
export const floorAt=(x,z)=>{const h=gH(x,z);if(h<WL&&zi!==2)return crust(x,z)?WL+.03:Math.max(h,WL-1.25);return h};
export const water=(x,z)=>(zi===0||zi===3)&&gH(x,z)<WL-.08&&at(FROST,x,z)<=.36;
export const deep=(x,z)=>(zi===0||zi===3)&&gH(x,z)<WL-1&&at(FROST,x,z)<=.36;
/* 전류가 흐르는 물: 강과 바다, 땅에 고인 물. 얼음과 식은 용암에는 흐르지 않는다 */
export const wetAt=(x,z)=>water(x,z)||at(WET,x,z)>.45&&at(FROST,x,z)<=.36&&!(zi===1&&gH(x,z)<WL-.12);
const FS=1.2,fk=(x,z)=>Math.round(x/FS)*1e4+Math.round(z/FS);
// 닿은 곳에서 13m 안에 이어져 있는 물을 찾는다
export function flood(x,z,R=13){const L=new Map,q=[];const add=(a,b)=>{const k=fk(a,b);if(L.has(k)||hyp(a-x,b-z)>R||!wetAt(a,b))return;const p=[a,b];L.set(k,p);q.push(p)};const a=Math.round(x/FS)*FS,b=Math.round(z/FS)*FS;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)add(a+i*FS,b+j*FS);while(q.length){const [u,v]=q.pop();add(u+FS,v);add(u-FS,v);add(u,v+FS);add(u,v-FS)}return L}
export const inFlood=(L,x,z)=>{if(!wetAt(x,z))return false;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(L.has(fk(x+i*FS,z+j*FS)))return true;return false};
export function bump(o,r){for(const s of near(o.x,o.z)){if((o.y??0)>s.h)continue;const dx=o.x-s.x,dz=o.z-s.z,m=s.r+r,d=hyp(dx,dz);if(d<m&&d>1e-4){o.x=s.x+dx/d*m;o.z=s.z+dz/d*m}}const d=hyp(o.x,o.z);if(d>EDGE){o.x*=EDGE/d;o.z*=EDGE/d}}

/* ───── 지역 갈아 끼우기 ───── */
const ZS=[{hg,cd,cell,g:landGs,fog:'#b3d0e0',fr:[70,300],sun:['#ffe2ae',3.6],hemi:['#bfe0ff','#7d8a4a',1.5],mt:['#93b4dc','#7fa3c4']}];
export const landC=(o,f)=>{const a=new Uint8Array(CN*CN*4);for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const c=f((i/CN-.5)*W,(j/CN-.5)*W),k=(j*CN+i)*4;a[k]=clamp(c[0],0,255);a[k+1]=clamp(c[1],0,255);a[k+2]=clamp(c[2],0,255);a[k+3]=clamp(c[3])*255}return a};
/* h: 높이, c: 땅 색, build: 그 지역 물건 세우기. 짓는 동안에는 gH 와 solid 가 그 지역을 가리킨다 */
export function addZone(i,o,h,c,build){const a=fillH(h),z=ZS[i]={...o,hg:a,cell:new Map,g:landG(a)},b=[hg,cell];hg=a;cell=z.cell;try{z.cd=landC(z,c);return build()}finally{[hg,cell]=b}}
export function setZone(i){const z=ZS[i];zi=i;hg=z.hg;cd=z.cd;cell=z.cell;hT.image.data.set(Uint16Array.from(hg,v=>T.DataUtils.toHalfFloat(v)));hT.needsUpdate=true;cT.image.data.set(cd);cT.needsUpdate=true;lands.forEach((m,k)=>m.geometry=z.g[k]);
 st.forEach(a=>a.fill(0));sb.fill(0);hot.fill(0);sT.clearUpdateRanges();sT.needsUpdate=true;U.zk.value=i;U.well.value.set(i?9999:WELL.x,i?9999:WELL.z);ZG.forEach((g,k)=>g.visible=k===i);
 FOG.set(z.fog);root.fog.color.copy(FOG);U.fogR.value.set(...z.fr);root.fog.near=z.fr[0];root.fog.far=z.fr[1];sunL.color.set(z.sun[0]);sunL.intensity=z.sun[1];hemi.color.set(z.hemi[0]);hemi.groundColor.set(z.hemi[1]);hemi.intensity=z.hemi[2];mts.forEach((m,k)=>m.material.color.set(z.mt[k]))}
