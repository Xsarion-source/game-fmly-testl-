# мигание контура: штрихи, которых нет рядом в соседнем кадре: python3 flick.py [папка]
import sys,numpy as np; from PIL import Image; from scipy import ndimage as nd
P=sys.argv[1] if len(sys.argv)>1 else 'sp'; tot=0; bad=[]
def ink(k,d,i): a=np.asarray(Image.open(f'{P}/{k}_{d}_{i}.png')).astype(float); return (a[...,3]>120)&(a[...,:3].sum(2)<430)
for k,D,S in(('walk',range(8),[(i,(i+1)%12) for i in range(12)]),('look',(1,3,5,7),[(i,(i+1)%12) for i in range(12)]+[(i,i+1) for i in range(12,23)]+[(i,i+1) for i in range(24,31)]+[(i,i+1) for i in range(32,39)]),('graze',(1,3,5,7),[(i,i+1) for i in range(19)]+[(19,10)]),('lie',(1,3,5,7),[(i,i+1) for i in range(8)]),('mud',(1,7),[(i,(i+1)%24) for i in range(24)])):
    for d in D:
        for a,b in S:
            A,B=ink(k,d,a),ink(k,d,b)
            for x,y,s in((A,B,'пропал'),(B,A,'появился')):
                r=x&~nd.binary_dilation(y,iterations=4); q,m=nd.label(nd.binary_dilation(r),np.ones((3,3))); n=np.bincount((q*r).ravel(),minlength=m+1)[1:]
                for j,v in enumerate(n):
                    if v>=5: cy,cx=nd.center_of_mass(q==j+1); bad.append((k,d,a,b,s,int(v),int(cx),int(cy)))
print(P,len(bad)); [print(*b) for b in sorted(bad,key=lambda b:-b[5])[:int(sys.argv[2]) if len(sys.argv)>2 else 25]]
