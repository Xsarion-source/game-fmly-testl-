# ходьба вбок из одобренного рисунка: вырезки + суставы из pose12.json
import os; R=os.path.dirname(os.path.abspath(__file__))+'/../../'; O=R+'tests/out/puppet/'; os.makedirs(O,exist_ok=True)
import cv2, numpy as np, json, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
from sway import Sway
W,H=900,1080; CX,GY=452,1010; K=555.
src=np.asarray(Image.open(R+'docs/sprite-guides/farmer_side.png').convert('RGB')).astype(float)
INK=np.array([75,32,20.]); BL=np.array([0x47,0x74,0xB2],float); BD=np.array([0x35,0x5C,0x94],float); RD=np.array([0xD8,0x4C,0x40],float)
bg=(src.min(2)>236); l,n=nd.label(bg); keep=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); out=np.isin(l,keep[keep>0]); out|=np.isin(l,[k+1 for k,v in enumerate(nd.sum(bg,l,range(1,n+1))) if v>40])
al=1-np.clip(nd.gaussian_filter(nd.binary_dilation(out,iterations=1).astype(float),.8),0,1)
edge=nd.binary_dilation(al<.5,iterations=4)&(src.sum(2)>330)&(al>0); src[edge]=INK
def poly(pts):
    m=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in pts],fill=255); return np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255
def over(dst,rgb,a):
    a=a[...,None]; dst[...,:3]=rgb*a+dst[...,:3]*(1-a); dst[...,3:]=a+dst[...,3:]*(1-a)
def warp(rgb,a,f,box,st=5):   # f: точки источника → точки кадра
    x0,y0,x1,y1=box; gx,gy=np.meshgrid(np.arange(x0,x1+st,st),np.arange(y0,y1+st,st)); s=np.stack([gx.ravel(),gy.ravel()],1).astype(float); d=f(s)
    lo=np.maximum(np.floor(d.min(0)).astype(int)-2,0); hi=np.minimum(np.ceil(d.max(0)).astype(int)+2,[W-1,H-1]); X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); q=LinearNDInterpolator(d,s)(X,Y); ok=~np.isnan(q[...,0]); q=np.nan_to_num(q)
    m=np.zeros((H,W)); c=np.zeros((H,W,3)); co=[q[...,1],q[...,0]]; aa=nd.map_coordinates(a,co,order=1)*ok; sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1)); m[sl]=aa
    for i in range(3): c[...,i][sl]=nd.map_coordinates(rgb[...,i],co,order=1)
    return c,m
