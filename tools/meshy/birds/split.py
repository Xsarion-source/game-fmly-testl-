# лапа — отдельная деталь: живот целый и круглый (шкура к ноге не привязана), голень продолжена внутрь живота
import numpy as np, scipy.sparse as sp; from scipy.sparse.linalg import spsolve
from rig import names as RN,r as RG
def biharm(V,M,R,H=None):   # гладко затянуть область R по соседям
    n=len(V); L=(M-sp.identity(n)).tocsr(); Q=(L@L).tocsr(); i=np.where(R)[0]
    if H is not None: h=sp.diags(H.astype(float)); Q=(h@L+(sp.identity(n)-h)@Q).tocsr()   # H — сама лапа: стянуть в плоскую заплатку, без хвостика
    o=np.where(~R)[0]; V=V.copy(); A_=Q[i]; V[i]=spsolve(A_[:,i].tocsc(),-(A_[:,o]@V[o])).reshape(-1,3); return V
def write(V,n,WW,UV,I,inv,part,M,normals,smooth,cut,top,rad,legpart=4,tex=(.15,.45,.3)):
    hx,_,hz=RG['hip']; x,y,z=V.T; ax=np.abs(x); leg=(part==legpart)&(y<cut); near=(y<top)&(np.hypot(ax-hx,z-hz)<rad)&np.isin(part,(0,legpart)); R=leg|near; VB=biharm(V,M,R,leg)
    nb=smooth(normals(VB),12); nb/=np.linalg.norm(nb,axis=1,keepdims=True); mx=smooth(R.astype(float)[:,None],4); nB=n*(1-mx)+nb*mx; F=inv[I]; W=WW.copy(); b={q:i for i,q in enumerate(RN)}
    lb=[b[q] for q in('001','008','007','002','011','010')]; W[:,b['000']]+=W[:,lb].sum(1); W[:,lb]=0
    tb=np.where((part==0)&~R&(V[:,1]<cut+.35))[0]; tb=tb[np.linalg.norm(V[tb]-np.array(tex),axis=1).argmin()]; tl=np.where(leg&(y<.123)&(y>.112))[0]; tl=tl[np.abs(n[tl,1]).argmin()]; uv1=np.zeros((len(V),2)); uv1[inv]=UV; ub,ul=uv1[tb],uv1[tl]
    P,N,U,WO=[VB[inv]],[nB[inv]],[UV],[W[inv]]; ix=[I[~R[F].any(1)]]; c=len(inv)
    def add(p,nn,u,w): nonlocal c; P.append(p);N.append(nn);U.append(u);WO.append(w); c+=len(p); return c-len(p)
    t=F[R[F].any(1)].ravel(); s=add(VB[t],nB[t],np.repeat(ub[None],len(t),0),W[t]); ix.append(np.arange(s,s+len(t)).reshape(-1,3))
    f=leg[F].all(1); t=I[f].ravel(); q=inv[t]; ft=np.clip((.10-V[:,1])/.05,0,1)
    def lw(j,ft_): w=np.zeros((len(j),W.shape[1])); L=V[j,0]>0; w[np.arange(len(j)),np.where(L,b['001'],b['002'])]=1-ft_; w[np.arange(len(j)),np.where(L,b['007'],b['010'])]+=ft_; return w
    s=add(V[q],n[q],UV[t],lw(q,ft[q])); ix.append(np.arange(s,s+len(t)).reshape(-1,3))
    G=F[f]; E=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); k=np.sort(E,1); _,i0,ct=np.unique(k,axis=0,return_index=True,return_counts=True); E=E[i0[ct==1]]; E=E[V[E].min(1)[:,1]>cut-.06]
    for e in(E,):
        cen=np.stack([np.sign(V[e[:,0],0])*np.abs(V[e[:,0],0]*0+hx),np.zeros(len(e)),np.zeros(len(e))],1)
        for sg in(1,-1): m=V[e[:,0],0]*sg>0; cen[m]=V[e[m].ravel()].mean(0)
        a,d=V[e[:,0]],V[e[:,1]]; up=lambda v:cen+(v-cen)*[.8,0,.8]+[0,.20,0]; na=lambda v:(lambda o:o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-6))((v-cen)*[1,0,1]); m=len(e)
        s=add(np.concatenate([a,d,up(a),up(d)]),np.concatenate([na(a),na(d)]*2),np.repeat(ul[None],4*m,0),np.concatenate([lw(e[:,0],np.zeros(m)),lw(e[:,1],np.zeros(m))]*2)); g=np.arange(m)+s; ix+=[np.stack([g,g+m,g+2*m],1),np.stack([g+m,g+3*m,g+2*m],1)]
    P,N,U,WO=[np.concatenate(o) for o in(P,N,U,WO)]; ix=np.concatenate(ix); J=np.argsort(-WO,1)[:,:4]; w4=np.take_along_axis(WO,J,1); w4/=w4.sum(1,keepdims=True)
    for f_,a,t_ in(('pos',P,'<f4'),('nor',N,'<f4'),('uv',U,'<f4'),('ji',J,'<u2'),('jw',w4,'<f4'),('ix',ix,'<u4')): open(f_+'.bin','wb').write(a.astype(t_).tobytes())
    print('лапы отдельно: краёв',len(E),'живот в круге',R.sum())
