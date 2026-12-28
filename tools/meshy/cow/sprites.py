# кадры для игры: python3 sprites.py <walk|look|graze|lie> <сторона 0–7> [с какого кадра] [сколько] → sp/<лист>_<сторона>_<кадр>.png; сторона d — поворот d·45°, 0 — мордой к нам. Стоя корова смотрит только по диагонали (1, 3, 5, 7): зато кадров вчетверо больше
import sys,os; from ink import *
LIE=dict(roll=20,ud=.15,neck=-4,head=-13,fn=dict(a=[72,0,-156,0],mv=[.09,.03,.07],yaw=-15),ff=dict(a=[72,0,-155,0],mv=[.08,.03,.02]),hn=dict(a=[62,15,8,0],mv=[.05,-.07,.075],yaw=8),hf=dict(a=[60,0,0,0],mv=[0,.05,0],hide=1),side=1 if sys.argv[2] in '13' else -1)   # лежачая поза, как на листе пользователя: чуть на боку, ноги в сторону зрителя (side); fn, ff — передние (ближняя, дальняя), hn — ближняя задняя, hf — дальняя, спрятана
U=200; W,H=280,244; DX=float(os.environ.get('DX','-0.126')); CY=.33
k,d,f0,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); T_={'walk':[(0,1.25*i/12) for i in range(12)],'look':[(2,4.0833*i/40) for i in range(40)],'graze':[(1,.8*(i+1)/7) for i in range(6)]+[(1,.8+.6*i/10) for i in range(10)],'lie':[(3,(i+1)/9,LIE) for i in range(9)]+[(3,1,dict(LIE,shut=1))]}[k]
os.makedirs('sp',exist_ok=True)
for i,m in enumerate(render([(d*45,30,*q) for q in T_[f0:f0+n]],W,H,H/2/U,(DX if k=='walk' else 0,CY,0),3,1.8)): m.save(f'sp/{k}_{d}_{f0+i}.png')
