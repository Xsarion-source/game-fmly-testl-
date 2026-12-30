# раскраска по листу пользователя, гладкие нормали, веса → color.png, id.png (и _s — глаза закрыты), *.bin для sh.html
from geo import *; from PIL import Image; from scipy import ndimage as nd
T=2048; part=np.load('part.npy'); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
V2=V.copy(); fr=part==1
# вырезанный рот: разгладить мордочку, рисунок ляжет краской
w=(fr*ss(.60,.45,np.abs(V[:,0])/ .42)*ss(.95,1.08,V[:,2])*ss(1.26,1.16,V[:,1]))[:,None]
for _ in range(60): V2=V2*(1-w)+w*(M@V2)
import os; K=float(os.environ.get('WOOL','1')); SH=np.zeros((nv,3))
if K<1:   # гладкое тело без комков, поджатое внутрь; у мордочки и ног край на месте
    wl=np.isin(part,(0,)); mv=wl.astype(float)[:,None]; B_=V2.copy(); A2=A@diags(np.isin(part,(0,1)).astype(float)); M2=diags(1/np.maximum(np.asarray(A2.sum(1)).ravel(),1))@A2   # уши, хвост и ноги тело за собой не тянут: дырки под ними стягиваются
    lp=[np.where(wl&((A@((part==q)&g_).astype(float))>0))[0] for q,g_ in((4,V[:,2]<0),(3,V[:,0]>0),(3,V[:,0]<0),*((2,(V[:,0]*a_>0)&(V[:,2]*b_>0)) for a_ in(-1,1) for b_ in(-1,1)))]
    for _ in range(420):
        B_=B_*(1-mv)+mv*(M2@B_)
        for o in lp: B_[o]+=.5*(B_[o].mean(0)-B_[o])
    B_[part>1]=B_[np.where(wl)[0]].mean(0); nb=normals(B_); bad=(A@(part>1).astype(float))>0; nb[bad]=0; nb=smooth(nb,30); nb/=np.maximum(np.linalg.norm(nb,axis=1,keepdims=True),1e-9); face=(part==1).astype(float); 
    for _ in range(300): face=np.maximum(M@face,part==1)
    leg_=(part==2).astype(float)
    d=.15*wl*np.clip(1-face*1.6,0,1); d=smooth(d[:,None],25)[:,0]
    Vs=B_-nb*d[:,None]*wl[:,None]
    e=part==3
    for sg in(-1,1):   # ухо целиком — к голове, хвост — короткий
        q=e&(V[:,0]*sg>0); Vs[q]=V2[q]+[-sg*.20,-.05,0]
    t_=part==4; Vs[t_]=(V2[t_]-[0,1.12,-1.02])*[.55,.62,.62]+[0,1.08,-.80]
    q=part==2; Vs[q]=V2[q]-np.c_[np.sign(V[q,0])*.12,0*V[q,0],np.where(V[q,2]<0,-.09,0)]
    V2=Vs+(V2-Vs)*K
# крупные завитки, как на рисунке: выпуклые «облачка» на гладком теле; PF — сколько их видно по стадиям
PF=float(np.interp(K,[0,.2,.52,1],[0,.25,.62,1])); PR=.40; PH=.125; wl=np.isin(part,(0,)); mw=diags(1/np.maximum(np.asarray((A@diags(wl*1.)).sum(1)).ravel(),1))@(A@diags(wl*1.))
if K==1 or PF>0:
    S_=V2.copy(); in_=wl&~((A@(~wl*1.))>0)
    if K==1:
        for _ in range(90): S_[in_]=(mw@S_)[in_]
    ns=normals(S_); ns=smooth(ns,40); ns/=np.maximum(np.linalg.norm(ns,axis=1,keepdims=True),1e-9); rg=np.random.RandomState(7); cd=np.where(wl)[0]; C_=[]; CI=[]; best=np.full(len(cd),9.); i=int(np.argmin(np.abs(S_[cd,0])-S_[cd,1]))
    while best.max()>PR*.78 and len(C_)<400: C_.append(S_[cd[i]]); CI.append(cd[i]); best=np.minimum(best,np.linalg.norm(S_[cd]-C_[-1],axis=1)); i=int(best.argmax())
    D_=np.linalg.norm(S_[:,None]-np.array(C_)[None],axis=2).min(1); r_=PR*.56; pf=np.sqrt(np.clip(1-(D_/r_)**2,0,1)); eg=(~wl)*1.
    for _ in range(14): eg=np.maximum(eg,(M@eg)*1.0)
    V2=S_+ns*(PH*PF*(pf-.35)*wl*np.clip(1-eg*1.3,0,1))[:,None]; print('завитков',len(C_))
