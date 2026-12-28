# голова гостя с листа v2/sheet.png → v2/head_<вид>.png и low_<вид>.png (шея: прячется под футболку)
import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
T=np.asarray(Image.open('v2/sheet.png')).astype(np.float32); B=[(22,548),(550,1056),(1052,1546),(1541,2034),(2044,2550)]; Y0=70; INK=np.array([74,36,22.])
for k,(a,b) in enumerate(B):
    c=T[Y0:Y0+520,a-6 if k else a:b+6]; L=c@[.3,.59,.11]; yy=np.indices(L.shape)[0]
    skin=(c[...,0]>200)&(c[...,0]-c[...,2]>28)&(c[...,1]>120)&(L>=110); hair=(L<150)&(c[...,0]-c[...,2]>32)&(L>=50); green=(c[...,1]>c[...,0]+12); white=c.min(2)>222
    core=(skin|hair)&(yy<430); l,n=nd.label(core); s=nd.find_objects(l); ar=nd.sum(core,l,range(1,n+1)); keep=[i+1 for i in range(n) if ar[i]>25 and s[i][0].start<352]; reg=np.isin(l,keep)
    ink=(L<=125)&~green; m=reg|(nd.binary_dilation(reg,iterations=9)&ink); m=nd.binary_fill_holes(nd.binary_closing(m,iterations=2)); m&=~nd.binary_dilation((green|white)&(yy>380),iterations=1)
    m[(CUT:=[414,440,440,440,440][k]):]=0; m=nd.binary_opening(m,iterations=2); l,n=nd.label(m); m=l==1+int(np.argmax(nd.sum(m,l,range(1,n+1)))); al=np.clip(nd.gaussian_filter(m.astype(float),.9)*1.9-.35,0,1); e=nd.distance_transform_edt(m)<1.8; col=np.where((e&(L>90)|~m)[...,None],INK,c)
    Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype('uint8')).save(f'v2/head_{k}.png')
    # ворот и шея — отдельным слоем: он держится за тело, а не за голову
    wh=(c.min(2)>150)&(c.max(2)-c.min(2)<26)&(yy>350)&(yy<480); bgl,_=nd.label(c.min(2)>228); eb=np.unique(np.r_[bgl[0],bgl[:,0],bgl[:,-1]]); wh&=~np.isin(bgl,eb[eb>0]); l,n=nd.label(wh); s=nd.find_objects(l); w_=np.isin(l,[i+1 for i in range(n) if (l[s[i]]==i+1).sum()>60 and s[i][0].stop<474]); xs=np.where(w_.any(0))[0]; print(k,'ворот',w_.sum(),xs.min() if len(xs) else None,xs.max() if len(xs) else None)
    nk=skin&(yy>380)&(np.indices(L.shape)[1]>xs.min()-4)&(np.indices(L.shape)[1]<xs.max()+4); r_=nd.binary_closing(w_|nk,iterations=4)|w_; r_=nd.binary_fill_holes(r_|(nd.binary_dilation(w_|nk,iterations=7)&(L<=135)&~green&(c[...,0]>c[...,2]))); r_=nd.binary_opening(r_,iterations=2); r_=nd.gaussian_filter(r_.astype(float),2.2)>.5; ca=np.clip(nd.gaussian_filter(r_.astype(float),.9)*1.9-.35,0,1); ij=nd.distance_transform_edt(~(nd.binary_erosion(r_,iterations=2)&(w_|nk|(L<=125))),return_distances=False,return_indices=True); cc=np.where((ca<1)[...,None]|green[...,None],c[ij[0],ij[1]],c); Image.fromarray(np.dstack([cc,ca*255]).clip(0,255).astype('uint8')).save(f'v2/collar_{k}.png')
    lo=np.zeros(L.shape,np.uint8); x0,x1=[(0,0),(215,345),(195,300),(170,300),(170,350)][k]; lo[[520,406,396,396,398][k]:,x0:x1]=255; Image.fromarray(lo).save(f'v2/low_{k}.png')
