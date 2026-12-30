# раскраска по листу пользователя, веса → color.png, id.png (и _s — глаза закрыты), *.bin для sh.html. Кости 009 и 012 (пальцы ног, не нужны) пересажены в плечи крыльев — sh.html, WING
from geo import *; from PIL import Image; from scipy import ndimage as nd
T=2048; part=np.load('part.npy'); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); x,y,z=V.T; ax=np.abs(x); V2=V.copy()
w=((part==0)*ss(.60,.68,y)*ss(.94,.86,y)*ss(.12,.24,z)*ss(.5,.42,ax))[:,None]   # лепные зубчики на груди разгладить: нарисуем краской, как на листе
for _ in range(400): V2=V2*(1-w)+w*(M@V2)
nr=normals(V2); big=normals(smooth(V2,60)); mid=normals(smooth(V2,6)); k=np.where(part==0,.25,np.where(part==5,.6,np.where(part==6,.3,.9)))[:,None]; n=smooth(big*(1-k)+mid*k,2); n/=np.linalg.norm(n,axis=1,keepdims=True)
from rig import names as RN; names=['Bone_'+q for q in RN]; b={q:i for i,q in enumerate(names)}; Bn=lambda q:b['Bone_'+q]; WW=np.zeros((nv,len(names)))
s=y+.3*z; nk=ss(.92,1.20,s); hd=ss(1.18,1.42,s); hd[np.isin(part,(1,2,3))]=1; from scipy.spatial import cKDTree as KD; dw=KD(V[np.isin(part,(2,3))]).query(V)[0]; hd=np.maximum(hd,ss(.26,.05,dw)); off=ss(-.30,-.12,z); nk*=off; hd*=off; nk=np.maximum(nk,hd)
tl=ss(-.42,-.66,z)*smooth((part==6).astype(float)[:,None],6)[:,0]; WW[:,Bn('005')]=hd; WW[:,Bn('006')]=nk-hd; WW[:,Bn('003')]=tl; WW[:,Bn('000')]=1-nk-tl
for sg,c,wg in((1,('001','008','007'),'009'),(-1,('002','011','010'),'012')):
    q=(x*sg>0)&(y<.40)&(np.hypot(ax-.19,z+.02)<.36)&(part!=5); g=ss(.36,.25,y)*q; lg=(part==4)&(x*sg>0); g[lg]=np.maximum(g,ss(.33,.25,y))[lg]; WW*=(1-g)[:,None]; sh_=ss(.20,.14,y); ft=ss(.10,.05,y); WW[:,Bn(c[0])]+=g*(1-sh_); WW[:,Bn(c[1])]+=g*sh_*(1-ft); WW[:,Bn(c[2])]+=g*sh_*ft
    q=(part==5)&(x*sg>0); g=q*ss(.26,-.25,z); WW*=(1-g)[:,None]; WW[:,Bn(wg)]+=g
from split import write; write(V2,n,WW,UV,I,inv,part,M,normals,smooth,.225,.40,.20)
pos=np.full((T,T,3),np.nan,'f4'); nn=np.zeros((T,T,3),'f4'); L=np.zeros((T,T),int); one=smooth(np.eye(7)[part],2); HH=np.load('H.npy'); cr=np.zeros((T,T),'f4'); F0=inv[I]; a3=UV[I]*T-.5; lo=np.maximum(np.floor(a3.min(1)).astype(int),0); hi=np.minimum(np.ceil(a3.max(1)).astype(int)+1,T)
for a,l0,h0,f in zip(a3,lo,hi,F0):
    D=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(D)<1e-9: continue
    X,Y=np.meshgrid(np.arange(l0[0],h0[0]),np.arange(l0[1],h0[1])); X=X.ravel();Y=Y.ravel(); u=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/D; v=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/D; q=np.stack([1-u-v,u,v],1); m=q.min(1)>-.08
    if m.any(): X,Y,q=X[m],Y[m],q[m]; pos[Y,X]=q@V2[f]; nn[Y,X]=q@nr[f]; L[Y,X]=(q@one[f]).argmax(1) if not (part[f]==5).any() else 5 if (part[f]==5).all() else 0; cr[Y,X]=q@HH[f]
