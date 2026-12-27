# лист для болванки: 8 рядов (сторон) × 12 фаз + стойка → p_man_<имя>.webp и запись в man.json
import sys, json, numpy as np; from PIL import Image
name, path, bo = sys.argv[1], float(sys.argv[2]), sys.argv[3]; YS=(0,315,270,225,180,135,90,45); FR=[str(i) for i in range(12)]+['s']; F=260
im={(y,f):Image.open(f'out/{f}_{y}.png') for y in YS for f in FR}; al=np.max([np.asarray(v)[...,3] for v in im.values()],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=xx.min()-3,xx.max()+4,yy.min()-3,yy.max()+4
st=np.asarray(im[0,'s'])[...,3]>127; h=np.where(st.any(1))[0]; k=F/(h[-1]-h[0]+1); GX,GY=320,882; w,hh=round((x1-x0)*k),round((y1-y0)*k); o=Image.new('RGBA',(w*13,hh*8))
for r,y in enumerate(YS):
    for c,f in enumerate(FR):
        a=np.asarray(im[y,f].crop((x0,y0,x1,y1))).astype(np.float32); a[...,:3]*=a[...,3:]/255; ch=[Image.fromarray(a[...,i]).resize((w,hh),Image.LANCZOS) for i in range(4)]; q=np.stack([np.asarray(t) for t in ch],2); A=np.clip(q[...,3:],0,255); q=np.dstack([np.clip(q[...,:3]/np.maximum(A/255,1e-3),0,255),A]); o.paste(Image.fromarray(q.round().astype('uint8')),(c*w,r*hh))
o.save(f'{bo}/p_man_{name}.webp',quality=88,method=6,alpha_quality=95)
json.dump({name:dict(w=w,h=hh,ax=round((GX-x0)*k,1),ay=round((GY-y0)*k,1),n=12,f=F,path=path,rows=8)},open(f'{bo}/man.json','w')); print(o.size,open(f'{bo}/man.json').read())
