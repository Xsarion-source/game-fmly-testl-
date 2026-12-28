# облик: перекраска листа и шляпа (tools/guest_dress.py) → <папка>/head_*.png, low_*, collar_*, hand_*
# python3 v2/look.py <папка> кожа волосы [шляпа цвет1 цвет2]
import sys, os; R='/home/user/game-fmly-testl-'; OUT=os.path.abspath(sys.argv[1]); sk,hr=sys.argv[2:4]; hat=sys.argv[4:7] if len(sys.argv)>4 else None; os.makedirs(OUT,exist_ok=True); V2=os.path.abspath('v2'); os.chdir(R); sys.path.insert(0,R+'/tools'); import guest_dress as G, numpy as np; from PIL import Image; from scipy import ndimage as nd
B=[(22,548),(550,1056),(1052,1546),(1541,2034),(2044,2550)]; MX,MY=110,150; INK=np.array([74,36,22.]); c,l=G.guest(1); D=G.dye(c,l,sk,hr,'3FA66B','4170B4','6E7B88'); rd=lambda f:np.asarray(Image.open(f'{V2}/{f}.png')).astype(float); S=lambda f,a:Image.fromarray(a.clip(0,255).round().astype('uint8')).save(f'{OUT}/{f}.png')
def tint(a): q=a[...,:3]; m=(q[...,0]-q[...,2]>28)&(q@G.LU>60); q=np.where(m[...,None],G.ramp(q@G.LU,G.h(sk),178,218,dk=G.WARM,hi=1.05),q); return np.dstack([q,a[...,3]])
for k in 'FSPNBQ':
    a=tint(rd(f'hand_{k}')); L_=a[...,:3]@G.LU; ref=np.median(a[...,:3][(a[...,3]>250)&(L_>np.percentile(L_[a[...,3]>250],55))],0); z=a[:52]; r0=int(np.argmax((a[...,3]>250).any(1))); am=a[...,3]>120; am[:r0+1]=am[r0+1]; z=a[:r0+42]; e=nd.distance_transform_edt(np.pad(am,((9,0),(0,0)),mode='edge'))[9:][:r0+42]; f_=np.clip((r0+42-np.arange(r0+42))/14,0,1)[:,None]*(e>5.5); z[...,:3]=z[...,:3]*(1-f_[...,None])+ref*f_[...,None]; S(f'hand_{k}',a)
for v,(a,b) in enumerate(B):
    kc=tint(rd(f'collar_{v}')); w_=(kc[...,:3].min(2)>150)&(np.ptp(kc[...,:3],axis=2)<26); kc[...,:3][w_]*=np.array([248,243,232.])/255; S(f'collar_{v}',kc); X0=a-(6 if v else 0); m0=rd(f'head_{v}')[...,3]; hh,ww=m0.shape; cx=G.HEAD[1][v][0]; pad=lambda q,t=0.:np.pad(q,((MY,0),(MX,MX))+((0,0),)*(q.ndim-2),constant_values=t); m=pad(m0); lo=pad(rd(f'low_{v}'))
    im=G.wear(1,D,v,*hat) if hat else G.view(1,D,v); plain=G.view(1,D,v)
    ys,xs=np.indices(m.shape); vy=ys-MY+70+G.TP; vx=xs-MX+X0-cx+G.VW//2; ok=(vy>=0)&(vx>=0)&(vx<im.shape[1])&(vy<im.shape[0]); g=lambda q,f:np.where(ok if q.ndim==2 else ok[...,None],q[vy.clip(0,q.shape[0]-1),vx.clip(0,q.shape[1]-1)],f); W=g(im,255.); P=g(plain,255.); top=ys-MY<330
    if hat:
        ch=np.abs(W-P).max(2)>60; fg=W.min(2)<236; bl,_=nd.label(~fg); e=np.unique(np.r_[bl[0],bl[:,0],bl[:,-1]]); fg=~np.isin(bl,e[e>0]); M=np.where(top,fg,((m>127)|G.clean(ch,60))&fg); M=nd.binary_opening(nd.binary_closing(M,iterations=2),iterations=2); q,n=nd.label(M); M=q==1+int(np.argmax(nd.sum(M,q,range(1,n+1)))); al=np.clip(nd.gaussian_filter(M.astype(float),.9)*1.9-.35,0,1)*255; lo=np.where(G.clean(ch,60)&~top,0,lo)
    else: M=m>127; al=m
    e=nd.distance_transform_edt(M)<1.8; neck=ys-MY>384; ij=nd.distance_transform_edt(~(M&(W.min(2)<225)),return_distances=False,return_indices=True); q=np.where((((e&(W@G.LU>90))|~M)&~neck)[...,None],INK,np.where((neck&(e|~M))[...,None],W[ij[0],ij[1]],W)); S(f'head_{v}',np.dstack([q,al])); S(f'low_{v}',lo)
