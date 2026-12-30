# чистая тушь: контур и линии одной толщины, штрихи крыла — гладкие кривые с тонким концом, тень мягкой ровной полосой
import os,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree
from rig import K as BIRD
INK=np.array([78,44,33.]); gf=nd.gaussian_filter; ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SH=np.tile(np.array([.90,.80,.76]),(40,1))   # тень — множитель цвета части
if BIRD!='chick': SH[0]=SH[5]=[.955,.905,.845]
if BIRD=='hen': SH[16:]=[.955,.905,.845]
if BIRD=='rooster': SH[[5,8]]=[.82,.76,.76]; SH[9]=SH[16:]=[.74,.80,.82]; SH[7]=[.90,.80,.72]
if BIRD=='chick': SH[[0,5]]=[.965,.865,.66]
KB=[]   # длина складок по кадрам — для проверки, не мигают ли
def render(views,w,h,z,c=(0,.34,0),SS=3,lw=1.8,fold=None):   # fold[i]=False — без складок от перекрытия (затылок на теле): у порога они мигают
    J=[[y,e,dict(c=c,z=z,w=w*SS,h=h*SS,m=m,P=P,shut=s)] for y,e,P,s in views for m in 'ciNd']; f=f'p{os.getpid()}.png'
    r=subprocess.run(['node','snapC.js',json.dumps(J),f,'4','shC.html'],capture_output=True,text=True); r.returncode and print(r.stderr[-500:],r.stdout[-300:])
    S=np.asarray(Image.open(f).convert('RGBA')).astype(float); CV=json.load(open(f+'.json')); META=json.load(open('curves.json')); os.remove(f); os.remove(f+'.json'); W,H=w*SS,h*SS; out=[]; u_=H/2/z; R=lw*SS/2
    for i in range(len(views)):
        C,I,N,D=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; A=C[...,3]>128; hq,hn=nd.label(~A); hb=np.bincount(hq.ravel(),minlength=hn+1); hole=(hq>0)&(hb[hq]<(.055*u_)**2)   # крошечные просветы (между лапами) заделываем
        if hole.any(): j=tuple(nd.distance_transform_edt(~A,return_distances=False,return_indices=True)); C,I,N,D=[np.where(hole[...,None],q[j],q) for q in(C,I,N,D)]; A=A|hole
        L=np.round(I[...,0]/8).astype(int); L[~A]=-1; Af=A.astype(float)
        nb=lambda a,sg:(lambda b:gf(a*Af,sg)/np.maximum(b,1e-3))(gf(Af,sg))
        n=N[...,:3]/127.5-1; n=np.stack([nb(n[...,k],.022*u_) for k in range(3)],2); l=n@np.array([-.46,.66,.60]); d=(D[...,0]+D[...,1]/255)/255*2; dA=np.where(A,d,0)
        ao=np.clip((dA-nb(dA,.030*u_))/.05,0,1)*.45; ao=gf(ao,.006*u_); t=l-ao; s=ss(.34,.08,t)[...,None]; M=SH[np.maximum(L,0)]; rgb=C[...,:3]*(1+(M-1)*s)
        hi=ss(.88,.97,l)*(1-np.clip(ao*3,0,1)); rgb+=(np.array([255,252,238])-rgb)*(hi*np.where(np.isin(L,(1,2,3,8)),.30,.20))[...,None]
        # гладкие кривые
        yy,xx=np.mgrid[:H,:W]; ec=np.zeros((H,W)); near=np.zeros((H,W),bool); dz=np.where(A,d,-9)
        for P_,m in zip(CV[i],META):
            P_=np.array(P_); X,Y=P_[:,0]-.5,P_[:,1]-.5; xi=np.clip(X.round().astype(int),0,W-1); yi=np.clip(Y.round().astype(int),0,H-1); D3=nd.maximum_filter(dz,3); vis=(P_[:,2]<D3[yi,xi]+.060)&A[yi,xi]; vis=nd.binary_opening(nd.binary_closing(np.pad(vis,9,mode='edge'),iterations=5),iterations=4)[9:-9]
            q,k=nd.label(vis)
            for a in range(1,k+1):
                j=np.where(q==a)[0]; X2,Y2=X[j],Y[j]; s_=np.r_[0,np.cumsum(np.hypot(np.diff(X2),np.diff(Y2)))]; 
                if s_[-1]<R*3: continue
                T=np.linspace(0,s_[-1],max(8,int(s_[-1]/1.0))); X2=np.interp(T,s_,X2); Y2=np.interp(T,s_,Y2); tl=min(s_[-1]*.38,.07*u_); r_=R*.80*m['lw']*np.ones(len(T)); st,en=j[0]==0,j[-1]==len(X)-1; full=m['lw']==1.0
                if en: r_*=.22+.78*np.clip((s_[-1]-T)/tl,0,1)**.7
                if st and (full or m['soft']): r_*=.22+.78*np.clip(T/tl,0,1)**.7
                x0,x1,y0,y1=int(max(X2.min()-9*SS,0)),int(min(X2.max()+9*SS,W)),int(max(Y2.min()-9*SS,0)),int(min(Y2.max()+9*SS,H)); b=np.s_[y0:y1,x0:x1]; g=np.c_[xx[b].ravel(),yy[b].ravel()]; dd,ii=cKDTree(np.c_[X2,Y2]).query(g,distance_upper_bound=4*R+2); ok=np.isfinite(dd); v=np.zeros(len(g)); v[ok]=np.clip(r_[ii[ok]]-dd[ok]+.5,0,1); ec[b]=np.maximum(ec[b],v.reshape(ec[b].shape)*(.55 if m['soft'] else 1)); near[b]|=(dd<3.2*R).reshape(ec[b].shape)
        # границы частей и перекрытия
        k=np.zeros(A.shape,bool); kb=k.copy(); ids=[v for v in np.unique(L) if v>=0]; best=np.full(A.shape,-1.); Ls=L.copy()   # границы частей сглаживаем на экране — линия без зубцов
        for v in ids: g_=gf((L==v)*1.,(.016 if v>=16 else .004)*u_)*(1.0 if v<16 else 1.0); m_=g_>best; best[m_]=g_[m_]; Ls[m_]=v
        Ls[~A]=-1; L0,L=L,Ls
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            a=(slice(None,-dy or None),slice(None,-dx or None)); b=(slice(dy,None),slice(dx,None)); la,lb=L[a],L[b]; in_=A[a]&A[b]; e=(la!=lb)&in_; wg=lambda q:np.isin(q,(5,9)); one=wg(la)!=wg(lb); tb=((la>=16)&(lb==0)|(lb>=16)&(la==0)) if BIRD=='hen' else np.zeros_like(e); e&=~one&~tb; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); oc=in_&(g>.03)&(g-3*m3>.02); k[a]|=e; kb[a]|=oc
        kb&=~near&~nd.binary_dilation(k,iterations=int(3*R)); q_,m_=nd.label(kb,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in o]) for o in nd.find_objects(q_)]+[0]); kb=(q_>0)&(ln[q_-1]>.06*u_)
        kb&=fold is None or bool(fold[i]); KB.append(int(kb.sum()))
        q_,m_=nd.label(k,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in o]) for o in nd.find_objects(q_)]+[0]); k=(q_>0)&(ln[q_-1]>.055*u_)
        ft=L0==4; q_,m_=nd.label(ft&A); big=np.bincount(q_.ravel(),minlength=m_+1)>(.16*u_)**2; big[np.unique(q_[nd.binary_dilation(~A,iterations=3)])]=True; big[0]=False; sm=ft&~big[q_]; ys=np.where(big[q_].any(1))[0]   # крошки лап, выглянувшие из-под живота, — без линий
        if sm.any(): k&=~nd.binary_dilation(sm,iterations=2); j=nd.distance_transform_edt(sm|~A,return_distances=False,return_indices=True); rgb=np.where(sm[...,None],rgb[tuple(j)],rgb)
        k=(k|kb)&A; di=nd.distance_transform_edt(~k); di=gf(di,.45*SS)   # сгладить ступеньки
        e1=np.clip(R*.74-di+.5,0,1)*A; e1=np.maximum(e1,ec*A)
        sd=nd.distance_transform_edt(A)-nd.distance_transform_edt(~A); sd=gf(sd,.4*SS); idx=nd.distance_transform_edt(~A,return_distances=False,return_indices=True)   # край фигуры: + внутри
        e2=np.clip(R*.9-sd+.5,0,1); rgb=rgb*(1-e1[...,None])+INK*e1[...,None]; rgb=rgb[tuple(idx)]; rgb=rgb*(1-e2[...,None])+INK*e2[...,None]; al=np.clip(R*.9+sd+.5,0,1)
        F=np.dstack([rgb*al[...,None],al*255]).reshape(h,SS,w,SS,4).mean((1,3)); F[...,:3]/=np.maximum(F[...,3:]/255,1e-3); out.append(Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
