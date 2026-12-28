# Гость: вырезка шляп, посадка на голову и перекраска по цветам-ключам (лист пяти сторон docs/sprites/guest<N>_turn.webp, шляпы guest_hats1/2.webp).
# python3 tools/guest_dress.py <куда.png>  — примерка: все шесть шляп с пяти сторон
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float); INK=h('4A2416'); LU=np.array([.3,.59,.11])
WARM=np.array([.95,.78,.74])   # тень на коже — тёплая, как на листе
def clean(m,n): l,q=nd.label(m); return np.isin(l,1+np.where(nd.sum(m,l,range(1,q+1))>n)[0])
def near(lab): i=nd.distance_transform_edt(lab==0,return_distances=False,return_indices=True); return lab[i[0],i[1]]
def ramp(L,new,Ld,Lm,dk=.76,hi=None): xs=[48,Ld,Lm,255]; Q=[INK,new*dk,new,np.array([255.]*3) if hi is None else np.minimum(new*hi,255)]; return np.stack([np.interp(L,xs,[q[i] for q in Q]) for i in range(3)],-1)
def paint(c,lab,cols,skin=()):   # lab: номер части; тёмные точки контура берут часть соседа
    L=c@LU; o=c.copy()
    for k,(new,Ld,Lm) in cols.items(): m=lab==k; o[m]=ramp(L[m],new,Ld,Lm,dk=WARM if k==1 else .76,hi=1.05 if k in skin else None)
    return o
# ---- шляпы: лист, ряд, поправки посадки [dx,dy] на вид и общий масштаб
HATS={'cap':('guest_hats1',0,1.0,[(0,-6),(0,-4),(0,-8),(0,-4),(0,-4)]),'bucket':('guest_hats1',1,1.0,[(0,-14),(0,-18),(2,-30),(0,-20),(0,-14)]),'sun':('guest_hats1',2,1.0,[(0,-10),(0,-14),(2,-24),(0,-16),(0,-10)]),
 'knit':('guest_hats2',0,1.0,[(0,-6),(0,-6),(3,-14),(0,-6),(0,-4)]),'scarf':('guest_hats2',1,1.03,[(0,-4),(0,-4),(0,-6),(0,-4),(0,-4)]),'flat':('guest_hats2',2,1.0,[(0,-8),(0,-8),(0,-10),(0,-8),(0,-6)])}
def hat(name,v,z):   # → цвет, прозрачность, часть (1 — основной, 2 — второй), середина серой головы
    f,r,_,_=HATS[name]; im=Image.open(f'docs/sprites/{f}.webp').convert('RGB'); k=im.width/3200; box=[(640*v+4)*k,600*r*k,(640*v+636)*k,(600*r+590)*k]; W,H=round((box[2]-box[0])*z),round((box[3]-box[1])*z)
    c=np.asarray(im.resize((W,H),Image.LANCZOS,box=box)).astype(float); L=c@LU; r_,g,b=c[...,0],c[...,1],c[...,2]
    gr=(g>r_+22)&(g>b+8)&(L>70); vi=(b>g+22)&(b>r_+8)&(L>62); lab=np.where(clean(gr,120),1,np.where(clean(vi,120),2,0)); col=lab>0; w=int(np.ceil(6.2*k/.625*z))
    d=nd.distance_transform_edt(~col); grey=nd.binary_opening((c.max(2)-c.min(2)<16)&(L>205)&(L<240),iterations=5); dg=nd.distance_transform_edt(~grey); dark=(L<150)&((d<=w)|((d<=2.8*w)&(dg>2.2*w))); m=nd.binary_fill_holes(col|dark); m=nd.binary_closing(np.pad(m,4),iterations=2)[4:-4,4:-4]
    l,q=nd.label(m); m=l==1+int(np.argmax(nd.sum(m,l,range(1,q+1)))); m=nd.binary_opening(m,np.hypot(*np.mgrid[-6:7,-6:7])<=6); m=nd.gaussian_filter(m.astype(float),1.6)>.5   # ровный край
    di=nd.distance_transform_edt(m); do=nd.distance_transform_edt(~m); al=np.clip(.5+np.where(m,di-.5,.5-do),0,1)
    edge=(di<=2.2)|~m; c=np.where(edge[...,None],INK,c); return c,al,near(lab),((320-4)*k*z,360*k*z)
