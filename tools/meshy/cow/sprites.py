# кадры для игры: python3 sprites.py <walk|look|graze|lie> <сторона 0–7> [с какого кадра] [сколько] → sp/<лист>_<сторона>_<кадр>.png; сторона d — поворот d·45°, 0 — мордой к нам. Стоя корова смотрит только по диагонали (1, 3, 5, 7): зато кадров вчетверо больше
import sys,os; from ink import *
LIE=dict(roll=20,ud=.15,neck=-4,head=-13,fn=dict(a=[72,0,-156,0],mv=[.09,.03,.07],yaw=-15),ff=dict(a=[72,0,-155,0],mv=[.08,.03,.02]),hn=dict(a=[62,15,8,0],mv=[.05,-.07,.075],yaw=8),hf=dict(a=[60,0,0,0],mv=[0,.05,0],hide=1),side=1 if sys.argv[2] in '13' else -1)   # лежачая поза, как на листе пользователя: чуть на боку, ноги в сторону зрителя (side); fn, ff — передние (ближняя, дальняя), hn — ближняя задняя, hf — дальняя, спрятана
U=200; W,H=280,244; DX=float(os.environ.get('DX','-0.126')); CY=.33
ez=lambda t:t*t*(3-2*t)
k,d,f0,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); T_={'walk':[(0,1.25*i/12) for i in range(12)],'look':[(4,0,dict(br=np.sin(2*np.pi*i/12),ta=7*np.sin(2*np.pi*i/12))) for i in range(12)]+[(4,0,dict(sw=1.1+.8*i/11,wk=ez(min(1,i/3,(11-i)/4.5)))) for i in range(12)]+[(4,0,dict(yaw=q*ez((i+1)/8))) for q in(26,-26) for i in range(8)],   # 0–11 дышит (по кругу), 12–23 взмах хвостом, 24–31 и 32–39 голову в одну и в другую сторону
 'graze':[(4,0,dict(g=ez((i+1)/11),low=10)) for i in range(10)]+[(4,0,dict(g=1,low=10,nod=2.6*(1-np.cos(2*np.pi*i/10)),ta=6*np.sin(2*np.pi*i/10))) for i in range(10)],   # 0–9 опускает голову, 10–19 жуёт
 'lie':[(3,(i+1)/9,LIE) for i in range(9)]+[(3,1,dict(LIE,shut=1))]}[k]
os.makedirs('sp',exist_ok=True)
for i,m in enumerate(render([(d*45,30,*q) for q in T_[f0:f0+n]],W,H,H/2/U,(DX if k=="walk" else 0,CY,0),3,2.1)): m.save(f'sp/{k}_{d}_{f0+i}.png')
print(k,d,f0,KB)
