# футболка вместо комбинезона: лямки, нагрудник и карман модели сглажены → v2/smooth.npz (точки и нормали; дальше их берёт glb.py)
import sys, numpy as np; sys.path.insert(0,'v2'); from glb import G; from scipy import sparse as sp
g=G('m.glb'); P=g.P.copy(); nm=g.names; I={n:i for i,n in enumerate(nm)}; W=np.zeros((len(P),len(nm))); np.add.at(W,(np.arange(len(P))[:,None],g.J),g.W); W/=W.sum(1,keepdims=True)
_,u,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); Q=P[u]; F=inv[g.F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; n=len(Q)
e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; A=sp.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); S,E=g.rest[I['RightArm']],g.rest[I['RightForeArm']]; ua=(E-S)/np.linalg.norm(E-S); q=Q*[1,1,1]; q[:,0]=-np.abs(q[:,0]); t=(q-S)@ua; aw=W[u][:,[i for n_,i in I.items() if n_.startswith(('RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'))]].sum(1)
hd=W[u][:,I['Head']]; k=ss(.53,.61,Q[:,1])*ss(1.10,1.05,Q[:,1])*(1-ss(.3,.6,hd))*np.where(aw>.3,ss(.30,.25,t),1); k=k[:,None]; X=Q.copy()
for i in range(60): X+=k*.55*(A@X-X); X-=k*.575*(A@X-X)   # сглаживание почти без усадки
fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]); N=np.zeros((n,3)); [np.add.at(N,F[:,i],fn) for i in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); g_=((Q-X)*N).sum(1)
for i in range(14): g_=A@g_
X+=N*(np.clip(g_,0,.02)*k[:,0])[:,None]   # вернуть потерянный объём
d=np.linalg.norm(X-Q,axis=1); print('сдвиг',np.percentile(d[k[:,0]>.5],[50,90,100]).round(4))
# рука модели убрана в плечо: дальше — рукав (sleeve.py) и нарисованная рука
sg=np.where(Q[:,0]>0,-1,1.)[:,None]; fl=np.concatenate([sg,np.ones((n,2))],1); xr=X*fl; t=(xr-S)@ua; rd=xr-S-t[:,None]*ua; rn=np.linalg.norm(rd,axis=1); m=(aw>.25)&(t>.0); lim=np.minimum(rn,.058); t2=np.minimum(t,.012+.022*np.sqrt(np.clip(1-(lim/.058)**2,0,1))); xr[m]=(S+t2[:,None]*ua+rd*(lim/np.maximum(rn,1e-9))[:,None])[m]; X=xr*fl; k=np.maximum(k,m[:,None])
fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]); N=np.zeros((n,3)); [np.add.at(N,F[:,i],fn) for i in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); kk=k[inv]; N2=g.N*(1-kk)+N[inv]*kk; np.savez('v2/smooth.npz',P=X[inv],N=N2/np.linalg.norm(N2,axis=1,keepdims=True))
