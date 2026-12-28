
import sys; from ink import *
n,a,y,i0=sys.argv[1],*map(int,sys.argv[2:]); D=[1.25,4.8333,4.0833][a]; N=[15,60,60][a]
for i,m in enumerate(render([(y,30,a,D*(i0+q)/N) for q in range(15)],340,290,.5,(.03,.30,0),2,2.0)): m.save(f'fr/{n}_{i0+i:02d}.png')