nr=normals(V2); big=normals(smooth(V2,260)); mid=normals(smooth(V2,12))
k=np.where(np.isin(part,(0,4)),.30,.9)[:,None]; n=big*(1-k)+mid*k; n/=np.linalg.norm(n,axis=1,keepdims=True)
# веса
x,y,z=V.T; ax=np.abs(x); b={q:i for i,q in enumerate(names)}; Bn=lambda q:b['Bone_'+q]; WW=np.zeros((nv,len(names)))
s=(z-.2)*.74+(y-1.6)*.67; h=ss(-.08,.17,s); h[np.isin(part,(1,3))]=1; nk=ss(-.5,.0,s)*ss(.45,.95,y)*(1-h)
WW[:,Bn('001')]=h; WW[:,Bn('002')]=nk; WW[:,Bn('000')]=1-h-nk
for sg,e in((-1,'023'),(1,'025')): q=(part==3)&(x*sg>0); t=ss(.52,.66,ax)*q; WW[:,Bn(e)]=t*WW[:,Bn('001')]; WW[:,Bn('001')]*=1-t
q=part==4; t=ss(-.98,-1.10,z)*q; WW[:,Bn('020')]=t; WW[:,Bn('000')]*=1-t; WW[:,Bn('001')]*=1-t; WW[:,Bn('002')]*=1-t
for sx,sz,c in((-1,1,('007','006','005')),(1,1,('011','010','009')),(1,-1,('015','014','013')),(-1,-1,('019','018','017'))):
    q=(part==2)&(x*sx>0)&(z*sz>0); lo=ss(.24,.12,y); WW[q]=0; WW[q,Bn(c[1])]=(1-lo)[q]; WW[q,Bn(c[2])]=lo[q]
J2=np.argsort(-WW,1)[:,:4]; W2=np.take_along_axis(WW,J2,1); W2/=W2.sum(1,keepdims=True)
# нога уходит в шерсть цилиндром, а стык кожи с шерстью вырезан: согнутая нога не тянет шерсть за собой
OP,ON,OU,OJ,OW=[V2[inv]],[n[inv]],[UV],[J2[inv]],[W2[inv]]; pi_=part[inv]; sep=(2,) if K==1 else (2,3,4); hi_=(pi_==2)&(P[:,1]>.21); tri=I[~hi_[I].any(1)]
for q in sep: tri=tri[~((pi_[tri]==q).any(1)&(pi_[tri]!=q).any(1))]
off=len(inv);TR=[tri]
if K<1:   # заплатки на месте ушей, хвоста и ног
    wt=tri[(pi_[tri]==0).all(1)]; we=inv[wt]; ed=np.vstack([we[:,[0,1]],we[:,[1,2]],we[:,[2,0]]]); rv=np.vstack([wt[:,[0,1]],wt[:,[1,2]],wt[:,[2,0]]]); key=ed[:,0]*nv+ed[:,1]; op=~np.isin(ed[:,1]*nv+ed[:,0],key)
    nf=((A@(part==1).astype(float))>0)[ed].all(1); ed,rv=ed[op&~nf],rv[op&~nf]; cc=connected_components(coo_matrix((np.ones(len(ed)),(ed[:,0],ed[:,1])),(nv,nv)))[1][ed[:,0]]; wu=UV[np.where((pi_==0)&(P[:,1]>1.0)&(np.abs(P[:,2])<.02)&(np.abs(P[:,0])>.6))[0][0]]
    for h_ in np.unique(cc):
        E_=ed[cc==h_]; 
        if len(E_)<6: continue
        k_=len(E_); vs=np.r_[E_[:,0],E_[:,1]]; OP.append(np.vstack([V2[vs],V2[vs].mean(0)])); ON.append(np.vstack([n[vs],n[vs].mean(0)])); OU.append(np.tile(wu,(2*k_+1,1))); OJ.append(np.vstack([J2[vs],J2[vs[:1]]])); OW.append(np.vstack([W2[vs],W2[vs[:1]]])); a_=np.arange(k_); TR.append(off+np.c_[a_+k_,a_,0*a_+2*k_]); off+=2*k_+1
        print('заплатка',k_,V2[vs].mean(0).round(2))
