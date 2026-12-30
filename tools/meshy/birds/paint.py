# петух и цыплёнок: раскраска по листам пользователя, веса, лишние глаза разглажены
from geo import *; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree as KD; from rig import K,names as RN; import split
T=2048; part=np.load('part.npy'); HH=np.load('H.npy'); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); RO=K=='rooster'; CUT=.225
x,y,z=V.T; ax=np.abs(x)
if RO: part[(part==0)&(ax>.36)&(z<-.02)&(z>-.36)&(y>.48)&(y<.80)&(KD(V[part==5]).query(V)[0]<.09)&(HH<.0004)&(np.hypot((z+.24)/.14,(y-.56)/.08)<1)]=5
part[(part==4)&(y>CUT+.02)]=0; V2=V.copy()
if not RO:   # четыре вылепленных глаза → гладкая щека; клюв короче
    V2=split.biharm(V2,M,(ax>.10)&(ax<.52)&(y>1.14)&(y<1.48)&(z>.25)&(part==0)); m=z>.78; V2[(part==3),2]=np.where(V2[part==3,2]>.80,.80+(V2[part==3,2]-.80)*.72,V2[part==3,2])
nr=normals(V2); big=normals(smooth(V2,50)); mid=normals(smooth(V2,5)); k=np.where(part==0,.3,np.where(part==7,.45,np.where(part==5,.6,.9)))[:,None]; n=smooth(big*(1-k)+mid*k,2); n/=np.linalg.norm(n,axis=1,keepdims=True)
B={q:i for i,q in enumerate(RN)}; W=np.zeros((nv,len(RN)))
if RO: s=y+.2*z; nk=ss(1.0,1.26,s); hd=ss(1.28,1.52,s); q=np.isin(part,(1,2,3)); off=ss(-.22,-.05,z); tl=smooth((part==6).astype(float)[:,None],8)[:,0]*ss(-.24,-.44,z+.25*(y-.9)*0)
else: s=y+.4*z; nk=ss(.84,1.02,s); hd=ss(.90,1.12,s); q=np.isin(part,(1,3)); off=ss(-.55,-.42,z); tl=ss(-.52,-.82,z)
hd[q]=1; dw=KD(V[np.isin(part,(2,3))]).query(V)[0]; hd=np.maximum(hd,ss(.20,.04,dw)) if RO else hd; nk=nk*off*(part!=6); hd=hd*off*(part!=6); nk=np.maximum(nk,hd); tl*=1-nk
W[:,B['005']]=hd; W[:,B['006']]=nk-hd; W[:,B['003']]=tl; W[:,B['000']]=1-nk-tl
for sg,w in((1,'009'),(-1,'012')): g=((part==5)&(x*sg>0))*(ss(.28,-.15,z) if RO else ss(.18,-.32,z)); W*=(1-g)[:,None]; W[:,B[w]]+=g
split.write(V2,n,W,UV,I,inv,part,M,normals,smooth,CUT,.42 if RO else .34,.21 if RO else .13,tex=(.15,.5,.35))
pos=np.full((T,T,3),np.nan,'f4'); nn=np.zeros((T,T,3),'f4'); L=np.zeros((T,T),int); cr=np.zeros((T,T),'f4'); one=smooth(np.eye(8)[part],7)*np.array([1,1,1,1,1,1.15,1,1]); F0=inv[I]; a3=UV[I]*T-.5; lo=np.maximum(np.floor(a3.min(1)).astype(int),0); hi=np.minimum(np.ceil(a3.max(1)).astype(int)+1,T)
for a,l0,h0,f in zip(a3,lo,hi,F0):
    D=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(D)<1e-9: continue
    X,Y=np.meshgrid(np.arange(l0[0],h0[0]),np.arange(l0[1],h0[1])); X=X.ravel();Y=Y.ravel(); u=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/D; v=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/D; q=np.stack([1-u-v,u,v],1); m=q.min(1)>-.08
    if m.any(): X,Y,q=X[m],Y[m],q[m]; pos[Y,X]=q@V2[f]; nn[Y,X]=q@nr[f]; L[Y,X]=(q@one[f]).argmax(1); cr[Y,X]=q@HH[f]
