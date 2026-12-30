# листы овцы для игры → p_sheep_s<стадия>_<движение>.webp и sheep.json (раскладка как у коровы): python3 pack.py <tools/blockout>
import sys,json,os,numpy as np; from PIL import Image
bo=sys.argv[1]; U=130; W,H,CY=round(1.32*U),round(1.16*U),.30; out={}
for s in range(4):
    tot=0
    for k,n,c,D in(('walk',12,12,range(8)),('look',40,20,(1,3,5,7)),('graze',20,10,(1,3,5,7)),('lie',10,10,(1,3,5,7))):
        im=[[Image.open(f'w{s}/sp/{k}_{d}_{i}.png') for i in range(n)] for d in D]; al=np.max([np.asarray(m)[...,3] for r in im for m in r],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=[int(v) for v in(xx.min()-2,xx.max()+3,yy.min()-2,yy.max()+3)]
        assert x0>=0 and y0>=0 and x1<=W and y1<=H,(s,k,x0,x1,y0,y1,W,H); w,h,R=x1-x0,y1-y0,n//c; o=Image.new('RGBA',(w*c,h*len(D)*R)); [o.paste(m.crop((x0,y0,x1,y1)),(i%c*w,(q*R+i//c)*h)) for q,r in enumerate(im) for i,m in enumerate(r)]
        f=f'{bo}/p_sheep_s{s}_{k}.webp'; o.save(f,quality=84,method=6,alpha_quality=90); tot+=o.size[0]*o.size[1]*4/1e6; out[f's{s}_{k}']=dict(w=w,h=h,ax=round(W/2-x0,1),ay=round(H/2+CY*.866*U-y0,1),n=n,c=c,rows=R,u=U,four=len(D)==4); print(s,k,o.size,os.path.getsize(f)//1024,'КБ')
    print('стадия',s,round(tot),'МБ в памяти')
json.dump(out,open(f'{bo}/sheep.json','w'))
