// 지역을 짓는 데 함께 쓰는 도구: 땅 고르기, 바위와 나무 흩기, 관문, 벽화, 장치 규칙
import {T,V3,PI,TAU,clamp,lerp,sm,vn,fbm,hyp,ZG} from './base.js';
import {gH,solid,near,flat,segD,toonM,toonP,part,sph,line,CAMP,GATE,ARENA,roadX} from './world.js';
import {iceMat} from './fx.js';
import {grp,mkSeal,mkGate,mkCamp} from './sites.js';
import {MD,TX} from './models.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),lathe=(p,n=22)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),flat3=(c,o=1)=>new T.MeshBasicMaterial({color:new T.Color(...c),transparent:o<1,opacity:o,depthWrite:o===1});
export const glassM=()=>new T.MeshBasicMaterial({color:'#cfeaf5',transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
/* 길과 장소에서 얼마나 떨어졌는지 */
export function lay(paths,sites){const pathD=(x,z)=>{let d=z>-128&&z<122?Math.abs(x-roadX(z)):99;for(const p of paths)for(let i=1;i<p.length;i++)d=Math.min(d,segD(x,z,p[i-1],p[i])+.5);return d};
 return {pathD,clr:(x,z)=>{let d=pathD(x,z)-3.5;for(const [s,r] of sites)d=Math.min(d,hyp(x-s.x,z-s.z)-r);return d}}}
/* 장치: {x,z,y,r,ar,e,on,f(P,W,el,big)→소식} */
export function rules(){let TG=[];return {set:t=>{TG=t},aimT:function*(W){for(const t of TG)if(t.ar&&(!t.on||t.on(W.P)))yield t},
 touchP(W,el,x,z,r,send){TG.forEach((t,i)=>{if(t.e.includes(el)&&(!t.on||t.on(W.P))&&hyp(t.x-x,t.z-z)<r+t.r)send(i,r>1.5?1:0)})},
 ruleP(W,id,el,big){const t=TG[id],cl=W.cl??={};if(!t||!t.e.includes(el)||t.on&&!t.on(W.P))return 0;W.at=t;const c=id+'_'+el;if(cl[c]>W.C)return 0;cl[c]=W.C+(t.cd||.22);return t.f(W.P,W,el,big)}}}
export function kitFor(i,seed,o){let s=seed;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},S=ZG[i],L=line(.03),L2=line(.018),g0=(x,z,y=gH(x,z))=>grp(x,z,y,S),free=(x,z,m)=>o.clr(x,z)>m&&gH(x,z)>.8,steep=(x,z)=>hyp(gH(x+1,z)-gH(x-1,z),gH(x,z+1)-gH(x,z-1))>1.5;
 const lump=(r,x,z,sy,k0=.7,k1=.6,d=2)=>{const g=new T.IcosahedronGeometry(r,d),p=g.attributes.position;for(let q=0;q<p.count;q++){const X=p.getX(q),Y=p.getY(q),Z=p.getZ(q),k=k0+k1*vn(X/r*1.6+x+9,Z/r*1.6+Y/r*1.3+z+9);p.setXYZ(q,X*k,Y*k*sy,Z*k)}g.deleteAttribute('uv');g.computeVertexNormals();return g};
 const spot=(f,n,tries,d0=0)=>{for(let q=0,c=0;q<tries&&c<n;q++){const a=R()*TAU,d=d0+Math.sqrt(R())*(140-d0),x=Math.cos(a)*d,z=Math.sin(a)*d;if(f(x,z))c++}};
 const bake=(L0,m,lw=.03)=>{if(!L0.length)return;const g=mergeGeometries(L0.map(q=>{const w=q.index?q.toNonIndexed():q;for(const k of Object.keys(w.attributes))if(k!=='position'&&k!=='normal')w.deleteAttribute(k);return w})),q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;S.add(q);if(lw)q.add(new T.Mesh(g,line(lw)));return q};
 const K={S,R,L,L2,g0,free,steep,lump,spot,bake,near,
  rocks(n,m,big=1.7,sy=.8){const G=[];spot((x,z)=>{if(!free(x,z,-.5))return;const r=.25+R()*R()*big,g=lump(r,x,z,sy);g.rotateY(R()*6);g.translate(x,gH(x,z),z);G.push(g);if(r>.5)solid(x,z,r*.85,r*sy);return 1},n,n*3);bake(G,m)},
  gate(m,at=[[-4.32,7.7],[-2.92,10.3],[2.92,10.3],[4.32,7.7]],tint='#d8c8c0'){const g=new T.Mesh(MD.gate.gate,toonM(tint,{map:TX.gate},{},toonP));g.add(new T.Mesh(MD.gate.gate,line(.05)));g.castShadow=true;g.position.set(GATE.x,gH(GATE.x,GATE.z)-.12,GATE.z);S.add(g);const G=[];for(const q of [-1,1]){solid(q*4.3,GATE.z,1.1);for(let j=0;j<8;j++){const x=q*(6.4+j*1.7),z=GATE.z+j*.5,b=lump(1.7,x,z,1.7,.72,.45);b.scale(.85,1,.85);b.translate(x,gH(x,z)+1.5,z);G.push(b);solid(x,z,1.3,6)}}bake(G,m);return mkGate(S,at)},
  camp(m){mkCamp(S);const G=[];for(let q=0;q<9;q++){const a=q/9*TAU,x=CAMP.x+3.2+Math.cos(a)*.95,z=CAMP.z-3+Math.sin(a)*.95,b=new T.IcosahedronGeometry(.24,1);b.translate(x,gH(x,z)+.05,z);G.push(b)}bake(G,m,.018)},
  seals(A){for(const q of A)solid(q.x,q.z,.75,4,2.3);return A.map(mkSeal(S))},
  /* 벽화 세 장. draw(g, n) 은 384×512 칸에 그린다 */
  murals(M,m,bg,draw){const c=document.createElement('canvas');c.width=1152;c.height=512;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1152,512);for(let q=0;q<2600;q++){g.fillStyle=`rgba(${R()<.5?'70,60,80':'250,245,235'},${.04+R()*.07})`;g.fillRect(R()*1152,R()*512,3+R()*16,2+R()*5)}g.lineCap=g.lineJoin='round';const D=pens(g);for(let q=0;q<M.length;q++){g.save();g.translate(q*384,0);g.beginPath();g.rect(0,0,384,512);g.clip();draw(D,q,g);g.restore()}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;M.forEach((w,q)=>{const h=g0(w.x,w.z);h.rotation.y=w.r;part(h,new T.BoxGeometry(3.5,.45,1),m,0,.1,0,L);part(h,new T.BoxGeometry(3,3.9,.42),m,0,2.05,0,L);const e=new T.PlaneGeometry(2.7,3.6),u=e.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(q+.012+u.getX(k)*.976)/3,1-u.getY(k));part(h,e,toonM('#f2ece6',{map:t},{},toonP),0,2.05,.225,null);for(const a of [-1,0,1])solid(w.x+Math.cos(w.r)*a,w.z-Math.sin(w.r)*a,.5,3.8)});return c},
  /* 글씨 없는 그림판. draw(g,w,h) */
  plaque(w,h,px,draw,bg='#e6dcc8'){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.lineCap=g.lineJoin='round';draw(g,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),toonM('#ffffff',{map:t},{},toonP));return m},
  tube(a,b,r,m,mid){const q=mid?new T.CatmullRomCurve3([a,mid,b]):new T.LineCurve3(a,b),h=new T.Mesh(new T.TubeGeometry(q,mid?20:2,r,7),m);h.castShadow=true;S.add(h);return h},
  gem:(c,g=.5)=>iceMat(1,c.map(v=>v*.12),c.map(v=>v*.62),g)};return K}