lu=UV[np.where((pi_==2)&(np.abs(P[:,1]-.2)<.01))[0][0]]
for sx,sz,c_ in((-1,1,'006'),(1,1,'010'),(1,-1,'014'),(-1,-1,'018')):
    q=(part==2)&(x*sx>0)&(z*sz>0)&(np.abs(y-.2)<.03); X_,Z_=V2[q,0],V2[q,2]; cx,cz=(X_.min()+X_.max())/2,(Z_.min()+Z_.max())/2; rx,rz=(X_.max()-X_.min())/2*.985,(Z_.max()-Z_.min())/2*.985; m=24; an=np.arange(m)*2*np.pi/m; C_=np.c_[np.cos(an),0*an,np.sin(an)]
    OP.append(np.vstack([C_*[rx,1,rz]+[cx,h_,cz] for h_ in(.17,.52)]+[[[cx,.58,cz]]])); ON.append(np.vstack([C_,C_,[[0,1,0]]])); OU.append(np.tile(lu,(2*m+1,1))); OJ.append(np.tile([Bn(c_),0,0,0],(2*m+1,1))); OW.append(np.tile([1.,0,0,0],(2*m+1,1)))
    a_=np.arange(m); b_=(a_+1)%m; TR.append(off+np.vstack([np.c_[b_,a_,a_+m],np.c_[b_+m,b_,a_+m],np.c_[b_+m,a_+m,0*a_+2*m]])); off+=2*m+1
for f,a,t in(('pos',OP,'<f4'),('nor',ON,'<f4'),('uv',OU,'<f4'),('ji',OJ,'<u2'),('jw',OW,'<f4'),('ix',TR,'<u4')): open(f+'.bin','wb').write(np.vstack(a).astype(t).tobytes())
# развёртка: точка в объёме и номер части
pos=np.full((T,T,3),np.nan,'f4'); nn=np.zeros((T,T,3),'f4'); L=np.zeros((T,T),int); one=np.eye(5)[part]; one=smooth(one,2)
F0=inv[I]; a3=UV[I]*T-.5; lo=np.maximum(np.floor(a3.min(1)).astype(int),0); hi=np.minimum(np.ceil(a3.max(1)).astype(int)+1,T)
for a,l0,h0,f in zip(a3,lo,hi,F0):
    D=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(D)<1e-9: continue
    X,Y=np.meshgrid(np.arange(l0[0],h0[0]),np.arange(l0[1],h0[1])); X=X.ravel();Y=Y.ravel(); u=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/D; v=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/D; q=np.stack([1-u-v,u,v],1); m=q.min(1)>-.08
    if m.any(): X,Y,q=X[m],Y[m],q[m]; pos[Y,X]=q@V2[f]; nn[Y,X]=q@nr[f]; L[Y,X]=(q@one[f]).argmax(1)