rot=lambda p,c,deg:(p-c)@np.array([[np.cos(np.radians(deg)),np.sin(np.radians(deg))],[-np.sin(np.radians(deg)),np.cos(np.radians(deg))]])+c   # + по часовой на экране
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
# --- вырезки
sleeve=poly([(380,498),(372,512),(362,545),(358,592),(349,603),(349,640),(362,654),(380,661),(425,661),(441,654),(452,630),(451,612),(449,600),(455,565),(454,548),(446,520),(430,502),(405,493)])*al
fore=poly([(366,650),(369,662),(377,690),(383,722),(383,765),(392,790),(405,796),(428,802),(441,797),(452,794),(454,778),(452,768),(463,766),(463,745),(452,722),(438,713),(435,690),(434,650)])*al
farm=src.copy();
for y in range(618,664): farm[y]=src[664]
fore=np.maximum(fore,poly([(372,622),(372,666),(434,666),(434,622)])*al)
for y in range(618,664): fore[y,:]=np.where((np.arange(W)>371)&(np.arange(W)<434),1,0)
boot=poly([(378,896),(376,990),(384,1010),(420,1016),(450,1022),(500,1020),(527,1006),(526,985),(519,962),(500,950),(481,944),(480,912),(478,896)])*al; boot*=poly([(370,880),(480,880),(480,940),(500,949),(513,959),(521,972),(524,996),(521,1008),(480,1024),(370,1024)]); bsrc=src.copy(); bluish=nd.gaussian_filter((src[...,2]>src[...,0]+12).astype(float),.6); fore*=1-np.clip(bluish*1.6,0,1); sleeve*=1-np.clip(bluish*1.6,0,1); _y=np.mgrid[0:H,0:W][0]; _sk=nd.binary_dilation((src[...,1]>150)&(src[...,0]>215)&(_y>630),iterations=1)&(_y>630); sleeve=np.where(_sk,0,sleeve); _o=nd.distance_transform_edt(sleeve>.5)>6; _o=nd.distance_transform_edt(~_o)<=6; sleeve=np.where(_y>630,np.minimum(sleeve,nd.gaussian_filter(_o.astype(float),.7)),sleeve)
for y in range(860,914): bsrc[y]=src[915]; boot[y]=boot[916]
boot[914:918]=boot[918]
def plaid(src,bad,ofs):   # закрыть пиксели bad ровной клеткой: узор рубашки подобран по чистым местам вокруг
    red=(src[...,0]>185)&(src[...,0]-src[...,2]>60)&(src[...,1]<160); w=nd.binary_dilation(bad,iterations=2); ok=nd.binary_erosion(red,iterations=2)&~w&nd.binary_dilation(w,iterations=34)
    Y,X=np.where(ok); C=src[ok]; a,b=ofs; cx,cy=X.mean(),Y.mean(); k0=np.array(a,float)/np.dot(a,a); k1=np.array(b,float)/np.dot(b,b); st=max(1,len(X)//2500)
    def B(x,y,p,q):
        u=2*np.pi*((x-cx)*p[0]+(y-cy)*p[1]); v=2*np.pi*((x-cx)*q[0]+(y-cy)*q[1]); L=[np.ones_like(u),(x-cx)/50,(y-cy)/50]
        for n in(1,2,3): L+=[np.cos(n*u),np.sin(n*u),np.cos(n*v),np.sin(n*v)]
        return np.stack(L+[np.cos(u)*np.cos(v),np.cos(u)*np.sin(v),np.sin(u)*np.cos(v),np.sin(u)*np.sin(v)],-1)
    def err(p,q): M=B(X[::st].astype(float),Y[::st].astype(float),p,q); G=np.linalg.lstsq(M,C[::st],rcond=None); return ((M@G[0]-C[::st])**2).mean()
    best=(1e9,k0,k1); tr=lambda k,s,t:s*np.array([k[0]*np.cos(t)-k[1]*np.sin(t),k[0]*np.sin(t)+k[1]*np.cos(t)])
    for step in(1,.35,.12):
        _,p0,q0=best
        for s in np.linspace(-.16,.16,7)*step:
            for t in np.linspace(-.24,.24,7)*step:
                for i in(0,1):
                    p,q=(tr(p0,1+s,t),q0) if i==0 else (p0,tr(q0,1+s,t)); e=err(p,q)
                    if e<best[0]: best=(e,p,q)
        e=err(best[1],best[2])
    M=B(X.astype(float),Y.astype(float),best[1],best[2]); G=np.linalg.lstsq(M,C,rcond=None)[0]; yb,xb=np.where(nd.binary_dilation(w,iterations=3)); f=src.copy(); t=np.clip(nd.gaussian_filter(w.astype(float),1.2)*1.6,0,1); t[w]=1; g=np.clip(B(xb.astype(float),yb.astype(float),best[1],best[2])@G,[188,60,48],[255,132,112]); f[yb,xb]=src[yb,xb]*(1-t[yb,xb,None])+g*t[yb,xb,None]; print('клетка: остаток',round(best[0]**.5,1)); return f
# --- корпус без руки и ног: дыры закрыты цветами рисунка
body=src.copy(); ba=al.copy(); hole=np.maximum(nd.binary_dilation(sleeve>.3,iterations=3),nd.binary_dilation(fore>.3,iterations=3)); hole&=al>.5
yy,xx=np.mgrid[0:H,0:W]; back=np.interp(yy[:,0],[480,520,560,600,655,700,730,760,790],[392,378,373,371,366,361,358,362,372])[:,None]
armh=np.interp(yy[:,0],[500,560,600,640,652],[470,480,478,462,440])[:,None]
HM=[(356,588),(366,606),(376,627),(386,645),(398,656),(410,658),(428,656),(446,650),(560,650)]; blue=yy>np.interp(xx,*zip(*HM)); fill=np.where(blue[...,None],BD,RD); fill=np.where(((xx>=404)&(yy>655))[...,None],BL,fill); pl=np.roll(src,(75,56),(0,1)); pl=np.where(((pl.sum(2)<330)|(pl.min(2)>150)|(pl[...,2]>pl[...,0]))[...,None],RD,pl); sh_=hole&(yy<=652); dk=sh_&((src.sum(2)<330)|(src[...,2]>src[...,0]-40)); hole&=(yy>540)|((xx<back+1)&(yy>522)); fill=np.where(~blue[...,None],plaid(src,dk|(hole&(yy>652)&(yy<662)),((6,-32),(32,6))),fill)
for xs,ys in (([355,364,376,440,500],[670,672.5,675.5,678.5,681.5]),([355,364,372,440,500],[691.5,694,697,701.5,704.5])): fill=np.where((abs(yy-np.interp(xx,xs,ys))<2.1)[...,None],np.array([38,58,100.]),fill)
sb=(np.abs(body-BD).sum(2)<70)&(xx>430)&(xx<460)&(yy>640)&(yy<800); body[sb]=BL; body=np.where(hole[...,None],fill,body); ba=np.where(hole&(xx<back-9),0,ba); body=np.where((hole&(xx>=back-9)&(xx<back)&(yy>505))[...,None],INK,body); hq=np.asarray((lambda m:(ImageDraw.Draw(m).line([(x*2,y*2) for x,y in HM[:-1]],fill=255,width=14,joint='curve'),m.resize((W,H),Image.LANCZOS))[1])(Image.new('L',(W*2,H*2),0))).astype(float)[...,None]/255*hole[...,None]; body=body*(1-hq)+INK*hq
CUT=722; ba=np.where(yy>CUT,0,ba)
torsoin=nd.binary_erosion(np.asarray(poly([(356,690),(356,CUT+1),(546,CUT+1),(552,690)])>.5))
# --- штанина: внутренность ближней ноги из рисунка (без контура)
leg=poly([(371,745),(385,790),(389,830),(389,862),(383,884),(389,896),(415,903),(450,904),(478,898),(484,888),(482,868),(490,830),(500,790),(520,745)]); leg=np.where(yy>775,np.clip((nd.gaussian_filter(leg,5)-.5)*5+.5,0,1),leg); lsrc=src.copy(); lh=nd.binary_dilation(fore>.2,iterations=5)
lsrc=np.where((lh&(yy>700))[...,None],np.where((xx<406)[...,None],BD,BL),lsrc); lsrc=np.where(((yy<800)&(abs(xx-420)<1.8))[...,None],np.array([52,84,136.]),lsrc)
dark=(lsrc.sum(2)<235)&(leg>0); 
lsrc[(dark)&(xx<440)&(abs(xx-419)>6)]=BD; lsrc[(dark)&(xx>470)]=BL
ell=lambda cx,cy,rx,ry:((xx-cx)/rx)**2+((yy-cy)/ry)**2<1
def trouser(cv,hip,knee,ank,hemf,shade,dy):
    T=np.linspace(0,1,60)[:,None]; hem=knee+(ank-knee)*hemf; C=(1-T)**2*hip+2*T*(1-T)*(knee+(knee-(hip+hem)/2)*.0)+T**2*hem; D=np.gradient(C,axis=0); D/=np.linalg.norm(D,axis=1,keepdims=True); Nn=np.stack([D[:,1],-D[:,0]],1)
    y0,y1=752,905; cx=lambda y:np.interp(y,[745,790,830,870,905],[446,443,440,434,434]); C2=np.concatenate([C[:1]-D[:1]*np.linspace(40,2,12)[:,None],C,C[-1:]+D[-1:]*np.linspace(2,24,8)[:,None]]); L=np.linalg.norm(np.diff(C,axis=0),axis=1).sum(); sc=(y1-y0)/L; Y=np.concatenate([y0-np.linspace(40,2,12),y0+T[:,0]*(y1-y0),y1+np.linspace(2,24,8)]); D2=np.gradient(C2,axis=0); D2/=np.linalg.norm(D2,axis=1,keepdims=True); N2=np.stack([D2[:,1],-D2[:,0]],1)
    lo=np.maximum(C2.min(0).astype(int)-80,0); hi=np.minimum(C2.max(0).astype(int)+80,[W-1,H-1]); X,YY=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); q=np.stack([X.ravel(),YY.ravel()],1).astype(float); dd=((q[:,None]-C2[None])**2).sum(2); k=dd.argmin(1); v=q-C2[k]; sd=(v*N2[k]).sum(1); tl=(v*D2[k]).sum(1); yS=Y[k]+tl; xS=cx(yS)+sd; co=[yS.reshape(X.shape),xS.reshape(X.shape)]; m=np.zeros((H,W)); c=np.zeros((H,W,3)); sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1)); m[sl]=nd.map_coordinates(leg,co,order=1)
    for ch in range(3): c[...,ch][sl]=nd.map_coordinates(lsrc[...,ch],co,order=1)
    pv=ell(451,722+dy,90,58)&(yy>=700+dy) ; base=np.where((xx<404+(yy-700-dy)*.0)[...,None],BD,BL); U=np.maximum(m,nd.gaussian_filter(pv.astype(float),.7)); f=nd.distance_transform_edt(nd.distance_transform_edt(U<.5)<34)>=34; q=nd.gaussian_filter((f|(U>.5)).astype(float),7); U=np.where(yy<CUT+95+dy,np.clip((q-.5)*7+.5,0,1),U); U=np.where(yy<CUT+dy-1,0,U); d=nd.distance_transform_edt(U<.5); ring=np.clip(7.5-d,0,1)*(yy>CUT+dy-1); rgb=np.where((m>.5)[...,None],c,base); 
    over(cv,np.broadcast_to(INK*shade,(H,W,3)),ring); over(cv,rgb*shade,U)
    return hem
