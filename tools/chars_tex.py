# 마법사 네 명: 얼굴과 몸 그림 뽑기
import cv2,numpy as np
from PIL import Image
O='/home/claude/frostfield/assets/tex/';F=['/home/claude/art1/x/A1.png']+['/home/claude/art2/x/A%d.png'%i for i in(2,3,4)]
NOSE=[(328,318,0),(319,250,12),(325,319,0),(325,297,0)];CX=[325,320,324,325];CB=[1432,1420,1438,1432];CS=[845,845,855,845] # 코 x, 눈 y, 눈썹 보정
def clean(im,dil=11):
    bg=np.median(im[:8].reshape(-1,3),0);m=(np.abs(im.astype(int)-bg).max(2)>18).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'uint8'));k=cv2.erode(m,np.ones((dil,dil),'uint8'))
    _,lab=cv2.distanceTransformWithLabels(1-k,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(k>0);lut=np.zeros((lab.max()+1,3),'uint8');lut[lab[ys,xs]]=im[ys,xs];f=cv2.GaussianBlur(lut[lab],(0,0),1.5);return np.where(k[...,None]>0,im,f)
def save(im,n,q=88):Image.fromarray(np.clip(im,0,255).astype('uint8')[...,::-1]).save(O+n,quality=q,method=6)
S=212;K=512/S;faces=[]
for i,f in enumerate(F):
    im=cv2.imread(f);nx,ey,bd=NOSE[i];x0,y0=nx-S//2,ey-12-S//2;f3=cv2.resize(im[y0:y0+S,x0:x0+S],(512,512),interpolation=cv2.INTER_CUBIC).astype('float32')
    skin=np.median(im[ey+72:ey+80,nx-22:nx+22].reshape(-1,3),0).astype('float32');m=np.zeros((512,512),'float32')
    p=lambda x,y:(int((x+S/2)*K),int((y+12+S/2)*K)) # 코·눈 기준 좌표
    def poly(q,v=1):cv2.fillPoly(m,[np.array([p(*a) for a in q],'int32')],v)
    def ell(x,y,a,b):cv2.ellipse(m,p(x,y),(int(a*K),int(b*K)),0,0,360,1,-1)
    for s in(-1,1):
        L=[(94,2),(90,-14),(76,-31),(52,-39),(32,-33),(20,-18),(17,3),(22,24),(38,31),(64,31),(82,20),(90,12)];poly([(s*a,b) for a,b in L] if s>0 or i in(1,3) else [(-a,max(b,{52:-31,32:-24,76:-29}.get(a,-99))) for a,b in L])
    b=[(29,-51),(30,-62),(42,-70),(62,-71),(76,-63),(81,-52),(64,-54),(44,-52)] if i in(0,2) else [(29,-52),(30,-62),(44,-74),(66,-75),(80,-64),(83,-51),(64,-55),(44,-53)];br=np.zeros((512,512),'float32');cv2.fillPoly(br,[np.array([p(x,y+bd) for x,y in b],'int32')],1)
    ell(0,26,17,16);ell(0,54,37,15);ell(58,36,24,14);ell(-58,36,24,14);ell(0,16,20,11)
    m=cv2.GaussianBlur(m,(0,0),5)[...,None];br=cv2.GaussianBlur(br,(0,0),3)[...,None]
    face=f3*m+skin*(1-m);face=face*(1-br)+f3*br;mir=(f3*br)[:,::-1];face=face*(1-br[:,::-1])+mir
    save(face,f'face{i}.webp');faces.append(np.hstack([f3,face]));print(i,skin)
    c=clean(im);save(np.hstack([c[340:880,CX[i]-170:CX[i]+170],c[340:880,CB[i]-170:CB[i]+170],c[340:880,CS[i]-170:CS[i]+170]]),f'body{i}.webp',86)
cv2.imwrite('/home/claude/art2/faces.jpg',np.vstack([np.hstack(faces[:2]),np.hstack(faces[2:])]).clip(0,255).astype('uint8'))
