import sys,json,subprocess,numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([80,45,35.])
def render(views,w,h,z,c=(0,.748,0),SS=3,lw=3.2):   # views: [(yaw,el,anim,t)]
    J=[]
    for y,e,*a in views:
        for m in 'ciNd':
            o=dict(c=c,z=z,w=w*SS,h=h*SS,m=m); 
            if a: o['a'],o['t']=a[:2]; len(a)>2 and o.update({('P' if a[0]==3 else 'L'):a[2]}); a and a[0]==3 and o.update(k=a[1],shut=a[2].get('shut',0))
            J.append([y,e,o])
    r=subprocess.run(['node','snap.js',json.dumps(J),f'p{__import__("os").getpid()}.png','4','v4.html'],capture_output=True,text=True); q=[l for l in r.stdout.splitlines() if 'GPU' not in l]; q and print(q[:3]); r.returncode and print(r.stderr[-500:])
    S=np.asarray(Image.open(f'p{__import__("os").getpid()}.png').convert('RGBA')).astype(float); W,H=w*SS,h*SS; out=[]
    for i in range(len(views)):
        C,I,N,D=[S[i*H:(i+1)*H,k*W:(k+1)*W] for k in range(4)]; A=C[...,3]>128; L=np.round(I[...,0]/18).astype(int); L[~A]=-1
        n=N[...,:3]/127.5-1; n=np.stack([nd.gaussian_filter(n[...,k],2) for k in range(3)],2); l=n@np.array([-.42,.70,.58]); s=np.clip((l+.10)/.07,0,1)[...,None]
        rgb=C[...,:3]*(s+(1-s)*np.array([.85,.86,.90])); d=(D[...,0]+D[...,1]/255)/255*2; d[~A]=9
        P=np.where(np.isin(L,(1,6,7,8)),0,L); P[np.isin(L,(6,7))]=5; P[(L==9)]=9; k=np.zeros(A.shape,bool)
        near=nd.binary_dilation(L==1,iterations=2)&(P==9)|nd.binary_dilation(P==9,iterations=2)&(L==1)   # тёмное ухо на тёмном пятне — без лишней линии по коже
        for ax,(dy,dx) in enumerate(((1,0),(0,1))):
            sl=(slice(None,-dy or None),slice(None,-dx or None)); s2=(slice(dy,None),slice(dx,None)); a=(P[sl]!=P[s2])&A[sl]&A[s2]; g=np.abs(np.diff(d,axis=ax)); m3=nd.minimum_filter1d(g,5,axis=ax); b=(g>.03)&(g-3*m3>.02); k[sl]|=(a|b)
        k&=A; R=lw*SS/2; di=nd.distance_transform_edt(~k); e=np.clip(R*.72-di+.5,0,1); do=nd.distance_transform_edt(~A); e=np.where(A,e,0); di2=nd.distance_transform_edt(A); e=np.maximum(e,np.where(A,np.clip(R*.6-di2+.5,0,1),0))
        o=np.clip(R*1.4-do+.5,0,1); al=np.where(A,1,o); idx=nd.distance_transform_edt(~A,return_distances=False,return_indices=True); rgb=rgb[tuple(idx)]; e=np.where(A,e,1)[...,None]; rgb=rgb*(1-e)+INK*e
        F=np.dstack([rgb*al[...,None],al*255]).reshape(h,SS,w,SS,4).mean((1,3)); F[...,:3]/=np.maximum(F[...,3:]/255,1e-3); out.append(Image.fromarray(F.clip(0,255).round().astype('uint8'),'RGBA'))
    return out
def sheet(ims,cols,bg='white'):
    w,h=ims[0].size; o=Image.new('RGB',(w*cols,h*-(-len(ims)//cols)),bg); [o.paste(m,(i%cols*w,i//cols*h),m) for i,m in enumerate(ims)]; return o
if __name__=='__main__':
    sheet(render([(0,8),(45,8),(90,8),(135,8),(180,8),(-90,8)],620,520,.44),3).save('ink.png')
    sheet(render([(0,0),(35,-12)],700,560,.21,(.33,.85,0),2,5),2).save('nose.png')
