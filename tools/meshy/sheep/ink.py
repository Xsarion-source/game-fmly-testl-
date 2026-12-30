# овца под рисунок (как tools/meshy/cow/ink.py): контур одной толщины по сглаженному силуэту, тёплая тень с облачным краем, складки по глубине без мелочи
import os,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([84,56,46.]); gf=nd.gaussian_filter; ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); H_=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float); T_=lambda q:np.array([H_(h) for h in q])
#       0 шерсть 1 морда  2 нога   3 ухо    4 хвост  5 копыто 6 глаз   7 рот    8 ухо внутри 9 завиток 10 —   11 ёжик
PAL=T_(('F9F7F1','C9B4A3','C9B4A3','C9B4A3','F9F7F1','7E6A5E','4A332A','5E4034','B39C8C','D2C5B2','000000','7D6858'))
SHD=T_(('E0D7CA','AD9686','AD9686','AD9686','E0D7CA','665449','4A332A','5E4034','A08877','C3B4A0','000000','6B574A'))
HI =T_(('FFFEFA','D6C3B3','D6C3B3','D6C3B3','FFFEFA','8D796C','4A332A','5E4034','B39C8C','D2C5B2','000000','7D6858'))
K=float(os.environ.get('WOOL','1')); q_=('A08978','836D5E','AF9887') if K<.1 else ('C8B49E','A8937E','D5C3AF') if K<.35 else ('EADFCF','CDBDA8','F3EADC') if K<.9 else None   # стриженая тёмная → светлее → кремовая → белая
if q_: PAL[[0,4]],SHD[[0,4]],HI[[0,4]]=map(H_,q_); PAL[9]=HI[9]=PAL[0]*.35+SHD[0]*.65; SHD[9]=SHD[0]*.9
def render(views,w,h,z,c=(0,.34,0),SS=3,lw=2.1,ear=None):   # views: [(поворот, высота камеры, поза, глаза закрыты)]
    J=[[y,e,dict(c=c,z=z,w=w*SS,h=h*SS,m=m,P=P,shut=s)] for y,e,P,s in views for m in 'ciNd']; f=f'p{os.getpid()}.png'
    r=subprocess.run(['node','snap.js',json.dumps(J),f,'4','sh.html'],capture_output=True,text=True); q=[l for l in r.stdout.splitlines() if 'GPU' not in l]; q and print(q[:3]); r.returncode and print(r.stderr[-500:])
    S=np.asarray(Image.open(f).convert('RGBA')).astype(float); os.remove(f); W,H=w*SS,h*SS; u_=H/2/z; R=lw*SS/2; out=[]
    for i in range(len(views)):
        C,I,N,D=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; shut=views[i][3]
        A0=C[...,3]>128; e_=np.isin(np.round(I[...,0]/18),(3,8))&A0; q_,m_=nd.label(e_); ar=np.bincount(q_.ravel(),minlength=m_+1); bg=np.unique(q_[nd.binary_dilation(~A0,iterations=2)]); sm=ar<((ear[i] if ear else .02)*u_)**2; sm&=np.isin(np.arange(m_+1),bg); sm[0]=0; A0&=~sm[q_]   # кончик дальнего уха, выглянувший из-за головы, — не рисовать
        A=gf(A0*1.,.006*u_)>.5; hq,hn=nd.label(~A); hb=np.bincount(hq.ravel(),minlength=hn+1); A|=(hq>0)&(hb[hq]<(.03*u_)**2)
        ix=tuple(nd.distance_transform_edt(~A0,return_distances=False,return_indices=True)); I,N,D=[q[ix] for q in(I,N,D)]; L0=np.round(I[...,0]/18).astype(int)
        for v in range(12):   # крошки чужой части — к соседям
            q_,m_=nd.label(L0==v); ar=np.bincount(q_.ravel(),minlength=m_+1); bad=(ar<((.012 if v in(6,7,8,9,11) else .03)*u_)**2); bad[0]=0; bad=bad[q_]
            if bad.any(): L0=L0[tuple(nd.distance_transform_edt(bad,return_distances=False,return_indices=True))]
        best=np.full(A.shape,-1.); L=L0.copy(); M={}
        for v in np.unique(L0):
            g=gf((L0==v)*1.,{6:.003,7:.003,8:.004,9:.003,11:.003}.get(v,.007)*u_)*(1.7 if v in(7,9,11) else 1.6 if v==6 and shut else 1); M[v]=g; t=g>best; best[t]=g[t]; L[t]=v
        Af=A*1.; nb=lambda a,sg:gf(a*Af,sg)/np.maximum(gf(Af,sg),1e-3)
        n=N[...,:3]/127.5-1; n=np.stack([nb(n[...,k],.018*u_) for k in range(3)],2); l=n@np.array([-.46,.66,.60]); d=(D[...,0]+D[...,1]/255)/255*2; wool=gf(np.isin(L,(0,4,9,11))*1.,1.5)
        ao=np.clip((d-nb(d,.03*u_))/.05,0,1)*.4; ao=gf(ao,.006*u_); q=l-ao; sw=nb(q,.012*u_); a_=sw<.04
        for v in(0,1):   # островки тени и дырки в ней — убрать
            t_=(a_==v)&A; q_,m_=nd.label(t_); ar=np.bincount(q_.ravel(),minlength=m_+1); bad=ar<(.11*u_)**2; bad[0]=0; a_[bad[q_]]=1-v
        s=(gf(a_*1.,.007*u_)*wool+ss(.20,-.02,q)*(1-wool))[...,None]; lb=nb(l,.05*u_); hi=(ss(.86,.97,np.where(wool>.5,lb+.05,l))*(1-np.clip(ao*3,0,1)))[...,None]
        vs=list(M); ws=np.stack([gf((L==v)*1.,.45*SS) for v in vs],2); ws/=ws.sum(2,keepdims=True)+1e-12; mx=lambda P:ws@P[vs]
        rgb=mx(PAL); rgb=rgb*(1-s)+mx(SHD)*s; rgb=rgb*(1-hi)+mx(HI)*hi
        P=np.where(np.isin(L,(9,11)),0,L); P[np.isin(L,(6,7))]=1; P[L==8]=3; k=np.zeros(A.shape,bool); kb=k.copy(); kw=k.copy(); gm=np.zeros(A.shape)
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            sl=(slice(None,-dy or None),slice(None,-dx or None)); s2=(slice(dy,None),slice(dx,None)); in_=A0[sl]&A0[s2]; e=(P[sl]!=P[s2])&A[sl]&A[s2]; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); gm[sl]=np.maximum(gm[sl],g*in_); k[sl]|=e; kb[sl]|=in_&(g>.03)&(g-3*m3>.02); kw[sl]|=in_&(g>.018)&(g-3*m3>.011)
        q_,m_=nd.label(kw,np.ones((3,3))); on=np.zeros(m_+1,bool); on[np.unique(q_[kb])]=1; on[0]=0; kb=on[q_]; kb&=~nd.binary_dilation(k,iterations=int(1.6*R)); kb=nd.binary_closing(kb,iterations=int(R))&A
        q_,m_=nd.label(k,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in o]) for o in nd.find_objects(q_)]+[0]); k=(q_>0)&(ln[q_-1]>.03*u_)&A
        q_,m_=nd.label(kb,np.ones((3,3))); fw=np.array([0]+[ss(.035,.085,np.hypot(*[t.stop-t.start for t in o])/u_) for o in nd.find_objects(q_)])   # короткая складка бледнее, поэтому не вспыхивает
        wl_=gf(np.isin(L,(0,4,9,11))*1.,1.5); w1=fw[q_]; g5=nd.maximum_filter(gm,5); wt=wl_*ss(.13,.30,g5)+(1-wl_)*w1; wt=np.where(kb,wt,0); nk=gf(kb*1.,.02*u_); wt=gf(wt,.02*u_)/np.maximum(nk,1e-3)*kb   # между завитками линий нет (они нарисованы на шерсти); голова над телом — контур, тем сильнее, чем глубже
        dk,ik=nd.distance_transform_edt(~kb,return_indices=True); ek=np.clip(R*.74-gf(dk,.6*SS)+.5,0,1)*A*gf(wt[tuple(ik)],2) if m_ else 0
        di=gf(nd.distance_transform_edt(~k),.6*SS) if k.any() else np.full(A.shape,99.); e1=np.maximum(np.clip(R*.74-di+.5,0,1)*A,ek)
        sd=gf(nd.distance_transform_edt(A)-nd.distance_transform_edt(~A),.5*SS); e2=np.clip(R*.9-sd+.5,0,1); al=np.clip(R*.9+sd+.5,0,1)
        soft=(wl_*np.clip(1-ek/np.maximum(np.clip(R*.74-gf(dk,.6*SS)+.5,0,1),1e-3),0,1)*(e1<=ek+1e-6) if m_ else 0*A)[...,None]   # слабая складка — бежевая, сильная — контурная
        rgb=rgb*(1-e1[...,None])+(INK*(1-soft)+SHD[9]*soft)*e1[...,None]; rgb=rgb*(1-e2[...,None])+INK*e2[...,None]
        F=np.dstack([rgb*al[...,None],al*255]).reshape(h,SS,w,SS,4).mean((1,3)); F[...,:3]/=np.maximum(F[...,3:]/255,1e-3); out.append(Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
