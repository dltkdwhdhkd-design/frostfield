# 돌거인, 방앗간, 야영지, 왕관
import sys;sys.path.insert(0,'/home/claude/art1');sys.path.insert(0,'/home/claude/art2')
from chars import *
import chars
from PIL import Image
X2='/home/claude/art2/x/';O='/home/claude/frostfield/assets/tex/'
def clean2(im,dil=11):
    bg=np.median(im[:8].reshape(-1,3),0);m=(np.abs(im.astype(int)-bg).max(2)>18).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'uint8'));k=cv2.erode(m,np.ones((dil,dil),'uint8'))
    _,lab=cv2.distanceTransformWithLabels(1-k,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(k>0);lut=np.zeros((lab.max()+1,3),'uint8');lut[lab[ys,xs]]=im[ys,xs];return np.where(k[...,None]>0,im,cv2.GaussianBlur(lut[lab],(0,0),2))
def sv(im,n,q=84):Image.fromarray(im[...,::-1]).save(O+n,quality=q,method=6)
def lum(c,r,sd,n=(26,18),amp=.05): # 바위 덩어리. 앞이 +z
    def f(p):
        x,y,z=p;k=1+amp*math.sin(x*3.3+sd)+amp*math.sin(y*3.9+sd*2)+amp*.8*math.sin(z*3.5-sd);return p*k
    return ball(c,r,'g',n[0],n[1],f)
GP=105.
def gproj(os,name): # 앞·옆·뒤 그림을 방향에 따라 입힌다
    o=join(os,name);m=o.data
    for l in list(m.uv_layers):m.uv_layers.remove(l)
    l=m.uv_layers.new(name='UVMap')
    for p in m.polygons:
        nx,nz=p.normal.x,-p.normal.y;w=0 if nz>=abs(nx)*.9 else 2 if -nz>=abs(nx)*.9 else 1
        for li in p.loop_indices:
            c=m.vertices[m.loops[li].vertex_index].co;x,y,z=c.x,c.z,-c.y;py=740-y*GP;px=(350+x*GP) if w==0 else (1010-z*GP) if w==1 else (1674-x*GP);b=(20,672,1350)[w]
            l.data[li].uv=((w*640+min(632,max(8,px-b)))/1920,1-min(770,max(8,py))/778)
        p.use_smooth=True
    return o
def giant():
    im=clean2(cv2.imread(X2+'B4.png'));sv(cv2.resize(np.hstack([im[:,b:b+640] for b in(20,672,1350)]),(1536,622),interpolation=cv2.INTER_AREA),'giant.webp',84);reset()
    egg=lambda p:V(p[0]*(1-.20*max(0,p[1])**1.5),p[1],p[2]*(1-.18*max(0,p[1])))
    b=ball((0,2.45,-.80),(2.62,2.85,1.86),'b',36,26,lambda p:egg(p)*(1+.03*math.sin(p[0]*4)+.03*math.sin(p[1]*5+1)))
    B=[b]
    for s in(-1,1):
        B+=[lum((s*1.52,.95,-.75),(1.15,1.05,1.50),s+1),lum((s*1.25,1.62,1.45),(1.12,1.02,1.12),s+3),lum((s*1.20,.95,1.70),(1.0,.92,.95),s+5),lum((s*1.12,.50,2.05),(1.06,.56,1.02),s+7,(26,16),.02)]
        for i in range(4):B.append(lum((s*1.12+(i-1.5)*.50,.40,2.92-.10*abs(i-1.5)),(.27,.36,.34),i,(14,10),.02))
    gproj(B,'body')
    gproj([lum((0,4.72,.62),(1.29,1.13,1.13),2.2,(36,26),.022)],'head')
    for s,n in((-1,'armR'),(1,'armL')):
        A=[lum((s*2.02,3.25,-.45),(.82,1.22,.98),s+2),tube([(s*2.05,2.55,-.25),(s*2.22,2.62,.55),(s*1.80,2.88,1.45),(s*1.20,2.98,1.85)],[(.60,.62),(.74,.72),(.66,.64),(.55,.52)],(0,1,0),5,18),lum((s*.98,3.02,1.95),(.60,.50,.55),s,(18,12),.02)]
        for i in range(4):A.append(tube([(s*(.62+i*.225),3.16,2.20),(s*(.60+i*.225),3.06,2.48),(s*(.60+i*.225),2.76,2.52),(s*(.60+i*.225),2.58,2.40)],[(.125,.125),(.145,.14),(.14,.135),(.10,.10)],(0,.3,1),3,10))
        o=gproj(A,n);move(o,(-s*1.95,-3.9,.45)) # 어깨를 축으로
    random.seed(3);M=[]
    def tuft(c,r,k=1):M.append(shade(ball(c,(r,r*.72,r),'m',12,8),k*random.uniform(.82,1.15)))
    for i in range(46): # 머리 위 이끼
        a=random.uniform(0,2*pi);q=random.random()**.5;x=math.cos(a)*q*1.08;z=.55+math.sin(a)*q*.95;tuft((x,4.72+1.10*math.sqrt(max(0,1-(x/1.32)**2-((z-.62)/1.16)**2)),z),.17+.09*random.random())
    for s in(-1,1):
        for i in range(7):t=i/6;tuft((s*(1.75+.75*t),4.62-1.05*t*t-.25*t,-.15-.25*random.random()),.20,1)
    for i in range(70):
        a=random.uniform(0,2*pi);q=random.random()**.5;x=math.cos(a)*q*2.0;z=-1.0+math.sin(a)*q*1.35;y=2.45+2.85*math.sqrt(max(0,1-(x/2.45)**2-((z+.8)/1.75)**2))
        if z<.1:tuft((x,y-.04,z),.24+.12*random.random())
    put('moss',M,0)
    put('trunk',[tube([(.95,4.85,-1.0),(1.10,5.25,-1.1),(1.35,5.55,-1.2),(1.15,5.95,-1.15),(1.0,6.25,-1.1)],[(.42,.42),(.27,.27),(.22,.22),(.17,.17),(.09,.09)],(0,0,1),5,10),tube([(1.30,5.62,-1.2),(1.65,5.80,-1.2),(1.95,6.05,-1.2)],[(.13,.13),(.10,.10),(.06,.06)],(0,0,1),4,8),tube([(1.15,5.95,-1.15),(.75,6.10,-1.1),(.45,6.25,-1.05)],[(.12,.12),(.09,.09),(.05,.05)],(0,0,1),4,8)],0);M.clear()
    for cx,cy,cz,R,n in((.95,6.55,-1.1,.95,26),(1.95,6.25,-1.2,.62,14),(.25,6.35,-1.05,.60,14)):
        for i in range(n):a=random.uniform(0,2*pi);q=random.random()**.5*R;y=cy+random.uniform(-.12,.30)*(1-q/R)*1.6;tuft((cx+math.cos(a)*q,y,cz+math.sin(a)*q*.85),.24+.10*random.random(),.9+.25*(y>cy+.1))
    put('leaf',M,0);done('giant.glb')
MP=120.
def mill():
    im=cv2.imread(X2+'C3.png');f=clean2(im);g=f[0:870,20:790].copy();roof=cv2.resize(im[60:345,960:1680],(512,256),interpolation=cv2.INTER_AREA)
    m=cv2.imread(X2+'C3.png');sv(cv2.resize(g,(680,768),interpolation=cv2.INTER_AREA),'mill.webp',86);sv(roof,'thatch.webp',84)
    for n,q in(('D7','wall'),('D8','shingle'),('D6','bark')):sv(cv2.resize(cv2.cvtColor(cv2.cvtColor(cv2.imread(X2+n+'.png'),cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR) if n!='D6' else cv2.imread(X2+n+'.png'),(512,512),interpolation=cv2.INTER_AREA),q+'.webp',80)
    reset()
    # 문 있는 벽: 그림에서 물레를 뺀 윤곽. -x를 본다
    P=[(52,852),(52,800),(72,795),(72,750),(86,745),(86,372),(112,330),(395,70),(420,70),(690,330),(672,372),(672,745),(678,750),(680,795),(708,800),(708,852)]
    cx=381;os=[]
    for sd,x0 in((-1,-3.0),(1,3.0)):
        n=len(P);v=[(x0+sd*d,(855-py)/MP,(px-cx)/MP*(-sd)) for d in(0,.32) for px,py in P];o=normals(obj('w',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],False));mod(o,'TRIANGULATE');uv=o.data.uv_layers.new(name='UVMap')
        for l in uv.data:pass
        for pg in o.data.polygons:
            for li in pg.loop_indices:
                c=o.data.vertices[o.data.loops[li].vertex_index].co;px=cx-(-c.y)*sd*MP;px=px if abs(pg.normal.x)>.5 else min(640,max(100,px));uv.data[li].uv=((px-20)/770,1-(min(846,855-c.z*MP))/870)
        os.append(o)
    join(os,'gable')
    def box(name,c,s,rep,rx=0): # 반복 질감 상자
        o=bx(c,s,name,0);
        for p in o.data.polygons:p.use_smooth=False
        uv=o.data.uv_layers.new(name='UVMap')
        for p in o.data.polygons:
            a=max(range(3),key=lambda i:abs(p.normal[i]))
            for li in p.loop_indices:
                q=o.data.vertices[o.data.loops[li].vertex_index].co;u,w=((q.y,q.z),(q.x,q.z),(q.x,q.y))[a];uv.data[li].uv=(u/rep,w/rep)
        return o
    join([box('a',(0,2.4,s*2.28),(6.1,3.7,.35),2.2) for s in(-1,1)],'walls');join([box('a',(0,.28,0),(6.5,.56,5.2),2.4)],'plinth')
    t=[]
    for s in(-1,1):
        for x in(-2.85,2.85):t.append(shade(bx((x,2.3,s*2.42),(.36,3.6,.3),bev=.03),1))
        t.append(shade(bx((0,4.05,s*2.44),(6.4,.32,.34),bev=.03),.95))
        for k in(-1,1):t.append(shade(bx((k*2.35,3.55,s*2.44),(.22,1.25,.2),rz=k*.78,bev=.02),1.05))
    put('timber',t,0)
    # 초가지붕: 세 단으로 겹친다
    R=[];sl=math.atan2(2.72,2.95)
    for s in(-1,1):
        for i in range(3):
            y0,z0=6.72-i*.86,s*(.0+i*.96);L=1.62 if i<2 else 1.55;v=[];n=22;uvs=[]
            for a in range(n+1):
                x=-4.0+8.0*a/n-.0;x*=1+.03*i
                for b in range(5):
                    q=b/4;jag=(.10*math.sin(a*2.6+i)+.06*math.sin(a*5.3)) if b==4 else 0;yy=y0-math.sin(sl)*(q*L+jag)+.10*math.sin(q*pi);zz=z0+s*math.cos(sl)*(q*L+jag);v.append((x,yy,zz));uvs.append((a/n*2,1-(i+q)/3))
            N=len(v);v+=[(p[0],p[1]-.26*(1 if (k%5) else .6),p[2]) for k,p in enumerate(v)];uvs+=uvs[:N];f=[]
            for a in range(n):
                for b in range(4):p,q_,r,t_=a*5+b,a*5+b+1,(a+1)*5+b+1,(a+1)*5+b;f+=[(p,q_,r,t_),(N+t_,N+r,N+q_,N+p)]
                f.append((a*5+4,(a+1)*5+4,N+(a+1)*5+4,N+a*5+4))
            for a in(0,n):f+=[(a*5+b,a*5+b+1,N+a*5+b+1,N+a*5+b) for b in range(4)]
            R.append(normals(obj('t',v,f,True,uvs)))
    rg=tube([(-4.1,6.72,0),(0,6.70,0),(4.1,6.72,0)],[(.30,.26)]*3,(0,1,0),6,12);l=rg.data.uv_layers.new(name='UVMap')
    for li,lp in enumerate(rg.data.loops):c=rg.data.vertices[lp.vertex_index].co;l.data[li].uv=(c.x/4,.9+.08*math.sin(c.y*8))
    join(R+[rg],'thatch');put('rope',[tube([(x,6.72+math.sin(a)*.30,math.cos(a)*.34) for a in np.linspace(0,2*pi,13)],[(.05,.05)]*13,(1,0,0),2,6) for x in(-3.2,-1.6,0,1.6,3.2)],0)
    # 물레바퀴. 축이 z, 가운데가 원점
    w=[];ir=[]
    for z in(-.36,.36):
        for r0,r1,l in((1.62,1.84,w),):
            v=[];f=[];n=40
            for i in range(n):
                a=i/n*2*pi
                for r,d in((r0,-.06),(r1,-.06),(r1,.06),(r0,.06)):v.append((math.cos(a)*r,math.sin(a)*r,z+d))
                for k in range(4):f.append((i*4+k,i*4+(k+1)%4,((i+1)%n)*4+(k+1)%4,((i+1)%n)*4+k))
            l.append(shade(normals(obj('rim',v,f,False)),.72))
        for i in range(8):a=i/8*2*pi;w.append(shade(bx((math.cos(a)*.98,math.sin(a)*.98,z),(1.5,.22,.12),rz=a,bev=.015),1.02))
        ir.append(tube([(0,0,z-.09),(0,0,z+.09)],[(.40,.40)]*2,(1,0,0),1,20))
    for i in range(14):a=i/14*2*pi;w.append(shade(bx((math.cos(a)*2.0,math.sin(a)*2.0,0),(.62,.34,.92),rz=a,bev=.025),1.05+.1*(i%2)))
    w.append(shade(tube([(0,0,-.75),(0,0,.62)],[(.24,.24)]*2,(1,0,0),1,16),1.1));put('wheelW',w,0);put('wheelI',ir,0);done('mill.glb')
def camp():
    reset() # 천막: 앞이 +z
    H=2.0;W=1.5;D=1.35;v=[];f=[]
    def sheet(P,th=.03):
        a,b,c,d=[np.array(p,float) for p in P];n=np.cross(b-a,d-a);n/=np.linalg.norm(n);g=[];N=8
        for i in range(N+1):
            for j in range(N+1):s,t=i/N,j/N;p=(a*(1-s)+b*s)*(1-t)+(d*(1-s)+c*s)*t;g.append(p-n*.10*math.sin(pi*s)*math.sin(pi*t))
        M=len(g);g+=[p-n*th for p in g];q=[]
        for i in range(N):
            for j in range(N):k=i*(N+1)+j;q+=[(k,k+1,k+N+2,k+N+1),(M+k+N+1,M+k+N+2,M+k+1,M+k)]
        for i in range(N):q+=[(i,i+1,M+i+1,M+i),(N*(N+1)+i,N*(N+1)+i+1,M+N*(N+1)+i+1,M+N*(N+1)+i),(i*(N+1),(i+1)*(N+1),M+(i+1)*(N+1),M+i*(N+1)),(i*(N+1)+N,(i+1)*(N+1)+N,M+(i+1)*(N+1)+N,M+i*(N+1)+N)]
        return normals(obj('s',g,q))
    top=[(0,H,D),(0,H,-D)];put('tent_cloth',[sheet([(0,H,D),(s*W,.12,D+.05),(s*W,.12,-D-.05),(0,H,-D)]) for s in(-1,1)],0)
    put('tent_flap',[sheet([(0,H-.10,D-.02),(s*.10,H-.25,D+.02),(s*1.35,.14,D+.08),(s*.62,.10,D+.02)],.02) for s in(-1,1)]+[sheet([(0,H-.05,-D+.04),(-W+.05,.14,-D+.03),(W-.05,.14,-D+.03),(0,H-.05,-D+.04)],.02)],0)
    g=[]
    for s in(-1,1):
        for z in(-D-.03,D+.03):g.append(tube([(0,H+.02,z),(s*W*.5,H*.53+.0,z),(s*(W+.02),.10,z*1.03)],[(.035,.035)]*3,(0,0,1),4,8))
        g.append(tube([(s*(W+.02),.11,D+.08),(s*(W+.02),.11,-D-.08)],[(.035,.035)]*2,(0,1,0),1,8))
    put('tent_gold',g,0);p=[]
    for z in(-D-.02,D+.02):
        for s in(-1,1):p.append(shade(tube([(-s*.16,H+.30,z),(s*.05,H-.10,z),(s*.80,.85,z*.98),(s*1.38,-.05,z*.98)],[(.055,.055)]*4,(0,0,1),3,8),.9+.1*s))
        for s in(-1,1):p.append(tube([(s*1.95,-.1,z*1.35),(s*2.0,.30,z*1.38)],[(.05,.05),(.055,.055)],(0,0,1),1,8))
    p.append(tube([(0,H+.04,-D-.1),(0,H+.04,D+.1)],[(.05,.05)]*2,(0,1,0),1,8));put('tent_wood',p,0)
    put('tent_rope',[tube([(s*W,.16,z),(s*1.97,.24,z*1.36)],[(.018,.018)]*2,(0,1,0),1,6) for s in(-1,1) for z in(-D,D)],0)
    # 표지판: 화살이 +x
    def plank(y,x0,x1,z,s):
        P=[(x0,-.21),(x1-.24,-.21),(x1,0),(x1-.24,.21),(x0,.21)];P=[(a*s,b) for a,b in P];n=5;v=[(a,b+y,z+d) for d in(-.06,.06) for a,b in P];o=normals(obj('pl',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],False));mod(o,'BEVEL',width=.025,segments=1);return o
    put('sign_wood',[shade(bx((0,.95,0),(.20,2.0,.18),bev=.03),.85),shade(plank(1.62,-.42,1.05,.14,1),1.12),shade(plank(1.12,-.42,.95,.14,-1),1.02)],0);put('sign_iron',[ball((x,y,.215),(.035,.035,.02),'n',10,6) for x,y in((0,1.62),(0,1.12))],0)
    # 통나무 의자
    put('log_wood',[shade(tube([(-.85,.42,0),(-.4,.45,0),(.4,.44,0),(.85,.46,0)],[(.23,.22),(.24,.22),(.235,.22),(.225,.21)],(0,1,0),4,14),.8)]+[shade(tube([(x,.34,z),(x*1.1,-.05,z*1.5)],[(.09,.09),(.10,.10)],(0,0,1),1,9),.75) for x in(-.6,.6) for z in(-.12,.12)],0)
    put('log_cut',[tube([(s*.845,.455 if s>0 else .418,0),(s*.875,.457 if s>0 else .418,0)],[(.20,.19)]*2,(0,1,0),1,14) for s in(-1,1)],0)
    # 보물 상자는 다음 단계에서 쓴다. 왕관과 물 왕관
    n=60;v=[];f=[]
    for i in range(n):
        a=i/n*2*pi;h=.13+.05*max(0,math.cos(a*6))**3
        for r,y in((.215,0),(.245,h),(.225,h),(.195,0)):v.append((math.sin(a)*r,y,math.cos(a)*r))
        for k in range(4):f.append((i*4+k,i*4+(k+1)%4,((i+1)%n)*4+(k+1)%4,((i+1)%n)*4+k))
    c=[normals(obj('c',v,f,False)),ring((0,.0,0),.215,(.030,.026),nu=36)]
    for i in range(6):a=i/6*2*pi;x,z=math.sin(a),math.cos(a);c+=[tube([(x*.235,.14,z*.235),(x*.262,.20,z*.262),(x*.27,.255,z*.27)],[(.040,.018),(.026,.016),(.014,.014)],(x,0,z),3,8),ball((x*.27,.275,z*.27),(.030,.030,.030),'o',10,8)]
    put('crown_gold',c,0);put('crown_ruby',[ball((math.sin(a)*.232,.075,math.cos(a)*.232),(.040,.052,.022) if k==0 else (.022,.028,.022),'r',12,8) for k,a in enumerate(np.arange(6)/6*2*pi+pi)],0)
    c=[]
    for i in range(9):a=i/9*2*pi;x,z=math.sin(a),math.cos(a);h=.20 if i%2 else .13;c+=[tube([(x*.10,-.02,z*.10),(x*.16,.05,z*.16),(x*.24,h,z*.24)],[(.05,.04),(.030,.028),(.020,.020)],(x,0,z),4,8),ball((x*.262,h+.045,z*.262),(.034,.044,.034),'o',10,8)]
    c+=[tube([(0,-.04,0),(0,.10,0),(0,.20,0)],[(.10,.10),(.045,.045),(.035,.035)],(0,0,1),4,10),ball((0,.285,0),(.062,.085,.062),'o',14,10)];put('splash_water',c,0);done('camp.glb')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['giant','mill','camp']):globals()[f]()
