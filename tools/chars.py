# 마법사 네 명. 3면도의 픽셀 좌표를 그대로 따라 만든다. 450px = 1m
import sys;sys.path.insert(0,'/home/claude/art1')
from models import *
import models,random,cv2
PX=450.
FEET=[866,858,872,867];CX=[325,320,324,325];CS=[845,845,855,845];CB=[1432,1420,1438,1432];EYE=[318,250,319,297]
HEAD=[.95,1.07,.95,1.0];SH=[.335,.47,.36,.43]            # 머리 관절 높이, 어깨(몸통 관절에서)
ART=['/home/claude/art1/x/A1.png']+['/home/claude/art2/x/A%d.png'%i for i in(2,3,4)]
C=0
def fy(py):return (FEET[C]-py)/PX
def fx(px):return -(px-CX[C])/PX
def fz(px):return (px-CS[C])/PX
def shade(o,s=1.):
    m=o.data
    if not m.uv_layers:
        l=m.uv_layers.new(name='UVMap')
        for q in l.data:q.uv=(.5*s,.5)
    return o
def move(o,d):
    for v in o.data.vertices:v.co=(v.co.x+d[0],v.co.y-d[2],v.co.z+d[1])
    return o
def rotx(o,a,c=(0,0,0)): # 앞(-z)이 들리는 쪽이 +
    k,s=math.cos(a),math.sin(a)
    for v in o.data.vertices:
        y,z=v.co.z-c[1],-v.co.y-c[2];y,z=y*k-z*s,y*s+z*k;v.co=(v.co.x,-(z+c[2]),y+c[1])
    return o
def put(name,os,joint_y,x=0):
    for o in os:shade(o)
    o=join(os,name);return move(o,(-x,-joint_y,0))
# ── 머리카락 한 가닥: 가운데가 굵고 끝이 뾰족한 관. 뿌리는 어둡게
def lock(P,w,t=None,out=None,n=3,k=6,root=.55,tip=.03,sh=None):
    P=[np.array(p,float) for p in P];t=t or w*.55;m=len(P);sh=sh or random.uniform(.9,1.1)
    U=[i/(m-1) for i in range(m)];E=[max(tip,min(1,(1-u)/(.62 if tip<.1 else .3))**.8) for u in U];R=[(w*min(1,root+(1-root)*u/.3)*e,t*max(tip,e**.7)) for u,e in zip(U,E)]
    c=V(0,fy(EYE[C]),.05);o=tube(P,R,out or (lambda p:(p-c)*V(1,.35,1)),n,k,'l')
    l=o.data.uv_layers.new(name='UVMap');N=(m-1)*n+1
    for q in o.data.loops:
        i=q.vertex_index//k;j=q.vertex_index%k;u=i/(N-1);s=sh*(.80+.30*math.sin(min(1,u*1.25)*pi*.8))*(1.05 if j%2 else .95);l.data[q.index].uv=(min(1,.5*s),.5)
    return o
RX,RY,RZ=.212,.232,.226
def fs(px,py,lift=.02,zmin=None): # 앞그림의 점을 머리 앞면 껍질 위로
    x,y=fx(px),fy(py)-fy(EYE[C]);q=1-(x/(RX+lift+.03))**2-(max(0,y)/(RY+.10))**2*.8;z=-(RZ+lift)*math.sqrt(max(0,q));return V(x,y+fy(EYE[C]),z if zmin is None else min(z,zmin) if q>0 else zmin)
def head(ear=True,earp=(208,352,900),es=1.):
    ey=fy(EYE[C]);S=212/PX
    def f(p):x,y,z=p;j=1-max(0,-y)**2.2*.20;return V(x*j*(1+.03*math.exp(-((y+.35)/.25)**2)),y*(1 if y<0 else 1.02),z*(1+.10*(z>0)))
    h=ball((0,ey-.005,0),(RX,RY,RZ),'h',40,30,f)
    for v in h.data.vertices: # 코는 그림의 코 자리에서만 살짝 솟는다
        x,y,z=v.co.x,v.co.z-ey,-v.co.y
        if z<0:v.co.y+=.021*math.exp(-(x*x+(y+.062)**2)/(2*.0165**2))
    uv=h.data.uv_layers.new(name='UVMap')
    for p in h.data.polygons:
        zc=sum(-h.data.vertices[i].co.y for i in p.vertices)/len(p.vertices)
        for li in p.loop_indices:
            c=h.data.vertices[h.data.loops[li].vertex_index].co;u=.5-c.x/S;v=.5+(c.z-ey-12/PX)/S
            if zc>.0:u,v=.03,.97
            uv.data[li].uv=(min(.985,max(.015,u)),min(.985,max(.015,v)))
    h.name=h.data.name='head_face';move(h,(0,-HEAD[C],0));r=[]
    if ear:
        for s in(-1,1):
            c=(s*abs(fx(earp[0])),fy(earp[1]),fz(earp[2])-.02-(.05 if C in(1,3) else 0));c=(c[0]+s*(.022 if C in(1,3) else 0),c[1],c[2]);e=ball(c,(.030*es,.062*es,.046*es),'e',14,10,lambda p:V(p[0],p[1]*(1 if p[1]>0 else .92),p[2]));r.append(shade(e,1));i=ball((c[0]+s*.019,c[1]-.004,c[2]-.006),(.016*es,.040*es,.028*es),'i',12,8);r.append(shade(i,.80))
    r.append(tube([(0,fy(EYE[C])-.19,.03),(0,fy(EYE[C])-.32,.03)],[(.075,.07),(.08,.075)],(0,0,1),2,14));put('head_skin',r,HEAD[C])
