# головы помощника с листа docs/sprites/helper_<кто>_turn.webp + шапка с листов guest_hats1/2 → v2/head_<k>.png, v2/low_<k>.png (рамки — как у мальчика). HAT=0 — без шапки, HAT=winter — вязаная
import json, os, numpy as np, cv2; from PIL import Image, ImageDraw; from scipy import ndimage as nd
R='/home/user/game-fmly-testl-/'; WHO=os.environ['WHO']; Q=json.load(open(R+'tools/meshy/helper/who.json'))[WHO]; HAT=os.environ.get('HAT','1'); H=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
T=np.asarray(Image.open(R+f'docs/sprites/helper_{WHO}_turn.webp').convert('RGB')).astype(np.float32); B=[(22,548),(550,1056),(1052,1546),(1541,2034),(2044,2550)]; Y0=70; INK=np.array([74,36,22.])
CHIN=[416,416,430,412,404]; LOW=[None,None,[(212,384),(222,360),(276,404),(292,408),(292,440),(200,440)],[(196,403),(228,392),(262,388),(296,392),(299,408),(299,440),(196,440)],[(195,388),(320,388),(320,440),(195,440)]]
SK=[(285,329),(808,329),(1291,329),(1790,329),(2296,329)]; SKK=1.05; LIFT=Q.get('lift',18)   # середина головы на листе и её размер к болванке (guest_sheet.py, skull)
hat=None if HAT=='0' else (['guest_hats2',0,Q['hat'][2],Q['hat'][3]] if HAT=='winter' else Q['hat'])
shirt=np.median(T[560:600,130:170].reshape(-1,3),0); hue=lambda c:c-c.mean(-1,keepdims=True); hs=hue(shirt)/max(np.linalg.norm(hue(shirt)),1)   # цвет рубашки — чтобы воротник не попал в голову
def hatlayer(k,shape,x0):   # шапка, перекрашенная и поставленная на голову k в координатах вырезки
    f,row,c1,c2=hat; I=np.asarray(Image.open(R+f'docs/sprites/{f}.webp').convert('RGB')).astype(np.float32); cx,cy=200+400*k,225+375*row; p=I[max(cy-200,0):cy+185,max(cx-200,0):cx+200]; oy,ox=max(cy-200,0),max(cx-200,0)
    z=SKK*1.13/(1.12*.625); p=cv2.warpAffine(p,np.array([[z,0,SK[k][0]-x0-z*(cx-ox)],[0,z,SK[k][1]-LIFT-Y0-z*(cy-oy)]],np.float32),(shape[1],shape[0]),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)).clip(0,255)
    L=p@np.array([.3,.59,.11],np.float32); gr=(p[...,1]-p[...,0]>22)&(p[...,1]-p[...,2]>8); vi=(p[...,2]-p[...,1]>16)&(p[...,2]>p[...,0]-12); m=nd.binary_opening(gr|vi,iterations=2)|vi; l,n=nd.label(nd.binary_dilation(m,iterations=8)); a=nd.sum(m,l,range(1,n+1)); m&=l==1+int(np.argmax(a)); D=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r
    m=nd.binary_fill_holes(nd.binary_closing(np.pad(m,20),D(9)))[20:-20,20:-20]; m=nd.gaussian_filter(nd.binary_dilation(m,D(5)).astype(np.float32),2.2)>.5   # силуэт шапки с обводкой, сглажен
    out=p.copy()
    for q,base,new in((gr,'3FA66B',c1),(vi,'8A63B8',c2)): f_=np.clip(p/H(base),0,1.25).mean(2,keepdims=True); out=np.where(q[...,None],H(new)*f_,out)
    dk=(~gr&~vi&m); out=np.where(dk[...,None],np.where((L<125)[...,None],INK,out),out); d=nd.distance_transform_edt(m); e_=np.clip(6.2-d,0,1)[...,None]; out=out*(1-e_)+INK*e_
    return out.clip(0,255),np.clip((nd.gaussian_filter(m.astype(np.float32),1)-.5)*1.6+.5,0,1)
