# Картинки к задачам an_*: <имя>_sheet.png — животное с концепта пользователя уже стоит на втором месте из пяти, остальные пустые; <имя>_pose.png — серая модель с пяти сторон (лицо, 3/4, бок, 3/4 сзади, спина) на тех же местах.
# Отдельная картинка-образец не работает (27.12): Gemini рисует новое животное.
# python3 tools/animals_sheet.py <концепт.jpg 1500x2000>   → docs/sprite-guides/an_*.png
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
O='docs/sprite-guides/an_'
C=Image.open(sys.argv[1]).convert('RGB'); A=np.asarray(C).astype(int)
SEED=dict(cow=(105,1622,402,1862),cow_lie=(775,1668,1055,1862),calf=(1062,1686,1262,1862),sheep=(125,814,392,1032),sheep_lie=(738,862,1000,1032),lamb=(1030,864,1220,1032),
 pig=(125,1250,392,1446),pig_sit=(768,1234,988,1446),pig_mud=(428,1218,722,1450),piglet=(1030,1298,1218,1446),hen=(412,392,596,614),hen_sit=(938,404,1168,614),rooster=(114,374,340,614),chick=(1234,464,1356,614))
FLIP={'cow_lie','calf','sheep_lie','lamb','pig_sit','piglet','hen_sit','chick'}   # на концепте смотрят влево
def look(n,b):
    a=A[b[1]:b[3],b[0]:b[2]]; h,w=a.shape[:2]; free=a.min(2)>150; l,_=nd.label(np.pad(free|((a[...,0]-a[...,2]<75)&(a.min(2)>165)),1,constant_values=True))
    bg=(l==l[0,0])[1:-1,1:-1]; k=~bg; l,m=nd.label(k); s=nd.sum(k,l,range(1,m+1)); k=l==1+int(np.argmax(s))
    if n=='cow_lie': k&=~((a[...,1]-a[...,0]>6)); k=nd.binary_erosion(nd.binary_opening(k,iterations=1),iterations=2)
    K=4; im=Image.fromarray(a.astype('uint8')).resize((w*K,h*K),Image.LANCZOS); mk=Image.fromarray((k*255).astype('uint8')).resize((w*K,h*K),Image.BICUBIC)
    bb=mk.getbbox(); im,mk=im.crop(bb),mk.crop(bb); im.putalpha(mk); return im.transpose(Image.FLIP_LEFT_RIGHT) if n in FLIP else im
# --- серые модели: шары и палочки, x — вправо от животного, y — вверх, z — вперёд
def ball(c,r,m=0): return [(np.array(c,float),np.array(r,float),m)]
def rod(a,b,r,r2=None,m=0,n=14): r2=r if r2 is None else r2; a,b=np.array(a,float),np.array(b,float); return [(a+(b-a)*t,np.full(3,r+(r2-r)*t),m) for t in np.linspace(0,1,n)]
def both(f): return f(1)+f(-1)
def quad(L=1.,W=.36,H=.40,leg=.42,lr=.095,head=.3,hz=.26,hy=.34,snout=.17,ears=.2,horn=0,tail='rope',lie=0):   # L — длина тела, leg — высота ног, head — радиус головы
    y=leg+H*.75; z=L/2
    P=ball((0,y,-z*.35),(W,H,z*.72))+ball((0,y,z*.3),(W*.97,H*.96,z*.7))
    Y=y+hy; Z=z+hz; P+=rod((0,y+.08,z*.6),(0,Y-.05,Z-.1),head*.72,head*.6)+ball((0,Y,Z),(head*.92,head,head*.9))+ball((0,Y-head*.42,Z+head*.75),(head*.66,head*.45,snout+.08))
    P+=both(lambda s:ball((s*(head+ears*.5),Y+head*.42,Z-.06),(ears*.72,ears*.36,ears*.3)))+both(lambda s:ball((s*head*.48,Y+head*.12,Z+head*.77),(.035,.055,.03),1))
    if horn: P+=both(lambda s:rod((s*head*.5,Y+head*.8,Z-.05),(s*head*.72,Y+head*.8+horn,Z-.05),.055,.02))
    if tail=='rope': P+=rod((0,y+H*.55,-z-.02),(0,y-H*.6,-z-.14),.03)+ball((0,y-H*.75,-z-.15),(.06,.1,.06))
    if tail=='puff': P+=ball((0,y+H*.35,-z-.06),(.12,.14,.12))
    if tail=='curl': P+=[(np.array([.07*np.sin(t),y+H*.35+.07*np.cos(t),-z-.05-.02*t]),np.full(3,.026),0) for t in np.linspace(0,7,30)]
    if lie: P+=both(lambda s:rod((s*W*.75,.1,z*.55),(s*W*.6,.09,z*1.25),lr*1.05)+ball((s*W*.86,.2,-z*.55),(.15,.2,.27))+rod((s*W*1.05,.09,-z*.6),(s*W*1.1,.09,-z*.05),lr))
    else: P+=both(lambda s:sum((rod((s*W*.62,y-H*.45,q),(s*W*.64,lr*.6,q),lr*1.12,lr) for q in(z*.62,-z*.66)),[]))
    return P
