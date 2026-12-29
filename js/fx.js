// 얼음 기둥, 입자, 빛, 번개 줄기
import {T,V3,PI,TAU,clamp,lerp,rr,hyp,scene,cam,Q,TM} from './base.js';
import {U,gH,WL} from './world.js';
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
/* 번개 줄기 */
const gK={value:1};Q.onset.push(()=>gK.value=Q.post?1:.4);const bolts=[];export const glowM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gK},vertexShader:'varying vec3 n,v;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 n,v;uniform float gK;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.50,.28,1.4)*gK*f*f*.55*smoothstep(1.5,6.,length(v)),1.);${TM}\n}`});export const boltM=new T.MeshBasicMaterial({color:new T.Color(2.2,1.9,1.0)});
/* a 에서 b 로 꺾이며 뻗는 줄기. br 은 곁가지 수. 심은 희고 둘레는 보랏빛으로 번진다 */
export function bolt(a,b,w=.05,life=.16,j=.5,br=0){const L=a.distanceTo(b),n=Math.max(4,Math.min(16,L*1.5|0)),p=[],tube=(q,r,s,m)=>{const c=new T.CurvePath;for(let i=0;i+1<q.length;i++)c.add(new T.LineCurve3(q[i],q[i+1]));const o=new T.Mesh(new T.TubeGeometry(c,q.length*2-2,r,s),m);o.frustumCulled=false;scene.add(o);bolts.push({m:o,t:life,L:life});return o};for(let i=0;i<=n;i++){const t=i/n,k=i&&i<n?j:0;p.push(new V3().lerpVectors(a,b,t).add(new V3(rr(-k,k),rr(-k,k)*.6,rr(-k,k))))}
 tube(p,w,4,boltM);if(Q.lv>0)tube(p,w*3.6+.03,6,glowM).renderOrder=4;const dir=b.clone().sub(a).normalize();for(let i=0;i<br;i++){const o=p[1+(Math.random()*(n-2)|0)],l=L*rr(.14,.3),e=o.clone().addScaledVector(dir,l*.7).add(new V3(rr(-l,l)*.7,rr(-l,l)*.2,rr(-l,l)*.7));bolt(o,e,w*.5,life*.85,j*.55,0)}}
/* 잠깐 켜지는 빛 */
const flashL=new T.PointLight('#fff',0,16,1.6);scene.add(flashL);export function flash(x,y,z,c,i=40){flashL.position.set(x,y,z);flashL.color.set(c);flashL.intensity=i}
export function fxTick(dt){flashL.intensity*=Math.exp(-dt*9);
 for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];if((b.t-=dt)<=0){scene.remove(b.m);b.m.geometry.dispose();bolts.splice(i,1)}}
 let n=0;for(let i=crys.length-1;i>=0;i--){const c=crys[i];c.t+=dt;if(c.t>c.life){crys.splice(i,1);if(Math.random()<.4)shards(c.x,c.y+c.h*.4,c.z,3,2.2)}}
 for(const c of crys){if(c.t<0)continue;const u=clamp(c.t/.16),g=u>=1?1:1-Math.pow(1-u,3)*Math.cos(u*4),e=clamp((c.life-c.t)/.5),w=c.w*(.6+.4*g)*(.5+.5*e);_p.set(c.x,c.y-(1-e)*.3,c.z);_s.set(w,Math.max(.01,c.h*g*e),w);cry.setMatrixAt(n++,_m.compose(_p,c.q,_s))}cry.count=n;cry.instanceMatrix.needsUpdate=true;
 for(let i=0;i<PM;i++){const p=pts[i];if(p.l<=0){pS[i]=0;continue}p.l-=dt;p.vy-=p.g*dt;p.vx*=p.dr;p.vz*=p.dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s=Math.max(.02,p.s+p.gr*dt);if(p.g){const h=gH(p.x,p.z)+.04;if(p.y<h){p.y=h;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}const k=clamp(p.l/p.L),q=i*4;pP[i*3]=p.x;pP[i*3+1]=p.y;pP[i*3+2]=p.z;pC[q]=p.c[0];pC[q+1]=p.c[1];pC[q+2]=p.c[2];pC[q+3]=(p.soft?-1:1)*p.a*Math.min(1,k*2)*(p.soft?Math.min(1,(1-k)*6):1);pS[i]=p.l>0?p.s:0}for(const k of ['position','c','s'])pg.attributes[k].needsUpdate=true}
/* 멀리서 보이는 빛기둥 */
export function beam(x,y,z,c,r=.8,h=60){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,18,1,true).translate(0,h/2,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...U,c:{value:new T.Color(c)},a:{value:1}},vertexShader:'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 p,n,v;uniform vec3 c;uniform float a,t;uniform sampler2D nT;void main(){float f=pow(abs(dot(n,v)),1.6);float k=(1.-p.y/${h}.)*f*(.45+.5*texture2D(nT,vec2(p.x*.1,p.y*.03-t*.12)).r);gl_FragColor=vec4(c*k*a,1.);}`}));m.position.set(x,y,z);scene.add(m);return m}
