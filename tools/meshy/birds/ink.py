import os,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([80,45,35.])
from rig import K as BIRD
TINT=np.tile(np.array([.85,.84,.87]),(20,1))
if BIRD=='hen': TINT[[0,5,6]]=[.89,.88,.885]
elif BIRD=='rooster': TINT[0]=[.89,.88,.885]; TINT[[6,9]]=[.76,.80,.82]
else: TINT[:]=[.93,.85,.72]; TINT[3]=[.88,.80,.78]
def render(views,w,h,z,c=(0,.34,0),SS=3,lw=1.8):   # views: [(поворот, высота камеры, поза, глаза закрыты)]
    J=[[y,e,dict(c=c,z=z,w=w*SS,h=h*SS,m=m,P=P,shut=s)] for y,e,P,s in views for m in 'ciNd']; f=f'p{os.getpid()}.png'
    r=subprocess.run(['node','snap.js',json.dumps(J),f,'4','sh.html'],capture_output=True,text=True); q=[l for l in r.stdout.splitlines() if 'GPU' not in l]; q and print(q[:3]); r.returncode and print(r.stderr[-500:])
    S=np.asarray(Image.open(f).convert('RGBA')).astype(float); os.remove(f); W,H=w*SS,h*SS; out=[]
    for i in range(len(views)):
        C,I,N,D=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; A=C[...,3]>128; L=np.round(I[...,0]/18).astype(int); L[~A]=-1; wool=np.isin(L,(0,5,6) if BIRD=='hen' else (0,))|(BIRD=='chick')
        n=N[...,:3]/127.5-1; n=np.stack([nd.gaussian_filter(n[...,k],2) for k in range(3)],2); l=n@np.array([-.42,.70,.58]); s=np.clip((l+np.where(wool,.02,.10))/.07,0,1)[...,None]
        rgb=C[...,:3]*(s+(1-s)*TINT[np.maximum(L,0)]); d=(D[...,0]+D[...,1]/255)/255*2; d[~A]=9; k=np.zeros(A.shape,bool); kw=k.copy(); do2=nd.distance_transform_edt(A); u_=H/2/z
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            sl=(slice(None,-dy or None),slice(None,-dx or None)); s2=(slice(dy,None),slice(dx,None)); g6=lambda q:np.where(q==6,0,q) if BIRD=='hen' else q; a=(g6(L[sl])!=g6(L[s2]))&A[sl]&A[s2]; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); b=(g>.035)&(g-3*m3>.025); w_=(L[sl]==L[s2])&~a; k[sl]|=a|b&~w_; kw[sl]|=b&w_
        kw&=do2>.03*u_; q_,m_=nd.label(kw,np.ones((3,3))); ln=np.array([np.hypot(*[t.stop-t.start for t in sl_]) for sl_ in nd.find_objects(q_)]+[0]); k|=(q_>0)&(ln[q_-1]>.055*u_)
        k&=A; R=lw*SS/2; di=nd.distance_transform_edt(~k); e=np.clip(R*.72-di+.5,0,1); do=nd.distance_transform_edt(~A); di2=nd.distance_transform_edt(A); e=np.where(A,np.maximum(e,np.clip(R*.6-di2+.5,0,1)),0)
        o=np.clip(R*1.4-do+.5,0,1); al=np.where(A,1,o); idx=nd.distance_transform_edt(~A,return_distances=False,return_indices=True); rgb=rgb[tuple(idx)]; e=np.where(A,e,1)[...,None]; rgb=rgb*(1-e)+INK*e
        F=np.dstack([rgb*al[...,None],al*255]).reshape(h,SS,w,SS,4).mean((1,3)); F[...,:3]/=np.maximum(F[...,3:]/255,1e-3); out.append(Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
