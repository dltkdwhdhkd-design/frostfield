// 얼음 기둥, 입자, 빛, 번개 줄기
import {T,V3,PI,TAU,clamp,lerp,rr,hyp,scene,cam,Q,TM} from './base.js';
import {U,gH,WL,dens} from './world.js';
const iceV=`varying vec3 v,l;varying float sd;void main(){l=position;vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;sd=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*2.3);
 #else
 sd=.3;
 #endif
 p=modelViewMatrix*p;v=p.xyz;gl_Position=projectionMatrix*p;}`;
export const iceMat=(a=.93,deep=[.02,.17,.42],lite=[.16,.55,.80],glow=0)=>new T.ShaderMaterial({transparent:true,uniforms:{...U,dp:{value:new V3(...deep)},lt:{value:new V3(...lite)},gl:{value:glow}},vertexShader:iceV,
fragmentShader:`varying vec3 v,l;varying float sd;uniform sampler2D nT;uniform vec3 sun,fogC,dp,lt;uniform vec2 fogR;uniform float gl;void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v))),V=normalize(-v),S=normalize((viewMatrix*vec4(sun,0.)).xyz);
 float d=max(dot(n,S),0.),f=pow(1.-max(dot(n,V),0.),2.2),k=texture2D(nT,vec2(l.x+l.z,l.y*.35)*1.3+sd).g,ck=1.-smoothstep(.0,.035,abs(texture2D(nT,vec2(l.x-l.z,l.y)*.8+sd*3.).g-.5));
 vec3 c=mix(dp,lt,clamp(l.y*.8+k*.5-.1,0.,1.));c*=.62+.6*step(.25,d)+.4*step(.7,d);c+=f*(lt*.7+.06)+ck*(lt*.4+.05);c+=pow(max(dot(reflect(-S,n),V),0.),40.)*vec3(1.6,1.5,1.3)+lt*gl;gl_FragColor=vec4(mix(c,fogC,smoothstep(fogR.x,fogR.y,-v.z)),${a.toFixed(2)});${TM}\n}`});
