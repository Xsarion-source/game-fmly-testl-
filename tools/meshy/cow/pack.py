# листы коровы для игры: 8 рядов (стороны) × 12 кадров → tools/blockout/p_cow_<walk|look|graze>.webp и cow.json. python3 pack.py <tools/blockout>
import sys,json,numpy as np; from PIL import Image
bo=sys.argv[1]; U,W,H,CY=165,230,200,.33; out={}
for k in('walk','look','graze'):
    im=[[Image.open(f'sp/{k}_{d}_{i}.png') for i in range(12)] for d in range(8)]; al=np.max([np.asarray(m)[...,3] for r in im for m in r],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=xx.min()-2,xx.max()+3,yy.min()-2,yy.max()+3
    assert x0>=0 and y0>=0 and x1<=W and y1<=H,(k,x0,x1,y0,y1); w,h=int(x1-x0),int(y1-y0); o=Image.new('RGBA',(w*12,h*8)); [o.paste(m.crop((x0,y0,x1,y1)),(i*w,d*h)) for d,r in enumerate(im) for i,m in enumerate(r)]
    o.save(f'{bo}/p_cow_{k}.webp',quality=88,method=6,alpha_quality=95); out[k]=dict(w=w,h=h,ax=round(W/2-float(x0),1),ay=round(H/2+CY*.866*U-float(y0),1),n=12,u=U); print(k,o.size,out[k])
json.dump(out,open(f'{bo}/cow.json','w'))
