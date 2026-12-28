# 그림을 보고 만드는 3D 모델. 좌표는 게임과 같다: x 오른쪽, y 위, -z 앞. 단위 m
import bpy,bmesh,cv2,numpy as np,math,sys
from mathutils import Vector
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
OUT='/home/claude/frostfield/assets/models/'
pi=math.pi;V=lambda *a:np.array(a,float)
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name,v,f,smooth=True,uv=None):
    m=bpy.data.meshes.new(name);m.from_pydata([(p[0],-p[2],p[1]) for p in v],[],[tuple(map(int,q)) for q in f]);m.validate();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if uv is not None:
        l=m.uv_layers.new(name='UVMap')
        for p in m.loops:l.data[p.index].uv=uv[p.vertex_index]
    for p in m.polygons:p.use_smooth=smooth
    return o
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def mod(o,t,**k):
    act(o);m=o.modifiers.new('m',t)
    for a,b in k.items():setattr(m,a,b)
    bpy.ops.object.modifier_apply(modifier=m.name);return o
def join(os,name):
    act(os[0])
    for o in os:o.select_set(True)
    if len(os)>1:bpy.ops.object.join()
    o=bpy.context.active_object;o.name=name;o.data.name=name;return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def normals(o):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def melt(o,vox,it=2,ratio=.35,name=None): # 겹친 덩어리를 한 덩어리로 녹여 붙인다
    mod(o,'REMESH',mode='VOXEL',voxel_size=vox);mod(o,'SMOOTH',factor=.5,iterations=it);mod(o,'DECIMATE',ratio=ratio);smooth(o)
    if name:o.name=name;o.data.name=name
    return o
def crom(P,n):
    P=[np.array(p,float) for p in P];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];r=[]
    for i in range(1,len(P)-2):
        for j in range(n):
            t=j/n;a,b,c,d=P[i-1:i+3];r.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    r.append(P[-2]);return np.array(r)
def tube(P,R,out=(0,0,1),n=5,k=12,name='t',cap=True): # R: (너비,두께) 목록, out: 두께 방향
    c=crom(P,n);r=crom([list(np.atleast_1d(q))*2 if np.size(q)==1 else q for q in R],n);v=[];f=[]
    for i,p in enumerate(c):
        t=c[min(i+1,len(c)-1)]-c[max(i-1,0)];t/=np.linalg.norm(t)+1e-9;o=np.array(out,float) if not callable(out) else out(p);b=np.cross(t,o);b/=np.linalg.norm(b)+1e-9;o=np.cross(b,t)
        for j in range(k):a=j/k*2*pi;v.append(p+b*math.cos(a)*max(r[i][0],.0015)+o*math.sin(a)*max(r[i][1],.0015))
    for i in range(len(c)-1):
        for j in range(k):f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    if cap:f+= [tuple(range(k))[::-1],tuple((len(c)-1)*k+j for j in range(k))]
    return normals(obj(name,v,f))
def ball(c,r,name='b',nu=20,nv=14,fn=None):
    v=[];f=[]
    for i in range(nv+1):
        a=pi*i/nv
        for j in range(nu):b=j/nu*2*pi;p=V(math.sin(a)*math.cos(b),math.cos(a),math.sin(a)*math.sin(b));p=(fn(p) if fn else p)*np.array(r);v.append(p+np.array(c))
    for i in range(nv):
        for j in range(nu):f.append((i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j))
    o=obj(name,v,f);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def ring(c,R,r,name='r',nu=30,nv=8,tilt=0,sq=(1,1),wob=None): # xz 평면의 고리
    v=[];f=[]
    for i in range(nu):
        a=i/nu*2*pi
        for j in range(nv):
            b=j/nv*2*pi;q=R+math.cos(b)*r[0];y=math.sin(b)*r[1]+(wob(a) if wob else 0);p=V(math.cos(a)*q*sq[0],y,math.sin(a)*q*sq[1]);v.append(V(p[0],p[1]*math.cos(tilt)-p[2]*math.sin(tilt),p[1]*math.sin(tilt)+p[2]*math.cos(tilt))+np.array(c))
        for j in range(nv):f.append((i*nv+j,i*nv+(j+1)%nv,((i+1)%nu)*nv+(j+1)%nv,((i+1)%nu)*nv+j))
    return normals(obj(name,v,f))
