# ходьба лицом, вполоборота, вполоборота спиной, спиной — из одобренного листа. python3 view.py <ракурс> <кадры>
import os; R=os.path.dirname(os.path.abspath(__file__))+'/../../'; O=R+'tests/out/puppet/'; os.makedirs(O,exist_ok=True)
import numpy as np, json, sys, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
from sway import Sway
W,H,K=900,1080,555.; PHI=np.radians(14); SP,CP=np.sin(PHI),np.cos(PHI)
h=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float); INK,BL,BD,RD,SK,SOLE=h('4B2014'),h('4774B2'),h('355C94'),h('D84C40'),h('F6B08C'),h('6F4329')
LW=7   # толщина контура в рисунке
yy,xx=np.mgrid[0:H,0:W]; ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
mir=lambda pts,s:[(s-x,y) for x,y in pts]
def poly(pts):
    m=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in pts],fill=255); return np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255
def lines(pts,w):
    m=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(m).line([(x*2,y*2) for x,y in pts],fill=255,width=w*2,joint='curve'); return np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255
def over(d,rgb,a): a=a[...,None]; d[...,:3]=rgb*a+d[...,:3]*(1-a); d[...,3:]=a+d[...,3:]*(1-a)
def shift(a,dx,dy): return nd.shift(a,(dy,dx)+(0,)*(a.ndim-2),order=1)
def warp(rgb,a,f,box,st=5):
    x0,y0,x1,y1=box; gx,gy=np.meshgrid(np.arange(x0,x1+st,st),np.arange(y0,y1+st,st)); s=np.stack([gx.ravel(),gy.ravel()],1).astype(float); d=f(s)
    lo=np.maximum(np.floor(d.min(0)).astype(int)-2,0); hi=np.minimum(np.ceil(d.max(0)).astype(int)+2,[W-1,H-1]); X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); q=LinearNDInterpolator(d,s)(X,Y); ok=~np.isnan(q[...,0]); q=np.nan_to_num(q)
    m=np.zeros((H,W)); c=np.zeros((H,W,3)); co=[q[...,1],q[...,0]]; sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1)); m[sl]=nd.map_coordinates(a,co,order=1)*ok
    for i in range(3): c[...,i][sl]=nd.map_coordinates(rgb[...,i],co,order=1)
    return c,m