/* 벽화 붓 */
function pens(g){const blk='#33242a',wh='#f6ecd8';return {
 jelly(x,y,r,f,eye=1){g.fillStyle=f;g.beginPath();g.moveTo(x-r,y+r*.55);g.bezierCurveTo(x-r*1.05,y-r*.9,x+r*1.05,y-r*.9,x+r,y+r*.55);g.quadraticCurveTo(x,y+r*.85,x-r,y+r*.55);g.fill();for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+(i-2)*r*.40,y+r*.60,r*.24,r*(.16+.10*(i*7%3)),0,0,7);g.fill()}for(const s of [-1,1]){g.beginPath();g.moveTo(x+s*r*.28,y-r*.44);g.lineTo(x+s*r*.60,y-r*.74);g.lineTo(x+s*r*.66,y-r*.18);g.fill()}if(!eye)return;for(const [c,q,o] of [[wh,.16,.32],[blk,.08,.30]]){g.fillStyle=c;for(const s of [-1,1]){g.beginPath();g.arc(x+s*r*o,y+r*.06,r*q,0,7);g.fill()}}g.strokeStyle=blk;g.lineWidth=r*.06;g.beginPath();g.arc(x,y+r*.18,r*.12,.3,2.8);g.stroke()},
 drop(x,y,r,c='#2f6f9a'){g.fillStyle=c;g.beginPath();g.moveTo(x,y-r*1.6);g.quadraticCurveTo(x+r*1.2,y,x,y+r*.8);g.quadraticCurveTo(x-r*1.2,y,x,y-r*1.6);g.fill()},
 zap(x,y,s,c='#e0a92a',w=12){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x-24*s,y+44*s);g.lineTo(x+4*s,y+42*s);g.lineTo(x-26*s,y+92*s);g.stroke()},
 fire(x,y,r,c='#d8571c'){g.fillStyle=c;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x-r*.9,y-r*1.2,x-r*.2,y-r*2.2);g.quadraticCurveTo(x+r*.1,y-r*1.4,x+r*.5,y-r*1.6);g.quadraticCurveTo(x+r*1.3,y-r*.6,x+r,y);g.quadraticCurveTo(x,y+r*.7,x-r,y);g.fill();g.fillStyle='#f0b43a';g.beginPath();g.ellipse(x,y-r*.35,r*.42,r*.6,0,0,7);g.fill()},
 flake(x,y,r,c='#5fa6cf'){g.strokeStyle=c;g.lineWidth=Math.max(3,r*.2);for(let i=0;i<6;i++){const a=i*PI/3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);for(const q of [-.5,.5]){g.moveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6);g.lineTo(x+Math.cos(a+q)*r*.95,y+Math.sin(a+q)*r*.95)}g.stroke()}},
 arrow(x,y,l=44){g.strokeStyle=blk;g.lineWidth=9;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+l);g.moveTo(x-14,y+l-16);g.lineTo(x,y+l+2);g.lineTo(x+14,y+l-16);g.stroke()},
 bits(x,y,c,n=9,s=16,sp=150){g.fillStyle=c;for(let i=0;i<n;i++){const a=i*2.4,q=sp*(.5+.5*((i*37%10)/10));g.fillRect(x+Math.cos(a)*q-s/2,y+Math.sin(a)*q*.5-s/2,s*(.6+(i%3)*.25),s*(.6+(i%2)*.3))}},
 cracks(x,y,r){g.strokeStyle=blk;g.lineWidth=7;g.beginPath();g.moveTo(x-r*.4,y-r*.5);g.lineTo(x-r*.05,y-r*.1);g.lineTo(x-r*.3,y+r*.4);g.moveTo(x+r*.45,y-r*.4);g.lineTo(x+r*.25,y+.02*r);g.lineTo(x+r*.6,y+r*.45);g.stroke()},g}}
