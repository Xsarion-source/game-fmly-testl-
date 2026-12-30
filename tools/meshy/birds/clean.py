# чистая раскраска: ровные границы частей (сглажены в объёме), перья хвоста — отдельные части по бороздкам, линии крыла — гладкие кривые. → clean.png, clean_s.png, idc.png, curves.json
import json,numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree; from skimage import measure; from rig import K
z_=np.load('texel.npz'); ok,p,q,c=z_['ok'],z_['p'].astype(float),z_['q'].astype(float),z_['c'].astype(int); T=ok.shape[0]; x,y,z=p.T
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); RO=K=='rooster'
P=np.fromfile('pos.bin','<f4').reshape(-1,3).astype(float); N=np.fromfile('nor.bin','<f4').reshape(-1,3).astype(float); IX=np.fromfile('ix.bin','<u4').reshape(-1,3).astype(int); ji=np.fromfile('ji.bin','<u2').reshape(-1,4).astype(int); jw=np.fromfile('jw.bin','<f4').reshape(-1,4)
_,f,inv=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V,NV=P[f],N[f]/np.linalg.norm(N[f],axis=1,keepdims=True); tri=inv[IX]; tv=cKDTree(V)
def curv(r,k): d,i=tv.query(V,k=k,distance_upper_bound=r,workers=2); m=np.isfinite(d); i=np.where(m,i,0); a=(np.einsum('ijk,ik->ij',V[i]-V[:,None],NV)*m).sum(1)/np.maximum(m.sum(1),1)/r; return np.where(m,a[i],0).sum(1)/np.maximum(m.sum(1),1)
sub=np.random.default_rng(1).permutation(len(p))[:400000]; ts=cKDTree(p[sub])
lab=z_['l'].astype(int).copy()
# перья хвоста: бассейны выпуклости, слитые по глубине бороздки
_,i=ts.query(V,k=1); vl=lab[sub][i]
if RO:
    cv=curv(.03,24); T_=vl==6; E=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); E=E[T_[E].all(1)]; adj=[[] for _ in V]
    for a,b in E: adj[a].append(b); adj[b].append(a)
    par=np.full(len(V),-1); low={}
    def root(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    TH=.075 if RO else .035
    for a in sorted(np.where(T_)[0],key=lambda a:cv[a]):
        par[a]=a; low[a]=cv[a]
        for b in adj[a]:
            if par[b]<0: continue
            r1,r2=root(a),root(b)
            if r1!=r2:
                hi,lo=(r1,r2) if low[r1]>low[r2] else (r2,r1)
                if cv[a]-low[hi]<TH: par[hi]=lo
    r=np.array([root(a) if par[a]>=0 else -1 for a in range(len(V))]); u,n=np.unique(r[r>=0],return_counts=True); o=np.argsort(-n); u,n=u[o],n[o]; big=[g for g,m in zip(u,n) if m>(60 if RO else 90)][:15]
    m=np.isin(r,big); tb=cKDTree(V[m]); rb=r[m]; t6=lab==6; _,i=tb.query(p[t6],workers=4); mp={g:16+k for k,g in enumerate(big)}; lab[t6]=np.array([mp[g] for g in rb[i]]); print('перьев в хвосте',len(big),list(n[:len(big)]))
if K=='hen': lab[lab==6]=0
# сглаживание границ в объёме
cls=np.unique(lab); sc=np.zeros((len(p),len(cls)),'f4'); d,i=ts.query(V,k=170,distance_upper_bound=.042,workers=4); mk=np.isfinite(d); w=np.exp(-(np.where(mk,d,9)/.021)**2); L_=lab[sub][np.where(mk,i,0)]; vs=np.stack([(w*(L_==k)*mk).sum(1) for k in cls],1); vs/=vs.sum(1,keepdims=True)+1e-9
d,i=tv.query(p,k=8,workers=4); w=np.exp(-(d/.013)**2)+1e-6; w/=w.sum(1,keepdims=True); sc=np.einsum('ij,ijk->ik',w,vs[i]); lab2=cls[sc.argmax(1)]; mar=np.sort(sc,1); mar=mar[:,-1]-mar[:,-2]
if RO:   # цвет крыла — ровно по обводу
    WG=np.isin(lab2,(5,9)); g=.004; new=lab2.copy()
    for sg in(1,-1):
        m=WG&(p[:,0]*sg>.05); a=p[m]; o0=a[:,[2,1]].min(0)-.08; S=((a[:,[2,1]].max(0)+.08-o0)/g).astype(int)+1; h=np.zeros(S); ii=((a[:,[2,1]]-o0)/g).astype(int); h[ii[:,0],ii[:,1]]=1; h=nd.binary_fill_holes(nd.binary_closing(h,iterations=3)); l,n=nd.label(h); h=nd.gaussian_filter((l==1+np.argmax(nd.sum(h,l,range(1,n+1))))*1.,2.2)
        jj=((p[:,[2,1]]-o0)/g).astype(int); inb=(jj>=0).all(1)&(jj<S).all(1)&(p[:,0]*sg>.05); v=np.zeros(len(p)); v[inb]=h[jj[inb,0],jj[inb,1]]; dw,iw=cKDTree(a[::3]).query(p,distance_upper_bound=.09,workers=4); t=(v>.5)&~WG&(dw<.09)&np.isin(lab2,(0,8)); new[t]=lab2[m][::3][iw[t]]; print('крыло: внутрь',t.sum(),end=' ')
        t=WG&inb&(v<=.5); nw=~WG&(p[:,0]*sg>.05)&np.isin(lab2,(0,8)); _,i=cKDTree(p[nw][::3]).query(p[t],workers=4); new[t]=lab2[nw][::3][i]; print('наружу',t.sum())
    for k in np.unique(new):   # лоскутки мельче пятнышка — цвета соседей
        G=np.zeros((T,T),bool); G[ok]=new==k; l,n=nd.label(G); zz=np.bincount(l.ravel(),minlength=n+1); q_=(zz<250)[l]&G; t=q_[ok]
        if t.any(): o_=~t&np.ones(len(p),bool); _,i=cKDTree(p[o_][::2]).query(p[t],workers=4); new[t]=new[o_][::2][i]
    lab2=new
# цвет
H=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
C=dict(hen={0:'FDF6E8',5:'FFF9EE',1:'E2584F',2:'E2584F',3:'F3B950',4:'EFB24C'},rooster={0:'FDF5E6',1:'E2584F',2:'E2584F',3:'F3B950',4:'EFB24C',5:'B4622F',7:'E89A4C',8:'B4622F',9:'3E8268'},chick={0:'FDDC71',5:'FFE07C',3:'F7A333',4:'7A4526'})[K]
col=np.zeros((len(p),3))
for k in cls: col[lab2==k]=H(C.get(int(k),'3E8268' if RO else 'FDF6E8'))
def mix(a,b,t): t=np.clip(t,0,1)[:,None]; return a*(1-t)+np.array(b,float)*t
if RO:   # тонкая работа кистью из родной текстуры — только там, где её цвет совпадает с частью
    o=np.asarray(Image.open('tint.png').convert('RGB')).astype(float); mk=ok[...,None]; bl=np.stack([nd.gaussian_filter(o[...,k]*ok,26) for k in range(3)],2)/np.maximum(nd.gaussian_filter(ok*1.,26),1e-3)[...,None]; dt=nd.gaussian_filter(((o-bl)@[.3,.59,.11])*ok,1.5)[ok]; near=np.abs(o[ok]-col).sum(1)<75
    t=np.clip(dt,-14,14)*near*ss(.25,.8,mar)*np.where(lab2>=16,1.3,.9)*~np.isin(lab2,(0,8)); t*=1-ss(1.16,1.24,y)*(lab2==7); col+=t[:,None]
if K=='hen': pass
# лицо
ax=np.abs(x); hd=(lab2==(7 if RO else 0))&(z>.2)
def ring(ex,ey,cl):
    e=hd&(z>.3)&(np.hypot(ax-ex,y-ey)<.025); ez,mx,mz=z[e].mean(),np.abs(q[e,0]).mean(),q[e,2].mean(); r=np.hypot(mx,mz); return((ax-ex)*mz-(z-ez)*mx)/r,y-ey,cl&(np.hypot(ax-ex,z-ez)<.26)
eye=np.isin(c,(10,)); nohd=c==10
EX,EY,EA,EB,RD=dict(rooster=(.205,1.405,.040,.057,.118),chick=(.275,1.310,.056,.078,0),hen=(.235,1.375,.042,.058,0))[K]
if K=='hen':
    CX,CY=.305,1.262
    du,dv,on=ring(CX,CY,hd); r=np.hypot(du/.062,dv/.042); col=np.where((on&(r<1.25))[:,None],mix(col,(244,150,140),.85*ss(1.18,.86,r)),col)
du,dv,on=ring(EX,EY,hd)
if RD: r=np.hypot(du,dv)/RD; col=np.where((on&(r<1.2))[:,None],mix(col,H('E2584F'),ss(1.03,.97,r)),col)
shut=col.copy(); r=np.sqrt((du/EA)**2+(dv/EB)**2); col=np.where((on&(r<1.3))[:,None],mix(col,(74,44,30),ss(1.05,.95,r)),col)
t=du/(EA*1.45); e=np.abs(dv-(-.018+.028*t*t))/np.sqrt(np.clip(1.12-t*t,.05,1)); shut=np.where((on&(np.abs(t)<1.05))[:,None],mix(shut,(74,44,30),ss(.0145,.0105,e)),shut)
idx=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True)
def save(v,f,near=0): a=np.zeros((T,T)+v.shape[1:]); a[ok]=v; a=a[tuple(idx)]; Image.fromarray(a.clip(0,255).round().astype('uint8')).convert('RGB').save(f)
save(col,'clean.png'); save(shut,'clean_s.png'); save((lab2*8).astype(float),'idc.png')
# кривые: обвод крыла (сверху разомкнут) и штрихи перьев
CU=[]; WG=np.isin(lab2,(5,9)); lift=.004
for sg in(1,-1):
    m=WG&(x*sg>.05); a=p[m]; g=.004; o0=a[:,[2,1]].min(0)-.08; S=((a[:,[2,1]].max(0)+.08-o0)/g).astype(int)+1; h=np.zeros(S); ii=((a[:,[2,1]]-o0)/g).astype(int); h[ii[:,0],ii[:,1]]=1; h=nd.binary_closing(h,iterations=3); h=nd.binary_fill_holes(h); l,n=nd.label(h); h=l==1+np.argmax(nd.sum(h,l,range(1,n+1))); h=nd.gaussian_filter(h*1.,2.2)
    ct=max(measure.find_contours(h,.5),key=len)*g+o0+g/2; ct=ct[:-1]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[ct,ct[:1]],axis=0).T))]; M=360; cc=np.r_[ct,ct[:1]]; ct=np.stack([np.interp(np.linspace(0,s[-1],M,endpoint=False),s,cc[:,k]) for k in(0,1)],1); ct=nd.gaussian_filter1d(ct,2,axis=0,mode='wrap')
    z0,z1=ct[:,0].min(),ct[:,0].max(); y0,y1=ct[:,1].min(),ct[:,1].max(); u=(z1-ct[:,0])/(z1-z0); v=(y1-ct[:,1])/(y1-y0); tw=cKDTree(a[:,[2,1]])
    def lay(c2,w,sm=6):   # плоская кривая → на поверхность
        _,i=tw.query(c2,k=12); X=np.abs(a[i,0]).max(1); X=nd.gaussian_filter1d(X,sm,mode='nearest'); CU.append(dict(P=np.stack([sg*(X+lift),c2[:,1],c2[:,0]],1),w=w))
    top=int(np.argmin(np.abs(u-.10)+np.abs(v-(v[(u<.2)].min())))) ; 
    gap=dict(hen=(.08,.60),chick=(.10,.62),rooster=(.10,.45))[K]; on_=(u>gap[0])&(u<gap[1])&(v<.42)&(v<np.interp(u,[0,1],[.45,.45])); k0=np.where(on_)[0]; brk=(k0[-1]+1) if (np.diff(k0)<=1).all() else k0[np.argmax(np.diff(k0))]+1; keep=np.roll(np.arange(M),-brk); keep=keep[~on_[keep]]; lay(ct[keep],1.0)
    D=dict(hen=[[(.97,.50),(.80,.55),(.64,.52),(.52,.40)],[(.87,.80),(.72,.81),(.58,.73),(.49,.60)]],chick=[[(.86,.62),(.72,.64),(.58,.57),(.48,.46)],[(.74,.86),(.62,.83),(.50,.73)]],rooster=[[(.95,.80),(.82,.70),(.70,.62)],[(.86,.92),(.74,.84),(.62,.76)]])[K]
    for S_ in D:
        S_=np.array(S_); n_=np.array([z1-S_[:,0]*(z1-z0),y1-S_[:,1]*(y1-y0)]).T
        nt=ct[np.argmin(np.hypot(*(ct-n_[0]).T))]; n_[0]=nt; t=np.linspace(0,1,90); from scipy.interpolate import make_interp_spline as mk_; lay(mk_(np.linspace(0,1,len(n_)),n_,k=min(3,len(n_)-1))(t),.8)
