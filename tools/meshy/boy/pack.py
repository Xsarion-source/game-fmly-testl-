# листы для болванки: p_man_<кто> (12 фаз шага + стойка) и p_man_<кто>run (12 фаз бега), 8 рядов — стороны; запись в man.json. python3 pack.py <папка> [кто] [рост кадра — чтобы оба были в одном масштабе]
import sys, json, numpy as np; from PIL import Image
bo=sys.argv[1]; WHO=sys.argv[2] if len(sys.argv)>2 else 'boy'; F=260; PX=1440/2.2; GX,GY=480,720+.95*np.cos(np.radians(10))*PX; O=lambda f,d:Image.open(f'v2/o/{f}_{d}.png'); st=np.asarray(O('i0',0))[...,3]>127; h=np.where(st.any(1))[0]; H0=h[-1]-h[0]+1; print('рост кадра',H0); k=F/float(sys.argv[3] if len(sys.argv)>3 else H0); out={}
for name,FR,path in((WHO,[f'w{i}' for i in range(12)]+['i0'],.467),(WHO+'run',[f'r{i}' for i in range(12)],1.048)):
    im={(d,f):np.asarray(O(f,d)).astype(np.float32) for d in range(8) for f in FR}; al=np.max([v[...,3] for v in im.values()],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=max(xx.min()-3,0),min(xx.max()+4,960),max(yy.min()-3,0),min(yy.max()+4,1440); w,hh=round((x1-x0)*k),round((y1-y0)*k); o=Image.new('RGBA',(w*len(FR),hh*8))
    for (d,f),a in im.items():
        a=a[y0:y1,x0:x1].copy(); a[...,:3]*=a[...,3:]/255; q=np.stack([np.asarray(Image.fromarray(a[...,i]).resize((w,hh),Image.LANCZOS)) for i in range(4)],2); A=np.clip(q[...,3:],0,255); q=np.dstack([np.clip(q[...,:3]/np.maximum(A/255,1e-3),0,255),A]); o.paste(Image.fromarray(q.round().astype('uint8')),(FR.index(f)*w,d*hh))
    o.save(f'{bo}/p_man_{name}.webp',quality=88,method=6,alpha_quality=95); out[name]=dict(w=w,h=hh,ax=round((GX-x0)*k,1),ay=round((GY-y0)*k,1),n=12,f=F,path=path,rows=8); print(name,o.size,(x0,x1,y0,y1))
mj=f'{bo}/man.json'; old=json.load(open(mj)); old.update(out); json.dump(old,open(mj,'w'),default=float); print(out)
