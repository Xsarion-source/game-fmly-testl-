# листы коровы для игры → tools/blockout/p_cow_<walk|look|graze|lie>.webp и cow.json: walk — 8 сторон × 12 кадров, look и graze — 4 диагонали; c — кадров в ряду, rows — рядов на сторону. python3 pack.py <tools/blockout>
import sys,json,numpy as np; from PIL import Image
bo=sys.argv[1]; U,W,H,CY=200,280,244,.33; out={}
for k,n,c,D in(('walk',12,12,range(8)),('look',40,20,(1,3,5,7)),('graze',20,10,(1,3,5,7)),('lie',10,10,(1,3,5,7))):
    im=[[Image.open(f'sp/{k}_{d}_{i}.png') for i in range(n)] for d in D]; al=np.max([np.asarray(m)[...,3] for r in im for m in r],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=[int(v) for v in(xx.min()-2,xx.max()+3,yy.min()-2,yy.max()+3)]
    assert x0>=0 and y0>=0 and x1<=W and y1<=H,(k,x0,x1,y0,y1); w,h,R=x1-x0,y1-y0,n//c; o=Image.new('RGBA',(w*c,h*len(D)*R)); [o.paste(m.crop((x0,y0,x1,y1)),(i%c*w,(q*R+i//c)*h)) for q,r in enumerate(im) for i,m in enumerate(r)]
    o.save(f'{bo}/p_cow_{k}.webp',quality=86,method=6,alpha_quality=92); out[k]=dict(w=w,h=h,ax=round(W/2-x0,1),ay=round(H/2+CY*.866*U-y0,1),n=n,c=c,rows=R,u=U,four=len(D)==4); print(k,o.size,round(o.size[0]*o.size[1]*4/1e6),'МБ в памяти',out[k])
json.dump(out,open(f'{bo}/cow.json','w'))