if K=='hen':   # перья хвоста
    m=(lab2==0)&(z<-.5)&(y>.8); a=p[m]
    for sg in(1,-1):
        b=a[a[:,0]*sg>0]; tw=cKDTree(b[:,[2,1]])
        for S_ in ([(-.80,1.255),(-.70,1.19),(-.60,1.135),(-.49,1.12)],[(-.79,.975),(-.70,.95),(-.61,.94),(-.51,.965)]): t=np.linspace(0,1,70); c2=mk_(np.linspace(0,1,4),np.array(S_),k=3)(t); lay(c2,.8,14)
if K!='chick':   # пёрышки на груди
    m=(lab2==0)&(z>.2)&(ax<.3); a=p[m]; tf=cKDTree(a[:,:2]); yb=.66 if not RO else .60
    for cx,cy in((-.085,yb+.03),(0,yb),(.085,yb+.03)): t=np.linspace(-1,1,40); c2=np.stack([cx+t*.040,cy+.022*(t*t-1)],1); _,i=tf.query(c2,k=12); CU.append(dict(P=np.c_[c2,a[i,2].max(1)+lift],w=.62,soft=1))
B=13; ww=np.zeros((len(P),B)); [np.add.at(ww,(np.arange(len(P)),ji[:,k]),jw[:,k]) for k in range(4)]; tp=cKDTree(P); out=[]
for k in CU:
    d,i=tp.query(k['P'],k=6); w=1/(d+.004); w/=w.sum(1,keepdims=True); W=np.einsum('ij,ijk->ik',w,ww[i]); W=nd.gaussian_filter1d(W,3,axis=0,mode='nearest'); j=np.argsort(-W,1)[:,:4]; g=np.take_along_axis(W,j,1); g/=g.sum(1,keepdims=True); out.append(dict(P=k['P'].round(5).ravel().tolist(),j=j.ravel().tolist(),w=g.round(4).ravel().tolist(),lw=k['w'],soft=k.get('soft',0)))
json.dump(out,open('curves.json','w')); print(K,'кривых',len(out),'части',dict(zip(*np.unique(lab2,return_counts=True))))
