# предплечья с кистями — прямо с рисунка → v2/hand_<имя>.png + v2/hand.json (манжета, запястье)
import json, numpy as np; from PIL import Image; from scipy import ndimage as nd
T=np.asarray(Image.open('/home/user/game-fmly-testl-/docs/sprites/farmer_turn.webp').convert('RGB')).astype(np.float32); INK=np.array([74,36,22.]); UP=34
#      рамка x0,y0,x1,y1        срез у манжеты, запястье (y)
D={'F':((88,650,176,822),682,728),'S':((612,650,712,822),684,728),'P':((900,650,994,822),676,728),'N':((1205,650,1318,828),686,742),'B':((1880,650,1984,828),690,742),'Q':((2098,650,2184,822),682,730)}
out={}; prev=[]
for k,((x0,y0,x1,y1),cy,wy) in D.items():
    c=T[y0:y1,x0:x1]; L=c@[.3,.59,.11]; sk=(c[...,0]>205)&(c[...,1]>125)&(c[...,2]>95)&(c[...,0]-c[...,2]>35)&(L<228); l,n=nd.label(sk); a=nd.sum(sk,l,range(1,n+1)); big=1+int(np.argmax(a)); s=nd.find_objects(l); keep=[big]+[i+1 for i in range(n) if a[i]>18 and s[i][0].start>(wy-y0) and nd.binary_dilation(l==i+1,iterations=9)[l==big].any()]; reg=np.isin(l,keep)
    dark=(L<125)&(c[...,0]>=c[...,2]-4); m=reg|(nd.binary_dilation(reg,iterations=8)&dark); m=nd.binary_fill_holes(nd.binary_closing(m,iterations=2)); m&=~((c[...,2]>c[...,0]+15)); l,n=nd.label(m); m=l==1+int(np.argmax(nd.sum(m,l,range(1,n+1)))); r=cy-y0; m[:r]=0
    al=m.astype(float); soft=nd.gaussian_filter(al,.7); al=np.where(m,np.maximum(soft,.75),soft*(soft>.12)); al[:r]=0; edge=m&(nd.distance_transform_edt(m)<1.6)|~m; edge2=m&(nd.distance_transform_edt(m)<3.2); c=np.where(((edge&(L>120))|(edge2&(c[...,2]>c[...,0]-14)))[...,None],INK,c)
    q=np.dstack([c,al*255]); row=q[r+1].copy(); q=np.concatenate([np.zeros((UP,)+q.shape[1:]),q]); q[r-0+UP-UP:r+UP+1]=row   # верх уходит под манжету
    f=lambda y:float(np.where(m[y-y0])[0].mean()); C=(f(cy+1),cy-y0+UP); Wp=(f(wy),wy-y0+UP); tip=float(np.where(m.any(1))[0].max()+UP)
    Image.fromarray(q.clip(0,255).astype('uint8')).save(f'v2/hand_{k}.png'); out[k]={'C':C,'W':Wp,'tip':tip}; prev.append(Image.fromarray(q.clip(0,255).astype('uint8'))); print(k,out[k],keep[:6])
json.dump(out,open('v2/hand.json','w')); o=Image.new('RGB',(6*340,640),(140,181,92))
for i,p in enumerate(prev): p=p.resize((p.width*3,p.height*3),Image.LANCZOS); o.paste(p,(i*340,0),p)
o.save('v2/hands2.png')
