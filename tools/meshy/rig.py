# скелет и походка для модели без скелета: веса костей по высоте и цвету. ЧИСЛА ПОД ОДНУ МОДЕЛЬ (девочка в кепке): для новой — свои срезы и суставы J
import numpy as np, json, os, sys; from scipy import sparse
z=np.load('mesh.npz'); P,N,U,F,inv,Q,K,G=[z[k] for k in('P','N','U','F','inv','Q','K','G')]; A=sparse.load_npz('A.npz'); nv=len(Q); x,y,zz=Q.T; r,g,b=K.T
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1)); D=sparse.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A; S=.5*sparse.identity(nv)+.5*D
def diff(w,n):
    for _ in range(n): w=S@w
    return w
hair=(y>-.3)&(r>85)&(r<170)&(g>45)&(g<118)&(r-b>18)&(g-b<18)&(r-g>22)
hair=diff(hair.astype(float),4)>.5
head=diff((hair|(y>.275)).astype(float),10)
strap=(r<70)&(g<60)&(b<60)
R_=np.interp(y,[-.25,-.18,-.12,-.04,.04,.10,.14],[-.115,-.11,-.055,-.05,.0,-.04,-.10]); armR=(x<R_)&(y<.14)&(y>-.36)&~hair&(((r>150)&(g>120))); redb=diff(((r>90)&(g<r*.45)&(y<-.08)&(y>-.3)).astype(float),3)>.3; armR=diff(armR.astype(float),60)*(1-head); armR=diff(np.where(redb,armR*.15,armR),12)
forR=ss((.02-y)/.12)
legw=ss((-.20-y)/.2)*(1-head); sp=np.interp(y,[-.66,-.56,-.48,-.4,-.2],[.145,.13,.12,.11,.12]); sd=ss((x-sp+.05)/.10); belt=(y<-.17)&(y>-.76)&(zz>.095)&(x<.16)&(g<r*.62)&(r>55); belt=diff(belt.astype(float),5)>.42
sh=ss((-.43-y)/.2); ft=diff((((y<-.755)&~((g>r)&(g>90)&(r<170)&(abs(r-g)<30)))|(y<-.80)).astype(float),6)
sh=np.where(belt,0,sh); ft=np.where(belt,0,ft); sd=np.where(belt,0,sd); legw=np.where(belt,ss((-.17-y)/.16),legw)
chest=ss((y+.2)/.2)*(1-head)*(1-armR)
W={}; W['head']=head; W['armR']=armR*(1-forR); W['forR']=armR*forR; rest=(1-head)*(1-armR); W['chest']=rest*ss((y+.2)/.2)*(1-legw); lg=rest*legw; W['pel']=rest-W['chest']-lg
for s,q in(('R',1-sd),('L',sd)): W['th'+s]=lg*q*(1-sh); W['sh'+s]=lg*q*sh*(1-ft); W['ft'+s]=lg*q*sh*ft
hl=ss((.28-y)/.35)*head*hair
J=dict(pel=(.12,-.2,0),chest=(.115,-.14,-.01),head=(.11,.27,-.01),armR=(-.03,.12,-.04),forR=(-.105,-.03,-.055),thR=(0,-.26,-.01),shR=(0,-.53,-.04),ftR=(0,-.79,-.035),thL=(.24,-.26,.02),shL=(.26,-.53,.03),ftL=(.27,-.79,.01)); J={k:np.array(v,float) for k,v in J.items()}
def rx(a): c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
AS=.6   # мах руки: рукав слеплен с поясом, шире — рвётся
PO=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'steps.json')))['f']
def pose(fr,p):
    c,s=np.cos(2*np.pi*p),np.sin(2*np.pi*p); c2=np.cos(4*np.pi*p); T={}
    # leg0 — левая у модели pose3d (p0>0) → наша L; рука i=1 — правая
    L0,L1=fr['legs'][0],fr['legs'][1]; a1,e1=fr['arms'][1]['a'],fr['arms'][1]['e']; f0=np.sign(L0['th']-L1['th']) if 0 else 1
    yp=-5*c; pel=ry(yp)@rz(2.6*s); piv=J['pel']+np.array([.012*s,0,0]); T['pel']=(pel,piv,J['pel'])
    def ch(par,j,M):   # дочерняя кость: точка сустава едет за родителем
        R,t,o=T[par]; return (M,R@(J[j]-o)+t,J[j])
    T['chest']=ch('pel','chest',ry(8*c)@rx(4+1.2*c2)@rz(-1.6*s)); T['head']=ch('chest','head',ry(-1.5*c)@rx(1.5+1.4*np.cos(4*np.pi*p-.9))@rz(.9*s))
    T['armR']=ch('chest','armR',ry(6*c)@rz(-5)@rx(-a1*AS)); T['forR']=ch('armR','forR',ry(6*c)@rz(-3)@rx(-(a1*AS+max(e1-8,0)*.6)))
    for sd_,q,yaw in(('L',L0,-6),('R',L1,20)):
        th,kn,f=q['th'],q['kn'],q['ft']; T['th'+sd_]=ch('pel','th'+sd_,ry(yp*.3)@rx(-th*.95)); T['sh'+sd_]=ch('th'+sd_,'sh'+sd_,rx(-(th*.95-kn))); T['ft'+sd_]=ch('sh'+sd_,'ft'+sd_,ry(yaw)@rx(-f) if 0 else rx(-f)@ry(yaw))
    return T
if __name__=='__main__':
    n=12; os.makedirs('fr',exist_ok=True); low=[]
    for i in [-1]+list(range(n)):
        if i<0: X=Q.copy(); 
        else:
            T=pose(PO[i],i/n); X=np.zeros_like(Q)
            for k,w in W.items():
                R,t,o=T[k]; v=w>1e-4; X[v]+=w[v,None]*((Q[v]-o)@R.T+t)
            R,t,o=T['head']; lag=PO[(i-1)%n]; Tl=pose(lag,(i-1)/n)['head']; H=(Q-o)@Tl[0].T+t; X+=(hl*.8)[:,None]*(H-((Q-o)@R.T+t))
        fy=[X[(ft>.5)&(sd_<.5 if k==0 else sd_>.5)&~belt][:,1].min() for k,sd_ in((0,sd),(1,sd))]; X[:,1]-=min(fy)+.95; 
        nr=np.cross(X[G[:,1]]-X[G[:,0]],X[G[:,2]]-X[G[:,0]]); M=np.stack([np.bincount(G.ravel(),np.repeat(nr[:,k],3),nv) for k in range(3)],1); M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-9
        nm='s' if i<0 else str(i); X[inv].astype('f4').tofile(f'fr/p{nm}.bin'); M[inv].astype('f4').tofile(f'fr/n{nm}.bin'); fz=[X[(ft>.5)&(sd_<.5 if k==0 else sd_>.5)&~belt] for k,sd_ in((0,sd),(1,sd))]; low.append([round(float(v[:,1].min()+.95),3) for v in fz]+[round(float(v[:,2].mean()),3) for v in fz])
    print(low); U.astype('f4').tofile('fr/uv.bin'); F.astype('u4').tofile('fr/idx.bin'); np.save('fr/head.npy',head)