ok=~np.isnan(pos[...,0]); p=pos[ok]; q=nn[ok]; l=L[ok]; h=cr[ok]; x,y,z=p.T; ax=np.abs(x); print('развёртка',ok.mean().round(2))
# 0 тело 1 гребень 2 серёжки 3 клюв 4 ноги 5 крыло 6 хвост 7 голова 8 спина 9 зелёное крыло | 10 глаз 11 круг у глаза 12 чёрточки 13 полоски ног 14 рот 15 тёмное перо
PAL=np.array([[int(c[i:i+2],16) for i in(0,2,4)] for c in(('FCFBF8','E45C50','E45C50','F6BE54','F1B850','B2602F','3F8168','E6974A','B2602F','3F8168','4F3022','E45C50','DDD3C8','D79941','6B3A20','336B56') if RO else('FDDC71','FDDC71','FDDC71','F7A333','7A4526','FDDC71','FDDC71','FDDC71','FDDC71','FDDC71','4F3022','FDDC71','EFC04F','7A4526','C97A22','FDDC71'))])
if not RO: l=np.where(l==1,0,l)
l=np.where((l==4)&(y>CUT+.01),0,l)
if RO:
    l=np.where((l==0)&(y>np.interp(z,[-.62,-.45,-.25,.10,.36,.44,.50],[.70,.62,.60,.70,.86,1.0,1.3])),8,l); s=(z-.09)+.85*(y-.70); s+=.035*np.abs(np.sin((y-.62*z)*16)); l=np.where((l==5)&(s<0),9,l)
c=l.copy(); hb=7 if RO else 0
def ring(ex,ey):
    e=(l==hb)&(z>.3)&(np.hypot(ax-ex,y-ey)<.025); ez,mx,mz=z[e].mean(),np.abs(q[e,0]).mean(),q[e,2].mean(); r=np.hypot(mx,mz); return((ax-ex)*mz-(z-ez)*mx)/r,y-ey,(l==hb)&(np.hypot(ax-ex,z-ez)<.24)
def arc(u,v,cx,cy,r,a0,a1,w,on): t=np.radians(np.clip(np.degrees(np.arctan2(v-cy,u-cx)),a0,a1)); return on&(np.hypot(u-cx-r*np.cos(t),v-cy-r*np.sin(t))<w)
EX,EY,EA,EB=(.205,1.405,.040,.057) if RO else(.275,1.310,.056,.078); du,dv,on=ring(EX,EY)
if RO:
    c[on&(np.hypot(du,dv)<.118)]=11
    for cx,cy,r in((-.09,.66,.05),(.06,.64,.05)): c[arc(x,y,cx,cy,r,-165,-15,.010,(l==0)&(z>.4))]=12
    c[(l==6)&(h>.0004)]=15; c[(l==2)&(ax<.010)]=14; c[(l==3)&(np.abs(y-(1.285-.12*(z-.80)))<.008)&(z>.80)]=14
    for a in(.10,.135,.17): c[(l==4)&(np.abs(y-a)<.006)&(q[:,2]>.1)&(np.hypot(ax-.163,z-.13)<.08)]=13
else: c[(l==3)&(np.abs(y-1.165)<.008)&(z>.80)]=14
pad=lambda a:(lambda i:a[tuple(i)])(nd.distance_transform_edt(~ok,return_distances=False,return_indices=True))
for sh in(0,1):
    d=c.copy()
    if sh: t=du/(EA*1.4); d[on&(np.abs(t)<1)&(np.abs(dv-(-.018+.026*t*t))<.015)]=10
    else: d[on&((du/EA)**2+(dv/EB)**2<1)]=10
    im=np.zeros((T,T),int); im[ok]=d; im=pad(im); li=np.zeros((T,T),int); li[ok]=l; li=pad(li); s_='_s' if sh else ''; Image.fromarray(PAL[im].astype('uint8')).save(f'color{s_}.png'); Image.fromarray((li*18).astype('uint8')).convert('RGB').save(f'id{s_}.png')
print(np.bincount(c))
