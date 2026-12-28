# листы гостей для игры: tools/blockout/p_gst_<облик>.webp + guests.json. python3 tools/meshy/guest/pack.py   (после build.sh и bench.sh)
# 5 рядов — стороны 0…4 (5…7 игра отражает): 12 фаз шага + стойка; шестой ряд — садится на лавочку (12 кадров, сторона 1; сторона 7 — отражение)
import json, numpy as np; from pathlib import Path; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
R=Path(__file__).resolve().parents[3]; V=R/'tests/out/guest/v2'; OUT=R/'tools/blockout'; F=220; PX=1440/2.2; GX,GY=480,720+.95*np.cos(np.radians(10))*PX; H0=1252; k=F/H0
SUN='bdgh'   # when: w — только зимой (вязаные), s — кроме зимы (лёгкие шляпы и кепки), пусто — круглый год
def sheet(n):
    im={(d,i):V/f'o_{n}/{f}_{d}.png' for d in range(5) for i,f in enumerate([f'w{j}' for j in range(12)]+['i0'])}|{(5,i):V/f's_{n}/b{i}_1.png' for i in range(12)}
    im={q:np.asarray(Image.open(f)).astype(np.float32) for q,f in im.items()}; al=np.max([v[...,3] for v in im.values()],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=max(xx.min()-3,0),min(xx.max()+4,960),max(yy.min()-3,0),min(yy.max()+4,1440); w,h=round((x1-x0)*k),round((y1-y0)*k); o=Image.new('RGBA',(w*13,h*6))
    for (d,i),a in im.items():
        a=a[y0:y1,x0:x1].copy(); a[...,:3]*=a[...,3:]/255; q=np.stack([np.asarray(Image.fromarray(a[...,c]).resize((w,h),Image.LANCZOS)) for c in range(4)],2); A=np.clip(q[...,3:],0,255); o.paste(Image.fromarray(np.dstack([np.clip(q[...,:3]/np.maximum(A/255,1e-3),0,255),A]).round().astype('uint8')),(i*w,d*h))
    o.save(OUT/f'p_gst_{n}.webp',quality=84,method=6,alpha_quality=90); return n,dict(w=w,h=h,ax=round((GX-x0)*k,1),ay=round((GY-y0)*k,1),n=12,f=F,rows=5,sit=5,when='w' if n in 'ci' else 's' if n in SUN else '')
if __name__=='__main__':
    L=[l.split()[0] for l in open(R/'tools/meshy/guest/looks.txt') if l.strip()]
    with ProcessPoolExecutor(3) as e: out=dict(e.map(sheet,L))
    json.dump(out,open(OUT/'guests.json','w')); print(out); print({n:(OUT/f'p_gst_{n}.webp').stat().st_size//1024 for n in L})
