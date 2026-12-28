# 전망대, 전송석, 보물 상자, 이끼·돌젤리 장식, 둥지
import sys;sys.path.insert(0,'/home/claude/art1');sys.path.insert(0,'/home/claude/art2')
from props import *
def rock(c,r,sd,flat=.10): # 각진 바위
    random.seed(sd);v=[];f=[]
    o=ball(c,r,'k',10,7,lambda p:p*(1+random.uniform(-flat,flat)));
    for p in o.data.polygons:p.use_smooth=False
    return shade(o,random.uniform(.88,1.12))
def look():
    reset();H=6.5;P=[];B=[]
    bm=lambda a,b,w,s=1:P.append(shade(tube([a,b],[(w,w)]*2,(.3,0,1) if abs(a[1]-b[1])>.5 else (0,1,0),1,4),s)) # 네모 기둥
    q=1.45;t=1.15
    for sx in(-1,1):
        for sz in(-1,1):
            bm((sx*q*1.18,-.4,sz*q*1.18),(sx*t,H,sz*t),.20,.95+.05*sx);bm((sx*t*1.12,H-.1,sz*t*1.12),(sx*t*1.12,H+1.15,sz*t*1.12),.13,1.05);B.append(ball((sx*1.60,.75,sz*1.86),(.07,.07,.04),'n',8,6))
            put(f'r{sx}{sz}'.replace('-','m'),[ring((sx*1.27,H-1.55-.09*k,sz*1.27),.215,(.045,.05),nu=14,nv=5) for k in range(4)],0)
    for y,w in((2.3,1.50),(H-.22,1.32)):
        for s in(-1,1):bm((-w-.12,y,s*w),(w+.12,y,s*w),.13);bm((s*w,y,-w-.12),(s*w,y,w+.12),.13,.92)
    for s in(-1,1):
        for a,b in((-1,1),(1,-1)):
            if s<0:bm((a*1.42,2.4,s*1.46),(b*1.15,H-.5,s*1.2),.075,.85)
            bm((s*1.46,2.4,a*1.42),(s*1.2,H-.5,b*1.15),.075,.85)
    for i in range(9):P.append(shade(bx((-1.28+i*.32,H-.02,0),(.30,.10,2.75),bev=.015),.92+.16*((i*7)%3)/2))
    for s in(-1,1):
        for y in(.55,1.0):bm((s*1.28,H+y,-1.35),(s*1.28,H+y,1.35),.06)
        bm((-1.35,H+[.55,1.0][s>0],-1.28),(1.35,H+[.55,1.0][s>0],-1.28),.06)
        for y in(.55,1.0):bm((s*.52,H+y,1.28),(s*1.35,H+y,1.28),.06)
        bm((s*.52,H-.1,1.28),(s*.52,H+1.1,1.28),.09)
        bm((s*.40,-.3,2.30),(s*.40,H+.35,1.42),.075,1.1) # 사다리: 앞(+z)
    for i in range(15):k=(i+.7)/15;y=-.1+(H+.15)*k;P.append(shade(bx((0,y,2.28-.86*k),(1.0,.13,.09),bev=.02),1.12))
    put('wood',P,0);put('iron',B,0)
    R=[o for o in bpy.context.scene.objects if o.name[0]=='r' and o.name!='rope'];join(R,'rope');done('look.glb')
def tp():
    reset();S=[shade(bx((0,.13,0),(1.5,.34,1.2),bev=.05),.92),shade(bx((0,.42,0),(1.24,.26,.98),bev=.05),1.02),shade(bx((0,1.12,0),(.96,1.2,.74),bev=.06),1),shade(bx((0,1.80,0),(1.12,.24,.88),bev=.07),1.08)]
    S+=[rotx(move(shade(ring((0,0,0),.33,(.05,.05),nu=28,nv=6),.95),(0,0,0)),pi/2)];move(S[-1],(0,1.22,.37));put('stone',S,0)
    d=ball((0,1.22,.375),(.31,.31,.02),'d',24,6);put('dark',[d],0);crystal((0,1.22,.43),.13,.25,.08,'gem')
    random.seed(5);M=[]
    for c,n,r in(((-.45,1.93,.30),9,.20),((.42,1.93,-.2),7,.17),((-.62,.33,.52),7,.16)):
        for i in range(n):M.append(shade(ball((c[0]+random.uniform(-r,r),c[1]+random.uniform(-.03,.05),c[2]+random.uniform(-r,r)),(.085,.06,.085),'m',9,6),random.uniform(.85,1.15)))
    put('moss',M,0);done('tp.glb')