ROT={('knit',2):7,('cap',2):3,('flat',2):3,('scarf',2):3}   # доворот по часовой, градусы: задний край ложится на волосы
# ---- гость: середина головы и масштаб к серой голове на каждом виде (лист шириной 2576)
CX=[(0,540),(541,1060),(1061,1560),(1561,2040),(2041,2576)]
HEAD={1:[(285,333,1.22),(812,342,1.13),(1283,337,1.13),(1792,341,1.13),(2296,332,1.13)]}
def guest(n):
    im=Image.open(f'docs/sprites/guest{n}_turn.webp').convert('RGB'); c=np.asarray(im.resize((2576,round(im.height*2576/im.width)),Image.LANCZOS)).astype(float); L=c@LU; r,g,b=c[...,0],c[...,1],c[...,2]; Y=np.indices(L.shape)[0]
    lab=np.zeros(L.shape,int); S=[(1,(r>185)&(r-b>30)&(L>150)),(2,(r-b>34)&(r-b<110)&(L>66)&(L<142)&(Y<490)),(3,(g>r+25)&(g>b+10)&(L>66)),(4,(b>r+58)&(L>66)),(5,(b-r>7)&(b-r<52)&(L>66)&(L<172)&(Y>930)),(7,(np.abs(r-b)<30)&(L>176)),(8,(b>g+22)&(r>g+15)&(L>60))]
    for k,m in S: lab[clean(m&(lab==0),40)]=k
    ch=clean((r-g>66)&(b>135)&(r>235)&(Y>330)&(Y<450),200)&(lab==1); lab[ch]=6; return c,near(lab)
def dye(c,lab,sk,hr,top,pt,sh,l2='8A63B8'):
    s=h(sk); return paint(c,lab,{1:(s,178,218),6:(s*.80+np.array([226,96,84])*.20,150,196),2:(h(hr),68,92),3:(h(top),100,132),4:(h(pt),84,108),5:(h(sh),92,122),8:(h(l2),88,116)},(1,2,6))