rot=lambda p,c,deg:(p-c)@np.array([[np.cos(np.radians(deg)),np.sin(np.radians(deg))],[-np.sin(np.radians(deg)),np.cos(np.radians(deg))]])+c
SL0=[(364,478),(330,490),(303,518),(287,555),(284,574),(273,588),(266,622),(278,642),(305,655),(345,657),(351,640),(354,615),(358,560),(360,540),(364,520)]; FA0=[(279,634),(275,660),(271,700),(260,740),(260,768),(278,790),(298,797),(309,784),(311,770),(329,768),(329,735),(320,712),(328,680),(337,652),(337,634)]
LG0=[(342,745),(341,800),(341,855),(336,880),(345,897),(385,904),(425,896),(431,880),(427,868),(434,820),(441,792),(441,745)]; BT0=[(337,890),(337,940),(318,952),(304,975),(302,1000),(320,1014),(350,1020),(396,1014),(406,1004),(420,998),(427,985),(425,960),(428,890)]
LG180=[(345,745),(344,800),(342,858),(338,880),(347,898),(385,905),(425,898),(432,880),(428,868),(436,815),(441,793),(441,745)]; BT180=[(337,890),(337,938),(322,945),(314,965),(314,985),(326,998),(345,1002),(360,1014),(390,1020),(420,1012),(428,998),(424,960),(430,890)]
BF=dict(img='f45',bt=[(327,890),(327,940),(314,965),(314,1000),(325,1014),(365,1021),(405,1014),(418,1000),(414,955),(421,890)],an=(370,965),row=912)
BB=dict(img='f180',half=(384,430),bt=[(338,890),(338,1022),(430,1022),(430,890)],an=(384,965),row=917)
V={
 'f0':dict(yaw=0,gy=1003,cut=770,L=([535,555,600,640,660,700,775],[352,350,346,341,338,335,333]),Rm=896,
   arms=[dict(i=1,sl=SL0,fa=FA0,S=(318,520),E=(308,635),Wr=(298,712),k=.27),dict(i=0,sl=mir(SL0,896),fa=mir(FA0,896),S=(578,520),E=(588,635),Wr=(598,712),k=-.27)],
   legs=[dict(i=1,st=LG0,b=BF,sx=0),dict(i=0,st=mir(LG0,897),b=BF,flip=1,sx=0)]),
 'f180':dict(yaw=180,gy=1003,cut=775,L=([535,555,600,640,660,700,775],[352,349,347,342,339,336,333]),Rm=899,
   arms=[dict(i=0,sl=SL0,fa=FA0,S=(318,520),E=(308,635),Wr=(298,712),k=.27),dict(i=1,sl=mir(SL0,898),fa=mir(FA0,898),S=(580,520),E=(590,635),Wr=(600,712),k=-.27)],
   legs=[dict(i=0,st=LG180,b=BB,sx=0),dict(i=1,st=mir(LG180,899),b=BB,flip=1,sx=0)]),
 'f45':dict(yaw=45,gy=1000,cut=770,under='L',L=([535,563,600,655,700,775],[374,368,358,345,339,334]),R=([535,560,600,650,700,775],[540,548,554,558,559,559]),
   arms=[dict(i=0,far=1,img='f0',sl=mir(SL0,896),fa=mir(FA0,896),S0=(578,520),E0=(588,635),W0=(598,712),S=(553,520),E=(572,636),Wr=(587,712),k=-.27),
     dict(i=1,sl=[(360,480),(325,496),(301,522),(286,556),(282,574),(270,588),(265,620),(276,641),(305,655),(338,656),(347,645),(357,625),(355,612),(362,595),(377,565),(378,548),(368,520),(362,495)],fa=[(276,634),(273,665),(271,700),(259,740),(259,768),(275,788),(300,799),(317,792),(318,769),(336,768),(336,735),(324,712),(332,680),(339,652),(339,634)],S=(325,520),E=(306,636),Wr=(296,712),k=.25)],
   legs=[dict(i=0,far=1,st=[(462,745),(462,790),(464,840),(465,865),(461,880),(470,893),(505,899),(540,892),(550,878),(545,858),(551,790),(552,745)],sx=16),dict(i=1,st=[(346,745),(340,800),(336,855),(329,878),(338,893),(380,902),(415,896),(424,880),(422,868),(434,820),(447,785),(447,745)],sx=-14)],
   boot=dict(bt=[(460,890),(460,988),(478,999),(496,998),(520,1006),(550,1009),(585,1003),(592,980),(588,948),(565,932),(550,930),(549,890)],an=(502,957),row=908,F=(.88,.113))),
 'f135':dict(yaw=135,gy=1000,cut=770,L=([535,555,600,640,700,775],[351,350,347,347,343,342]),R=([535,600,655,695,720,775],[535,543,549,559,562,562]),under='R',hem=[(490,606),(503,630),(520,645),(536,653),(556,657)],
   arms=[dict(i=0,far=1,img='f180',sl=SL0,fa=FA0,S0=(318,520),E0=(308,635),W0=(298,712),S=(333,520),E=(324,636),Wr=(322,712),k=.27),
     dict(i=1,sl=[(528,484),(552,496),(574,523),(588,553),(594,577),(605,582),(607,600),(613,620),(607,637),(580,653),(550,664),(535,660),(526,647),(525,630),(512,620),(512,605),(519,597),(510,572),(502,558),(502,540),(512,515),(522,495)],fa=[(604,634),(614,680),(621,706),(634,740),(632,767),(618,788),(592,800),(572,788),(572,768),(578,755),(567,735),(567,718),(555,692),(547,672),(545,634)],S=(553,522),E=(574,640),Wr=(594,712),k=-.27)],
   legs=[dict(i=0,far=1,st=[(352,745),(352,800),(351,850),(343,872),(350,888),(385,897),(425,891),(431,878),(430,862),(438,800),(441,790),(441,745)],sx=-14),dict(i=1,st=[(451,745),(451,800),(459,860),(455,885),(465,898),(500,906),(540,898),(551,884),(548,866),(553,800),(555,745)],sx=16)],
   boot=dict(bt=[(457,896),(457,1000),(475,1015),(500,1020),(528,1015),(532,1007),(560,1005),(592,994),(595,965),(580,940),(554,933),(552,896)],an=(500,966),row=917,F=(.9,-.10)))}