def bx(c,s,name='x',bev=.01,rz=0):
    v=[(x*s[0]/2,y*s[1]/2,z*s[2]/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)];v=[(x*math.cos(rz)-y*math.sin(rz)+c[0],x*math.sin(rz)+y*math.cos(rz)+c[1],z+c[2]) for x,y,z in v]
    o=normals(obj(name,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]))
    if bev:mod(o,'BEVEL',width=bev,segments=2)
    return smooth(o)
def export(name,objs=None):
    act(bpy.context.scene.objects[0]);bpy.ops.object.select_all(action='SELECT')
    for o in bpy.context.scene.objects:o.data.materials.clear()
    bpy.ops.export_scene.gltf(filepath=OUT+name,export_format='GLB',export_yup=True,export_materials='NONE',export_animations=False,use_selection=True,export_tangents=False)
    print(name,{o.name:len(o.data.vertices) for o in bpy.context.scene.objects},sum(len(o.data.vertices) for o in bpy.context.scene.objects))

# ───────── 마법사. 이름: 관절_재료 ─────────
def wizard():
    reset()
    # 머리. 관절 기준, 얼굴 중심 (0,.27,0)
    def fh(p):
        x,y,z=p;j=1-max(0,-y)**2*.24;ck=1+.05*max(0,1-abs(y+.35)*2.4)*(abs(x)>.3);return V(x*j*ck,y,z*(1-max(0,-y)*.10))
    h=ball((0,.27,0),(.225,.232,.212),'head_face',36,26,fh);uv=h.data.uv_layers.new(name='UVMap')
    for l in h.data.loops: # 앞에서 비춘 얼굴 그림. hd.png 560칸 = .4714m
        p=h.data.vertices[l.vertex_index].co;x,y,z=p.x,p.z,-p.y;S=.4714
        u=.5-x/S;v=.5+(y-.262)/S
        if z>-.03:u,v=.02,.98
        uv.data[l.index].uv=(min(.985,max(.015,u)),min(.985,max(.015,v)))
    ears=[ball((s*.232,.235,.02),(.035,.062,.045),'e',12,10) for s in(-1,1)]+[ball((0,.222,-.208),(.026,.02,.022),'n',10,8)];join(ears,'head_skin')
    # 머리카락
    L=[];oc=lambda p:(p-V(0,.27,.02))*V(1,.25,1)
    cap=ball((0,.31,.02),(.262,.235,.255),'c',28,20);bm=bmesh.new();bm.from_mesh(cap.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if (-v.co.y<-.085 and v.co.z<.40) or v.co.z<.12],context='VERTS');bm.to_mesh(cap.data);bm.free();mod(cap,'SOLIDIFY',thickness=.03,offset=0);L.append(cap)
    def lock(P,w,t=.032):n=len(P);L.append(tube(P,[(w*(.55 if i==0 else 1 if i<n-1 else .06),t*(1 if i<n-1 else .15)) for i in range(n)],oc,5,10))
    # 앞머리. 그림의 왼쪽이 +x
    lock([(-.03,.52,-.19),(.03,.45,-.245),(.10,.385,-.25),(.19,.37,-.20),(.235,.415,-.16)],.055)
    lock([(-.05,.53,-.18),(-.02,.45,-.25),(.015,.385,-.262),(.045,.335,-.25)],.055)
    lock([(.10,.52,-.16),(.17,.44,-.20),(.215,.36,-.17),(.28,.32,-.12),(.36,.345,-.08),(.40,.375,-.07)],.05,.034)
    lock([(-.06,.53,-.18),(-.12,.45,-.22),(-.17,.385,-.20),(-.23,.33,-.15),(-.33,.33,-.09),(-.40,.375,-.07)],.052,.034)
    lock([(-.07,.52,-.19),(-.085,.45,-.235),(-.13,.40,-.23)],.035)
    for s in(-1,1):
        lock([(s*.21,.42,-.12),(s*.245,.32,-.13),(s*.235,.22,-.125),(s*.21,.165,-.13)],.034,.03)       # 귀 앞
        lock([(s*.23,.42,-.02),(s*.29,.28,-.01),(s*.30,.16,-.01),(s*.33,.085,-.03),(s*.395,.09,-.05),(s*.405,.155,-.05)],.055,.045) # 아래 뻗친 머리
        lock([(s*.22,.40,.06),(s*.28,.22,.07),(s*.255,.08,.05),(s*.25,.015,.02),(s*.31,-.02,0),(s*.345,.01,0)],.055,.045)
        lock([(s*.21,.42,.12),(s*.27,.25,.15),(s*.27,.10,.16),(s*.31,.03,.17),(s*.37,.06,.17)],.06,.045)
    for i in range(7):
        a=(i-3)*.36;x,z=math.sin(a),math.cos(a);e=1 if i%2 else -1;lock([(x*.18,.46,.02+z*.18),(x*.25,.28,.02+z*.245),(x*.24,.12,.02+z*.24),(x*.24+e*.015,.03,.02+z*.25),(x*.28+e*.05,-.015,.02+z*.29)],.075,.045)
    melt(join(L,'head_hair'),.012,3,.15,'head_hair')
    # 모자. 관절 (0,.53,.0)
    v=[];f=[];N=48;K=9
    def brim(a,q):
        x,z=math.cos(a),math.sin(a);R=.555+.02*math.sin(a*3);rz=.45;px=x*(.27+(R-.27)*q);pz=z*(.27+((rz+.05*(z>0))-.27)*q)
        y=.02-.235*(abs(px)/.555)**1.7*q-(.115*max(0,pz)/.5*q)+.03*max(0,-pz)/.45*q;return V(px,y,pz)
    for s in(1,-1):
        for i in range(K+1):
            q=i/K
            for j in range(N):p=brim(j/N*2*pi,q);v.append(p+V(0,(.016 if s>0 else -.016)*(1-.55*q**6),0))
    M=(K+1)*N
    for i in range(K):
        for j in range(N):a,b,c,d=i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j;f+=[(a,b,c,d),(M+d,M+c,M+b,M+a)]
    for j in range(N):f+=[(K*N+j,K*N+(j+1)%N,M+K*N+(j+1)%N,M+K*N+j),(M+j,M+(j+1)%N,(j+1)%N,j)]
    b=normals(obj('b',v,f))
    c=tube([(0,-.01,0),(0,.10,0),(.005,.20,.01),(-.01,.30,.03),(-.05,.385,.06),(-.13,.40,.085),(-.215,.35,.10),(-.275,.255,.10)],[(.302,.292),(.262,.255),(.215,.21),(.165,.165),(.118,.118),(.078,.078),(.046,.046),(.014,.014)],(0,0,1),6,28,'c')
    hat=join([b,c],'hat_hat');melt(hat,.012,2,.13,'hat_hat')
    band=[]
    v=[];f=[];N=40
    for j in range(N):
        a=j/N*2*pi
        for r,y in((.316,.012),(.286,.093),(.262,.093),(.29,.012)):v.append((math.cos(a)*r,y,math.sin(a)*r*.975))
        for k in range(4):f.append((j*4+k,j*4+(k+1)%4,((j+1)%N)*4+(k+1)%4,((j+1)%N)*4+k))
    band.append(normals(obj('bd',v,f)))
    def dia(s,d,z):
        P=[(0,s*1.12),(-s,0),(0,-s*1.12),(s,0)];v=[(x,y,z) for x,y in P]+[(x*.72,y*.72,z-d) for x,y in P];return obj('d',v,[(0,1,2,3),(7,6,5,4)]+[(i,4+i,4+(i+1)%4,(i+1)%4) for i in range(4)],False)
    g=dia(.078,.026,0);normals(g)
    for w in g.data.vertices:x,y,z=w.co.x,w.co.z,-w.co.y;w.co=(x,-(z-.345+.4*(y+.055)),y+.055)
    band.append(g);join(band,'hat_band')
    v=[(0,.112,-.328),(-.05,.055,-.351),(0,-.002,-.374),(.05,.055,-.351),(0,.055,-.385)];normals(obj('hat_gem',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],False))
    # 몸통. 관절 y=.5
    def ft(p):x,y,z=p;return V(x*(1-.18*max(0,y)),y,z)
    join([ball((0,.17,0),(.165,.225,.135),'s',24,16,ft)],'torso_shirt')
    bt=[ball((0,.235-.075*i,-.128-.004*(1-(i-1)**2)),(.0125,.0125,.008),'b',8,6) for i in range(3)];bt.append(bx((0,.06,-.158),(.085,.075,.02),bev=.008));join(bt,'torso_band')
    join([ring((0,.06,0),.148,(.02,.026),sq=(1.05,.92)),bx((.10,.06,-.115),(.02,.04,.012),bev=.004)],'torso_boot')
    ball((0,-.01,0),(.168,.105,.142),'torso_pants',24,14)
    ws=lambda a:.012*math.sin(a*2+1);ws2=lambda a:.014*math.sin(a*2-1.4)
    sc=[ring((0,.405,.005),.142,(.05,.042),sq=(1.12,1),tilt=.10,wob=ws),ring((0,.462,.01),.122,(.044,.036),sq=(1.08,1),tilt=.06,wob=ws2)]
    sc.append(tube([(-.09,.40,-.155),(-.105,.32,-.19),(-.108,.23,-.20),(-.11,.17,-.195)],[(.045,.024),(.052,.018),(.052,.016),(.052,.015)],(0,0,-1),5,10))
    for i in range(5):sc.append(tube([(-.15+i*.02,.175,-.195),(-.15+i*.02,.13,-.19)],[(.0095,.009),(.007,.007)],(0,0,-1),2,6))
    join(sc,'torso_scarf')
    # 망토: 목(0,.42,0)에서 아래로, 앞이 트임
    v=[];f=[];uv=[];A=46;K=12;gap=.52;top=.44
    prof=crom([(.115,0),(.165,-.028),(.235,-.075),(.285,-.14),(.315,-.215),(.335,-.285)],3)[:, :2];K=len(prof)-1
    for layer in(0,1):
        for i,(r,y) in enumerate(prof):
            q=i/K
            for j in range(A+1):
                w=j/A;a=-pi/2+gap*(.55+.75*q)+w*(2*pi-2*gap*(.55+.75*q));x,z=math.cos(a),math.sin(a);fold=1+.045*q*q*math.sin(a*7+.6);back=max(0,z);side=abs(x)
                rr=(r-(.014 if layer else 0))*fold;yy=y*(1+.22*back*q-.03*side)-(.006 if layer else 0);v.append((x*rr*(1.0+.10*side*q),top+yy,z*rr*.93));uv.append((w,1-q*.995))
    n=A+1;M=(K+1)*n
    for i in range(K):
        for j in range(A):a,b,c,d=i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j;f+=[(a,b,c,d),(M+d,M+c,M+b,M+a)]
    for j in range(A):f.append((K*n+j,K*n+j+1,M+K*n+j+1,M+K*n+j))
    for i in range(K):f+=[(i*n,(i+1)*n,M+(i+1)*n,M+i*n),(M+i*n+A,M+(i+1)*n+A,(i+1)*n+A,i*n+A)]
    # 바깥쪽을 향하게
    o=normals(obj('torso_coat',v,f,True,uv))
    # 팔. 어깨 관절에서 아래로. 길이 .26 뒤에 손
    a=[tube([(0,.03,0),(0,-.06,0),(0,-.15,0),(0,-.205,0)],[(.055,.055),(.072,.07),(.07,.068),(.052,.052)],(0,0,1),5,14),ring((0,-.212,0),.047,(.014,.019),nu=18)];join(a,'arm_shirt')
    ball((.052,-.212,-.03),(.012,.012,.012),'arm_band',8,6)
    hd=[ball((0,-.275,0),(.047,.05,.036),'p',14,10)]
    for i in range(4):
        x=(i-1.5)*.021;hd.append(tube([(x,-.292,-.008),(x*1.05,-.332,-.022),(x*1.02,-.335,-.052),(x,-.31,-.066)],[(.0135,.0135),(.0135,.0135),(.0125,.0125),(.010,.010)],(0,0,1),4,8))
    hd.append(tube([(-.03,-.262,-.02),(-.05,-.285,-.04),(-.042,-.305,-.062)],[(.016,.016),(.0145,.0145),(.011,.011)],(0,0,1),4,8));melt(join(hd,'arm_skin'),.006,2,.2,'arm_skin')
    # 다리. 골반 관절 y=.46에서 아래로. 발바닥 y=-.46
    tube([(0,.05,0),(.004,-.06,0),(.006,-.15,0),(.004,-.205,0),(0,-.225,0)],[(.085,.092),(.098,.10),(.108,.104),(.092,.09),(.06,.06)],(0,0,1),6,18,'leg_pants')
    bo=[tube([(0,-.20,0),(0,-.28,0),(0,-.36,-.004),(0,-.41,-.01)],[(.075,.078),(.072,.076),(.078,.085),(.082,.095)],(0,0,1),5,16),ball((0,-.385,-.055),(.088,.062,.118),'t',18,12,lambda p:V(p[0],max(p[1],-.62),p[2])),ring((0,-.205,0),.078,(.022,.030),nu=22)];join(bo,'leg_boot')
    so=[ball((0,-.434,-.04),(.096,.03,.142),'s',22,8,lambda p:V(p[0],np.clip(p[1]*1.6,-.85,.85),p[2])),ring((0,-.33,-.005),.08,(.008,.019),nu=22,sq=(1,1.06))];join(so,'leg_sole')
    bx((.03,-.33,-.094),(.045,.045,.012),'leg_band',.004)
    export('wizard.glb')

