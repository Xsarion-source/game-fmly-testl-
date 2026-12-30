# кадры для игры: python3 sprites.py <движение> <сторона 0–7> <с какого> <сколько>  (в папке птицы: henm, roosterm, chickm) → sp/. Сторона d — поворот d·45°, 0 — мордой к нам
import sys,os; from inkC import *; from poses import *
k,d,f0,n=sys.argv[1],*map(int,sys.argv[2:5]); U=dict(hen=130,rooster=130,chick=75)[BIRD]; W,H=round(1.3*U),round(1.3*U); os.makedirs('spC',exist_ok=True)
Q={'walk':lambda i:(walk(i/16),0),'run':lambda i:(run(i/12),0),'peck':lambda i:(peck(i),0),'look':lambda i:(look(i),0),'crow':lambda i:(crow(i),0),'nest':lambda i:(nest(i),0),'lie':lambda i:(sit(min(1,(i+1)/9)),int(i==9))}[k]
for i,m in enumerate(render([(d*45,30,*Q(i)) for i in range(f0,f0+n)],W,H,H/2/U,(0,.32,0),3,2.1)): m.save(f'spC/{k}_{d}_{f0+i}.png')