_L={}
def load(k):
    if k not in _L:
        src=np.asarray(Image.open(O+k+'.png').convert('RGB')).astype(float); bg=src.min(2)>236; l,n=nd.label(bg); e=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); out=np.isin(l,e[e>0])|np.isin(l,[i+1 for i,v in enumerate(nd.sum(bg,l,range(1,n+1))) if v>40])
        al=1-np.clip(nd.gaussian_filter(nd.binary_dilation(out).astype(float),.8),0,1); src[nd.binary_dilation(al<.5,iterations=4)&(src.sum(2)>330)&(al>0)]=INK; _L[k]=(src,al)
    return _L[k][0].copy(),_L[k][1].copy()
def bluish(a): return np.clip(nd.gaussian_filter((a[...,2]>a[...,0]+12).astype(float),.6)*1.6,0,1)
def soft(U,z,rr=24,g=5):   # убрать углы силуэта в зоне z: закрыть впадины радиусом rr и сгладить
    f=nd.distance_transform_edt(nd.distance_transform_edt(U<.5)<rr)>=rr; q=nd.gaussian_filter((f|(U>.5)).astype(float),g); return np.where(z,np.clip((q-.5)*6+.5,0,1),U)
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
An_y=lambda T:T[:,1].max()+4
class View:
    def __init__(s,k):
        s.k=k; c=s.c=V[k]; src,al=s.src,s.al=load(k); th=np.radians(c['yaw']); s.C,s.S=np.cos(th),np.sin(th)
        row=lambda a:np.interp(yy[:,0],*a)[:,None]; Lb=row(c['L']); Rb=row(c['R']) if 'R' in c else c['Rm']-Lb; s.arms=[]
        body=src.copy(); ba=al*np.where(yy<535,1,np.clip(xx-Lb+1,0,1)*np.clip(Rb-xx+1,0,1))
        for a in c['arms']:
            sr,sa=load(a.get('img',k)); bl=bluish(sr); sl=poly(a['sl'])*sa*(1-bl); fa=poly(a['fa'])*sa*(1-bl); fs=sr.copy(); r=666; fa[:610]=0; a={**dict(S0=a['S'],E0=a['E'],W0=a['Wr']),**a}
            for y in range(610,r): o=int(round((r-y)*a.get('k',0))); fs[y]=np.roll(sr[r],o,0); fa[y]=np.roll(fa[r],o)
            keep=lambda z:z*nd.binary_dilation((lambda l,n:l==1+int(np.argmax(nd.sum(z,l,range(1,n+1)))))(*nd.label(z>.3)),iterations=2); fa=keep(fa); sl=np.where(nd.binary_dilation((sr[...,1]>150)&(sr[...,0]>215)&(yy>622),iterations=1)&(yy>622),0,sl); sl=keep(sl); ss_=sr; o=nd.distance_transform_edt(sl>.5)>8; o=nd.distance_transform_edt(~o)<=8; sl=np.where(yy>628,np.minimum(sl,nd.gaussian_filter(o.astype(float),.7)),sl); fa=np.where((fa>.5)&(yy<690),1,fa)
            s.arms.append(dict(a,slm=sl,fam=fa,fs=fs,ss=ss_))
            if c.get('under') and not a.get('far'):
                ho=(nd.binary_dilation(sl>.3,iterations=8)|nd.binary_dilation(fa>.3,iterations=3))&(yy>535); sh=(yy<=652)&ho; dk=((src.sum(2)<330)|(src[...,2]>src[...,0]-40))&sh; fl=plaid(src,dk|(ho&~sh),((8,22),(22,-8)) if c['under']=='R' else ((-8,22),(22,8))); lo_=yy>(np.interp(xx,*zip(*c['hem'])) if 'hem' in c else 652); f=np.where(lo_[...,None],BD,fl)
                if 'hem' in c: q=lines(c['hem'],7)[...,None]; f=f*(1-q)+INK*q; ho=ho|((q[...,0]>.3)&(xx>524)&(xx<Rb))
                q=(np.clip(xx-Rb+7.5,0,1) if c['under']=='R' else np.clip(Lb+7.5-xx,0,1)*np.clip((yy-566)/10,0,1))[...,None]; f=f*(1-q)+INK*q; body=np.where(ho[...,None],f,body); ba=np.where(ho,np.clip(Rb-xx+1,0,1)*np.clip(xx-Lb+1,0,1),ba)
        for y in range(562,c['cut']+1):
            on=np.where(ba[y]>.05)[0]; dk=body[y].sum(1)<270
            for ed,st in ((on.max(),-1),(on.min(),1)):
                if (c.get('under')=='L' and st>0) or (c.get('under')=='R' and st<0): continue
                j=next((j for j in range(10) if dk[ed+st*j]),None)
                if j is None and y<600: continue
                if j is None: body[y,min(ed,ed+st*6):max(ed,ed+st*6)+1]=INK
                elif j: ba[y,min(ed,ed+st*(j-1)):max(ed,ed+st*(j-1))+1]=0; body[y,min(ed,ed+st*(j-1)):max(ed,ed+st*(j-1))+1]=INK
        s.body=body; s.ba=np.where(yy>c['cut'],0,ba); s.inn=(body[...,2]>body[...,0]+12)&(s.ba>.5)&(yy>c['cut']-40); s.legs=[]
        for g in c['legs']:
            b=c.get('boot') or g['b']; bs,bl=load(b.get('img',k)); bm=poly(b['bt'])*bl; r=b['row']
            if 'half' in b:
                x0,x1=b['half']; q=bs[...,0]; bs[(bs.sum(2)>330)&(bs.sum(2)<372)&(xx>x0)&(xx<x1)&(yy<985)]=h('A36A3F'); w=x1-x0; bs[:,x0-w+1:x0+1]=bs[:,x0:x1][:,::-1]; bm[:,x0-w+1:x0+1]=bm[:,x0:x1][:,::-1]; bm[:,:x0-w+1]=0
            if g.get('flip'): bs=bs[:,::-1].copy(); bm=bm[:,::-1].copy(); b=dict(b,bt=mir(b['bt'],W-1),an=(W-1-b['an'][0],b['an'][1]))
            q=np.where((bm[r]>.5)&(bs[r].sum(1)<600))[0]; a0,b0=q.min(),q.max(); rw=bs[r].copy(); rw[:a0+7]=INK; rw[b0-6:]=INK; md=rw[a0+7:b0-6]; md[md.sum(1)<230]=h('9A6239'); md[md.sum(1)>420]=h('A36A3F'); rm=((np.arange(W)>=a0)&(np.arange(W)<=b0)).astype(float)
            for y in range(790,r+1): bs[y]=rw; bm[y]=rm
            if 'F' in b: bm[:r-8]=0
            t0=r+4; q=np.where(bm[t0]>.5)[0]; a0,b0=q.min(),q.max(); mm=(bm>.5)&(yy>=t0); rr=30; rd=(yy<t0+rr)&(((xx<a0+rr)&(np.hypot(xx-a0-rr,yy-t0-rr)>rr))|((xx>b0-rr)&(np.hypot(xx-b0+rr,yy-t0-rr)>rr))); mm&=~rd; ins=nd.distance_transform_edt(np.pad(mm,1))[1:-1,1:-1]; tp=mm&(ins<7)&(yy<t0+rr+14); bc=np.where(tp[...,None],INK,bs); cap=np.minimum(bm,nd.gaussian_filter(mm.astype(float),.7))
            st=np.clip((nd.gaussian_filter(poly(g['st']),5)-.5)*5+.5,0,1); st[:760]=poly(g['st'])[:760]; ls=src.copy(); X=[]; Y=np.arange(745,906,8)
            for y in Y: q=np.where(st[min(y,890)]>.5)[0]; X.append((q.min()+q.max())/2)
            ink=(ls.sum(2)<235)&(yy<798)&(st>0); ls[ink]=BL; s.legs.append(dict(g,b=b,bs=bs,bm=bm,bc=bc,cap=cap,stm=st,ls=ls,cx=(Y,X)))
    def proj(s,p,gy): return np.array([450+K*(p[0]*s.C+p[2]*s.S),gy-p[1]*K+K*SP*(p[2]*s.C-p[0]*s.S)])
    def trouser(s,cv,g,Hp,Kp,E,dx,dy,cut):
        T=np.linspace(0,1,60)[:,None]; P1=Hp+np.array([0,min(30,(E[1]-Hp[1])*.35)]); C=(1-T)**3*Hp+3*T*(1-T)**2*P1+3*T**2*(1-T)*Kp+T**3*E; D=np.gradient(C,axis=0); D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-6; y0,y1=cut,905; a,b=np.linspace(40,2,12),np.linspace(2,24,8)
        C2=np.concatenate([C[:1]-D[:1]*a[:,None],C,C[-1:]+D[-1:]*b[:,None]]); Y=np.concatenate([y0-a,y0+T[:,0]*(y1-y0),y1+b]); D2=np.gradient(C2,axis=0); D2/=np.linalg.norm(D2,axis=1,keepdims=True)+1e-6; N2=np.stack([D2[:,1],-D2[:,0]],1)
        lo=np.maximum(C2.min(0).astype(int)-85,0); hi=np.minimum(C2.max(0).astype(int)+85,[W-1,H-1]); X,Q=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); q=np.stack([X.ravel(),Q.ravel()],1).astype(float); k=((q[:,None]-C2[None])**2).sum(2).argmin(1); v=q-C2[k]; sd=(v*N2[k]).sum(1); tl=(v*D2[k]).sum(1); yS=Y[k]+tl; xS=np.interp(yS,*g['cx'])+sd; co=[yS.reshape(X.shape),xS.reshape(X.shape)]
        m=np.zeros((H,W)); c=np.zeros((H,W,3)); sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1)); m[sl]=nd.map_coordinates(g['stm'],co,order=1)
        for ch in range(3): c[...,ch][sl]=nd.map_coordinates(g['ls'][...,ch],co,order=1)
        xs=[p[0] for p in g['st'] if p[1]==745]; pt=shift((s.inn&(xx>min(xs)-6)&(xx<max(xs)+6)).astype(float),dx,dy); pt=np.maximum(pt,np.where((yy>=cut+dy-3)&(((xx-dx-sum(xs)/2)/((max(xs)-min(xs))/2))**2+((yy-cut-dy)/16)**2<1),1,0))
        U=np.maximum(m,pt); f=nd.distance_transform_edt(nd.distance_transform_edt(U<.5)<12)>12; U=np.maximum(U,nd.gaussian_filter((f&(yy<cut+35+dy)).astype(float),1.)); c=np.where((m>.5)[...,None],c,BL); U=soft(U,yy<cut+75+dy); U=np.where(yy<cut+dy-1,0,U); d=nd.distance_transform_edt(U<.5); ring=np.clip(LW+.5-d,0,1)*(yy>cut+dy-1); sh=g.get('shade',1)
        over(cv,np.broadcast_to(INK,(H,W,3)),ring); over(cv,np.where((c.sum(2)>235)[...,None],c*sh,c),U)
    def boot(s,cv,g,an,ft,sn,capd,hm=None):
        b=g['b']; A=np.array(b['an'],float); r=np.radians(ft); cs,sn_=np.cos(r),np.sin(r); src,m0=(g['bc'],g['cap']) if capd else (g['bs'],g['bm']); box=(min(p[0] for p in b['bt'])-6,b['row']-(16 if capd else 14 if 'F' in b else 50),max(p[0] for p in b['bt'])+6,1024)
        if 'F' in b:
            F=b['F']
            def rt(p,a):
                a=np.radians(a); d=p-A; al=d[:,0]/F[0]; be=al*F[1]-d[:,1]; a2=al*np.cos(a)-be*np.sin(a); b2=be*np.cos(a)+al*np.sin(a); return np.stack([a2*F[0],a2*F[1]-b2],1)+an
            w=lambda p:ss((A[1]-8-p[:,1:])/70)*(0 if capd else 1); pl=lambda p:rt(p,ft)*(1-w(p))+rt(p,sn)*w(p); r0=b['row']-4; q=np.where(g['bm'][r0]>.5)[0]
            if hm is not None:   # голенище — ровная полоса от верха ботинка к срезу штанины: ботинок всегда соединён с ногой
                fr_=np.linspace(0,1,25); T0=pl(np.stack([q[0]+3+(q[-1]-q[0]-6)*fr_,np.full(25,r0+2.)],1)); u=hm[0]-hm[1]; u=u/(np.hypot(*u)+1e-6); T1=hm[0]-u*4+(T0-T0.mean(0))*(1-.36*float(ss((-hm[3]-42)/25))); im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); d=ImageDraw.Draw(im); col=[tuple(int(v) for v in np.median(g['bs'][r0,int(q[0]+(q[-1]-q[0])*min(max(f,.14),.86))-1:int(q[0]+(q[-1]-q[0])*min(max(f,.14),.86))+2],0))+(255,) for f in fr_]
                for z in range(24): d.polygon([tuple(v*2) for v in (T0[z],T0[z+1],T1[z+1],T1[z])],fill=col[z],outline=col[z])
                im=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(float)
            c,m=warp(src,m0,pl,box)
            if hm is not None:
                P=im[...,3]/255; c=np.where((m>.5)[...,None],c,im[...,:3]); m=np.maximum(m,P); D=nd.distance_transform_edt; Z=nd.binary_dilation(P>.5,iterations=16); U2=nd.binary_dilation(hm[2]>.2,iterations=3); o=(m>.5)|U2; f=D(o)>15; f=D(~f)<=15; f=D(D(~f)<24)>=24; f=np.clip((nd.gaussian_filter(f.astype(float),4)-.5)*5+.5,0,1); c=np.where((Z&(m<.5)&(f>0))[...,None],np.array(col[12][:3],float),c); m=np.where(Z&~U2,f,m); m=np.where(Z&U2,1,m); o=(m>.5)|U2; dk=Z&(c.sum(2)<230)&(D(o)>LW+1)&(D(o)<20)&(yy<An_y(T0)); c=np.where(dk[...,None],np.array(col[12][:3],float),c); q=np.clip(LW+.5-nd.distance_transform_edt(o),0,1)*Z; c=c*(1-q[...,None])+INK*q[...,None]
            over(cv,c,m); return
        sg=1 if s.C>0 else -1; ys=[840,900,930,950,970,985,998,1024]; zs=[0,0,6,22,50,72,83,80] if sg>0 else [-14,-18,-24,-30,-38,-42,-42,-42]
        def yn(y,a=ft):
            a=np.radians(a); Z=np.interp(y,ys,zs); Y=(sg*Z*SP-(y-A[1]))/CP; Y2=Y*np.cos(a)+Z*np.sin(a); Z2=Z*np.cos(a)-Y*np.sin(a); return -Y2*CP+sg*Z2*SP
        o=lambda Y,Z:-(Y*cs+Z*sn_)*CP+sg*(Z*cs-Y*sn_)*SP; near=yn(np.array([1013.]))[0]; far=o(-34,-42 if sg>0 else 78)
        c,m=warp(src,m0,lambda p:np.stack([p[:,0]-A[0]+an[0],an[1]+yn(p[:,1])],1),box,4); hi=m>.5
        if sg<0 and far-near>6:
            yb=np.where(hi.any(1))[0].max(); q=np.where(hi[yb-14])[0]; a0,b0=q.min()+1,q.max()-1; bo=an[1]+far; so=nd.gaussian_filter(poly([(a0,yb-26),(b0,yb-26),(b0+1,bo-4),((a0+b0)/2,bo+3),(a0-1,bo-4)]),6)>.5; so&=~hi; c=np.where(so[...,None],SOLE,c); m=np.maximum(m,nd.gaussian_filter(so.astype(float),.6)); m=np.where(hi|so,1,m*(m>.3))
        e=nd.distance_transform_edt(m>.5)>13; m=np.where(yy>an[1]-10,(nd.distance_transform_edt(~e)<=13).astype(float),m) if e.any() else m; ins=nd.distance_transform_edt(m>.5); q=np.clip(LW+.5-ins,0,1)*(yy>an[1]-20)*(m>0); c=c*(1-q[...,None])+INK*q[...,None]; over(cv,c,nd.gaussian_filter((m>.5).astype(float),.6))
    def frame(s,fr,ph):
        c=s.c; cv=np.zeros((H,W,4)); dy=-(fr['h']-.443)*K; dx=5*s.C*np.sin(ph*2*np.pi); cut=c['cut']; sw=Sway(fr,ph,c['yaw'],450,cut); wb,wa=sw.warp(s.body,s.ba)
        def arm(a,part):
            q=fr['arms'][a['i']]; S,E,Wr,S0,E0,W0=(np.array(a[k],float) for k in('S','E','Wr','S0','E0','W0')); up=q['a']*(.25 if a.get('far') else .45); fo=q['a']*(.7 if a.get('far') else .9)+(q['e']-14)*.8; pr=lambda g,L:L*np.array([np.sin(np.radians(g))*s.S,np.cos(np.radians(g))+np.sin(np.radians(g))*s.C*SP]); LU,LF=np.linalg.norm(E-S),np.linalg.norm(Wr-E); u=(E-S)+pr(up,LU)-pr(-2,LU); f=(Wr-E)+pr(fo,LF)-pr(4,LF); f[0]-=np.sign(S[0]-450)*abs(s.C)*LF*.34*max(0,np.sin(np.radians(fo))); E2=S+u
            if np.hypot(*f)<LF*.62: f*=LF*.62/np.hypot(*f)
            def bone(p,A,B,t,A2):
                ax=B-A; L=np.hypot(*ax); ax=ax/L; n=np.array([ax[1],-ax[0]]); L2=np.hypot(*t); b=t/L2; m=np.array([b[1],-b[0]]); d=p-A; al=d@ax; return A2+np.outer(al*(L2/L if True else 1),b)+np.outer(d@n,m)
            t=sw.arm(a['i'],S)
            if part=='fore': o,m=warp(a['fs'],a['fam'],lambda p:bone(p,E0,W0,f,E2)+t,(min(x for x,_ in a['fa'])-14,596,max(x for x,_ in a['fa'])+14,804)); ins=nd.distance_transform_edt(m>.5); q=np.clip(LW+.5-ins,0,1)*np.clip((E2[1]+t[1]+LF*.62-yy)/10,0,1)*(m>0); o=o*(1-q[...,None])+INK*q[...,None]
            else: w=lambda p:ss((p[:,1:]-534)/62); o,m=warp(a['ss'],a['slm'],lambda p:(p+S-S0+np.stack(sw.f((p+S-S0)[:,0],(p+S-S0)[:,1]),1))*(1-w(p))+(bone(p,S0,E0,u,S)+t)*w(p),(min(x for x,_ in a['sl'])-24,474,max(x for x,_ in a['sl'])+24,668))
            over(cv,shift(o,dx,dy),shift(m,dx,dy))
        def leg(g):
            i=g['i']; fq=1 if abs(s.C)<.9 else .62; P=[s.proj(p,c['gy']) for p in fr['L'][i*4:i*4+4]]; Hp,Kp,_,An=P; hem=Kp+(An-Kp)*.40; x=np.array([g['sx'],0.]); Hp=np.array([np.interp(cut,*g['cx'])+dx,cut+dy]); Kp=Kp+x*.9; hem=hem+x*.7; An=An+x*.55; q=fr['legs'][i]; sn=q['th']-q['kn']; sb=q['ft']+np.clip(sn-q['ft'],-13,13); back=s.C<-.9 and sn<-70
            if abs(s.C)>.9: hem=np.array([hem[0]*.5+Kp[0]*.5,max(hem[1],Kp[1]+30)]); Kp=Hp+(hem-Hp)*.6
            tr=np.zeros((H,W,4)); s.trouser(tr,g,Hp,Kp,hem,dx,dy,cut)
            if not back: s.boot(cv,g,An,q['ft']*fq,sb,0,(hem,Kp,tr[...,3],sn))
            a=tr[...,3:]; cv[...,:3]=tr[...,:3]+cv[...,:3]*(1-a); cv[...,3:]=a+cv[...,3:]*(1-a)
            if back: s.boot(cv,g,An,q['ft']*fq,sn,1)
        for a in s.arms:
            if a.get('far'): arm(a,'fore'); arm(a,'sleeve')
        lg=s.legs if abs(s.C)<.9 else sorted(s.legs,key=lambda g:fr['L'][g['i']*4+3][2]*s.C)
        beh=[a for a in s.arms if not a.get('far') and s.C<0 and abs(s.C)>.9 and fr['arms'][a['i']]['a']>4]
        for a in beh: arm(a,'fore')
        for g in lg: leg(g)
        over(cv,shift(wb,dx,dy),shift(wa,dx,dy))
        if any(a.get('far') for a in s.arms):
            sg=1 if c['under']=='L' else -1; t=sw.arm(0,np.array([450+sg*105.,535.])); ex=(xx-dx-t[0]-450)*sg; zz=np.clip(1-abs(yy-dy-t[1]-538)/34,0,1)*(ex>66); A=cv[...,3]; o=A>.5; f=nd.distance_transform_edt(o)>16; f=nd.distance_transform_edt(~f)<=16; f=nd.distance_transform_edt(nd.distance_transform_edt(~f)<26)>=26; q=np.clip((nd.gaussian_filter(f.astype(float),6)-.5)*7+.5,0,1); ins=nd.distance_transform_edt(q>.5); ink=np.clip(LW+.5-ins,0,1); t=np.clip(zz*2.5,0,1); cc=cv[...,:3].copy(); dk=(cc.sum(2)<330)&(ins>LW)&(ins<14)&~nd.binary_dilation((cc[...,2]>cc[...,0]+12)|(cc[...,1]>170),iterations=11); 
            if dk.any(): cc=np.where((dk&(t>.4))[...,None],cv2.inpaint(np.clip(cc,0,255).astype('uint8'),(nd.binary_dilation(dk,iterations=2)&(t>0)).astype('uint8')*255,3,cv2.INPAINT_TELEA).astype(float),cc)
            cc=cc*(1-ink[...,None])+INK*ink[...,None]; cv[...,:3]=cv[...,:3]*(1-t[...,None])+cc*t[...,None]; cv[...,3]=A*(1-t)+q*t
        for a in s.arms:
            if not a.get('far'):
                if a not in beh: arm(a,'fore')
                arm(a,'sleeve')
        return cv
def poly_row(p,r): return poly(p)[r]>.5
if __name__=='__main__':
    k=sys.argv[1]; D=json.load(open(O+'pose3d.json'))['f']; v=View(k)
    for i in [int(x) for x in sys.argv[2].split(',')]:
        q=v.frame(D[i],i/12); Image.fromarray(np.clip(np.dstack([q[...,:3],q[...,3]*255]),0,255).astype('uint8')).save(O+f'{k}_{i:02d}.png')
