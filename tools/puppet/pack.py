# 5 рисованных сторон × (12 фаз + стойка) → p_man_boy.webp, man.json; левые стороны игра отражает
import os; R=os.path.dirname(os.path.abspath(__file__))+'/../../'; O=R+'tests/out/puppet/'; os.makedirs(O,exist_ok=True)
import json, os, numpy as np; from PIL import Image
B=R+'tools/blockout/'; k=260/943; V=[('f0',450,1003),('f45',450,1000),('s12',446,1010),('f135',450,1000),('f180',450,1003)]
import side, view
def idle(n):
    if n=='s12': a,al=side.src,side.al
    else: v=view.View(n); a,al=v.src,v.al
    return Image.fromarray(np.clip(np.dstack([a,al*255]),0,255).astype('uint8'))
C={}
for r,(n,cx,gy) in enumerate(V):
    for i in range(13):
        im=idle(n) if i==12 else Image.open(O+f'{n}_{i:02d}.png'); o=Image.new('RGBA',(1000,1160)); o.paste(im,(500-cx,1050-gy)); a=np.asarray(o).astype(float); a[...,:3]*=a[...,3:]/255; q=np.dstack([np.asarray(Image.fromarray(a[...,c].astype('float32')).resize((round(1000*k),round(1160*k)),Image.LANCZOS)) for c in range(4)]); q[...,:3]/=np.maximum(q[...,3:],1)/255; C[r,i]=Image.fromarray(np.clip(q,0,255).astype('uint8'))
b=np.array([Image.fromarray((np.asarray(c)[...,3]>8).astype('uint8')*255).getbbox() for c in C.values()]); x0,y0,x1,y1=b[:,0].min()-1,b[:,1].min()-1,b[:,2].max()+1,b[:,3].max()+1; w,h=int(x1-x0),int(y1-y0); o=Image.new('RGBA',(w*13,h*5))
for (r,i),c in C.items(): o.paste(c.crop((x0,y0,x1,y1)),(i*w,r*h))
o.save(B+'p_man_boy.webp',quality=92,method=6); g=dict(w=w,h=h,ax=round(500*round(1000*k)/1000-x0,1),ay=round(1050*round(1160*k)/1160-y0,1),n=12,f=260,path=.438,mir=1); g={a:float(v) if isinstance(v,np.floating) else v for a,v in g.items()}; json.dump(dict(boy=g),open(B+'man.json','w')); print(g,o.size,os.path.getsize(B+'p_man_boy.webp')//1024,'КБ, в памяти',round(o.size[0]*o.size[1]*4/1e6,1),'МБ')
