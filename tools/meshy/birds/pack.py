# листы птиц для игры → p_<птица>_<движение>.webp, p_nest.webp (задняя и передняя часть рядом), birds.json: python3 pack.py <tools/blockout> (из папки с henm, roosterm, chickm)
import sys,json,os,numpy as np; from PIL import Image
bo=sys.argv[1]; out={}
for b,U,A in(('hen',130,(('walk',16,16,8),('look',40,20,4),('peck',20,20,4),('lie',10,10,4),('nest',40,20,2))),('rooster',130,(('walk',16,16,8),('look',40,20,4),('peck',20,20,4),('crow',30,15,4),('lie',10,10,4))),('chick',75,(('run',12,12,8),('look',40,20,4),('peck',20,20,4),('lie',10,10,4)))):
    W=H=round(1.3*U); mem=0
    for k,n,c,S in A:
        D={8:range(8),4:(1,3,5,7),2:(1,7)}[S]; im=[[Image.open(f'{b}m/spC/{k}_{d}_{i}.png') for i in range(n)] for d in D]; al=np.max([np.asarray(m)[...,3] for r in im for m in r],0)>8; yy,xx=np.where(al); x0,x1,y0,y1=[int(v) for v in(xx.min()-2,xx.max()+3,yy.min()-2,yy.max()+3)]
        assert x0>=0 and y0>=0 and x1<=W and y1<=H,(b,k,x0,x1,y0,y1,W,H); w,h,R=x1-x0,y1-y0,n//c; o=Image.new('RGBA',(w*c,h*S*R)); [o.paste(m.crop((x0,y0,x1,y1)),(i%c*w,(q*R+i//c)*h)) for q,r in enumerate(im) for i,m in enumerate(r)]
        f=f'{bo}/p_{b}_{k}.webp'; o.save(f,quality=84,method=6,alpha_quality=90); mem+=o.size[0]*o.size[1]*4/1e6; out[f'{b}_{k}']=dict(w=w,h=h,ax=round(W/2-x0,1),ay=round(H/2+.32*.866*U-y0,1),n=n,c=c,rows=R,u=U,dirs=S); print(b,k,o.size,os.path.getsize(f)//1024,'КБ')
    print(b,round(mem),'МБ в памяти')
sys.path.insert(0,'henm'); from nestc import nest; a,f,cx,cy=nest(150); o=Image.new('RGBA',(a.width*2,a.height)); o.paste(a,(0,0)); o.paste(f,(a.width,0)); o.save(f'{bo}/p_nest.webp',quality=88,method=6,alpha_quality=92); out['nest']=dict(w=a.width,h=a.height,ax=round(cx,1),ay=round(cy,1),u=150); print('гнездо',o.size)
json.dump(out,open(f'{bo}/birds.json','w'))