# ───────── 돌: 그림 윤곽을 따서 층마다 두께를 준다 ─────────
def sil(f,bx_,eps=2.2,shrink=5):
    im=cv2.imread('/home/claude/art1/x/'+f);bg=np.median(im[:8].reshape(-1,3),0);m=(np.abs(im.astype(int)-bg).max(2)>16).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'uint8'));x,y,w,h=bx_;m=m[y:y+h,x:x+w];m=cv2.copyMakeBorder(m,4,4,4,4,cv2.BORDER_CONSTANT);m=cv2.erode(m,np.ones((shrink,shrink),'uint8'))
    c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);c=cv2.approxPolyDP(c,eps,True)[:,0]-4;return Polygon(c).buffer(0)
def slabs(name,poly,px,cx,H,bands,atlas,bev):
    # bands: (위 y, 아래 y, 두께 m, 옆그림에서 두께의 가운데와 폭). atlas: 앞,뒤,옆 (x0,w) 비율
    os=[]
    for y0,y1,d,(sc,sw) in bands:
        g=poly.intersection(box(-1e4,y0,1e4,y1))
        for q in (g.geoms if hasattr(g,'geoms') else [g]):
            if q.geom_type!='Polygon' or q.area<400:continue
            P=list(q.exterior.coords)[:-1];n=len(P);v=[(-(x-cx)/px,(H-y)/px,z) for z in(-d/2,d/2) for x,y in P];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
            o=normals(obj('s',v,f,False));mod(o,'BEVEL',width=bev,segments=1,limit_method='ANGLE',angle_limit=.6);mod(o,'TRIANGULATE');uv=o.data.uv_layers.new(name='UVMap')
            for p in o.data.polygons:
                N=p.normal;nz=-N.y
                for li in p.loop_indices:
                    c=o.data.vertices[o.data.loops[li].vertex_index].co;x,y,z=c.x,c.z,-c.y;yy=min(.995,max(.005,y*px/H))
                    if nz<-.45:a,w=atlas[0];u=a+w*min(.99,max(.01,(cx-x*px)/W[name]))
                    elif nz>.45:a,w=atlas[1];u=a+w*min(.99,max(.01,(cx+(x if name=='seal' else -x)*px)/W[name]))
                    else:a,w=atlas[2];u=a+w*(sc+(z/d)*sw*.92)
                    uv.data[li].uv=(u,yy)
            os.append(o)
    return join(os,name)
