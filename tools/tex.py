# 그림에서 게임용 질감 뽑기
import cv2,numpy as np
from PIL import Image
A='/home/claude/art1/x/';O='/home/claude/frostfield/assets/tex/'
def cut(f,box,dil=13):
    im=cv2.imread(A+f);bg=np.median(im[:8].reshape(-1,3),0);m=(np.abs(im.astype(int)-bg).max(2)>16).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'uint8'))
    x,y,w,h=box;im=im[y:y+h,x:x+w];m=m[y:y+h,x:x+w]
    inn=cv2.erode(m,np.ones((dil,dil),'uint8')) # 검은 외곽선은 빼고 안쪽 색을 바깥으로 번지게
    k=cv2.resize(inn,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST);s=cv2.resize(im,(k.shape[1],k.shape[0]),interpolation=cv2.INTER_AREA)
    _,lab=cv2.distanceTransformWithLabels(1-k,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(k>0);lut=np.zeros((lab.max()+1,3),'uint8');lut[lab[ys,xs]]=s[ys,xs];f2=lut[lab]
    f2=cv2.resize(cv2.GaussianBlur(f2,(0,0),2),(w,h));a=inn[...,None];return np.where(a>0,im,f2)
def save(im,n,q=84):Image.fromarray(im[...,::-1]).save(O+n,quality=q,method=6)
def atlas(parts,W,H,n):
    c=np.zeros((H,W,3),'uint8')
    for im,(x,y,w,h) in parts:c[y:y+h,x:x+w]=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
    save(c,n)
atlas([(cut('C1.png',(95,22,560,842)),(0,0,430,640)),(cut('C1.png',(1119,22,560,842)),(430,0,430,640)),(cut('C1.png',(755,23,264,841)),(860,0,164,640))],1024,640,'seal.webp')
atlas([(cut('C2.png',(87,8,998,995)),(0,0,816,816)),(cut('C2.png',(1169,16,255,986)),(816,0,208,816))],1024,816,'gate.webp')
for n in ['D1','D2','D3']:
    im=cv2.resize(cv2.imread(A+n+'.png'),(512,512),interpolation=cv2.INTER_AREA).astype('float32');b=cv2.GaussianBlur(np.tile(im,(3,3,1)),(0,0),70)[512:1024,512:1024];d=np.clip(im/np.maximum(b,1)*128,0,255).astype('uint8');save(d,n+'.webp',80)
# 얼굴: 머리카락을 지우고 눈, 눈썹, 코, 입, 볼만 남긴다. hd.png 좌표
hd=cv2.imread('/home/claude/art1/hd.png');cx,cy=824,850;S=560;f=hd[cy-S//2-40:cy+S//2-40,cx-S//2:cx+S//2].astype('float32');skin=np.array([140,190,246],'float32')
ox,oy=cx-S//2,cy-S//2-40;m=np.zeros((S,S),'float32')
def ell(x,y,a,b,r=0):cv2.ellipse(m,(int(x-ox),int(y-oy)),(a,b),r,0,360,1,-1)
def poly(p):cv2.fillPoly(m,[np.array([[x-ox,y-oy] for x,y in p],'int32')],1)
poly([(574,842),(600,785),(640,756),(700,752),(738,772),(752,822),(748,880),(728,915),(660,915),(615,890),(590,850)])
poly([(892,815),(905,775),(950,752),(1010,756),(1048,790),(1070,832),(1048,858),(1035,890),(985,915),(925,912),(900,880)])
poly([(895,712),(905,680),(945,655),(1000,658),(1040,690),(1042,722),(985,703),(930,706)])
ell(822,912,42,40);ell(822,985,95,40);ell(660,945,62,40);ell(985,945,62,40);ell(800,885,55,30)
m=cv2.GaussianBlur(m,(0,0),5)[...,None];face=f*m+skin*(1-m)
br=face[655-oy:725-oy,892-ox:1046-ox][:,::-1].copy();x0=2*822-1046-ox;mm=m[655-oy:725-oy,892-ox:1046-ox][:,::-1];face[655-oy:725-oy,x0:x0+br.shape[1]]=face[655-oy:725-oy,x0:x0+br.shape[1]]*(1-mm)+br*mm
im=cv2.resize(np.clip(face,0,255).astype('uint8'),(512,512),interpolation=cv2.INTER_AREA);save(im,'face.webp',88)
# 망토: 가로는 둘레, 세로는 위에서 아래
H,W=256,1024;rng=np.random.default_rng(3);b=np.full((H,W,3),(58,168,222),'float32');n=cv2.resize(rng.random((64,48)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);n2=cv2.resize(rng.random((32,256)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);b*=(.86+.2*n+.1*n2)[...,None]
b[H-46:H-30]*=.72;b[H-30:]=np.array([92,196,240])*(.92+.12*n[H-30:,:,None])
mk=np.zeros((600,600),'uint8') # 등의 눈꽃
for i in range(6):
    t=i*np.pi/3+np.pi/2;c,q=np.cos(t),np.sin(t);p=lambda r,o=0:(int(300+r*c-o*q),int(300+r*q+o*c))
    cv2.line(mk,p(0),p(250),255,26,cv2.LINE_AA)
    for r,l in ((110,52),(175,62)):
        for g in (-1,1):cv2.line(mk,p(r),p(r+l,g*l),255,22,cv2.LINE_AA)
mk=(cv2.resize(mk,(118,150),interpolation=cv2.INTER_AREA).astype('float32')/255)[...,None];y0,x0=50,W//2-59;b[y0:y0+150,x0:x0+118]=b[y0:y0+150,x0:x0+118]*(1-mk)+np.array([190,236,250])*mk
save(np.clip(b,0,255).astype('uint8'),'cape.webp',86)
