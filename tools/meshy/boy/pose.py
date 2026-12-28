# позы мальчика: свой скелет рук (левая = зеркало правой), ладони к телу, ступни вперёд; пишет готовые точки для съёмки
import sys, json, numpy as np; sys.path.insert(0,'v2'); from glb import G; from scipy.spatial import cKDTree
g=G('m.glb'); P=g.P.copy(); N=g.N.copy(); nm=g.names; W=np.zeros((len(P),len(nm))); np.add.at(W,(np.arange(len(P))[:,None],g.J),g.W); W/=W.sum(1,keepdims=True); I={n:i for i,n in enumerate(nm)}; J={n:g.rest[i] for n,i in I.items()}
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); FL=np.array([-1,1,1.])
def rot(ax,deg): ax=np.asarray(ax,float); ax=ax/np.linalg.norm(ax); a=np.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def M4(R,p): m=np.eye(4); m[:3,:3]=R; m[:3,3]=p-R@p; return m
def ali(a,b): a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-9 else rot(c,np.degrees(np.arctan2(s,a@b)))
arm=['RightArm','RightForeArm','RightHand']+[n for n in nm if n.startswith('RightHand') and n!='RightHand']; larm=[n for n in nm if n in('LeftArm','LeftForeArm') or n.startswith('LeftHand')]
kd=cKDTree(P); _,mi=kd.query(P*FL,k=4); aR=W[:,[I[n] for n in arm]].sum(1); aL=aR[mi].mean(1); lft=P[:,0]>0
A_=np.where(lft,aL,aR); A_[W[:,I['Head']]>.3]=0     # насколько точка принадлежит руке
S,E,H=J['RightArm'],J['RightForeArm'],J['RightHand']; F3=J['RightHandMiddle3']
Q=np.where(lft[:,None],P*FL,P)                       # рука в «правых» координатах
u1=(E-S)/np.linalg.norm(E-S); u2=(H-E)/np.linalg.norm(H-E); t1=(Q-E)@((u1+u2)/np.linalg.norm(u1+u2)); wF=A_*ss(-.045,.045,t1); wU=A_-wF
# кисти: разворот большим пальцем вперёд, плавно вдоль предплечья
TW=float(next((a[3:] for a in sys.argv if a.startswith('TW='))
 ,'-108')); s2=(Q-E)@u2; tw=np.radians(TW)*ss(.0,.17,s2)*(A_>.3); K=u2; v=Q-E; c,s=np.cos(tw)[:,None],np.sin(tw)[:,None]; sg=1.
def rodr(v): return v*c+np.cross(K,v)*s*sg+K*((v@K)[:,None])*(1-c)
Q2=rodr(v)+E; n=np.where(lft[:,None],N*FL,N); n2=rodr(n); on=A_>.3; P[on]=np.where(lft[:,None],Q2*FL,Q2)[on]; N[on]=np.where(lft[:,None],n2*FL,n2)[on]
# ступни: носками почти вперёд
FY=15.; ft=ss(.33,.13,P[:,1])*(P[:,1]<.36); side=np.sign(P[:,0]); px=np.where(side>0,J['LeftFoot'][0],J['RightFoot'][0]); pz=J['LeftFoot'][2]; a=-np.radians(FY)*ft*side; dx,dz=P[:,0]-px,P[:,2]-pz; P[:,0],P[:,2]=px+dx*np.cos(a)+dz*np.sin(a),pz-dx*np.sin(a)+dz*np.cos(a); N[:,0],N[:,2]=N[:,0]*np.cos(a)+N[:,2]*np.sin(a),-N[:,0]*np.sin(a)+N[:,2]*np.cos(a)
CF=float(next((a[5:] for a in sys.argv if a.startswith('CUFF=')),'0'))   # подворот штанины (девочка): чуть шире самой штанины
for sd_ in(-1,1) if CF else ():
    q_=(np.sign(P[:,0])==sd_)&(P[:,1]>.17)&(P[:,1]<.34)&(A_<.3); r_=P[q_][:,[0,2]]-P[q_][:,[0,2]].mean(0); r_/=np.maximum(np.linalg.norm(r_,axis=1,keepdims=True),1e-6); b_=ss(.185,.205,P[q_,1])*ss(.325,.298,P[q_,1]); P[np.ix_(q_,[0,2])]+=r_*(CF*b_)[:,None]
th=W[:,I['RightHandThumb1']]>.5; hn=W[:,I['RightHand']]>.5; pn=W[:,I['RightHandMiddle1']]>.5; print('большой палец от кисти (x наружу −, z вперёд +):',(P[th].mean(0)-P[pn|hn].mean(0)).round(3))
Z=np.diag([-1,1,1,1.]); mir=lambda m:Z@m@Z
def orth(m): m=m.copy(); u,_,v=np.linalg.svd(m[:3,:3]); m[:3,:3]=u@v; return m
def body(name,u):    # кости тела: симметричный цикл (левый шаг = правый через полцикла)
    a,b=g.anim(name,u%1),g.anim(name,(u+.5)%1); o={}
    for n in nm:
        if n.startswith('Left') : m=n.replace('Left','Right')
        elif n.startswith('Right'): m=n.replace('Right','Left')
        else: m=n
        if m in b: o[n]=orth((a[n]+mir(b[m]))/2)
    return o