export const wallsH=(h,x,z,clr,a,b,sx,sz)=>{const k=sm(0,5,clr(x,z)),m=fbm(x*.02+sx,z*.02+sz);return h+(sm(.44,.475,m)*a+sm(.56,.59,m)*b)*k*(.9+.2*vn(x*.2,z*.2))};
export const rim=(x,z,h=34)=>Math.pow(sm(124,160,hyp(x,z)),1.4)*h*(.6+fbm(x*.05+2,z*.05));
export {T,V3,PI,TAU,clamp,lerp,sm,vn,fbm,hyp,ZG,gH,solid,flat,toonM,toonP,part,sph,line,CAMP,GATE,ARENA,roadX,MD,TX};
/* 봉인석을 가둔 쇠창살. open 이 참이면 땅속으로 내려간다 */
export function cage(K,p,m){const g=K.g0(p.x,p.z),y0=g.position.y;for(let i=0;i<14;i++){const a=i/14*TAU;part(g,cyl(.07,.07,3.2,6),m,Math.cos(a)*2,1.6,Math.sin(a)*2,null)}for(const y of [.3,3.1])part(g,new T.TorusGeometry(2,.09,6,28).rotateX(PI/2),m,0,y,0,null);let k=0;return (open,dt)=>{k=lerp(k,open?-3.7:0,clamp(dt*1.4));g.position.y=y0+k}}
export const pushOut=(m,p,r)=>{const a=hyp(m.x-p.x,m.z-p.z);if(a<r&&a>.01){m.x=p.x+(m.x-p.x)/a*r;m.z=p.z+(m.z-p.z)/a*r}};
/* 그림이 바뀌는 판: draw 를 부를 때마다 새로 그린다 */
export function live(K,w,h,px,bg){let dr=()=>{};const m=K.plaque(w,h,px,()=>{},bg),t=m.material.map,c=t.image,g=c.getContext('2d');return {m,draw(f){g.save();g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);f(g,c.width,c.height);g.restore();t.needsUpdate=true}}}
