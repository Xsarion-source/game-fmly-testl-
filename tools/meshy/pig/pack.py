# листы свиньи: p_pig_<движение>.webp и p_pig_m_<движение>.webp (грязь тем же кроем) + pig.json: python3 pack.py <tools/blockout>
import sys,json,os,numpy as np; from PIL import Image
bo=sys.argv[1]; U=130; W,H,CY=round(1.34*U),round(1.24*U),.30; out={}; tot=0
for k,n,c,D in(('walk',12,12,range(8)),('look',40,20,(1,3,5,7)),('lie',10,10,(1,3,5,7)),('graze',20,10,(1,3,5,7)),('mud',24,12,(1,7))):
    im=[[Image.open(f'sp/{k}_{d}_{i}.png') for i in range(n)] for d in D]; al=np.max([np.asarray(m)[...,3] for r in im for m in r],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=[int(v) for v in(xx.min()-2,xx.max()+3,yy.min()-2,yy.max()+3)]
    assert x0>=0 and y0>=0 and x1<=W and y1<=H,(k,x0,x1,y0,y1,W,H); w,h,R=x1-x0,y1-y0,n//c
    for pre in('','m_'):
        o=Image.new('RGBA',(w*c,h*len(D)*R))
        for q,d in enumerate(D):
            for i in range(n): o.paste(Image.open(f'sp/{pre}{k}_{d}_{i}.png').crop((x0,y0,x1,y1)),(i%c*w,(q*R+i//c)*h))
        f=f'{bo}/p_pig_{pre}{k}.webp'; o.save(f,quality=84 if not pre else 70,method=6,alpha_quality=90 if not pre else 75); tot+=o.size[0]*o.size[1]*4/1e6; out[pre+k]=dict(w=w,h=h,ax=round(W/2-x0,1),ay=round(H/2+CY*.866*U-y0,1),n=n,c=c,rows=R,u=U,dirs=len(D)); print(pre+k,o.size,os.path.getsize(f)//1024,'КБ')
print(round(tot),'МБ в памяти'); json.dump(out,open(f'{bo}/pig.json','w'))