def pigsit(mud=0):
    P=ball((0,.42,-.04),(.44,.42,.42))+ball((0,.72,.05),(.36,.36,.34))+ball((0,1.2,.12),(.42,.38,.37))+ball((0,1.08,.48),(.18,.14,.1))
    P+=both(lambda s:ball((s*.33,1.52,.08),(.15,.17,.06))+ball((s*.18,1.27,.45),(.035,.055,.03),1)+rod((s*.27,.17,.2),(s*.42,.12,.70),.14,.095))
    P+=both(lambda s:rod((s*.3,.82,.16),(s*.72,1.02,.3),.1,.08)) if mud else both(lambda s:rod((s*.3,.82,.16),(s*.2,.76,.62),.1,.08))+ball((0,.8,.68),(.17,.17,.16))
    if mud: P+=ball((0,.0,.1),(1.0,.07,.85))
    return P+[(np.array([.07*np.sin(t),.36+.07*np.cos(t),-.48-.02*t]),np.full(3,.026),0) for t in np.linspace(0,7,30)]
def bird(leg=.26,neck=.42,tail=.42,comb=.1,b=.40,hr=.20,sit=0,rooster=0,wing=1):
    y=(.0 if sit else leg)+b*.88; hy=y+neck+.12; hz=b*.62
    P=ball((0,y,0),(b*.88,b*.9,b*1.08))+rod((0,y+.1,b*.4),(0,hy,hz),b*.62,hr*.95)+ball((0,hy,hz),(hr,hr,hr))
    P+=rod((0,hy-.02,hz+hr*.8),(0,hy-.05,hz+hr*1.65),.07,.015)+both(lambda s:ball((s*hr*.62,hy+.05,hz+hr*.76),(.025,.035,.022),1))
    if comb: P+=sum((ball((0,hy+hr+.02+d,hz+q),(.035,comb,.08)) for q,d in((-.1,0),(.0,.04),(.1,0))),[])+both(lambda s:ball((s*.045,hy-hr*.95,hz+hr*.95),(.04,.085,.04)))
    if rooster: P+=sum((rod((o,y+.18,-b*.8),(o*1.6,y+.62-k*.1,-b*1.15-k*.13),.1,.07)+rod((o*1.6,y+.62-k*.1,-b*1.15-k*.13),(o*2,y+.28-k*.12,-b*1.7-k*.12),.07,.025) for k,o in((0,-.05),(1,.05),(2,0))),[])
    elif tail: P+=rod((0,y+.1,-b*.6),(0,y+tail,-b*1.35),.2,.09)
    if wing: P+=both(lambda s:ball((s*b*.84,y+.02,-.06),(.07,b*.42,b*.62)))
    if not sit: P+=both(lambda s:rod((s*.15,y-b*.6,0),(s*.15,.03,0),.04)+sum((rod((s*.15,.03,0),(s*.15+q*.09,.025,r),.03) for q,r in((-1,.15),(0,.18),(1,.15),(0,-.09))),[]))
    return P