TP=80   # запас сверху под помпон
VW=720   # ширина одного вида: поля не упираются в соседа
def view(n,c,v,bg=255.):   # один вид на своём холсте; середина головы — посередине
    cx=HEAD[n][v][0]; o=np.full((c.shape[0]+TP,VW)+c.shape[2:],bg); x0,x1=max(CX[v][0],cx-VW//2),min(CX[v][1],cx+VW//2); o[TP:,x0-cx+VW//2:x1-cx+VW//2]=c[:,x0:x1]; return o
def hull(m):   # выпуклая оболочка: изнанка полей за головой
    from PIL import ImageDraw
    ys,xs=np.where(m); P=sorted({(int(x),int(y)) for x in np.unique(xs) for y in (ys[xs==x].min(),ys[xs==x].max())})
    def half(P):
        q=[]
        for p in P:
            while len(q)>1 and (q[-1][0]-q[-2][0])*(p[1]-q[-2][1])-(q[-1][1]-q[-2][1])*(p[0]-q[-2][0])<=0: q.pop()
            q.append(p)
        return q
    i=Image.new('L',m.shape[::-1],0); ImageDraw.Draw(i).polygon(half(P)[:-1]+half(P[::-1])[:-1],fill=255); return np.asarray(i)>0
def wear(n,c,v,name=None,main=None,sec=None):   # c — перекрашенный лист
    out=view(n,c,v); body=nd.binary_fill_holes(clean(out.min(2)<236,20000))
    if not name: return out
    H0,W0=body.shape; _,_,zz,off=HATS[name]; f=Image.open(f'docs/sprites/{HATS[name][0]}.webp').width/3200; _,cy,s=HEAD[n][v]
    q,a,lb,(hx,hy)=hat(name,v,s*zz/(1.12*f)); q=paint(q,lb,{1:(h(main),104,140),2:(h(sec),88,116)}); t=ROT.get((name,v))
    if t: rot=lambda x,b:np.asarray(Image.fromarray(np.pad(x,((0,0),(60,60))+((0,0),)*(x.ndim-2),constant_values=b).clip(0,255).astype('uint8')).rotate(-t,Image.BICUBIC,center=(hx+60,hy),fillcolor=b if x.ndim==2 else tuple(int(i) for i in INK))).astype(float); q=np.where(a[...,None]>0,q,INK); q,a=rot(q,0),rot(a*255,0)/255; hx+=60
    X,Y=round(VW/2+off[v][0]-hx),round(cy+TP+off[v][1]-hy)
    A=np.zeros((H0,W0)); Q=np.zeros((H0,W0,3)); y0,x0=max(0,-Y),max(0,-X); y1,x1=min(a.shape[0],H0-Y),min(a.shape[1],W0-X); A[Y+y0:Y+y1,X+x0:X+x1]=a[y0:y1,x0:x1]; Q[Y+y0:Y+y1,X+x0:X+x1]=q[y0:y1,x0:x1]
    hm=A>.5; xs=np.where(hm.any(0))[0]; top=hm.argmax(0); low=H0-1-hm[::-1].argmax(0); yy,xx=np.indices((H0,W0)); mid=(xx>=xs[0])&(xx<=xs[-1]); eL,eR=int(np.median(low[xs[:12]])),int(np.median(low[xs[-12:]]))
    cut=((mid&(yy<top[None]+3))|((xx<xs[0])&(yy<eL))|((xx>xs[-1])&(yy<eR)))&(yy<620+TP)   # волосы выше шляпы и сбоку от неё
    keep=body&~cut; R=9; k=np.hypot(*np.mgrid[-R:R+1,-R:R+1])<=R; ko=nd.binary_opening(keep|hm,k); keep&=ko|(yy>580+TP)   # без шипов на срезе
    l_,n_=nd.label(keep&~hm); bgd=nd.binary_dilation(~keep&~hm,iterations=2)
    for i_,s_ in enumerate(nd.find_objects(l_),1):   # клочки волос, торчащие из-за шляпы
        z_=l_[s_]==i_
        if z_.sum()<900 and (z_&bgd[s_]).any(): keep[s_]&=~z_
    rim=keep&nd.binary_dilation(body&~keep,iterations=6)&(yy<620+TP)
    base=np.full(out.shape,255.)
    if name in('bucket','sun') and v<2:
        hu=hull(hm)&mid&(yy>top[None]); d=nd.distance_transform_edt(hu); base[hu]=h(main)*.62; base[hu&(d<5.5)&(yy>low[None])]=INK; gap=hu&~hm&~keep&(yy>low[None]-200); zone=nd.binary_dilation(gap,iterations=22)&hm&~nd.binary_dilation(keep&~hm,iterations=5)&(nd.distance_transform_edt(hu)>7); LQ=Q@LU; z=zone&(LQ>95); lin=np.median(Q[z],0) if z.sum()>50 else h(main)*.76; base[hu&(d>=5.5)]=lin; Q[zone&nd.binary_dilation(gap,iterations=10)&(LQ<lin@LU-6)]=lin
    if name=='knit':   # просвет между отворотом и головой — изнанка отворота
        u=hm|keep; r_=np.hypot(*np.mgrid[-16:17,-16:17])<=16; gp=nd.binary_closing(u,r_)&~u&nd.binary_dilation(hm,iterations=22)&(yy>np.median(low[xs])-40); base[gp]=INK; gi=gp&(nd.distance_transform_edt(gp|u)>5); base[gi]=h(main)*.62
    soft=nd.gaussian_filter(keep.astype(float),.7)[...,None]; out[rim|(keep&(nd.distance_transform_edt(keep)<=2.5)&(yy<620+TP))]=INK; g=base*(1-soft)+out*soft; g[keep&~rim&(nd.distance_transform_edt(keep)>2)]=out[keep&~rim&(nd.distance_transform_edt(keep)>2)]
    sh=nd.gaussian_filter(np.roll(hm,13,0).astype(float),2)*(keep&~hm)*(yy<620+TP); g=g*(1-.22*sh[...,None]); return g*(1-A[...,None])+Q*A[...,None]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    c,l=guest(1); V=[('cap','A8714A','2E211B','F0B429','3B4A6B','6B4A2E','D9483B','F2F2F2'),('bucket','7A4F33','2B1F1A','E8604C','8A7A5C','4A5560','E3C98F','3B6FB5'),('sun','F2C49B','B5462F','4FB6C4','E4DCC8','A86B3C','F3D98B','E07AB8'),('knit','F6D5B8','D2A046','5B8DEF','5A4632','7A4A2A','C8413A','F4F4F4'),('scarf','D9A37A','4A3020','9CC03A','3B4A6B','C9563F','E07AB8','FFF3D6'),('flat','D9A37A','A4A09A','9B7BE0','4C6B4A','6E7B88','8A6A4A','5A4030')]
    D=[dye(c,l,*q[1:6]) for q in V]
    with E(4) as e: F=[[e.submit(wear,1,D[i],v,q[0],q[6],q[7]) for v in range(5)] for i,q in enumerate(V)]; R=[np.concatenate([x.result() for x in r],1) for r in F]
    P=np.concatenate([np.concatenate(R[i:i+2],1) for i in(0,2,4)],0); Image.fromarray(P.clip(0,255).astype('uint8')).save(sys.argv[1])
