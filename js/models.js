// 그림을 보고 만든 모델(assets/models)과 질감(assets/tex)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const gl=new GLTFLoader,tl=new T.TextureLoader,V='?v=6';
// 한 반이 한꺼번에 받으면 파일 하나쯤 실패할 수 있다. 그때마다 다시 받는다
const again=async f=>{for(let i=0;;i++)try{return await f(i?`&t=${i}`:'')}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,500+i*900+Math.random()*700))}};
const glb=n=>again(q=>gl.loadAsync(`assets/models/${n}.glb${V}${q}`)).then(g=>{const r={};g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);r[o.name]=o.geometry}});return r});
const img=(n,rep)=>again(q=>tl.loadAsync(`assets/tex/${n}.webp${V}${q}`)).then(t=>{t.flipY=false;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;else t.colorSpace=T.SRGBColorSpace;return t});
const G=['jelly','seal','gate','wiz0','wiz1','wiz2','wiz3','staff','giant','mill','camp','look','tp','chest','jd','nest'],I=['cape','seal','gate','face0','face1','face2','face3','body0','body1','body2','body3','giant','mill','leaf','flower','mural','door'],C=['thatch','shingle','wall','bark'],R=['D1','D2','D3'],all=await Promise.all([...G.map(glb),...I.map(n=>img(n)),...R.map(n=>img(n,1)),...C.map(n=>img(n,1))]),pick=(L,o)=>Object.fromEntries(L.map((n,i)=>[n,all[o+i]]));
export const MD=pick(G,0),TX=pick(I,G.length),[grass,dirt,rock]=all.slice(G.length+I.length);C.forEach((n,i)=>{const t=TX[n]=all[G.length+I.length+3+i];t.colorSpace=T.SRGBColorSpace});Object.assign(TX,{grass,dirt,rock});