for k,(a,b) in enumerate(B):
    x0=a-6 if k else a; c=T[Y0:Y0+520,x0:b+6 if k else b+6]; L=c@[.3,.59,.11]; bgc=c.min(2)>228; l,n=nd.label(bgc); e=np.unique(np.r_[l[0],l[:,0],l[:,-1]]); bg=np.isin(l,e[e>0])
    ni=(L>42)&~bg&~((c[...,0]<105)&(c[...,0]-c[...,2]>30)&(L<64)&(c[...,1]<48)); l,n=nd.label(ni); s=nd.find_objects(l); ar=nd.sum(ni,l,range(1,n+1)); keep=[i+1 for i in range(n) if ar[i]>25 and s[i][0].stop<=CHIN[k]+4]; big=[i for i in range(n) if ar[i]>900]; print(k,c.shape,[(int(ar[i]),s[i][0].start,s[i][0].stop,s[i][1].start,s[i][1].stop,i+1 in keep) for i in big])
    reg=np.isin(l,keep); ink=(L<=110)&~bg; m=reg|(nd.binary_dilation(reg,iterations=9)&ink); m=nd.binary_closing(m,iterations=3)&~bg; m=nd.binary_fill_holes(m)&~bg
    h=hue(c); sh=((h@hs)>.55*np.linalg.norm(hue(shirt)))&(np.abs(h-(h@hs)[...,None]*hs).max(2)<30); sh[:380]=0; m&=~sh
    if k<2: m[414:]=0
    if k==2: m[412:,274:]=0
    l,n=nd.label(m); m=np.isin(l,1+np.where(nd.sum(m,l,range(1,n+1))>400)[0]); al=np.where(m,1.,0.); near=nd.binary_dilation(m,iterations=2)&~m; al=np.where(near&(L<235),np.clip((250-L)/200,0,1),al); al=np.where(near&~nd.binary_dilation(bg,iterations=3),nd.gaussian_filter(m.astype(float),.8),al)
    col=np.where((al<1)[...,None]|(nd.binary_dilation(bg,iterations=2))[...,None],INK,c)
    if k==1 and Q.get('head1',1)!=1:   # вторая фигура у Gemini с головой чуть меньше — подтянуть, иначе при повороте голова «дышит»
        z=Q['head1']; ax,ay=SK[1][0]+8-x0,412; M=np.array([[z,0,ax-z*ax],[0,z,ay-z*ay]],np.float32); pm=np.dstack([col*al[...,None],al]).astype(np.float32); pm=cv2.warpAffine(pm,M,(c.shape[1],c.shape[0]),flags=cv2.INTER_CUBIC); al=pm[...,3].clip(0,1); col=pm[...,:3]/np.maximum(al,1e-3)[...,None]
    if hat:
        hc,ha=hatlayer(k,c.shape,x0); hm=ha>.5; ys=np.arange(hm.shape[0])[:,None]; cols=np.where(hm.any(0))[0]; bot=np.where(hm.any(0),hm.shape[0]-1-hm[::-1].argmax(0),0); bot[:cols[0]+6]=bot[cols[0]+6]; bot[cols[-1]-5:]=bot[cols[-1]-6]
        xs=np.arange(hm.shape[1])[None]; side=(xs<cols[0]+3)|((xs>cols[-1]-3)&(k in(0,4))); cut=((ys<bot[None]-2)|(side&(ys<bot[None]+(9 if k in(0,4) else 18))))&~hm; new=al.copy(); new[cut]=0; edge=(new>.5)&nd.binary_dilation(cut&(al>.5),iterations=5); col=np.where(edge[...,None],INK,col); al=new*(1-ha)+ha; col=col*(1-ha[...,None])+hc*ha[...,None]
    Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype('uint8')).save(f'v2/head_{k}.png')
    lo=Image.new('L',(c.shape[1],c.shape[0]),0)
    if LOW[k]: ImageDraw.Draw(lo).polygon(LOW[k],fill=255)
    lo.save(f'v2/low_{k}.png')
o=Image.new('RGB',(2600,520),(140,181,92)); x=0
for k in range(5): h=Image.open(f'v2/head_{k}.png'); o.paste(h,(x,0),h); x+=520
o.save(f'v2/heads{HAT}.png')
