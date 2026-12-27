# головы (шляпа, волосы, лицо) — прямо с рисунков пользователя → v2/head_<k>.png: 0–4 — как у мальчика; 3 — сзади вполоборота вправо (girl_back_r), 5 — то же влево (girl_back_l): ромашка сидит у правого уха, поэтому это не зеркало
import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
S=lambda f:np.asarray(Image.open(f'/home/user/game-fmly-testl-/docs/sprites/{f}.webp').convert('RGB')).astype(np.float32); T=S('girl_turn'); T={0:T,1:T,2:T,3:S('girl_back_r'),4:T,5:S('girl_back_l')}; B=[(22,542),(546,1066),(1056,1544),(1548,2024),(2048,2546),(1548,2036)]; Y0=70; INK=np.array([74,36,22.])
CHIN=[416,416,416,412,404,424]; BAR=[[],[],[],[],[],[]]; CHIN[2]=430; CHIN[4]=407; LOW=[None,None,[(202,384),(214,372),(272,404),(300,408),(300,445),(196,445)],[(186,392),(204,384),(250,392),(252,402),(252,430),(186,430)],[(180,386),(326,386),(326,440),(180,440)],[[(275,398),(300,398),(300,430),(275,430)],[(196,405),(213,405),(213,430),(196,430)]]]
CUT=[(150,372),(160,372),(165,500),(0,0),(170,345),(0,0)]   # грудь и плечи: тут голове быть незачем (пряжки, лямки)
for k,(a,b) in enumerate(B):
    c=T[k][Y0:Y0+(565 if k in(3,5) else 520),a-6 if k else a:b+6]; L=c@[.3,.59,.11]; bgc=c.min(2)>228; l,n=nd.label(bgc); e=np.unique(np.r_[l[0],l[:,0],l[:,-1]]); bg=np.isin(l,e[e>0])
    im=Image.new('L',(c.shape[1],c.shape[0]),0); d=ImageDraw.Draw(im)
    for q in BAR[k]: d.line([q[0],q[1]],fill=255,width=3)
    ni=(L>64)&~bg&(np.asarray(im)==0); l,n=nd.label(ni); s=nd.find_objects(l); ar=nd.sum(ni,l,range(1,n+1)); mc=[c[s[i]][l[s[i]]==i+1].mean(0) for i in range(n)]; keep=[i+1 for i in range(n) if ar[i]>25 and (s[i][0].stop<=CHIN[k] or (mc[i][0]-mc[i][2]>45 and mc[i][0]<185))]; big=[i for i in range(n) if ar[i]>150 and s[i][0].stop>395]; print(k,c.shape,[(int(ar[i]),s[i][0].start,s[i][0].stop,s[i][1].start,s[i][1].stop,mc[i].round().astype(int).tolist(),i+1 in keep) for i in big])
    reg=np.isin(l,keep); ink=(L<=110)&~bg&((k not in(3,5))|(c[...,2]<c[...,0]+4)); m=reg|(nd.binary_dilation(reg,iterations=9)&ink); m=nd.binary_closing(m,iterations=3)&~bg; m=nd.binary_fill_holes(m)&~bg
    red=(c[...,0]-c[...,1]>88)&(c[...,1]<140); 
    
    
    m[440:,CUT[k][0]:CUT[k][1]]=0; w=c.min(2)>222; w[:330]=0; q=m.copy(); q[400:]=nd.binary_opening(m,np.hypot(*np.mgrid[-4:5,-4:5])<=4.3)[400:]; m=q if k in(3,5) else m;   # лямки и клетка под косичкой: обрывки линий долой
    m&=~nd.binary_dilation(w,iterations=1)|(np.indices(m.shape)[0]<330)
    l,n=nd.label(m); m=np.isin(l,1+np.where(nd.sum(m,l,range(1,n+1))>400)[0]); al=np.where(m,1.,0.); near=nd.binary_dilation(m,iterations=2)&~m; al=np.where(near&(L<235),np.clip((250-L)/200,0,1),al); al=np.where(near&~nd.binary_dilation(bg,iterations=3),nd.gaussian_filter(m.astype(float),.8),al)
    col=np.where((al<1)[...,None]|(nd.binary_dilation(bg,iterations=2))[...,None],INK,c); Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype('uint8')).save(f'v2/head_{k}.png')
    lo=Image.new('L',(c.shape[1],c.shape[0]),0)
    for P in (LOW[k] if LOW[k] and isinstance(LOW[k][0],list) else [LOW[k]] if LOW[k] else []): ImageDraw.Draw(lo).polygon(P,fill=255)
    lo.save(f'v2/low_{k}.png')
o=Image.new('RGB',(3120,565),(140,181,92)); x=0
for k in range(6): h=Image.open(f'v2/head_{k}.png'); o.paste(h,(x,0),h); x+=520
o.save('v2/heads.png')