export const cryG=new T.LatheGeometry([[0,0],[.17,0],[.23,.5],[.17,.74],[0,1]].map(p=>new T.Vector2(...p)),6);{const p=cryG.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.9)p.setX(i,.06)}
const CMAX=460,cry=new T.InstancedMesh(cryG,iceMat(),CMAX);cry.frustumCulled=false;cry.castShadow=true;scene.add(cry);const crys=[];
const _m=new T.Matrix4,_s=new V3,_p=new V3;
export function crystal(x,z,h,w,o={}){if(crys.length>=CMAX)crys.shift();crys.push({x,y:Math.max(gH(x,z),WL-.02)-.1,z,h,w,t:-(o.delay||0),life:o.life||3.2,q:new T.Quaternion().setFromEuler(new T.Euler(o.tx||0,rr(0,6),o.tz||0))})}
/* 입자: soft 는 안개, 아니면 반짝이는 조각 */
const PM=2600,pP=new Float32Array(PM*3),pC=new Float32Array(PM*4),pS=new Float32Array(PM),pts=Array.from({length:PM},()=>({l:0}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pP,3));pg.setAttribute('c',new T.BufferAttribute(pC,4));pg.setAttribute('s',new T.BufferAttribute(pS,1));
export const pUni={h:{value:800}};const pMesh=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:pUni,vertexShader:'attribute vec4 c;attribute float s;varying vec4 v;uniform float h;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(s*h/-p.z,220.);}',
fragmentShader:`varying vec4 v;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float a=v.a<0.?(1.-smoothstep(0.,1.,d))*-v.a:v.a*(1.-smoothstep(.2,1.,abs(p.x)+abs(p.y)));gl_FragColor=vec4(v.rgb,a);${TM}\n}`}));pMesh.frustumCulled=false;pMesh.renderOrder=3;scene.add(pMesh);
export function P(x,y,z,vx,vy,vz,s,l,c=[.8,.95,1.1],o={}){if(Q.lv<2&&Math.random()<.45)return;const p=pts[pi=(pi+1)%PM];Object.assign(p,{x,y,z,vx,vy,vz,s,l,L:l,c,g:o.g??0,dr:o.dr??1,soft:o.soft,a:o.a??1,gr:o.gr??0})}
export function shards(x,y,z,n,v,c){for(let i=0;i<n;i++){const a=rr(0,TAU),u=rr(-.2,1);P(x,y,z,Math.cos(a)*v*rr(.3,1),u*v*1.2,Math.sin(a)*v*rr(.3,1),rr(.07,.2),rr(.4,.9),c||(Math.random()<.5?[1.1,1.3,1.5]:[.45,.85,1.1]),{g:9,dr:.98})}}
export function mist(x,y,z,n,r,a=.22,c=[.82,.93,1]){for(let i=0;i<n;i++){const q=rr(0,TAU);P(x+Math.cos(q)*rr(0,r),y+rr(0,.4),z+Math.sin(q)*rr(0,r),Math.cos(q)*1.1,rr(.1,.6),Math.sin(q)*1.1,rr(.8,1.6),rr(.7,1.4),c,{soft:1,a,dr:.95,gr:1.1})}}
export function flame(x,y,z,r,k=1){P(x+rr(-r,r),y,z+rr(-r,r),rr(-.2,.2),rr(1,2.4)*k,rr(-.2,.2),rr(.2,.42)*k,rr(.35,.7),Math.random()<.3?[1.7,.8,.12]:[1.35,.28,.03],{soft:1,a:.7,gr:-.35});if(Math.random()<.2)P(x,y+.4,z,rr(-.5,.5),rr(1.5,3.4),rr(-.5,.5),.06,rr(.6,1.2),[1.8,.8,.2])}
/* 번개 줄기: 카메라를 보는 띠로 그린다. 심은 희고 둘레는 보랏빛. 살아 있는 동안 몇 번 다시 꺾인다 */
const ZM=5200,zG=new T.InstancedBufferGeometry();zG.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));zG.setIndex([0,1,2,0,2,3]);const zA=new T.InstancedBufferAttribute(new Float32Array(ZM*4),4),zB=new T.InstancedBufferAttribute(new Float32Array(ZM*4),4),zC=new T.InstancedBufferAttribute(new Float32Array(ZM),1);zG.setAttribute('a',zA);zG.setAttribute('b',zB);zG.setAttribute('g',zC);zG.instanceCount=0;for(const q of [zA,zB,zC])q.setUsage(T.DynamicDrawUsage);
const zMesh=new T.Mesh(zG,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:`attribute vec4 a,b;attribute float g;varying vec2 u;varying float gg,wr,vL;void main(){vec3 A=(viewMatrix*vec4(a.xyz,1.)).xyz,B=(viewMatrix*vec4(b.xyz,1.)).xyz;vec3 d=B-A;vec3 m=(A+B)*.5;vec3 s=normalize(cross(d,m)+1e-5);float w=mix(a.w,b.w,position.x);w=clamp(w,-m.z*.0028,-m.z*.021);float L=length(d);vec3 e=d/max(L,1e-4);float cap=w*.8;vec3 p=mix(A-e*cap,B+e*cap,position.x)+s*position.y*w;u=vec2(position.x*(L+2.*cap)-cap,position.y);wr=w;gg=g*smoothstep(1.2,4.,-m.z);vL=L;gl_Position=projectionMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec2 u;varying float gg,wr,vL;void main(){float d=length(vec2(u.x<0.?u.x/wr:max(0.,(u.x-vL)/wr),u.y));if(d>1.)discard;float c=smoothstep(.24,.10,d),h=pow(1.-d,1.9);vec3 q=mix(vec3(.16,.34,2.3),vec3(.85,1.45,3.2),smoothstep(.60,.22,d));gl_FragColor=vec4(mix(q*h*1.15,vec3(2.8,3.,3.2),c)*clamp(gg,0.,1.),1.);${TM}\n}`}));zMesh.frustumCulled=false;zMesh.renderOrder=5;scene.add(zMesh);
const bolts=[];
const crook=(a,b,j,n)=>{let p=[a,b];for(let l=0;l<n;l++){const q=[p[0]];for(let i=1;i<p.length;i++){const m=p[i-1].clone().add(p[i]).multiplyScalar(.5);m.x+=rr(-j,j);m.y+=rr(-j,j)*.7;m.z+=rr(-j,j);q.push(m,p[i])}p=q;j*=.57}return p};
/* 꺾인 줄기 하나와 갈라지는 가지들. 가지는 끝으로 갈수록 가늘다 */
function grow(s,a,b,w,j,br,g,dep,G){const L=a.distanceTo(b),n=clamp(Math.ceil(Math.log2(Math.max(1.2,L)/.24)),2,Q.lv<2?4:6),p=crook(a,b,j,n);if(G)for(let i=1;i<p.length;i++)p[i].y=Math.max(gH(p[i].x,p[i].z),WL)+.10+dens(p[i].x,p[i].z)*.62+.14*Math.abs(Math.sin(i*2.3));
 const N=p.length-1;for(let i=0;i<N;i++){const k=dep?1-i/N*.85:1,k1=dep?1-(i+1)/N*.85:1;s.push([p[i],p[i+1],w*k,w*k1,g*(dep?.95-.5*i/N:1)])}
 if(dep>2)return;const D=b.clone().sub(a).normalize();for(let i=0;i<br;i++){const at=1+(Math.random()*(N-1)|0),o=p[at],l=L*rr(.20,.50)*(1-at/N*.4),e=o.clone().addScaledVector(D,l*rr(.4,.9)).add(new V3(rr(-l,l)*.75,G?0:rr(-l,l)*.3,rr(-l,l)*.75));grow(s,o,e,w*(dep?.6:.36),j*.45*Math.min(1,l/L*2.4),dep?1:Math.ceil(br*.5),g*.95,dep+1,G)}}