def chest():
    reset()
    def body(P,z0,z1,x0,x1,name,k): # yz 단면을 x로 민다
        n=len(P);v=[(x,y,z) for x in(x0,x1) for z,y in P];o=normals(obj(name,v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],False));return shade(o,k)
    w=.62;d=.42;h=.46;put('b_wood',[body([(-d,0),(d,0),(d+.02,h),(-d-.02,h)],0,0,-w,w,'b',1)]+[shade(bx((0,.155*i,d+.015),(1.2,.015,.012),bev=0),.55) for i in(1,2)],0)
    g=[]
    for x in(-w,w,0) if 0 else (-w,w):
        g+=[shade(bx((x,h/2,s*d),(.10,h+.02,.10),bev=.012),1) for s in(-1,1)];g.append(bx((x,.05,0),(.09,.10,.9),bev=.012));g.append(bx((x,h-.04,0),(.09,.09,.9),bev=.012))
    for s in(-1,1):g+=[bx((0,.05,s*(d+.01)),(1.3,.10,.07),bev=.012),bx((0,h-.04,s*(d+.01)),(1.3,.08,.07),bev=.012)]
    put('b_gold',g,0);co=[]
    random.seed(2)
    for i in range(26):co.append(shade(ball((random.uniform(-.5,.5),h-.06+random.uniform(0,.06),random.uniform(-.32,.32)),(.085,.022,.085),'c',10,5),random.uniform(.85,1.15)))
    put('b_coin',co,0)
    # 뚜껑: 뒤쪽 경첩(0,h,-d)이 원점
    A=[(d*1.03*math.cos(a)+d,d*.92*math.sin(a)) for a in np.linspace(0,pi,11)];put('l_wood',[body(A,0,0,-w,w,'l',1)],0);g=[]
    for x in(-w,w):
        B=[(d*1.12*math.cos(a)+d,d*1.02*math.sin(a)) for a in np.linspace(0,pi,13)]+[(d*.98*math.cos(a)+d,d*.86*math.sin(a)) for a in np.linspace(pi,0,13)];n=len(B);v=[(x+s*.055,y,z) for s in(-1,1) for z,y in B];f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(i,i+1,n-2-i,n-1-i) for i in range(12)]+[(n+i+1,n+i,2*n-1-i,2*n-2-i) for i in range(12)];g.append(normals(obj('g',v,f,False)))
    g+=[bx((0,.045,2*d+.02),(1.3,.09,.06),bev=.012),bx((0,.045,0),(1.3,.09,.06),bev=.012),bx((0,.0,2*d+.055),(.17,.24,.06),bev=.02)];put('l_gold',g,0)
    put('l_iron',[ring((0,-.03,2*d+.09),.045,(.013,.013),nu=14,nv=5)],0);done('chest.glb')
def jd(): # 젤리 장식. 젤리 몸(높이 .835, 반지름 .6)에 맞춘다
    reset();random.seed(11);prof=lambda y:np.interp(y,[0,.07,.14,.26,.42,.59,.745,.835],[.60,.625,.58,.555,.535,.485,.375,.05])
    M=[]
    def tuft(a,y,r):q=prof(y);M.append(shade(ball((math.sin(a)*q,y,math.cos(a)*q),(r,r*.75,r),'m',9,6),random.uniform(.8,1.18)))
    for i in range(30):a=random.uniform(0,2*pi);y=random.uniform(.70,.83);tuft(a,y,random.uniform(.06,.10))
    for i in range(20):tuft(random.uniform(-1.4,1.4),random.uniform(.42,.75),random.uniform(.05,.09)) # 등(+z)
    for i in range(10):tuft(2.0+random.uniform(-.25,.35),random.uniform(.45,.72),random.uniform(.045,.075))
    put('moss_moss',M,0)
    st=[];cp=[];dt=[]
    for x,z,h,r in((-.02,.02,.20,.13),(-.17,.05,.12,.085)):
        st.append(tube([(x,.80,z),(x+.01,.80+h*.6,z),(x,.80+h,z)],[(r*.36,r*.36),(r*.26,r*.26),(r*.30,r*.30)],(0,0,1),2,8));cp.append(ball((x,.80+h,z),(r,r*.62,r),'c',14,8,lambda p:V(p[0],max(p[1],-.12),p[2])))
        for i in range(5):a=i*1.257+.4;dt.append(ball((x+math.cos(a)*r*.72,.80+h+r*.40,z+math.sin(a)*r*.72),(r*.16,r*.10,r*.16),'d',7,5))
    put('moss_stem',st,0);put('moss_cap',cp,0);put('moss_dot',dt,0)
    R=[] # 얼굴(-z)만 비우고 두른 바위
    for i,(a,y,s) in enumerate([(2.05,.10,.21),(2.2,.33,.17),(1.55,.14,.22),(1.6,.42,.19),(1.0,.13,.23),(.95,.42,.20),(.4,.14,.24),(.3,.46,.21),(-.25,.13,.23),(-.35,.44,.2),(-.9,.14,.23),(-1.0,.43,.2),(-1.5,.14,.22),(-1.6,.42,.18),(-2.05,.12,.20),(-2.2,.36,.14),(0,.72,.22),(1.3,.68,.19),(-1.3,.68,.19),(2.6,.76,.14),(-2.6,.76,.14)]):q=prof(y)*(1.05 if y>.7 else .98);R.append(rock((math.sin(a)*q,y,math.cos(a)*q),(s,s*.92,s*.85),i,.13))
    put('stone_rock',R,0);M.clear()
    for a,y in((.6,.60),(-1.1,.62),(1.5,.60),(-.2,.88),(2.0,.24)):
        for k in range(6):tuft(a+random.uniform(-.22,.22),min(.83,y+random.uniform(-.05,.06)),.07)
    for o in M:
        for v in o.data.vertices:v.co=(v.co.x*1.22,v.co.y*1.22,v.co.z*1.06)
    put('stone_moss',M,0);done('jd.glb')
def nest():
    reset();random.seed(8);T_=[]
    for i in range(120): # 나뭇가지를 엮은 둥지
        a=random.uniform(0,2*pi);y=random.uniform(.05,.85);r=3.35+.35*y+random.uniform(-.25,.25);l=random.uniform(.9,1.6)/r;T_.append(shade(tube([(math.cos(a-l/2)*r,y+random.uniform(-.12,.12),math.sin(a-l/2)*r),(math.cos(a)*(r+.12),y+.05,math.sin(a)*(r+.12)),(math.cos(a+l/2)*r,y+random.uniform(-.12,.12),math.sin(a+l/2)*r)],[(.06,.06),(.075,.075),(.04,.04)],(0,1,0),2,5),random.uniform(.7,1.2)))
    put('twig',T_,0);done('nest.glb')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['look','tp','chest','jd','nest']):globals()[f]()
