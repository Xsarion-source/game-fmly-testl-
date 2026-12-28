# одежда гостя 1 на модели мальчика: полосатая футболка, джинсы с отворотами, кеды. python3 v2/guest.py верх штаны обувь [папка]
import sys; GA=sys.argv[1:]; exec(open('v2/paint2.py').read())
from glb import G as GLB
TOP,PT,SHO=[H(q) for q in(GA+['3FA66B','4170B4','6E7B88'][len(GA):])[:3]]; OUT=GA[3] if len(GA)>3 else 'v2/tx'; SKC=H(GA[4]) if len(GA)>4 else H('FDD0AF'); os_=__import__('os'); os_.makedirs(OUT,exist_ok=True); WH=H('F8F3E8'); WS=H('CFC9C4')
gl=GLB('m.glb'); nm=gl.names; J_={n:gl.rest[i] for i,n in enumerate(nm)}; Wt=np.zeros(len(gl.P)); s0=np.isin(gl.J,[i for i,n in enumerate(nm) if n.startswith(('RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'))]); Wt=(gl.W*s0).sum(1)/gl.W.sum(1)
aw=np.zeros((S,S),np.float32); pos=pos.copy()
for t in gl.F:   # вес руки в точках развёртки
    q=gl.U[t]*S-.5; x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S-1); d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(d)<1e-9: continue
    X_,Y_=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((X_-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(Y_-q[0,1]))/d; v=((q[1,0]-q[0,0])*(Y_-q[0,1])-(X_-q[0,0])*(q[1,1]-q[0,1]))/d; m=(u>-.02)&(v>-.02)&(u+v<1.02); b_=np.stack([1-u[m]-v[m],u[m],v[m]],1); pos[Y_[m],X_[m]]=b_@gl.P[t]; aw[Y_[m],X_[m]]=Wt[t[0]]*(1-u[m]-v[m])+Wt[t[1]]*u[m]+Wt[t[2]]*v[m]
x,y,z=pos[...,0],pos[...,1],pos[...,2]; ax_=np.abs(x); S_,E_=J_['RightArm']*[-1,1,1],J_['RightForeArm']*[-1,1,1]; ua=(E_-S_)/np.linalg.norm(E_-S_); ta=(ax_-S_[0])*ua[0]+(y-S_[1])*ua[1]+(z-S_[2])*ua[2]; arm=ok&False
HEM,SLV=.572,.205; COL,RING,TOE,SOLE=2,2,3,8; CUFF=4; ss=lambda a_,b_,v:np.clip((v-a_)/(b_-a_),0,1)
LJ=C@np.array([.3,.59,.11],np.float32); wasde=c==DE; body=ok&(y<1.16)
def put(m,col,dark,i): C[m]=col[m] if np.ndim(col)>1 else col; D[m]=dark[m] if np.ndim(dark)>1 else dark; c[m]=i
# футболка: полосы поперёк тела и поперёк рукава
def stripes(v,E): k=np.zeros(v.shape,np.float32); [np.maximum(k,ss(a_-.0012,a_+.0012,v)*(1-ss(b_-.0012,b_+.0012,v)),out=k) for a_,b_ in E]; return k[...,None]
k_=np.where(arm[...,None],stripes(ta,[(.070,.150)]),stripes(y-.40*x**2,[(.842,.936),(.665,.754)])); tee=TOP*(1-k_)+WH*k_; teeD=TOP*.80*(1-k_)+WS*k_
shirt=body&(y>=HEM)|(ok&(aw>.5)); put(shirt,tee,teeD,SH); aa=ok&False; put(aa,SKC,SKC*.86,SK)
# вырез: белая окантовка и шея
cp=y+.26*(z-.13)-5.5*x**2; nk=body&~arm&(y>.98); put(nk&(cp>1.045),SKC,SKC*.86,SK)   # сам ворот — с рисунка (collar_*.png)
# джинсы: линии карманов — как были, цвет свой
j_=body&(aw<=.5)&(y<HEM)&(y>.105); rel=np.clip(LJ/(H('4672B5')@np.array([.3,.59,.11],np.float32)),0,1); rel=np.where(wasde&(y<.545)&(y>.33),rel,1)[...,None]; jl=np.where(rel<.72,INK,PT); put(j_,jl.astype(np.float32),(jl*.80).astype(np.float32),DE)
cu=body&(aw<=.5)&(y<=.195)&(y>.105); put(cu,PT*.60+H('FFFFFF')*.36,PT*.52+H('FFFFFF')*.24,CUFF)
# кеды: носок, подошва, шнурки
fo=body&(aw<=.5)&(y<=.105); an_,to_=J_['RightFoot']*[-1,1,1],J_['RightToeBase']*[-1,1,1]; fd=np.array([to_[0]-an_[0],to_[2]-an_[2]]); fd/=np.linalg.norm(fd); f_=(ax_-an_[0])*fd[0]+(z-an_[2])*fd[1]; la=(ax_-an_[0])*fd[1]-(z-an_[2])*fd[0]; print('стопа вдоль',np.percentile(f_[fo],[0,50,100]).round(3),'поперёк',np.percentile(la[fo],[0,50,100]).round(3))
put(fo,SHO,SHO*.78,BO); cap=fo&(f_-.9*np.abs(la-.01)**1.0*.35>.186); put(cap,WH,WS,TOE); put(fo&(y<.030),WH*.97,WS,SOLE); put(fo&(y<.012)&(nor[...,1]<-.6),H('B9BEC6'),H('A2A8B2'),SOLE)
for q_ in(.128,.150,.171):
    m=fo&(nor[...,1]>.0)&(np.abs(la-.004)<.036)&(y>.05); a_=np.abs(f_-q_); C[m&(a_<.0095)]=INK; D[m&(a_<.0095)]=INK; C[m&(a_<.0060)&(np.abs(la-.004)<.033)]=WH; D[m&(a_<.0060)&(np.abs(la-.004)<.033)]=WS
for q,f in((C,'col'),(D,'shade')): Image.fromarray(np.clip(g2(q),0,255).astype('uint8')).save(f'{OUT}/{f}.png')
sd=np.where(arm|aa,np.where(x>0,240,120),0).astype('uint8'); Image.fromarray(np.dstack([g2(c)*20,g2(sd),g2(c)*0]).astype('uint8')).save(f'{OUT}/id.png')
open(f'{OUT}/top.txt','w').write(GA[0] if GA else '3FA66B'); open(f'{OUT}/skin.txt','w').write(','.join(f'{q:.3f}' for q in TOP*.74/255))
