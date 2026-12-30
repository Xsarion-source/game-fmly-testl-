# кадры: python3 sprites.py <walk|look|lie|sit|mud|eat> <сторона> <с какого> <сколько> → sp/<k>_<d>_<i>.png и m_… (грязь)
import sys,os; from ink import *; from t import V
k,d,f0,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); U=130; W,H=round(1.34*U),round(1.24*U); os.makedirs('sp',exist_ok=True)
for i,(a,b) in enumerate(render([V(k,i,d) for i in range(f0,f0+n)],W,H,H/2/U,(0,.30,0),3,1.75,True)): a.save(f'sp/{k}_{d}_{f0+i}.png'); b.save(f'sp/m_{k}_{d}_{f0+i}.png')
