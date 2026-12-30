# части: 0 тело, 1 гребень, 2 серёжки, 3 клюв, 4 ноги, 5 крылья, 6 хвост → part.npy. Водораздел по складкам от затравок
from geo import *; import heapq
S=smooth(V,3);nS=normals(S);H=((smooth(S,14)-S)*nS).sum(1); x,y,z=V.T; ax=np.abs(x); np.save('H.npy',H)
lab=np.full(nv,-1); conv=H<0
lab[conv&(ax<.05)&(y>1.74)]=1
lab[conv&(z>.72)&(y>1.14)]=3
lab[conv&(ax<.10)&(ax>.03)&(y>.98)&(y<1.06)&(z>.66)]=2
lab[y<.20]=4
wz,wy=(z+.04)/.52,(y-.77-.10*(z+.04))/.34; r=np.hypot(wz,wy)
lab[(r<.45)&(ax>.42)&(H<.001)]=5; lab[(ax>.53)]=5
lab[(z<-.70)&(y>.85)]=6
body=((r>1.0)|(ax<.33))&(y>.36)&(z>-.42)&~((ax<.20)&(z>.52)&(y>.86)&(y<1.42))&~((ax<.12)&(y>1.50))
body|=(z<=-.42)&(z>-.6)&((ax>.24)|(y<.6))|(ax>.1)&(y>1.5)|(ax>.22)&(y>1.1)&(z>0)
lab[body&(lab<0)]=0
h=[(H[i],i) for i in np.where(lab>=0)[0]];heapq.heapify(h)
while h:
    c,i=heapq.heappop(h)
    for k in A.indices[A.indptr[i]:A.indptr[i+1]]:
        if lab[k]<0: lab[k]=lab[i];heapq.heappush(h,(max(c,H[k]),k))
o=np.eye(7)[lab]; o=smooth(o,3); lab=o.argmax(1)   # ровный край
for q in range(7):
    m=np.where(lab==q)[0]; c,l=connected_components(A[m][:,m]); z_=np.bincount(l)
    for i in np.where(z_<60)[0]: t=m[l==i]; nb=np.setdiff1d(A[t].indices,t); lab[t]=np.bincount(lab[nb]).argmax()
print(np.bincount(lab)); [print(q,V[lab==q].min(0).round(2),V[lab==q].max(0).round(2)) for q in range(7)]
np.save('part.npy',lab)