def cap(hair,line=.175,grow=.022,top=0): # 두피. 얼굴 자리는 안으로 밀어 넣는다
    ey=fy(EYE[C])
    def f(p):
        x,y,z=p;a=max(0,min(1,(-z-.05)/.35))*max(0,min(1,(line/RY+.12-y)/.24));k=1-.20*a;return V(x*k,y*k*(1+top*max(0,y)),z*k*(1+.16*(z>0)))
    return shade(ball((0,ey+.01,.005),(RX+grow,RY+grow,RZ+grow),'cap',24,16,f),.72)
# ── 몸: 높이마다 앞그림의 폭과 옆그림의 두께로 타원을 쌓고 앞뒤 그림을 입힌다
def slices(name,rows,joint_y,x0=0,n=26,sq=2.3,closed=True,side=False,ins=13):
    v=[];f=[];K=len(rows)
    for (py,xl,xr,zf,zb) in rows:
        c,w,zc,d=-((xl+xr)/2-CX[C])/PX,(xr-xl)/2/PX,((zf+zb)/2-CS[C])/PX,(zb-zf)/2/PX
        for j in range(n):
            a=j/n*2*pi;s,k=math.sin(a),math.cos(a);v.append((c+w*math.copysign(abs(k)**(2/sq),k),fy(py),zc+d*math.copysign(abs(s)**(2/sq),s)))
    for i in range(K-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if closed:f+=[tuple(range(n)),tuple((K-1)*n+j for j in range(n))]
    o=normals(obj(name,v,f));m=o.data;l=m.uv_layers.new(name='UVMap')
    for p in m.polygons:
        i0=min(p.vertices)//n;zc=(rows[min(K-1,i0)][3]+rows[min(K-1,i0)][4])/2;zc=(zc-CS[C])/PX;front=sum(-m.vertices[i].co.y for i in p.vertices)/len(p.vertices)<zc
        for li in p.loop_indices:
            vi=m.loops[li].vertex_index;r=rows[vi//n];co=m.vertices[vi].co;j=vi%n;a=j/n*2*pi;kx=math.cos(a);kk=math.copysign(abs(kx)**(2/sq),kx);ln=1-2*(a if a<=pi else 2*pi-a)/pi;q=.5*kk+.5*ln
            px=(r[1]+r[2])/2-q*((r[2]-r[1])/2-ins);u=(px-(CX[C]-170))/1020 if front else 1/3+(CX[C]-px+170)/1020 # 뒤그림은 좌우가 뒤집혀 있다
            if side and abs(p.normal.x)>.62:zp=CS[C]-co.y*PX;u=2/3+(min(r[4]-8,max(r[3]+8,zp))-(CS[C]-170))/1020
            yy=min(max(FEET[C]-co.z*PX,345),FEET[C]-6);sd=side and abs(p.normal.x)>.62;yy=max(yy,676) if sd else yy;l.data[li].uv=(u,1-(yy-340)/540)
    for p in m.polygons:p.use_smooth=len(p.vertices)<=4
    return move(o,(-x0,-joint_y,0))
_m={}
def mask(i):
    if i not in _m:
        im=cv2.imread(ART[i]);bg=np.median(im[:8].reshape(-1,3),0);_m[i]=(np.abs(im.astype(int)-bg).max(2)>18)
    return _m[i]
def run(py,lo,hi):r=np.where(mask(C)[min(py,FEET[C]-3),lo:hi])[0];return (int(r[0])+lo,int(r[-1])+lo) if len(r) else None
def leg(top,crotch,zlo,zhi,wid=None): # 그림에서 왼쪽 다리(캐릭터의 오른다리)
    rows=[]
    for py in list(range(top,FEET[C]-14,9))+[FEET[C]-10,FEET[C]-3]:
        a=run(max(py,crotch+6),190,CX[C]-3);z=run(max(py,crotch+6),zlo,zhi);xl,xr=a[0]+2,a[1]-1
        if py<=crotch+6:xr=CX[C]-4
        if wid and py<wid[0]:z=(wid[1],wid[2])
        rows.append((py,xl,xr,z[0]+2,z[1]-2))
    slices('leg_body',rows,.46,.105,24,2.4,side=True,ins=9)
def arm(top,sleeve,cuffs,skinr,hand='skin'): # 어깨에서 아래로. sleeve: (y,rx,rz) 목록
    a=[tube([(0,y,0) for y,_,_ in sleeve],[(p,q) for _,p,q in sleeve],(0,0,1),4,16)];put('arm_'+top,a,0)
    for i,(mat,y,R,r1,r2) in enumerate(cuffs):put('arm_'+mat,[ring((0,y,0),R,(r1,r2),nu=20)],0)
    h=[tube([(0,sleeve[-1][0]+.02,0),(0,-.262,0)],[(.036,.036),(.034,.032)],(0,0,1),2,12)] if hand=='skin' else []
    # 지팡이를 쥔 손: 손바닥, 감아쥔 네 손가락, 엄지
    g=[ball((0,-.292,.004),(.046,.050,.036),'p',16,12)]
    for i in range(4):
        y=-.262-i*.0215;g.append(tube([(.030,y,-.012),(.028,y,-.044),(-.002,y-.001,-.062),(-.030,y,-.050),(-.034,y,-.030)],[(.0125,.0125)]*4+[(.0095,.0095)],(0,1,0),2,6))
    g.append(tube([(-.026,-.268,-.004),(-.044,-.262,-.030),(-.024,-.250,-.060),(.004,-.250,-.068)],[(.016,.016),(.0145,.0145),(.0135,.0135),(.010,.010)],(0,1,0),4,8))
    put('arm_'+hand,h+g,0)
def shell(P,R,out,th=.02,n=4,k=40,droop=None): # 속이 빈 모자. 첫 점이 열린 가장자리
    a=tube(P,R,out,n,k,'a',False);b=tube(P[:-1]+[P[-1]],[(max(.002,x-th),max(.002,y-th)) for x,y in [((q,q) if np.size(q)==1 else q) for q in R]],out,n,k,'b',False)
    va=[(v.co.x,v.co.z,-v.co.y) for v in a.data.vertices];vb=[(v.co.x,v.co.z,-v.co.y) for v in b.data.vertices];N=len(va);L=N//k
    if droop:va=[droop(p,i//k) for i,p in enumerate(va)];vb=[droop(p,i//k) for i,p in enumerate(vb)]
    f=[]
    for i in range(L-1):
        for j in range(k):p,q,r,s=i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j;f+=[(p,q,r,s),(N+s,N+r,N+q,N+p)]
    for j in range(k):f.append((j,N+j,N+(j+1)%k,(j+1)%k))
    f.append(tuple((L-1)*k+j for j in range(k)))
    for o in(a,b):bpy.data.objects.remove(o)
    return normals(obj('sh',va+vb,f)),va[:k]
def rope(pts,r,closed=True): # 가장자리 띠
    P=np.array(pts);n=len(P);v=[];f=[];k=8;c=P.mean(0)
    for i in range(n):
        t=P[(i+1)%n]-P[i-1];t/=np.linalg.norm(t);o=P[i]-c;o-=t*o.dot(t);o/=np.linalg.norm(o);b=np.cross(t,o)
        for j in range(k):a=j/k*2*pi;v.append(P[i]+o*math.cos(a)*r+b*math.sin(a)*r)
    for i in range(n):
        for j in range(k):f.append((i*k+j,i*k+(j+1)%k,((i+1)%n)*k+(j+1)%k,((i+1)%n)*k+j))
    return normals(obj('rp',v,f))
def collar(prof,g0,g1,joint_y,mat,trim,rt,front=False,sq=(1,1)):
    prof=np.array(prof,float);K=len(prof)-1;A=44;v=[];f=[];e=[];th=.012
    for l in(0,1):
        for i,(r0,y) in enumerate(prof):
            for j in range(A+1):
                g=g0+(g1-g0)*i/K;w=j/A;a=-pi/2+g+w*(2*pi-2*g);p=V(math.cos(a)*(r0-l*th)*sq[0],y-l*.006,math.sin(a)*(r0-l*th)*sq[1]+.01);v.append(p)
                if not l:e.append(p)
    n=A+1;M=(K+1)*n
    for i in range(K):
        for j in range(A):a,b,c,d=i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j;f+=[(a,b,c,d),(M+d,M+c,M+b,M+a)]
    for i in(0,K):
        for j in range(A):f.append((i*n+j,i*n+j+1,M+i*n+j+1,M+i*n+j))
    for i in range(K):f+=[(i*n,(i+1)*n,M+(i+1)*n,M+i*n),(M+i*n+A,M+(i+1)*n+A,(i+1)*n+A,i*n+A)]
    o=normals(obj('c',v,f));E=[e[K*n+j] for j in range(0,n,2)]
    if front:E=[e[i*n] for i in range(K)]+E+[e[i*n+A] for i in range(K-1,-1,-1)]
    put('torso_'+mat,[o],joint_y);return tube(E,[(rt,rt)]*len(E),(0,1,0),2,7)
def done(name):
    for o in bpy.context.scene.objects:shade(o)
    export(name)
def zz(py,zf,zb):return None

def w0(): # 얼음
    global C;C=0;reset();random.seed(4);HY=HEAD[0];H=[]
    head(earp=(212,352,897))
    H.append(cap(H));L=lambda P,w,**k:H.append(lock(P,w,**k));F=fs
    # 뒤와 옆: 정수리에서 어깨까지, 끝이 밖으로 뻗친다
    for i in range(11):
        a=(i-5)*.40;x,z=math.sin(a),math.cos(a);e=(.05 if i%2 else -.05)+x*.05
        L([(x*.17,1.44,.02+z*.17),(x*.262,1.30,.03+z*.29),(x*.285,1.14,.03+z*.315),(x*.27+e*.3,1.02,.03+z*.30),(x*.33+e,.965+.03*(i%2),.03+z*.36)],.088,t=.046,sh=.86+.05*(i%3))
    for s in(-1,1):
        L([(s*.20,1.42,.10),(s*.262,1.28,.16),(s*.292,1.13,.17),(s*.335,1.035,.14),(s*.40,1.03,.11),(s*.430,1.10,.10)],.070,t=.05)
        L([(s*.20,1.40,.14),(s*.258,1.22,.20),(s*.268,1.06,.19),(s*.30,.975,.16),(s*.345,.955,.14)],.066,t=.046)
        L([(s*.22,1.42,-.03),(s*.262,1.33,-.05),(s*.31,1.26,-.05),(s*.37,1.235,-.05),(s*.425,1.275,-.05)],.052,t=.038)
        L([(s*.20,1.43,-.09),(s*.232,1.32,-.115),(s*.225,1.21,-.105),(s*.20,1.15,-.12)],.042,t=.028)
    # 앞머리: 그림의 가르마(375,205)에서 좌우로
    L([F(368,185,.03),F(330,222,.045),F(270,258,.05),F(212,286,.045),fs(160,304,.05,-.12),fs(132,290,.05,-.10)],.050,t=.026,sh=1.06)
    L([F(340,178,.02),F(280,215,.04),F(225,250,.045),F(190,268,.04)],.055,t=.026,sh=.95)
    L([F(374,190,.035),F(362,230,.05),F(338,262,.05),F(300,290,.045)],.044,t=.024,sh=1.12)
    L([F(382,190,.03),F(402,232,.045),F(434,272,.045),fs(476,304,.05,-.13),fs(517,288,.05,-.11)],.044,t=.026,sh=1.04)
    put('head_hair',H,HY)
    # 모자: 뒤로 19도 기운다
    T=.33;o=(0,1.50,.075)
    prof=[(.262,.004),(.31,-.002),(.38,-.030),(.45,-.075),(.51,-.130),(.553,-.185),(.566,-.203),(.556,-.214),(.50,-.152),(.44,-.098),(.37,-.053),(.31,-.026),(.262,-.020)];v=[];f=[];N=44;K=len(prof)
    for j in range(N):
        a=j/N*2*pi
        for r,y in prof:v.append((math.cos(a)*r*.985,y,math.sin(a)*r*.975))
        for k in range(K):f.append((j*K+k,j*K+(k+1)%K,((j+1)%N)*K+(k+1)%K,((j+1)%N)*K+k))
    br=normals(obj('br',v,f));move(rotx(br,T),o)
    cr=tube([(0,1.50,.075),(0,1.585,.108),(0,1.70,.150),(-.018,1.79,.215),(-.075,1.858,.29),(-.165,1.842,.375),(-.255,1.765,.445),(-.325,1.665,.505)],[(.300,.292),(.268,.262),(.212,.21),(.155,.158),(.108,.112),(.076,.076),(.045,.045),(.006,.006)],(0,0,1),4,24,'cr')
    put('hat_hat',[br,cr],0)
    n=V(0,math.cos(T),math.sin(T));c0=V(0,1.50,.075);bd=tube([c0+n*.004,c0+n*.012,c0+n*.080,c0+n*.088],[(.306,.298),(.318,.310),(.292,.284),(.280,.272)],(0,0,1),1,44,'bd')
    g=[bd];q=c0+n*.052;fr=V(0,q[1]+.302*math.sin(T),q[2]-.302*math.cos(T)-.008);up=V(0,math.cos(T-.35)*1,math.sin(T-.35));up=V(0,.95,.31);nd=V(0,.31,-.95)
    def dia(w,h,d0,d1,k): # 마름모 틀과 보석
        P=[(0,h),(w,0),(0,-h),(-w,0)];v=[fr+V(x,0,0)+up*y+nd*d0 for x,y in P]+[fr+V(x*k,0,0)+up*y*k+nd*d1 for x,y in P];return normals(obj('d',v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],False))
    g.append(dia(.080,.094,-.03,.022,.86));put('hat_band',g,0)
    P=[(0,.068),(.056,0),(0,-.068),(-.056,0)];v=[fr+V(x,0,0)+up*y+nd*.024 for x,y in P]+[fr+nd*.048];gm=normals(obj('gm',v,[(3,2,1,0)]+[(i,(i+1)%4,4) for i in range(4)],False));put('hat_gem',[gm],0)
    # 몸: 셔츠와 허리띠는 그림, 목도리와 망토는 입체
    slices('torso_body',[(452,284,368,790,900),(480,276,376,778,905),(520,274,380,772,905),(560,272,382,768,905),(585,268,388,764,908),(612,262,392,762,912),(640,250,402,768,912),(664,244,408,772,912)],.5)
    w1=lambda a:.014*math.sin(a*2+1);w2=lambda a:.016*math.sin(a*2-1.4);y=.93
    sc=[shade(ring((0,y-.028,.0),.150,(.052,.044),nu=30,nv=8,sq=(1.16,1.0),tilt=.12,wob=w1),.92),shade(ring((0,y+.040,.012),.130,(.044,.036),nu=30,nv=8,sq=(1.12,1.0),tilt=.10,wob=w2),1.08)]
    sc.append(tube([(0,y-.07,.0),(0,y+.050,.008)],[(.160,.148),(.128,.118)],(0,0,1),1,20));sc.append(tube([(-.105,y-.03,-.165),(-.118,y-.10,-.205),(-.122,y-.19,-.212),(-.122,y-.245,-.205)],[(.044,.026),(.055,.020),(.060,.017),(.060,.015)],(0,0,-1),5,12))
    for i in range(5):sc.append(tube([(-.170+i*.024,y-.235,-.206),(-.170+i*.024,y-.30,-.200)],[(.0115,.011),(.009,.008)],(0,0,-1),2,7))
    put('torso_scarf',sc,.5);cape()
    arm('shirt',[(.035,.045,.045),(-.02,.066,.064),(-.09,.078,.074),(-.16,.076,.072),(-.205,.056,.054)],[('shirt2',-.212,.050,.012,.022)],0);leg(610,664,750,925,(700,772,910));done('wiz0.glb')
def cape():
    prof=crom([(.120,0),(.175,-.024),(.245,-.070),(.300,-.140),(.335,-.225),(.352,-.310)],4)[:,:2];K=len(prof)-1;A=44;top=.955;v=[];uv=[];f=[]
    for layer in(0,1):
        for i,(r,y) in enumerate(prof):
            q=i/K
            for j in range(A+1):
                w=j/A;g=.36+.50*q;a=-pi/2+g+w*(2*pi-2*g);x,z=math.cos(a),math.sin(a);back=max(0,z);fr=max(0,-z);fold=1+.030*q*q*math.sin(a*8+.4);rr=(r-(.016 if layer else 0))*fold
                yy=y*(1+.10*back*q+.05*fr*q)-(.004 if layer else 0);v.append((x*rr*(1+.06*abs(x)*q),top+yy,z*rr*.95));uv.append((w,1-q*.996))
    n=A+1;M=(K+1)*n
    for i in range(K):
        for j in range(A):a,b,c,d=i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j;f+=[(a,b,c,d),(M+d,M+c,M+b,M+a)]
    for j in range(A):f.append((K*n+j,K*n+j+1,M+K*n+j+1,M+K*n+j))
    for i in range(K):f+=[(i*n,(i+1)*n,M+(i+1)*n,M+i*n),(M+i*n+A,M+(i+1)*n+A,(i+1)*n+A,i*n+A)]
    move(normals(obj('torso_coat',v,f,True,uv)),(0,-.5,0))

def w1(): # 불
    global C;C=1;reset();random.seed(7);HY=HEAD[1];H=[];ey=fy(250);F=fs
    head(earp=(208,288,884),es=1.06);H.append(cap(H,.16,.026,.28));L=lambda P,w,**k:H.append(lock(P,w,**k))
    L([V(-.045,1.675,-.09),F(332,150,.05),F(306,195,.055),F(298,215,.055),F(322,229,.05)],.040,t=.026,sh=1.1)
    L([V(.04,1.675,-.09),F(286,150,.05),F(272,190,.05),F(296,212,.05)],.036,t=.024,sh=1.02)
    L([V(.06,1.67,-.09),F(245,150,.045),F(210,190,.05),fs(172,226,.05,-.13),fs(160,205,.05,-.12)],.052,t=.028,sh=1.06)
    L([V(.11,1.645,-.07),F(228,175,.035),F(196,215,.04),fs(182,244,.05,-.09)],.050,t=.028,sh=.95)
    L([V(-.06,1.675,-.09),F(388,150,.045),F(420,192,.05),fs(462,226,.05,-.13),fs(488,206,.05,-.12)],.048,t=.028,sh=1.06)
    L([V(-.12,1.645,-.07),F(412,165,.03),F(432,212,.035),fs(452,246,.05,-.09)],.050,t=.028,sh=.95)
    for s in(-1,1):
        L([(s*.205,ey+.15,-.09),(s*.225,ey+.03,-.115),(s*.210,ey-.06,-.115),(s*.178,ey-.095,-.135)],.036,t=.024)
        # 귀 뒤의 둥근 머리와 묶은 머리
        b=ball((s*.290,ey-.045,.19),(.085,.130,.085),'v',18,14);H.append(shade(b,.88))
        for i in range(5):a=i*.5-.7;L([(s*.23,ey+.10,.17+.05*math.sin(a)),(s*(.335+.02*math.cos(a)),ey+.0,.19+.075*math.sin(a)),(s*(.345+.02*math.cos(a)),ey-.10,.19+.075*math.sin(a)),(s*.300,ey-.200,.16)],.046,t=.03,tip=.3)
        base=V(s*.29,ey-.215,.15)
        for i,(dx,dy,dz) in enumerate([(.135,-.10,.0),(.10,-.20,-.03),(.03,-.245,.0),(-.045,-.20,.02),(.05,-.22,.12),(.09,-.13,.12),(-.01,-.17,.13)]):
            t=base+V(s*dx,dy,dz);m=base+V(s*(dx*.75+.03),dy*.45,dz*.8);k=t+V(s*.035,.035,0) if i in(0,1,4) else t+V(-s*.02,.01,0);L([base+V(0,.03,0),m,t,k],.055,t=.044,root=.45)
    for i in range(9):a=(i-4)*.36;x,z=math.sin(a),math.cos(a);L([(x*.18,ey+.10,.03+z*.20),(x*.245,ey-.02,.03+z*.29),(x*.235,ey-.13,.03+z*.27),(x*.19,ey-.215,.03+z*.20)],.070,t=.04,sh=.85)
    put('head_hair',H,HY)
    rb=[]
    for s in(-1,1):
        c=V(s*.29,ey-.20,.075);rb.append(ball(c+V(0,0,-.045),(.024,.024,.022),'k',12,8))
        for d in(-1,1):
            b=ball((0,0,0),(.050,.026,.024),'l',16,12,lambda p:V(p[0],p[1]*(1+.45*p[0]*d),p[2]))
            for q in b.data.vertices:x,y=q.co.x,q.co.z;t=d*.22;q.co=(x*math.cos(t)-y*math.sin(t)+c[0]+d*.052,q.co.y-(c[2]-.05),x*math.sin(t)+y*math.cos(t)+c[1]+.006)
            rb.append(b);rb.append(tube([c+V(d*.006,-.012,-.05),c+V(d*.024,-.055,-.056),c+V(d*.036,-.100,-.050)],[(.013,.009),(.021,.008),(.022,.007)],(0,0,1),3,8))
        rb.append(ring(c+V(0,.012,.05),.058,(.018,.020),nu=16))
    put('head_band',rb,HY)
    # 두건: 앞 위에서 뒤 아래로 39도 기운 면에서 봉긋하게
    c0=V(0,1.488,.017);n=V(0,.775,.632);u=V(0,.632,-.775) # u: 앞쪽 위
    S=[(0,.412,.335),(.05,.402,.345),(.11,.372,.338),(.18,.318,.300),(.25,.235,.225),(.305,.140,.135),(.335,.055,.055),(.340,.004,.004)]
    def dr(p,i):q=max(0,1-i/9);x=abs(p[0])/.41;return p[0],p[1]-.105*q*q*x**4,p[2]
    sh,e=shell([c0+n*s for s,_,_ in S],[(a,b) for _,a,b in S],tuple(-u),.018,2,36,dr)
    kn=V(0,1.305,.325);g=[sh,ball(kn,(.052,.046,.040),'k',14,10)]
    for s in(-1,1):
        g.append(tube([kn+V(0,-.01,.005),kn+V(s*.050,-.075,.045),kn+V(s*.088,-.175,.060),kn+V(s*.105,-.250,.055)],[(.020,.014),(.042,.016),(.046,.014),(.004,.004)],(0,.2,1),4,10))
    put('hat_hat',g,0)
    d=[];m=len(e);P=np.array(e);P=P+n*.040
    for j in range(0,m*2):
        i=j/2.;a=P[int(i)%m];b=P[(int(i)+1)%m];t0=a+(b-a)*(i%1);t1=t0+(b-a)*.30;o=(t0-c0);o-=n*o.dot(n);o=o/np.linalg.norm(o)*.004;d.append(tube([t0+o,t1+o],[(.0058,.0058),(.0058,.0058)],tuple(n),1,4))
    put('hat_band',d,0)
    slices('torso_body',[(362,290,350,800,862),(372,284,356,794,870),(392,270,370,786,880),(415,262,378,778,884),(445,256,384,768,886),(480,254,386,760,890),(515,246,394,752,894),(550,236,404,746,898),(585,226,414,741,902),(620,214,424,738,905),(652,206,432,736,906),(662,212,426,742,902)],.5)
    b=[]
    for x,yy,z in((278,432,775),(360,432,775)):b.append(ball((fx(x),fy(yy),fz(z)-.004),(.022,.022,.012),'b',12,8))
    put('torso_band',b,.5)
    arm('shirt',[(.03,.045,.045),(-.02,.075,.070),(-.09,.092,.086),(-.15,.088,.082),(-.18,.056,.054)],[('shirt2',-.188,.048,.013,.017),('hat',-.232,.044,.014,.021)],0,'glove')
    leg(606,668,738,925,(700,768,900));done('wiz1.glb')

def w2(): # 물
    global C;C=2;reset();random.seed(9);HY=HEAD[2];H=[];ey=fy(319);F=fs
    head(ear=False);H.append(cap(H));L=lambda P,w,**k:H.append(lock(P,w,**k))
    N=19 # 턱까지 오는 단발. 끝이 안으로 말린다
    for i in range(N):
        a=(i-(N-1)/2)*(4.12/(N-1));x,z=math.sin(a),math.cos(a);fr=max(0,-z);r=1-.10*fr
        L([(x*.17,ey+.20,.03+z*.17),(x*.275*r,ey+.07,.04+z*.30*r),(x*.365*r,ey-.10,.045+z*.375*r),(x*.375*r,ey-.20,.045+z*.375*r),(x*.31*r,ey-.272,.045+z*.31*r),(x*.235*r,ey-.262,.045+z*.24*r)],.074,t=.050,root=.5,tip=.25,sh=.94+.05*(i%3))
    for s in(-1,1):L([(s*.205,ey+.14,-.10),(s*.232,ey+.02,-.12),(s*.225,ey-.07,-.115),(s*.195,ey-.115,-.13)],.036,t=.024)
    L([F(372,196,.03),F(330,232,.045),F(270,264,.05),F(215,290,.045),fs(172,288,.05,-.13),fs(158,268,.05,-.12)],.050,t=.026,sh=1.05)
    L([F(340,192,.02),F(285,220,.04),F(230,250,.04),F(196,272,.04)],.054,t=.026,sh=.96)
    L([F(376,196,.035),F(364,232,.05),F(340,262,.05),F(300,287,.045)],.044,t=.024,sh=1.1)
    L([F(384,196,.03),F(404,236,.045),F(434,276,.045),fs(462,304,.05,-.14),fs(488,316,.05,-.12)],.044,t=.026,sh=1.03)
    put('head_hair',H,HY)
    T=.42;n=V(0,math.cos(T),math.sin(T));c0=V(0,1.318,.062)
    S=[(0,.470,.458),(.030,.440,.432),(.075,.412,.408),(.15,.396,.394),(.23,.360,.360),(.31,.290,.290),(.375,.205,.205),(.425,.128,.128),(.470,.078,.078),(.510,.052,.052)]
    P=[c0+n*s for s,_,_ in S]+[V(.004,1.862,.262),V(.022,1.905,.245),V(.052,1.905,.222),V(.064,1.875,.215)];R=[(a,b) for _,a,b in S]+[(.041,.041),(.033,.033),(.026,.026),(.012,.012)]
    dr=lambda p,i:(p[0],p[1]-.045*max(0,1-i/6)*(abs(p[0])/.46)**3,p[2]);sh,e=shell(P,R,(0,0,1),.018,2,36,dr);put('hat_hat',[sh],0);put('hat_band',[rope(e,.021)],0)
    slices('torso_body',[(428,276,372,800,900),(440,240,404,790,916),(458,228,414,784,926),(480,222,424,782,930),(500,218,428,778,934),(540,214,434,768,944),(580,208,440,756,956),(620,196,452,744,968),(660,184,464,734,980),(700,172,474,726,992),(722,166,480,722,998),(734,180,466,740,985)],.5,0,32)
    y=fy(452);tr=collar([(.110,y+.055),(.150,y+.050),(.205,y+.020),(.250,y-.022),(.262,y-.040)],.10,.20,.5,'hat','band',.0105,True,(1,.92));b=[]
    put('torso_band',[tr],.5)
    arm('shirt',[(.035,.045,.045),(-.02,.064,.060),(-.10,.068,.064),(-.17,.060,.058),(-.205,.052,.050)],[('shirt2',-.212,.047,.012,.022)],0);leg(690,740,755,925,(752,800,915));done('wiz2.glb')

def w3(): # 번개
    global C;C=3;reset();random.seed(12);HY=HEAD[3];H=[];ey=fy(297);F=fs
    head(earp=(208,330,898),es=1.1);H.append(cap(H,.20,.045));L=lambda P,w,**k:H.append(lock(P,w,**k));c=V(0,ey+.02,.05)
    def spike(d,l,w,cur,z0=0): # 두피에서 솟아 휘는 뾰족머리
        d=np.array(d,float);d/=np.linalg.norm(d);b=c+d*V(.20,.23,.23);cu=np.array(cur,float);L([b-d*.06,b+d*l*.32-cu*.45,b+d*l*.62-cu*.10,b+d*l*.86+cu*1.15],w,t=w*.62,root=.8)
    for s,(px,py) in [(0,(257,24)),(0,(384,64)),(0,(205,67)),(0,(462,95)),(0,(154,118)),(0,(515,195)),(0,(117,206)),(0,(498,268)),(0,(134,262))]:
        t=V(fx(px),fy(py),0);d=t-c;d[2]=0;l=np.linalg.norm(d/np.linalg.norm(d)*1)*np.linalg.norm(d)-.215;dn=d/np.linalg.norm(d);sg=np.sign(d[0]) or 1
        spike((dn[0],dn[1],-.02),max(.12,l)+.05,.090,(sg*.03,.075,0)) if abs(dn[0])>.55 else spike((dn[0],dn[1],.06),max(.12,l)+.05,.10,(-.07,.03,0))
    for px,py in [(818,28),(950,45),(1030,105),(1083,197),(1053,303),(1000,372)]: # 옆그림의 뾰족머리: 가운데와 좌우
        for x in((-.13,.13) if px!=818 else (.06,)):
            d=V(x*1.2,fy(py)-c[1],fz(px)-c[2]);l=np.linalg.norm(d)-.225;spike(d,max(.13,l)+.03,.098,(x*.3,.07,.03))
    for i in range(9):
        a=(i-4)*.42;x,z=math.sin(a),math.cos(a);L([(x*.21,ey+.10,.03+z*.24),(x*.262,ey-.02,.03+z*.30),(x*.245,ey-.12,.03+z*.28),(x*.20+.02*(-1)**i,ey-.215,.03+z*.24)],.072,t=.042,sh=.88)
    for s in(-1,1):
        L([(s*.205,ey+.12,.08),(s*.250,ey-.01,.20),(s*.250,ey-.12,.215),(s*.245,ey-.20,.19)],.056,t=.036,sh=.9);L([(s*.20,ey+.16,-.09),(s*.238,ey+.05,-.115),(s*.222,ey-.03,-.118),(s*.190,ey-.062,-.135)],.042,t=.028)
    L([F(318,170,.03),F(300,205,.05),F(296,236,.055),F(320,272,.045)],.046,t=.026,sh=1.1)
    L([F(290,175,.03),F(262,205,.045),F(238,232,.045),F(230,252,.04)],.044,t=.026,sh=.98)
    L([F(345,172,.03),F(362,196,.045),F(362,220,.05),F(345,240,.045)],.036,t=.022,sh=1.0)
    L([F(395,175,.03),F(425,208,.04),F(442,240,.04),fs(462,262,.05,-.10)],.050,t=.028,sh=1.04)
    put('head_hair',H,HY)
    # 고글: 앞이 높은 띠
    T=.33;o=(0,1.468,.075);st=ring((0,0,0),.292,(.014,.030),nu=44,nv=8,sq=(.985,1.10));move(rotx(st,T),o);bk=bx((0,0,.318),(.10,.085,.022),bev=.008);move(rotx(bk,T),o);br=bx((0,.005,-.322),(.08,.045,.02),bev=.008);move(rotx(br,T),o);put('head_strap',[st,br],HY)
    gg=[];ln=[]
    for s in(-1,1):
        r=ring((0,0,0),.092,(.024,.030),nu=30,nv=10);d=ball((0,0,0),(.082,.016,.082),'d',24,8)
        for q,l in((r,gg),(d,ln)):
            for v in q.data.vertices: # 고리를 앞으로 세우고 바깥으로 돌린다
                x,y,z=v.co.x,v.co.z,-v.co.y;x,y,z=x,-z,y*-1;y,z=y*math.cos(.32)-z*math.sin(.32),y*math.sin(.32)+z*math.cos(.32);a=-s*.42;x,z=x*math.cos(a)+z*math.sin(a),-x*math.sin(a)+z*math.cos(a);v.co=(x+s*.142,-(z-.292),y+fy(166))
            normals(q);l.append(q)
        gg.append(ball((s*.268,fy(190),-.135),(.020,.026,.026),'n',12,8))
    gg.append(bk);put('head_band',gg,HY);put('head_lens',ln,HY)
    slices('torso_body',[(398,276,372,800,890),(412,262,386,794,902),(430,254,396,788,908),(450,248,402,780,908),(480,246,404,768,908),(520,240,410,758,908),(560,230,420,754,908),(590,224,425,752,908),(606,224,425,754,908),(612,238,414,764,906),(640,234,416,766,906),(662,232,418,768,906)],.5)
    y=fy(405);tr=collar([(.150,y-.075),(.142,y-.030),(.150,y+.015),(.166,y+.058)],.30,.62,.5,'hat','band',.0095,True,(1,.92));put('torso_band',[tr],.5)
    arm('hat',[(.035,.048,.048),(-.02,.074,.070),(-.09,.086,.080),(-.155,.082,.076),(-.185,.058,.055)],[('band',-.196,.050,.015,.024)],0)
    st=tube([(.040,.050,0),(.078,-.02,0),(.090,-.09,0),(.086,-.155,0),(.062,-.182,0)],[(.020,.006)]*5,(1,0,0),5,8);bpy.data.objects['arm_band'].select_set(True);bb=bpy.data.objects['arm_band'];put('arm_band',[bb,shade(st)],0)
    leg(610,664,748,925,(690,768,905));done('wiz3.glb')

def staffs(): # 손 높이가 0
    global C;C=0;reset();h=.018
    def pole(i,y0,y1,sh=1):put(f's{i}_wood',[tube([(0,y0,0),(.004,y0+.25,0),(-.004,y0+.55,0),(0,y1,0)],[(.021,.021),(.023,.023),(.022,.022),(.024,.024)],(0,0,1),4,10)],0)
    caps=lambda i,ys:put(f's{i}_gold',[ball((0,-.60,0),(.032,.042,.032),'c',14,10),ring((0,-.565,0),.024,(.014,.012),nu=18)]+[ring((0,y,0),.024,(.015,.016),nu=18) for y in ys],0)
    grip=lambda i:put(f's{i}_cloth',[ring((0,-.12+.045*k,0),.0225,(.0105,.026),nu=10,nv=5,tilt=.22) for k in range(6)],0)
    for i in range(4):grip(i);caps(i,[.44] if i<2 else [])
    ringp=[(0,.42,0),(.012,.50,0)]+[(.0+math.sin(a)*.125*-1,.665-math.cos(a)*.125,0) for a in np.linspace(.25,2*pi-.12,15)];a=tube([(0,-.56,0),(.004,-.2,0),(-.004,.2,0),(0,.44,0)],[(.021,.021),(.023,.023),(.022,.022),(.024,.024)],(0,0,1),4,10);put('s0_wood',[a,tube(ringp,[(.026,.026)]*len(ringp),(0,0,1),3,10)],0);move(crystal((0,.665,0),.045,.085,.045,'s0_gem'),(0,0,0))
    a=tube([(0,-.56,0),(.006,-.2,0),(-.006,.2,0),(0,.46,0),(0,.53,0)],[(.020,.020),(.022,.022),(.022,.022),(.026,.026),(.036,.034)],(0,0,1),4,9);P=[a]
    for s in(-1,1):P.append(tube([(0,.50,0),(s*.05,.555,0),(s*.095,.62,0),(s*.080,.69,0),(s*.108,.755,0)],[(.030,.028),(.028,.026),(.023,.022),(.016,.016),(.003,.003)],(0,0,1),5,9))
    P.append(tube([(0,.50,.0),(.0,.56,.05),(0,.63,.055),(0,.665,.045)],[(.022,.02),(.018,.016),(.012,.012),(.003,.003)],(1,0,0),4,8));P.append(tube([(0,.50,.0),(.0,.56,-.05),(0,.63,-.055),(0,.665,-.045)],[(.022,.02),(.018,.016),(.012,.012),(.003,.003)],(1,0,0),4,8));put('s1_wood',P,0);crystal((0,.69,0),.05,.115,.05,'s1_gem')
    a=tube([(0,-.56,0),(.004,-.2,0),(-.004,.2,0),(0,.42,0),(.02,.50,0)],[(.020,.020),(.022,.022),(.022,.022),(.028,.026),(.034,.030)],(0,0,1),4,10);put('s2_wood',[a],0)
    w=[tube([(.01,.46,0),(.07,.55,0),(.105,.65,0),(.075,.755,0),(-.005,.795,0),(-.075,.755,0),(-.095,.70,0)],[(.034,.030),(.048,.034),(.056,.036),(.052,.034),(.040,.028),(.024,.020),(.004,.004)],(0,0,1),5,12),tube([(.02,.49,0),(-.04,.53,0),(-.10,.525,0),(-.125,.56,0)],[(.034,.028),(.032,.026),(.020,.018),(.004,.004)],(0,0,1),5,10)];put('s2_wave',w,0)
    f=[tube([(.105,.70,z),(.075,.785,z),(-.005,.825,z),(-.080,.785,z),(-.112,.715,z)],[(.012,.010),(.018,.014),(.018,.014),(.014,.012),(.004,.004)],(0,0,1),5,8) for z in(-.022,.022)];put('s2_foam',f,0);b=ball((-.005,.640,0),(.052,.052,.052),'s2_gem',20,14)
    a=tube([(0,-.56,0),(.004,-.2,0),(-.004,.2,0),(0,.46,0),(0,.54,0)],[(.020,.020),(.023,.023),(.022,.022),(.026,.026),(.036,.034)],(0,0,1),4,10);P=[a]
    for s in(-1,1):P.append(tube([(0,.51,0),(s*.055,.565,0),(s*.105,.625,0),(s*.085,.70,0),(s*.115,.770,0)],[(.032,.030),(.030,.028),(.024,.023),(.017,.017),(.003,.003)],(0,0,1),5,10))
    put('s3_wood',P,0);crystal((0,.70,0),.05,.115,.05,'s3_gem')
    hx=lambda y0,y1,t:tube([(math.cos(a)*.030,y0+(y1-y0)*a/(2*pi*t),math.sin(a)*.030) for a in np.linspace(0,2*pi*t,int(t*9))],[(.0068,.0068)]*int(t*9),(0,1,0),1,5);o=bpy.data.objects['s3_gold'];put('s3_gold',[o,shade(hx(.17,.52,3.5)),shade(hx(-.54,-.17,3))],0)
    done('staff.glb')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['w0','w1','w2','w3','staffs']):globals()[f]()