ok=~np.isnan(pos[...,0]); p=pos[ok]; q=nn[ok]; l=L[ok]; x,y,z=p.T; ax=np.abs(x); print('развёртка',ok.mean().round(2))
# цвета: шерсть, морда, нога, ухо, хвост, копыто, глаз, линия рта, ухо внутри
PAL=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in('FCFBF8','CDBDAD','CFBEAC','CDBDAD','FCFBF8','7E6A5A','4A332A','6B4C3E','B09C8D','E2DCD6','F6E8DA','DFC9B6')])
# цвет шерсти по стадиям: тёмная стриженая → светлее → кремовая → чистая белая (на телефоне пышность не разглядеть)
hx=lambda h:[int(h[i:i+2],16) for i in(0,2,4)]
if K<1: PAL[0]=PAL[4]=hx('C3AF9A' if K<.35 else 'E6DCCD')
PAL[10]=hx('9C8574'); PAL[11]=hx('7D6858')
c=l.copy(); c[(l==2)&(y<.095)]=5; c[(l==3)&(q[:,2]>.25)&(ax>.60)&(((ax-.735)/.125)**2+((y-1.385+.45*(ax-.735))/.052)**2<1)]=8
f=l==1; g=z>.95; seg=lambda x0,y0,x1,y1:(lambda t:np.hypot(ax-x0-t*(x1-x0),y-y0-t*(y1-y0)))(np.clip(((ax-x0)*(x1-x0)+(y-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1))
r=.0165; mouth=np.minimum(seg(0,1.075,.075,1.125),seg(0,1.0,0,1.075)); t=np.linspace(0,1,14); xs=.155*t; ys=1.0-.045*np.sin(np.pi*np.minimum(t*1.0,1))+.03*t**3
for i in range(13): mouth=np.minimum(mouth,seg(xs[i],ys[i],xs[i+1],ys[i+1]))
c[f&g&(mouth<r)]=7
# глаз — по поверхности, а не на просвет: сбоку не растягивается
E0=np.array([.292,1.275]); e_=f&(z>.8)&(np.hypot(ax-E0[0],y-E0[1])<.02); ez=z[e_].mean(); m_=nn[ok][e_]; mx,mz=np.abs(m_[:,0]).mean(),m_[:,2].mean(); q_=np.hypot(mx,mz); du=(ax-E0[0])*mz/q_-(z-ez)*mx/q_; print('глаз',ez.round(2),mx.round(2),mz.round(2))
# завитки шерсти: дуги — по бокам, на груди и на крупе
def curl(cu,cv,u,v,on,r=.085,a0=-150,a1=-35,w=.0145,fl=1):
    U=(u-cu)*fl; t=np.degrees(np.arctan2(v-cv,U)); tc=np.radians(np.clip(t,a0,a1)); tc=np.where((t>90)&(a0<-90),np.radians(a0),tc); return on&(np.hypot(U-r*np.cos(tc),v-cv-r*.8*np.sin(tc))<w)
k=np.zeros(len(p),bool)   # завиток — дуга по краю «облачка», нарисована на самой шерсти: движется вместе с ней и не мигает
if K>.4:
    cc=np.array(CI); nc=nr[cc]; rg=np.random.RandomState(3); us=[]
    for i in rg.permutation(len(cc)):
        q=V2[cc[i]]
        if not(q[1]>1.15 and -.35<q[2]<.42 or q[1]>1.2 and q[2]>.72) and all(np.linalg.norm(q-V2[cc[o]])>.47 for o in us): us.append(i)
    lw=l==0; iw=np.where(lw)[0]
    for i in us:
        o=V2[cc[i]]; m_=nc[i]; up=np.array([0,1.,0])+(np.array([rg.choice([-.6,.6]),0,-.5]) if m_[1]>.75 else rg.normal(0,.22,3)); up-=m_*(up@m_); up/=np.linalg.norm(up)
        v_=p[iw]-o; v_=v_-(v_@m_)[:,None]*m_; h_=np.linalg.norm(p[iw]-o,axis=1); r_=np.linalg.norm(v_,axis=1); co=(v_@up)/np.maximum(r_,1e-6); hw=.0115*ss(.22,.62,co); k[iw[(np.abs(r_-.18)<hw)&(h_<.27)]]=1
c[k]=9
if K<.2:   # стриженая: кожа и короткий ёжик — чёрточки по бокам, груди, спине
    c[c==9]=0; rg=np.random.RandomState(4); C0=[]
    for _ in range(4000):
        i=rg.randint(len(p))
        if l[i]==0 and .5<y[i]<1.45 and z[i]<.75 and all(np.linalg.norm(p[i]-o)>.27 for o in C0): C0.append(p[i])
    for o in C0: v_=p-o; c[(l==0)&(np.abs(v_[:,1]+.35*v_[:,2])<.011)&(np.linalg.norm(v_,axis=1)<.05)]=11
import sys
pad=lambda a:(lambda i:a[tuple(i)])(nd.distance_transform_edt(~ok,return_distances=False,return_indices=True))
for sh in(0,1):
    d=c.copy(); ex,ey=.292,1.275
    if sh: t=du/.088; d[f&(z>.8)&(np.abs(t)<1)&(np.abs(y-(ey-.03+.035*t*t))<.019)]=6
    else: d[f&(z>.8)&((du/.055)**2+((y-ey)/.076)**2<1)]=6
    im=np.zeros((T,T),int); im[ok]=d; im=pad(im); li=im; s_='_s' if sh else ''
    Image.fromarray(PAL[im].astype('uint8')).save(f'color{s_}.png'); Image.fromarray((li*18).astype('uint8')).convert('RGB').save(f'id{s_}.png')
print(np.bincount(c))
