# корова под рисунок: контур одной толщины по сглаженному силуэту, тёплая мягкая тень, складки по глубине (без мелочи)
import os,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([84,48,36.]); gf=nd.gaussian_filter; ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); H_=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
#    0 тело     1 пятно   2 копыто  3 вымя    4 кисточка 5 нос    6 ноздря 7 рот    8 глаз   9 ухо    10 ухо внутри 11 рог 12 ошейник 13 бубенчик
PAL=np.array([H_(h) for h in('FEF9EF','5E504C','5C4E4B','F5A9A5','5E504C','F7B0AB','B3706C','54302A','4A2A20','5E504C','F5A9A5','F1DEB4','B9773F','F8C547','54302A')])
SHD=np.array([H_(h) for h in('E9DCC9','493C3A','473A39','F0A09B','493C3A','E8918E','A5615E','54302A','4A2A20','493C3A','E8979A','D8BE8C','96592E','DD9A2E','54302A')])
HI=np.array([H_(h) for h in('FFFDF8','6D5E59','6A5B57','FBC0BB','6D5E59','FCC6C1','B3706C','54302A','4A2A20','6D5E59','F9B9B4','FAEBC9','CC8B50','FFDD78','54302A')])
KB=[]
def render(views,w,h,z,c=(0,.748,0),SS=3,lw=2.2):
    J=[]
    for y,e,*a in views:
        for m in 'ciNd':
            o=dict(c=c,z=z,w=w*SS,h=h*SS,m=m)
            if a: o['a'],o['t']=a[:2]; len(a)>2 and o.update({('P' if a[0]==3 else 'L'):a[2]}); a and a[0]==3 and o.update(k=a[1],shut=a[2].get('shut',0))
            J.append([y,e,o])
    f=f'p{os.getpid()}.png'; r=subprocess.run(['node','snap.js',json.dumps(J),f,'4','v4.html'],capture_output=True,text=True); q=[l for l in r.stdout.splitlines() if 'GPU' not in l]; q and print(q[:3]); r.returncode and print(r.stderr[-500:])
    S=np.asarray(Image.open(f).convert('RGBA')).astype(float); os.remove(f); os.remove(f+'.json'); W,H=w*SS,h*SS; u_=H/2/z; R=lw*SS/2; out=[]
    for i in range(len(views)):
        C,I,N,D=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; A0=C[...,3]>128; shut=len(views[i])>4 and views[i][4].get('shut',0)
        bl=nd.binary_dilation(np.round(I[...,0]/18)==13,iterations=int(.02*u_)); A=np.where(bl&A0|bl&(nd.distance_transform_edt(~A0)<2),gf(A0*1.,.0018*u_),gf(A0*1.,.0050*u_))>.5; hq,hn=nd.label(~A); hb=np.bincount(hq.ravel(),minlength=hn+1); A|=(hq>0)&(hb[hq]<(.03*u_)**2)   # силуэт без углов сетки
        ix=tuple(nd.distance_transform_edt(~A0,return_distances=False,return_indices=True)); I,N,D=[q[ix] for q in(I,N,D)]; L0=np.round(I[...,0]/18).astype(int)
        q_,m_=nd.label(np.isin(L0,(0,1))); ar=np.bincount(q_.ravel(),minlength=m_+1); sm=(ar<(.035*u_)**2)&(np.arange(m_+1)>0); near12=nd.binary_dilation(L0==12,iterations=3); hit=np.zeros(m_+1,bool); hit[np.unique(q_[near12])]=1; L0[(sm&hit)[q_]]=12   # крошки кожи в желобке у ошейника
        q_,m_=nd.label(L0==4,np.ones((3,3))); ed=nd.binary_dilation(~A0,iterations=int(.012*u_)); d0=(D[...,0]+D[...,1]/255)/255*2; gone=np.zeros(A.shape,bool)   # кисточка хвоста, проткнувшая бок, — не рисовать
        for k in range(1,m_+1):
            c=q_==k; rg=nd.binary_dilation(c,iterations=int(.012*u_))&~nd.binary_dilation(c,iterations=2)&A0
            if (ed&c).sum()>=.05*u_ and c.sum()>(.045*u_)**2 or not rg.any(): continue
            step=np.median(d0[rg])-np.median(d0[c])
            if np.cos(np.radians(views[i][0]))>.3 or c.sum()<(.055*u_)**2 or step<.03: L0[c]=0; gone|=nd.binary_dilation(c,iterations=int(.02*u_))
        if not shut: e8=nd.binary_closing(L0==8,np.ones((3,3)),iterations=max(2,int(.012*u_)))&A0; L0[e8]=8   # дальний глаз с ребра рвался на кусочки
        # части сглаживаем на экране; мелочь на морде — почти как есть
        best=np.full(A.shape,-1.); L=L0.copy(); M={}
        for v in np.unique(L0):
            g=gf((L0==v)*1.,{6:.0025,7:.003,8:.003,12:.002,13:.0022,3:.004,14:.001}.get(v,.007)*u_); g=g*(1.7 if v==7 else 1.6 if v==8 and shut else 1); M[v]=g; t=g>best; best[t]=g[t]; L[t]=v
        Af=A*1.; nb=lambda a,sg:gf(a*Af,sg)/np.maximum(gf(Af,sg),1e-3)
        n=N[...,:3]/127.5-1; n=np.stack([nb(n[...,k],.016*u_) for k in range(3)],2); l=n@np.array([-.46,.66,.60]); d=(D[...,0]+D[...,1]/255)/255*2
        ao=np.clip((d-nb(d,.03*u_))/.05,0,1)*.4; ao=gf(ao,.006*u_); s=ss(.20,-.02,l-ao)[...,None]; hi=(ss(.86,.97,l)*(1-np.clip(ao*3,0,1)))[...,None]
        ws=np.stack([gf((L==v)*1.,.45*SS) for v in M],2); ws/=ws.sum(2,keepdims=True)+1e-12; vs=list(M); mx=lambda P:ws@P[vs]   # края цветов мягкие
        rgb=mx(PAL); rgb=rgb*(1-s)+mx(SHD)*s; rgb=rgb*(1-hi)+mx(HI)*hi
        # линии: границы частей (кроме пятен, ноздрей, рта, глаз) и складки
        P=np.where(np.isin(L,(1,8,14)),0,L); P[np.isin(L,(6,7))]=5; k=np.zeros(A.shape,bool); kb=k.copy(); kw=k.copy(); near=nd.binary_dilation(L==1,iterations=2)&(P==9)|nd.binary_dilation(P==9,iterations=2)&(L==1)
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            sl=(slice(None,-dy or None),slice(None,-dx or None)); s2=(slice(dy,None),slice(dx,None)); in_=A0[sl]&A0[s2]; e=(P[sl]!=P[s2])&A[sl]&A[s2]; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); k[sl]|=e; kb[sl]|=in_&(g>.03)&(g-3*m3>.02); kw[sl]|=in_&(g>.018)&(g-3*m3>.011)
        q_,m_=nd.label(kw,np.ones((3,3))); on=np.zeros(m_+1,bool); on[np.unique(q_[kb])]=1; on[0]=0; kb=on[q_]   # слабое продолжение сильной складки — тоже складка: длина не скачет
        kb&=~gone&~nd.binary_dilation(L==12,iterations=int(R))
        kb&=~nd.binary_dilation(k,iterations=int(1.6*R)); kb=nd.binary_closing(kb,iterations=int(R))&A; 
        def big(k,t): q_,m_=nd.label(k,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in o]) for o in nd.find_objects(q_)]+[0]); return(q_>0)&(ln[q_-1]>t*u_)
        k=big(k,.03)&A; q_,m_=nd.label(kb,np.ones((3,3))); fw=np.array([0]+[ss(.03,.07,np.hypot(*[t.stop-t.start for t in o])/u_) for o in nd.find_objects(q_)]); KB.append(int(fw[q_].sum()))   # короткая складка бледнее, поэтому не вспыхивает
        dk,ik=nd.distance_transform_edt(~kb,return_indices=True); ek=np.clip(R*.74-gf(dk,.6*SS)+.5,0,1)*A*gf(fw[q_][tuple(ik)],2) if m_ else 0
        di=gf(nd.distance_transform_edt(~k),.6*SS); e1=np.maximum(np.clip(R*.74-di+.5,0,1)*A,ek)
        sd=gf(nd.distance_transform_edt(A)-nd.distance_transform_edt(~A),.5*SS); e2=np.clip(R*.9-sd+.5,0,1); al=np.clip(R*.9+sd+.5,0,1)
        for e in(e1,e2): rgb=rgb*(1-e[...,None])+INK*e[...,None]
        F=np.dstack([rgb*al[...,None],al*255]).reshape(h,SS,w,SS,4).mean((1,3)); F[...,:3]/=np.maximum(F[...,3:]/255,1e-3); out.append(Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
