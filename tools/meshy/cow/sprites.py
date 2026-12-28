# кадры для игры: python3 sprites.py <walk|look|graze> <сторона 0–7> [сдвиг x у шага] → sp/<лист>_<сторона>_<кадр>.png; сторона d — поворот d·45°, 0 — мордой к нам
import sys,os; from ink import *
U=165; W,H=230,200; DX=float(os.environ.get('DX','0')); CY=.33
k,d=sys.argv[1],int(sys.argv[2]); T_={'walk':[(0,1.25*i/12) for i in range(12)],'look':[(2,4.0833*i/12) for i in range(12)],'graze':[(1,.16*(i+1)) for i in range(4)]+[(1,.8+.6*i/8) for i in range(8)]}[k]
os.makedirs('sp',exist_ok=True)
for i,m in enumerate(render([(d*45,30,a,t) for a,t in T_],W,H,H/2/U,(DX if k=='walk' else 0,CY,0),3,1.6)): m.save(f'sp/{k}_{d}_{i}.png')