def frame(fr,ph,near=1):
    cv=np.zeros((H,W,4)); dy=-(fr['h']-.443)*K; sh=lambda p:np.array([CX-6+p[-1]*K,GY-p[1]*K])
    far=1-near; res=[]
    def arm(i,shade,part):
        a=fr['arms'][i]['a']; e=fr['arms'][i]['e']; ua=-a*.62; fa=ua-(e-20)*(1.15 if i==far else .75)-4-(16*float(ss((a-4)/14)) if i==far else 0); S=np.array([410.,528.]); E=np.array([408.,640.]); E2=rot(E[None],S,ua)[0]
        if part=='fore':
            c,m=warp(farm,fore,lambda p:rot(p,E,fa)+(E2-E),(360,616,470,808)); t=sw.arm(i,S)*(.4 if i==far else 1); m=shift(m,dy+t[1],t[0])
            if i==far:
                B=(shift(wa,dy)>.5); ed=np.where(B.any(1),W-1-B[:,::-1].argmax(1),0); lr=np.where(ed>0)[0].max(); ed[lr:]=ed[lr-6]; v=(m>.4)&(xx>ed[:,None])&(xx>470)
                if v.sum()<1100: m[xx>470]=0   # одни кончики пальцев из-за живота не показываем
            over(cv,shift(c*shade,dy+t[1],t[0]),m)
        else:
            c,m=warp(src,sleeve,lambda p:(p+np.stack(sw.f(p[:,0],p[:,1]),1))*(1-ss((p[:,1:]-500)/70))+(rot(p,S,ua)+sw.arm(i,S)*(.4 if i==far else 1))*ss((p[:,1:]-500)/70),(344,488,460,666)); over(cv,shift(c*shade,dy),shift(m,dy))
    def shift(a,d,x=0): return nd.shift(a,(d,x)+(0,)*(a.ndim-2),order=1)
    sw=Sway(fr,ph,90,452,CUT); wb,wa=sw.warp(body,ba)
    def leg_(i,shade,up):
        L=[sh(p)-np.array([0,up]) for p in fr['L'][i*4:i*4+4]]; ft=fr['legs'][i]['ft']; sn=ft+np.clip(fr['legs'][i]['th']-fr['legs'][i]['kn']-ft,-24,24); A=np.array([428.,GY-.068*K]); an=L[3]
        w=lambda p:ss((948-p[:,1:])/45); c,m=warp(bsrc,boot,lambda p:(rot(p,A,-ft)*(1-w(p))+rot(p,A,-sn)*w(p))+(an-A),(370,862,532,1026)); over(cv,c*shade,m); trouser(cv,L[0],L[1],an,.40,shade,dy-up)
    arm(far,.90,'fore'); arm(far,.90,'sleeve'); leg_(far,.86,20); leg_(near,1.,0)
    over(cv,shift(wb,dy),shift(wa,dy)); arm(near,1.,'fore'); arm(near,1.,'sleeve'); return cv
if __name__=='__main__':
    n=int(sys.argv[1]); D=json.load(open(O+'pose3d.json'))['f']; idx=[int(k) for k in sys.argv[2].split(',')]
    for i in idx: Image.fromarray(np.clip(np.dstack([(lambda c:c[...,:3])(q:=frame(D[i],i/n)),q[...,3]*255]),0,255).astype('uint8')).save(O+f's{n}_{i:02d}.png')