W={'seal':560,'gate':998}
def crystal(c,rx,ry,rz,name):
    v=[(0,ry,0),(0,-ry,0)];f=[]
    for y in(.48,-.48):
        for i in range(6):a=i/6*2*pi;v.append((math.cos(a)*rx,y*ry,math.sin(a)*rz))
    for i in range(6):j=(i+1)%6;f+=[(0,2+i,2+j),(2+i,8+i,8+j,2+j),(1,8+j,8+i)]
    return normals(obj(name,[(x+c[0],y+c[1],z+c[2]) for x,y,z in v],f,False))
def seal():
    reset();px=323.;p=sil('C1.png',(95,22,560,842));H=842
    # 옆그림(264칸): 몸 72..204, 1단 32..232, 2단 0..262
    slabs('seal',p,px,280,H,[(-9,706,.41,(.52,.5)),(706,776,.62,(.5,.76)),(776,900,.82,(.5,.99))],[(0,.42),(.42,.42),(.84,.16)],.022)
    o=ring((0,0,0),.452,(.052,.045),'seal_ring',40,8)
    for w in o.data.vertices:x,y,z=w.co.x,w.co.z,-w.co.y;w.co=(x,-(-.205-y),1.625+z)
    crystal((0,1.625,-.235),.20,.35,.11,'crystal');export('seal.glb')
