// 그림을 보고 만든 모델(assets/models)과 질감(assets/tex)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const gl=new GLTFLoader,tl=new T.TextureLoader,V='?v=2';
const glb=n=>gl.loadAsync(`assets/models/${n}.glb${V}`).then(g=>{const r={};g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);r[o.name]=o.geometry}});return r});
const img=(n,rep)=>tl.loadAsync(`assets/tex/${n}.webp${V}`).then(t=>{t.flipY=false;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;else t.colorSpace=T.SRGBColorSpace;return t});
const [wizard,jelly,seal,gate,face,cape,sealT,gateT,grassT,dirtT,rockT]=await Promise.all([...['wizard','jelly','seal','gate'].map(glb),...['face','cape','seal','gate'].map(n=>img(n)),...['D1','D2','D3'].map(n=>img(n,1))]);
export const MD={wizard,jelly,seal,gate},TX={face,cape,seal:sealT,gate:gateT,grass:grassT,dirt:dirtT,rock:rockT};
