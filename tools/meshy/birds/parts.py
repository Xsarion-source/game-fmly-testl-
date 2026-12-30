# части → part.npy: 0 тело, 1 гребень/хохолок, 2 серёжки, 3 клюв, 4 ноги, 5 крылья, 6 хвост, 7 воротник с головой. Водораздел по складкам
from geo import *; import heapq; from rig import K
S=smooth(V,3);nS=normals(S);H=((smooth(S,14)-S)*nS).sum(1); x,y,z=V.T; ax=np.abs(x); np.save('H.npy',H); lab=np.full(nv,-1); conv=H<0
if K=='rooster':
    ye=np.interp(z,[-.02,.05,.24,.49,.72],[1.20,1.14,.97,.89,.79]); r=np.hypot((z-.15)/.36,(y-.70)/.25)
    lab[(ax>.46)|(r<.5)&(ax>.38)&(H<.001)]=5; lab[(z<-.47)|(y>1.18)&(z<-.10)]=6
    lab[(y>ye+.09)&(z>-.02)&~((ax<.12)&((z>.68)|(y>1.5)))]=7
    lab[(lab<0)&(y<ye-.10)&(y>.34)&(z>-.12)&((r>1.05)|(ax<.30))]=0; lab[(lab<0)&(z>-.36)&(z<-.1)&(ax>.24)&(r>1.05)]=0; lab[(y<.62)&(y>.34)&(z>-.36)&((r>1.05)|(ax<.30))]=0
    lab[conv&(ax<.05)&(y>1.72)]=1; lab[conv&(z>.80)&(y>1.2)]=3; lab[conv&(ax<.10)&(ax>.03)&(y>1.0)&(y<1.13)&(z>.76)]=2; lab[y<.20]=4
else:
    r=np.hypot((z+.18)/.42,(y-.66)/.25); lab[(ax>.545)&(y<.92)&(y>.42)]=5; lab[(r<.5)&(ax>.46)&(H<.001)]=5
    lab[(lab<0)&(y>.30)&((r>1.1)|(ax<.36))&~((ax<.2)&(z>.66))&~((y>1.66)&(ax<.25))]=0; lab[conv&(y>1.80)]=1; lab[conv&(z>.86)]=3; lab[y<.20]=4
h=[(H[i],i) for i in np.where(lab>=0)[0]];heapq.heapify(h)
while h:
    c,i=heapq.heappop(h)
    for k in A.indices[A.indptr[i]:A.indptr[i+1]]:
        if lab[k]<0: lab[k]=lab[i];heapq.heappush(h,(max(c,H[k]),k))
lab=smooth(np.eye(8)[lab],3).argmax(1)
for q in range(8):
    m=np.where(lab==q)[0]
    if not len(m): continue
    c,l=connected_components(A[m][:,m]); z_=np.bincount(l)
    for i in np.where(z_<60)[0]: t=m[l==i]; nb=np.setdiff1d(A[t].indices,t); lab[t]=np.bincount(lab[nb]).argmax()
print(np.bincount(lab)); np.save('part.npy',lab)