def gate():
    reset();px=80.;p=sil('C2.png',(87,8,998,995));H=995
    slabs('gate',p,px,499,H,[(-9,452,1.8,(.5,.56)),(452,560,2.6,(.5,.8)),(560,868,1.95,(.5,.62)),(868,928,2.7,(.5,.8)),(928,1010,3.1,(.5,.98))],[(0,.797),(0,.797),(.797,.203)],.05)
    export('gate.glb')
def jelly():
    reset();prof=crom([(0,.86),(.20,.835),(.375,.745),(.485,.59),(.535,.42),(.555,.26),(.58,.14),(.625,.07),(.60,.018),(.47,.0),(0,.01)],4)[:,:2];N=48;v=[];f=[]
    for i,(r,y) in enumerate(prof[1:-1]):
        lo=max(0,min(1,(.36-y)/.3))
        for j in range(N):a=j/N*2*pi;wv=math.sin(a*8);v.append((math.cos(a)*r*(1+.06*lo*wv),max(0,y+.03*lo*(1-wv) if y>.02 else y),math.sin(a)*r*(1+.045*lo*wv)))
    K=len(prof)-2
    for i in range(K-1):
        for j in range(N):f.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
    f+=[tuple(range(N)),tuple((K-1)*N+j for j in range(N))];normals(obj('body',v,f))
    hs=[];rg=[]
    for s in(-1,1):
        hs.append(tube([(s*.30,.655,0),(s*.355,.74,0),(s*.385,.83,0),(s*.365,.915,0),(s*.325,.955,0)],[(.085,.085),(.08,.08),(.06,.06),(.035,.035),(.008,.008)],(0,0,1),5,14))
        d=V(s*.055,.085,0);d/=np.linalg.norm(d);c=V(s*.318,.683,0);u=np.cross(d,V(0,0,1));vv=[];ff=[]
        for i in range(20):
            a=i/20*2*pi;e=u*math.cos(a)+V(0,0,1)*math.sin(a)
            for k in range(6):b=k/6*2*pi;vv.append(c+e*(.085+.014*math.cos(b))+d*.014*math.sin(b));ff.append((i*6+k,i*6+(k+1)%6,((i+1)%20)*6+(k+1)%6,((i+1)%20)*6+k))
        rg.append(normals(obj('g',vv,ff)))
    join(hs,'horn');join(rg,'gold')
    m=tube([(.075,.402,-.532),(.04,.378,-.541),(0,.37,-.545),(-.04,.378,-.541),(-.075,.402,-.532)],[(.004,.004),(.0085,.0085),(.0095,.0095),(.0085,.0085),(.004,.004)],(0,0,1),5,8,'mouth');export('jelly.glb')
if __name__=="__main__":
    for f in (sys.argv[1:] or ["seal","gate","jelly"]):globals()[f]()
