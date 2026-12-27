# головы (шляпа, волосы, лицо) — прямо с одобренного рисунка: 5 видов → v2/head_<k>.png
import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
T=np.asarray(Image.open('/home/user/game-fmly-testl-/docs/sprites/farmer_turn.webp').convert('RGB')).astype(np.float32); B=[(22,548),(550,1056),(1052,1546),(1541,2034),(2044,2550)]; Y0=70; INK=np.array([74,36,22.])
CHIN=[416,416,416,412,404]; BAR=[[],[],[],[],[]]; CHIN[2]=430; LOW=[None,None,[(212,384),(222,360),(276,404),(292,408),(292,440),(200,440)],[(196,403),(228,392),(262,388),(296,392),(299,408),(299,440),(196,440)],[(195,388),(320,388),(320,440),(195,440)]]
for k,(a,b) in enumerate(B):
    c=T[Y0:Y0+520,a-6 if k else a:b+6]; L=c@[.3,.59,.11]; bgc=c.min(2)>228; l,n=nd.label(bgc); e=np.unique(np.r_[l[0],l[:,0],l[:,-1]]); bg=np.isin(l,e[e>0])
    im=Image.new('L',(c.shape[1],c.shape[0]),0); d=ImageDraw.Draw(im)
    for q in BAR[k]: d.line([q[0],q[1]],fill=255,width=3)
    ni=(L>64)&~bg&(np.asarray(im)==0); l,n=nd.label(ni); s=nd.find_objects(l); ar=nd.sum(ni,l,range(1,n+1)); keep=[i+1 for i in range(n) if ar[i]>25 and s[i][0].stop<=CHIN[k]]; big=[i for i in range(n) if ar[i]>900]; print(k,c.shape,[(int(ar[i]),s[i][0].start,s[i][0].stop,s[i][1].start,s[i][1].stop,i+1 in keep) for i in big])
    reg=np.isin(l,keep); ink=(L<=110)&~bg; m=reg|(nd.binary_dilation(reg,iterations=9)&ink); m=nd.binary_closing(m,iterations=3)&~bg; m=nd.binary_fill_holes(m)&~bg
    red=(c[...,0]-c[...,1]>88)&(c[...,1]<140); m&=~red
    if k<2: m[411:]=0
    if k==2: m[412:,274:]=0
    l,n=nd.label(m); m=np.isin(l,1+np.where(nd.sum(m,l,range(1,n+1))>400)[0]); al=np.where(m,1.,0.); near=nd.binary_dilation(m,iterations=2)&~m; al=np.where(near&(L<235),np.clip((250-L)/200,0,1),al); al=np.where(near&~nd.binary_dilation(bg,iterations=3),nd.gaussian_filter(m.astype(float),.8),al)
    col=np.where((al<1)[...,None]|(nd.binary_dilation(bg,iterations=2))[...,None],INK,c); Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype('uint8')).save(f'v2/head_{k}.png')
    lo=Image.new('L',(c.shape[1],c.shape[0]),0)
    if LOW[k]: ImageDraw.Draw(lo).polygon(LOW[k],fill=255)
    lo.save(f'v2/low_{k}.png')
o=Image.new('RGB',(2600,520),(140,181,92)); x=0
for k in range(5): h=Image.open(f'v2/head_{k}.png'); o.paste(h,(x,0),h); x+=520
o.save('v2/heads.png')
