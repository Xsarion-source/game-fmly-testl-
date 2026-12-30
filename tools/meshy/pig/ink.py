# свинья под рисунок (как корова и овца): контур одной толщины, тёплая тень; грязь — отдельной картинкой того же размера, её накладывают поверх с нужной силой
import os,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([104,58,48.]); gf=nd.gaussian_filter; ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); T_=lambda q:np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in q.split()],float)
#       0 кожа 1 пятачок 2 ноздря 3 копыто 4 глаз 5 рот 6 язык 7 — 8 румянец 9 ухо
PAL=T_('F8C1B8 EE8E8C 8E4640 8C6251 4F2C24 5F2A26 EE8E8C 000000 F6A9A4 F8C1B8 7A4A30 7DB14A FBEFC4'); SHD=T_('E89B98 D97777 7A3A36 734D40 4F2C24 5F2A26 DB7779 000000 E58F8D E89B98 63391F 5F9138 E8D59E'); HI=T_('FCD3CB F3A09D 8E4640 9C7160 4F2C24 5F2A26 F3A09D 000000 F6A9A4 FCD3CB 7A4A30 93C25E FFF8DC')
MUD,MSH,MHI=T_('A87A50 8A5F3E B98B60')
def render(views,w,h,z,c=(0,.30,0),SS=3,lw=2.1,mud=False):   # views: [(модель, поворот, высота камеры, поза, вариант лица)]
    J=[[y,e,dict(k=k,c=c,z=z,w=w*SS,h=h*SS,m=m,P=P,s=s)] for k,y,e,P,s in views for m in 'iNdm']; f=f'p{os.getpid()}.png'; open(f+'.js','w').write(json.dumps(J))
    r=subprocess.run(['node','snap.js',json.dumps(J),f,'4','pig.html'],capture_output=True,text=True); q=[l for l in r.stdout.splitlines() if 'GPU' not in l]; q and print(q[:3]); r.returncode and print(r.stderr[-500:])
    S=np.asarray(Image.open(f).convert('RGBA')).astype(float); os.remove(f); os.remove(f+'.js'); W,H=w*SS,h*SS; u_=H/2/z; R=lw*SS/2; out=[]
    for i in range(len(views)):
        I,N,D,G=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; A0=I[...,3]>128; A=gf(A0*1.,.005*u_)>.5
        ix=tuple(nd.distance_transform_edt(~A0,return_distances=False,return_indices=True)); I,N,D,G=[q[ix] for q in(I,N,D,G)]; L0=np.round(I[...,0]/18).astype(int)
        for v in range(13):
            q_,m_=nd.label(L0==v); ar=np.bincount(q_.ravel(),minlength=m_+1); bad=ar<((.006 if v in(2,4,5,6,10,11,12) else .02)*u_)**2; bad[0]=0; bad=bad[q_]
            if bad.any() and not bad.all(): L0=L0[tuple(nd.distance_transform_edt(bad,return_distances=False,return_indices=True))]
        best=np.full(A.shape,-1.); L=L0.copy(); M={}
        for v in np.unique(L0): g=gf((L0==v)*1.,{2:.003,4:.003,5:.003,6:.004,10:.002,11:.002,12:.003}.get(v,.006)*u_)*(1.6 if v in(4,5) else 1); M[v]=g; t=g>best; best[t]=g[t]; L[t]=v
        Af=A*1.; nb=lambda a,sg:gf(a*Af,sg)/np.maximum(gf(Af,sg),1e-3)
        n=N[...,:3]/127.5-1; n=np.stack([nb(n[...,k],.014*u_) for k in range(3)],2); l=n@np.array([-.46,.66,.60]); d=(D[...,0]+D[...,1]/255)/255*2
        ao=np.clip((d-nb(d,.03*u_))/.05,0,1)*.4; ao=gf(ao,.006*u_); s=ss(.20,.0,l-ao)[...,None]; hi=(ss(.80,.97,l)*(1-np.clip(ao*3,0,1)))[...,None]
        vs=list(M); ws=np.stack([gf((L==v)*1.,(.022*u_ if v==8 else .45*SS)) for v in vs],2)
        if 8 in vs and 0 in vs: a8=ws[...,vs.index(8)]; sk=np.isin(L,(0,8)); ws[...,vs.index(0)]=np.where(sk,np.maximum(1-a8,0)*gf(sk*1.,.45*SS),ws[...,vs.index(0)]); ws[...,vs.index(8)]=np.where(sk,a8,0)
        ws/=ws.sum(2,keepdims=True)+1e-12; mx=lambda P:ws@P[vs]; rgb=mx(PAL); rgb=rgb*(1-s)+mx(SHD)*s; rgb=rgb*(1-hi)+mx(HI)*hi
        P=np.where(np.isin(L,(4,5,6,8)),0,L); P[P==2]=1; k=np.zeros(A.shape,bool); kb=k.copy(); kw=k.copy()
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            sl=(slice(None,-dy or None),slice(None,-dx or None)); s2=(slice(dy,None),slice(dx,None)); in_=A0[sl]&A0[s2]; e=(P[sl]!=P[s2])&A[sl]&A[s2]; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); k[sl]|=e; kb[sl]|=in_&(g>.03)&(g-3*m3>.02); kw[sl]|=in_&(g>.014)&(g-3*m3>.009)
        hd=G[...,1]>9; sm=nd.binary_dilation(hd^nd.binary_erosion(hd),iterations=int(.05*u_))&nd.binary_erosion(A,iterations=int(.02*u_)); kb&=~sm; kw&=~sm   # голова поверх спины — без черты: на пологом стыке она мигает
        q_,m_=nd.label(kw,np.ones((3,3))); on=np.zeros(m_+1,bool); on[np.unique(q_[kb])]=1; on[0]=0; kb=on[q_]; kb&=~nd.binary_dilation(k,iterations=int(1.6*R)); kb=nd.binary_closing(kb,iterations=int(R))&A
        q_,m_=nd.label(k,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in o]) for o in nd.find_objects(q_)]+[0]); k=(q_>0)&(ln[q_-1]>.03*u_)&A
        q_,m_=nd.label(kb,np.ones((3,3))); fw=np.array([0]+[ss(.07,.13,np.hypot(*[t.stop-t.start for t in o])/u_) for o in nd.find_objects(q_)])
        dk,ik=nd.distance_transform_edt(~kb,return_indices=True); ek=np.clip(R*.74-gf(dk,.6*SS)+.5,0,1)*A*gf(fw[q_][tuple(ik)],2) if m_ else 0
        di=gf(nd.distance_transform_edt(~k),.6*SS) if k.any() else np.full(A.shape,99.); e1=np.maximum(np.clip(R*.74-di+.5,0,1)*A,ek)
        sd=gf(nd.distance_transform_edt(A)-nd.distance_transform_edt(~A),.5*SS); e2=np.clip(R*.9-sd+.5,0,1); al=np.clip(R*.9+sd+.5,0,1)
        ot=np.where(np.isin(L,(4,5)),1,0); keep=(1-np.maximum(e1,e2))*(1-gf(ot*1.,.45*SS))
        for e in(e1,e2): rgb=rgb*(1-e[...,None])+INK*e[...,None]
        fin=lambda c,a:(lambda F:(F.__setitem__((...,slice(0,3)),F[...,:3]/np.maximum(F[...,3:]/255,1e-3)),Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))[1])(np.dstack([c*a[...,None],a*255]).reshape(h,SS,w,SS,4).mean((1,3)))
        o=fin(rgb,al)
        if mud: mm=np.clip((gf((G[...,0]>9)*1.,.006*u_)-.5)*.02*u_*2+.5,0,1)*keep*A; mc=MUD*(1-s)+MSH*s; mc=mc*(1-hi)+MHI*hi; out.append((o,fin(mc,mm)))
        else: out.append(o)
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
over=lambda q,a=1:Image.alpha_composite(q[0],Image.fromarray((np.asarray(q[1])*np.array([1,1,1,a])).astype('uint8'),'RGBA'))