ID={n:np.eye(4) for n in nm}
def arms(B,sw,el,ab,inn):   # на сторону: размах вперёд, сгиб локтя, отвод, доворот предплечья внутрь
    T=B['Spine2']; o={}
    for sd,k in(('Right',0),('Left',1)):
        R0=ali(u1,np.array([-np.sin(np.radians(ab)),-np.cos(np.radians(ab)),.0])); R=rot([1,0,0],-sw[k])@R0; mU=M4(R,S); ax=R@R0.T@np.array([1,0,0]) if 0 else np.array([1,0,0.]); e2=(mU@np.r_[E,1])[:3]; Rf=rot([0,1,0],inn[k])@rot([1,0,0],-el[k]); mF=M4(Rf,e2)@mU
        if k: mU,mF=mir(mU),mir(mF)
        o[sd]=(T@mU,T@mF)
    return o
def make(B,A):
    X=np.c_[P,np.ones(len(P))]; w=W.copy(); w[:,[I[n] for n in arm+larm]]=0; r=1-A_-w.sum(1); sh=np.where(lft,I['LeftShoulder'],I['RightShoulder'])*0+I['Spine2']; w[np.arange(len(P)),sh]+=np.maximum(r,0); w/=np.maximum(w.sum(1,keepdims=True)/np.maximum(1-A_,1e-9)[:,None],1e-9)
    m=np.einsum('vb,bij->vij',w,np.stack([B.get(n,B['Spine2']) for n in nm]))
    for sd,q in(('Right',~lft),('Left',lft)): m[q]+=wU[q][:,None,None]*A[sd][0]+wF[q][:,None,None]*A[sd][1]
    p=np.einsum('vij,vj->vi',m,X)[:,:3]; n=np.einsum('vij,vj->vi',m[:,:3,:3],N); return p,n/np.linalg.norm(n,axis=1,keepdims=True)
def walk(u):
    B=body('Walking',u); c=np.cos(2*np.pi*(u-.20)); return B,arms(B,(4+25*c,4-25*c),(20+12*c,20-12*c),11,(5+7*c,5-7*c))
def run(u):
    B=body('Running',u); c=np.cos(2*np.pi*(u-.21)); return B,arms(B,(-9+29*c,-9-29*c),(54-6*c,54+6*c),15,(9+5*c,9-5*c))   # кисть не выше пояса: иначе спереди и сзади кажется, что он машет рукой
def idle(u=0): return ID,arms(ID,(-9,-9),(18,18),17,(4,4))
if __name__=='__main__':
    from PIL import Image; idm=np.asarray(Image.open('v2/tx/id.png'))[...,0]//20; tv=np.clip((g.U*2048).astype(int),0,2047); cv=idm[tv[:,1],tv[:,0]]; sl=(A_>.8)&(cv==5); Q0=np.where(lft[:,None],g.P*FL,g.P); sc=float(np.percentile(((Q0-E)@u2)[sl],99)); LF=float(np.linalg.norm(H-E)); print('манжета на',round(sc,3),'длина предплечья',round(LF,3))
    hd=W[:,I['Head']]>.5; F=g.F; keep=~hd[F].all(1); F=F[keep]; part=np.where(A_>.5,np.where(lft,2,1),np.where((W[:,[I[n] for n in nm if 'Leg' in n or 'Foot' in n or 'Toe' in n]].sum(1)>.5)|(P[:,1]<.45),np.where(lft,4,3),0)); pt=np.sort(part[F],1)[:,1]
    fr=[('i',0,idle())]+[('w',i,walk(i/12)) for i in range(12)]+[('r',i,run(i/12)) for i in range(12)]; info={}
    np.repeat(pt,3).astype('f4').tofile('v2/part.bin'); g.U[F].reshape(-1,2).astype('f4').tofile('v2/uv.bin')
    for k,i,(B,A) in fr:
        p,n=make(B,A); np.concatenate([p[F].reshape(-1),n[F].reshape(-1)]).astype('f4').tofile(f'v2/{k}{i}.bin'); h=B['Head']; info[f'{k}{i}']={'neck':(h@np.r_[0,1.11,.03,1])[:3].tolist(),'top':(h@np.r_[0,1.75,.03,1])[:3].tolist(),'arm':{sd:[(A[sd][1]@np.r_[(E+u2*t)*(FL if sd=='Left' else 1),1])[:3].round(4).tolist() for t in(sc-.012,LF+.10)] for sd in('Right','Left')},'miny':float(p[F].min(0)[1] if 0 else p[:,1].min()),'toe':[(B[b+'ToeBase']@np.r_[J[b+'ToeBase'],1])[:3].round(3).tolist() for b in('Left','Right')]}
    json.dump(info,open('v2/info.json','w')); print(len(F),'треугольников тела; низ',[round(info[k]['miny'],3) for k in info]); print('носок z',[info[f'w{i}']['toe'][0][2] for i in range(12)])