ok=~np.isnan(pos[...,0]); p=pos[ok]; q=nn[ok]; l=L[ok]; x,y,z=p.T; ax=np.abs(x); print('развёртка',ok.mean().round(2))
# 0 тело, 1 гребень, 2 серёжки, 3 клюв, 4 ноги, 5 крылья, 6 хвост, 7 глаз, 8 щека, 9 чёрточки перьев, 10 полоски ног, 11 рот
PAL=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in('FCFBF8','E45C50','E45C50','F6BE54','F1B850','FCFBF8','FCFBF8','4F3022','F8AFA8','D9D2CC','D79941','6B3A20','50342B')])
l=np.where((l==4)&(y>.232),0,l); c=l.copy(); hv=z>.2
sf=lambda ex,ey:(lambda e_:(z[e_].mean(),np.abs(q[e_,0]).mean(),q[e_,2].mean()))((l==0)&(z>.3)&(np.hypot(ax-ex,y-ey)<.02))
def ring(ex,ey):   # по поверхности, а не на просвет
    ez,mx,mz=sf(ex,ey); r=np.hypot(mx,mz); print('точка',ex,ey,round(float(ez),2)); return ((ax-ex)*mz-(z-ez)*mx)/r,y-ey,(l==0)&(np.hypot(ax-ex,z-ez)<.2)
EX,EY=.235,1.375; du,dv,on=ring(EX,EY); cu,cv,oc=ring(.305,1.262); c[oc&((cu/.060)**2+(cv/.043)**2<1)]=8
def arc(u,v,cx,cy,r,a0,a1,w,on): t=np.clip(np.degrees(np.arctan2(v-cy,u-cx)),a0,a1); t=np.radians(t); return on&(np.hypot(u-cx-r*np.cos(t),v-cy-r*np.sin(t))<w)
ch=(l==0)&(z>.4)
for cx,cy,r in((-.10,.70,.05),(0,.675,.055),(.10,.70,.05)): c[arc(x,y,cx,cy,r,-165,-15,.011,ch)]=9
wg=l==5
for cz,cy,r in((-.20,.80,.05),(-.12,.71,.05),(-.02,.76,.045)): c[arc(z,y,cz,cy,r,-170,-20,.010,wg)]=9
Hs=np.zeros((T,T),bool); Hs[ok]=(l==6)&(cr[ok]>.0002)&(z<-.50)
from skimage.morphology import skeletonize
sk=skeletonize(nd.binary_opening(Hs,iterations=2)); q_,m_=nd.label(sk,np.ones((3,3))); sz=np.bincount(q_.ravel()); sk&=sz[q_]>60; print('жилки',m_,sk.sum()); c[(nd.distance_transform_edt(~sk)<5.5)[ok]&(l==6)]=12; c[(l==2)&(ax<.010)&(y<1.13)]=11
for h_ in(.10,.135,.17): c[(l==4)&(np.abs(y-h_)<.006)&(q[:,2]>.1)&(np.hypot(ax-.19,z+.02)<.09)]=10
c[(l==3)&(np.abs(y-(1.245-.10*(z-.70)))<.008)&(z<.835)]=11
pad=lambda a:(lambda i:a[tuple(i)])(nd.distance_transform_edt(~ok,return_distances=False,return_indices=True))
for sh in(0,1):
    d=c.copy()
    if sh: t=du/.064; d[on&(np.abs(t)<1)&(np.abs(dv-(-.018+.026*t*t))<.015)]=7
    else: d[on&((du/.047)**2+(dv/.064)**2<1)]=7
    im=np.zeros((T,T),int); im[ok]=d; im=pad(im); li=np.zeros((T,T),int); li[ok]=l; li=pad(li); s_='_s' if sh else ''; Image.fromarray(PAL[im].astype('uint8')).save(f'color{s_}.png'); Image.fromarray((li*18).astype('uint8')).convert('RGB').save(f'id{s_}.png')
print(np.bincount(c))