/* a 에서 b 로. br 은 곁가지 수, o.g 면 땅을 타고 기어간다 */
export function bolt(a,b,w=.05,life=.16,j=.5,br=0,o={}){if(bolts.length>70)bolts.shift();const e={a:a.clone(),b:b.clone(),w:w*4.2+.05,j,br:Q.lv<2?Math.ceil(br*.6):br,L:life,t:-(o.delay||0),n:0,G:o.g,s:null};bolts.push(e)}
function boltTick(dt){let n=0;for(let i=bolts.length-1;i>=0;i--){const e=bolts[i];e.t+=dt;if(e.t<0)continue;if(e.t>=e.L){bolts.splice(i,1);continue}if(!e.s||(e.n-=dt)<=0){e.n=rr(.045,.09);e.s=[];grow(e.s,e.a,e.b,e.w,e.j,e.br,1,0,e.G);e.f=e.t<.03?1:rr(.55,1)}const k=e.t/e.L,g=e.f*(1-Math.pow(k,2.5)),wk=1-.55*k;for(const [p,q,w,w1,b] of e.s){if(n>=ZM)break;zA.setXYZW(n,p.x,p.y,p.z,w*wk);zB.setXYZW(n,q.x,q.y,q.z,w1*wk);zC.setX(n++,b*g)}}
 zG.instanceCount=n;for(const q of [zA,zB,zC]){q.clearUpdateRanges();q.addUpdateRange(0,n*q.itemSize);q.needsUpdate=n>0}}
/* 잠깐 켜지는 빛 */
const flashL=new T.PointLight('#fff',0,16,1.6);scene.add(flashL);export function flash(x,y,z,c,i=40){flashL.position.set(x,y,z);flashL.color.set(c);flashL.intensity=i}
export function fxTick(dt){flashL.intensity*=Math.exp(-dt*9);
 boltTick(dt);
 let n=0;for(let i=crys.length-1;i>=0;i--){const c=crys[i];c.t+=dt;if(c.t>c.life){crys.splice(i,1);if(Math.random()<.4)shards(c.x,c.y+c.h*.4,c.z,3,2.2)}}
 for(const c of crys){if(c.t<0)continue;const u=clamp(c.t/.16),g=u>=1?1:1-Math.pow(1-u,3)*Math.cos(u*4),e=clamp((c.life-c.t)/.5),w=c.w*(.6+.4*g)*(.5+.5*e);_p.set(c.x,c.y-(1-e)*.3,c.z);_s.set(w,Math.max(.01,c.h*g*e),w);cry.setMatrixAt(n++,_m.compose(_p,c.q,_s))}cry.count=n;cry.instanceMatrix.needsUpdate=true;
 for(let i=0;i<PM;i++){const p=pts[i];if(p.l<=0){pS[i]=0;continue}p.l-=dt;p.vy-=p.g*dt;p.vx*=p.dr;p.vz*=p.dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s=Math.max(.02,p.s+p.gr*dt);if(p.g){const h=gH(p.x,p.z)+.04;if(p.y<h){p.y=h;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}const k=clamp(p.l/p.L),q=i*4;pP[i*3]=p.x;pP[i*3+1]=p.y;pP[i*3+2]=p.z;pC[q]=p.c[0];pC[q+1]=p.c[1];pC[q+2]=p.c[2];pC[q+3]=(p.soft?-1:1)*p.a*Math.min(1,k*2)*(p.soft?Math.min(1,(1-k)*6):1);pS[i]=p.l>0?p.s:0}for(const k of ['position','c','s'])pg.attributes[k].needsUpdate=true}
/* 멀리서 보이는 빛기둥 */
export function beam(x,y,z,c,r=.8,h=60,par=scene){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,18,1,true).translate(0,h/2,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...U,c:{value:new T.Color(c)},a:{value:1}},vertexShader:'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 p,n,v;uniform vec3 c;uniform float a,t;uniform sampler2D nT;void main(){float f=pow(abs(dot(n,v)),1.6);float k=(1.-p.y/${h}.)*f*(.45+.5*texture2D(nT,vec2(p.x*.1,p.y*.03-t*.12)).r);gl_FragColor=vec4(c*k*a,1.);}`}));m.position.set(x,y,z);par.add(m);return m}
