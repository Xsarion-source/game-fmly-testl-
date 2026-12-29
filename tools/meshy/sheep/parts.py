# части по складкам: заливка от затравок (водораздел по вогнутости) → part.npy: 0 шерсть тела, 1 морда, 2 ноги, 3 уши, 4 хвост, 5 шапка
from geo import *; import heapq
S=smooth(V,3);nS=normals(S);H=smooth(((M@S-S)*nS).sum(1)[:,None],1)[:,0]
x,y,z=V.T; ax=np.abs(x); near=lambda p:int(np.argmin(((V*[1,1,1]-p)**2).sum(1)))
lab=np.full(nv,-1)
def flood(s,t,l,ok=None):
    st=[s];lab[s]=l;c=0
    while st:
        i=st.pop();c+=1
        for k in A.indices[A.indptr[i]:A.indptr[i+1]]:
            if lab[k]<0 and H[k]<t and (ok is None or ok[k]): lab[k]=l;st.append(k)
    return c
print('морда',flood(near([0,1.25,1.34]),.0006,1,z>.6))
for s in(-1,1):
    print('ухо',flood(near([s*.88,1.33,.68]),.0006,3,ax>.56))
    for q in(.37,-.6): print('нога',flood(near([s*.45,.12,q]),.0004,2,(y<.31)&(np.hypot(ax-.45,np.minimum(np.abs(z-.36),np.abs(z+.62)))<.17)))
print('хвост',flood(near([0,1.15,-1.34]),.0007,4,(z<-1.02)&(ax<.2)&(y>.9)))
# шерсть — бугры, не помеченные раньше
lab[(lab<0)&(H<-.0001)&(y>.33)]=0
h=[(H[i],i) for i in np.where(lab>=0)[0]];heapq.heapify(h)
while h:
    c,i=heapq.heappop(h)
    for k in A.indices[A.indptr[i]:A.indptr[i+1]]:
        if lab[k]<0: lab[k]=lab[i];heapq.heappush(h,(max(c,H[k]),k))
# островки другой части (дырка в хвосте) — к окружению
for q in range(5):
    m=np.where(lab==q)[0]; c,l=connected_components(A[m][:,m]); z_=np.bincount(l)
    for i in np.where(z_<250)[0]: t=m[l==i]; nb=np.setdiff1d(A[t].indices,t); lab[t]=np.bincount(lab[nb]).argmax(); print('островок',q,len(t))
print(np.bincount(lab)); [print(q,V[lab==q].min(0).round(2),V[lab==q].max(0).round(2)) for q in range(5)]
np.save('part.npy',lab);C=np.array([[.95,.95,.9],[.8,.6,.5],[.4,.7,1],[1,.5,.6],[.6,1,.5]])
open('vc.bin','wb').write((C[lab]*(1-np.clip(H/.0016,0,.6))[:,None])[inv].astype('<f4').tobytes())
