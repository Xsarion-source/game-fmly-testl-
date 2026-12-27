# доводка раскраски тела: без запечённых линий на стыках, пряжки и воротник — с рисунка
import io, contextlib, json, numpy as np
with contextlib.redirect_stdout(io.StringIO()): exec(open('paint.py').read())
SC=1.9/946*1440/2.2; PX=1440/2.2; A=np.asarray(Image.open('/home/user/game-fmly-testl-/docs/sprites/farmer_turn.webp').convert('RGB')).astype(np.float32)[:,16:560]; dx,dy=json.load(open('v2/off.json'))['0']
# чистые стыки: рядом с границей части — ровный цвет без тёмной линии
for i,col0 in((DE,'4672B5'),(SH,'E05649'),(SK,'FDD0AF'),(BO,'9E633E')):
    m=c==i; near=m&(nd.distance_transform_edt(m|(c==0))<11); Lc=C@np.array([.3,.59,.11],np.float32); base_=H(col0); lim=(base_@np.array([.3,.59,.11]))*(.93 if i!=SH else .80); bad=near&(Lc<lim)&(y<1.1); C[bad]=base_; D[bad]=H(sh[i])
e=np.radians(10); X=480+x*PX; Y=720-((y-.95)*np.cos(e)-z*np.sin(e))*PX; U_=X+dx; V_=Y+dy; U_=U_/SC; V_=V_/SC   # точка рисунка (вид спереди)
front=ok&(nor[...,2]>.15)&(y>.6)&(y<1.12)&(np.abs(x)<.24)&(z>.0)
AL=A@np.array([.3,.59,.11],np.float32); gold=(A[...,0]>190)&(A[...,1]>140)&(A[...,2]<120); 
smp=lambda q,u,v:np.stack([nd.map_coordinates(q[...,i],[v,u],order=1,mode='nearest') for i in range(3)],-1)
for s in(-1,1):
    q=front&(c==BR)&(x*s>0); aw=np.zeros(gold.shape,bool); aw[470:640,:]=1; ys,xs=np.where(gold&aw&((np.arange(A.shape[1])[None]>268)==(s>0))); print('пряжка',s,'модель',U_[q].mean().round(1),V_[q].mean().round(1),'рисунок',xs.mean().round(1),ys.mean().round(1),len(xs)); du,dv=xs.mean()-U_[q].mean(),ys.mean()-V_[q].mean()
    r_=np.hypot((U_+du-xs.mean())/24,(V_+dv-ys.mean()-1)/27); p=front&(x*s>0)&(r_<1); col_=smp(A,U_[p]+du,V_[p]+dv); C[p]=col_; D[p]=col_*.9; c[p]=BR
Image.fromarray(A[380:560].astype('uint8')).resize((1088,360)).save('v2/ca.png')
# воротник: линии с рисунка; джинс — ровный цвет без грязи
m=(c==DE)&(C@np.array([.3,.59,.11],np.float32)>90); C[m]=H('4672B5'); D[m]=H('3A5C8E')
col_=smp(A,U_,V_); LA=col_@np.array([.3,.59,.11],np.float32)
p=front&(c==SH)&(y>.955)&(np.abs(x)<.125)&(nor[...,2]>.5); k_=np.clip((105-LA)/35,0,1)*p; k_=k_[...,None]; C=C*(1-k_)+INK*k_; D=D*(1-k_)+INK*k_
g2=lambda q:q[ix[0],ix[1]]
Image.fromarray(np.clip(g2(C),0,255).astype('uint8')).save('v2/tx/col.png'); Image.fromarray(np.clip(g2(D),0,255).astype('uint8')).save('v2/tx/shade.png'); Image.fromarray(np.repeat((g2(c)*20)[...,None],3,2)).save('v2/tx/id.png'); np.savez_compressed('v2/tx/map.npz',U=U_.astype('f4'),V=V_.astype('f4'))