def nest(): return [(np.array([.52*np.cos(t),.1,.52*np.sin(t)]),np.array([.16,.13,.16]),0) for t in np.linspace(0,6.283,60)]+ball((0,.06,0),(.52,.08,.52))
M=dict(cow=quad(1.15,.36,.36,.34,.1,.42,.1,.4,.16,.26,.17),cow_lie=quad(1.1,.38,.36,.03,.1,.42,.12,.3,.16,.26,.17,'rope',1),calf=quad(.72,.27,.27,.3,.085,.4,.06,.38,.12,.22,.05),
 sheep=quad(.98,.48,.48,.2,.085,.36,.08,.24,.05,.24,0,'puff'),sheep_lie=quad(.98,.48,.42,.02,.08,.36,.12,.1,.05,.24,0,'puff',1),lamb=quad(.66,.32,.32,.2,.08,.37,.04,.3,.04,.22,0,'puff'),
 pig=quad(1.05,.46,.45,.14,.115,.42,.04,.1,.08,.18,0,'curl'),piglet=quad(.68,.35,.34,.13,.09,.4,.02,.14,.07,.17,0,'curl'),pig_sit=pigsit(),pig_mud=pigsit(1),
 hen=bird(.2,.36,.42,.1,.42,.25),hen_sit=bird(.2,.36,.42,.1,.42,.25,sit=1)+nest(),rooster=bird(.24,.46,0,.13,.42,.27,rooster=1),chick=bird(.12,.2,.1,0,.33,.32))
def draw(P,yaw,s,el=8):   # yaw: 0 — лицом к нам, 90 — вправо, 180 — спиной
    t,e=np.radians(yaw),np.radians(el); Ry=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]]); Rx=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]]); R=Rx@Ry
    H=int(3.2*s); V=int(2.1*s); X,Y=np.meshgrid((np.arange(H)-H/2)/s,(V-.2*s-np.arange(V))/s); Z=np.full(X.shape,-9.); N=np.zeros(X.shape+(3,)); I=np.zeros(X.shape,int)-1
    for c,r,m in P:
        c=R@c; Q=R@np.diag(1/r**2)@R.T; q0=r.max()   # считаем только квадратик вокруг шара
        j0,j1=int(max(0,(c[0]-q0)*s+H/2)),int((c[0]+q0)*s+H/2)+2; i0,i1=int(max(0,V-.2*s-(c[1]+q0)*s)),int(max(0,V-.2*s-(c[1]-q0)*s))+2; w=np.s_[i0:i1,j0:j1]
        dx,dy=X[w]-c[0],Y[w]-c[1]; b=Q[0,2]*dx+Q[1,2]*dy; q=Q[0,0]*dx*dx+Q[1,1]*dy*dy+2*Q[0,1]*dx*dy-1; D=b*b-Q[2,2]*q; k=D>0; z=np.where(k,(-b+np.sqrt(np.maximum(D,0)))/Q[2,2],-99)
        k&=z+c[2]>Z[w]; Z[w][k]=(z+c[2])[k]; d=np.stack([dx,dy,z],-1)[k]@Q; N[w][k]=d/np.linalg.norm(d,axis=1,keepdims=True); I[w][k]=m
    L=np.array([-.35,.75,.56]); g=135+85*np.clip(N@L,0,1); g[I==1]=35; e=(nd.maximum_filter(Z,3)-Z>.1)|((I<0)&nd.binary_dilation(I>=0,iterations=2)); g[I<0]=255; g[e]=60; return g,I>=0
def sheet(n,P):
    W,Hh=3840,1646; F=[]; a=look(n,SEED[n])
    for y in (0,45,90,135,180):
        g,m=draw(P,y,400); ys,xs=np.where(m); F.append(Image.fromarray(g.astype('uint8')).crop((xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5)))
    a=a.resize((round(a.width*F[1].height/a.height),F[1].height),Image.LANCZOS); w=[f.width for f in F]; w[1]=max(w[1],a.width); mh=max(f.height for f in F)
    k=min((W-6*90)/sum(w),1250/mh); gap=(W-sum(w)*k)/6; base=(Hh+mh*k)/2; x=gap; o=Image.new('L',(W,Hh),255); t=Image.new('RGB',(W,Hh),'white')
    put=lambda c,im,m=None:(lambda q:c.paste(q,(round(x+(w[i]*k-q.width)/2),round(base-q.height)),q if m else None))(im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS))
    for i,f in enumerate(F):
        put(o,f)
        if i==1: put(t,a,1)
        x+=w[i]*k+gap
    o.save(O+n+'_pose.png'); t.save(O+n+'_sheet.png')
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool() as p: p.starmap(sheet,M.items())
