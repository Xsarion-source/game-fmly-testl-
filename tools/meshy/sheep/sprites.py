# кадры: python3 sprites.py <walk|look|graze|lie> <сторона 0–7> <с какого> <сколько> <папка> [точек на единицу] — как у коровы: сторона d — поворот d·45°, 0 — мордой к нам
import sys,os; from ink import *; from poses import *
k,d,f0,n,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; U=int(sys.argv[6]) if len(sys.argv)>6 else 145; W,H=round(1.32*U),round(1.16*U); side=-1 if d in(1,3) else 1
Q={'walk':lambda i:(walk(i/12),0),'look':lambda i:(look(i),0),'graze':lambda i:(graze(i),0),'lie':lambda i:(lie(min(1,(i+1)/9),side),int(i==9))}[k]; os.makedirs(out,exist_ok=True)
for i,m in enumerate(render([(d*45,30,*Q(i)) for i in range(f0,f0+n)],W,H,H/2/U,(0,.30,0),3,1.95*U/145,[.075 if k=='lie' and i>4 or k=='graze' and i>5 else .02 for i in range(f0,f0+n)])): m.save(f'{out}/{k}_{d}_{f0+i}.png')
