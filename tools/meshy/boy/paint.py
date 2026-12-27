# раскраска модели мальчика под одобренный рисунок: base.png → col.png (свет), shade.png (тень), id.png (части для обводки)
import struct, json, numpy as np, cv2; from PIL import Image; from scipy import ndimage as nd
f=open('m.glb','rb'); f.read(12); n,t=struct.unpack('<II',f.read(8)); j=json.loads(f.read(n)); n,t=struct.unpack('<II',f.read(8)); B=f.read(n)
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); T={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; return np.frombuffer(B,T,a['count']*k,o).reshape(-1,k)
p=j['meshes'][0]['primitives'][0]; P,N,U,F=acc(p['attributes']['POSITION']),acc(p['attributes']['NORMAL']),acc(p['attributes']['TEXCOORD_0']),acc(p['indices']).reshape(-1,3).astype(int)
a=np.asarray(Image.open('base.png').convert('RGB')).astype(np.float32); S=a.shape[0]; pos=np.zeros((S,S,3),np.float32); nor=np.zeros((S,S,3),np.float32); ok=np.zeros((S,S),bool)
for t in F:   # положение на теле и нормаль для каждой точки развёртки
    q=U[t]*S-.5; x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S-1); d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(d)<1e-9: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((X-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(Y-q[0,1]))/d; v=((q[1,0]-q[0,0])*(Y-q[0,1])-(X-q[0,0])*(q[1,1]-q[0,1]))/d; m=(u>-.02)&(v>-.02)&(u+v<1.02); Y,X,u,v=Y[m],X[m],u[m][:,None],v[m][:,None]; pos[Y,X]=P[t[0]]*(1-u-v)+P[t[1]]*u+P[t[2]]*v; nor[Y,X]=N[t[0]]*(1-u-v)+N[t[1]]*u+N[t[2]]*v; ok[Y,X]=True
x,y,z=pos[...,0],pos[...,1],pos[...,2]; r,g,b=a[...,0],a[...,1],a[...,2]; L=a@np.array([.3,.59,.11],np.float32)
LL0=L
straw=ok&(r>200)&(g>165)&(r-b>70)&(y>1.0); br=straw&(np.hypot(x,z)>.36); M=np.c_[x[br],z[br],np.ones(br.sum())]; k=np.linalg.lstsq(M,y[br],rcond=None)[0]; h=y-(x*k[0]+z*k[1]+k[2]); print('поля: наклон',k.round(3)); cx,cz=x[br].mean(),z[br].mean(); R=np.hypot(x-cx,z-cz); print('центр шляпы',cx.round(3),cz.round(3),'купол до',R[straw&(h>.12)].max().round(3))
SK,ST,BA,HA,SH,DE,BO,SO,BR,FE=range(1,11); c=np.zeros((S,S),np.uint8); red=(r-g>70)&(r>120)&(b<140); blue=(b>r+12)&~((np.abs(x)>.34)&(y<1.0)&(y>.6)); hat=ok&(y>1.0)&((h>.0)|(R>.325)); il,iN=nd.label(ok); fr=nd.mean(straw&hat,il,range(1,iN+1)); isl=np.r_[0,fr][il]>.25; hat=ok&(y>1.0)&(((h>.03)&isl)|((R>.34)&((h>-.3)|(z<0))&~((R<.375)&(r<150)&(h<-.02)))); head=ok&(y>1.02)&~hat
c[ok]=SK; c[ok&red]=SH; c[ok&blue]=DE; c[ok&(y<.36)&~blue]=BO; c[ok&(y<.36)&(nor[...,1]<-.6)&(y<.05)]=SO
c[ok&(r>200)&(g>150)&(r-b>98)&(y<1.02)&(y>.7)&(z>.05)]=BR
cl=head&(y<1.2)&(red|blue); c[head&~cl]=SK; head&=~cl; dk=(L<105)&~red; c[head&dk]=HA; brow=head&dk&(z>.05)&(np.abs(x)>.05)&(np.abs(x)<.23)&(y>1.385)&(y<1.475); eye=head&(a.max(2)<60)&(z>.05); 
hb=nd.label(brow&(c==HA))
c[eye]=FE; c[hat]=ST; c[hat&(r<150)&(g<100)&(h<.16)&(h>.0)&(R<.33)]=BA
def comp(m,lo,hi):   # островки нужной величины
    l,n=nd.label(m); s=nd.sum(m,l,range(1,n+1)); return np.isin(l,1+np.where((s>lo)&(s<hi))[0])
c[comp(brow&(c==HA),500,9000)]=FE
l_,n_=nd.label((c==HA)|(c==FE)); ob=nd.find_objects(l_)   # брови — тёмные островки целиком внутри лба
for i_ in range(1,n_+1):
    m_=l_[ob[i_-1]]==i_; X_,Y_,Z_=np.abs(x[ob[i_-1]][m_]),y[ob[i_-1]][m_],z[ob[i_-1]][m_]
    if m_.sum()>150 and Z_.min()>.05 and X_.min()>.03 and X_.max()<.25 and Y_.min()>1.42 and Y_.max()<1.50: print('бровь',m_.sum(),X_.min().round(3),X_.max().round(3),Y_.min().round(3),Y_.max().round(3)); c[ob[i_-1]][m_]=FE
sk_=(c==SK)&(y>1.43)&(R>.26)&(((r-b>95)&(g>170))|((R>.29)&(np.abs(x)>.22))); print('уголок',sk_.sum(),a[sk_].mean(0).round() if sk_.any() else '',np.percentile(R[sk_],[5,50,95]).round(3) if sk_.any() else ''); c[sk_]=ST
c[(c==HA)&nd.binary_dilation((c==FE)&brow,iterations=7)&brow]=FE
q_=ok&(np.abs(x)>.34)&(y<1.02)&(y>.55); dbg=q_&(LL0<150); print('тёмное на кистях',np.bincount(c[dbg],minlength=11),a[dbg].mean(0) if dbg.any() else '', y[dbg].min() if dbg.any() else '',y[dbg].max() if dbg.any() else '')
c[q_&~red&(np.hypot(np.abs(x)-.40,(y-.80))<9)&((c==HA)|(c==DE)|(c==BO)|(c==FE)|(c==BR))]=SK
c[ok&(np.abs(x)>.43)&(y<1.02)&(y>.5)]=SK
W=np.stack([nd.gaussian_filter((c==i).astype(np.float32),2.2) for i in range(11)]); W[0]=0; c2=W.argmax(0).astype(np.uint8); c=np.where(ok,np.where(c==FE,FE,c2),0); c[(c==BR)&~comp(c==BR,60,1e9)]=SH
H=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32); INK=H('4A2416')
def ramp(L,pts):   # яркость исходной точки → цвет рисунка
    xs=[q[0] for q in pts]; return np.stack([np.interp(L,xs,[q[1][i] for q in pts]) for i in range(3)],-1).astype(np.float32)
LL=nd.gaussian_filter(L,.6); C=np.zeros_like(a); T={SK:[(110,H('6B3A28')),(165,H('F2A78C')),(188,H('FAB195')),(205,H('FDD0AF')),(255,H('FDD0AF'))],ST:[(80,H('A87C3E')),(130,H('C99B52')),(185,H('E9BC6A')),(208,H('F7D187')),(255,H('F7D187'))],BA:[(0,H('B27749')),(255,H('B27749'))],HA:[(40,H('6E3E27')),(66,H('7F482E')),(255,H('7F482E'))],
 SH:[(60,H('BE3A2F')),(75,H('CA4337')),(105,H('E05649')),(150,H('F36F5E')),(255,H('F36F5E'))],DE:[(36,INK),(50,H('333A58')),(60,H('3F659F')),(66,H('4672B5')),(255,H('4672B5'))],BO:[(38,INK),(62,H('7F482E')),(88,H('9E633E')),(255,H('A66B43'))],SO:[(0,H('7D4E39')),(255,H('7D4E39'))],BR:[(0,H('D79A34')),(190,H('F6C45A')),(255,H('F6C45A'))],FE:[(0,INK),(255,INK)]}
base={SK:'FDD0AF',ST:'F7D187',BA:'B27749',HA:'7F482E',SH:'E05649',DE:'4672B5',BO:'9E633E',SO:'7D4E39',BR:'F6C45A',FE:'4A2416'}; sh={SK:'F0AC8C',ST:'E1AD5B',BA:'8E5A33',HA:'643722',SH:'BE4237',DE:'3A5C8E',BO:'7F482E',SO:'5C3524',BR:'D79A34',FE:'4A2416'}; D=np.zeros_like(a)
for i,q in T.items(): m=c==i; C[m]=ramp(LL[m],q); D[m]=C[m]*np.minimum(H(sh[i])/H(base[i]),1.05)
hnd=(c==SK)&(y<1.0); C[hnd]=ramp(LL[hnd],[(90,H('8A4F3A')),(150,H('B9775C')),(200,H('FDD0AF')),(255,H('FDD0AF'))]); ln_=hnd&(np.abs(x)>.43)&((r-g>75)|(b>r)); C[ln_]=H('A0634A')
under=(c==ST)&(nor[...,1]<-.25)&(R>.35); C[under]*=H('E6AF58')/H('F7D187'); D[under]=C[under]*.93
# нос и рот — линиями с рисунка (вид спереди)
fc=(c==SK)&(z>.12)&(y>1.12)&(y<1.36)&(np.abs(x)<.2); near=(np.abs(x)<.10)&(y<1.33); wipe=fc&near&((LL<200)|(r-g>75)); C[wipe]=H('FDD0AF'); D[wipe]=H('F0AC8C'); u=1.9/946; pt=lambda A:np.array([((180+X/5-285)*u,(1033-300-Y/5)*u) for X,Y in A])
def curve(A,w):
    A=pt(A); t=np.linspace(0,len(A)-1,160); A=np.c_[[np.interp(t,range(len(A)),nd.gaussian_filter1d(A[:,i],.0) if 0 else A[:,i]) for i in(0,1)]].T; d=np.full(x.shape,9.,np.float32); ys,xs=np.where(fc); q=np.c_[x[fc],y[fc]]; d[fc]=np.sqrt(((q[:,None]-A[None])**2).sum(-1)).min(1); return np.clip((w-d)/.0016+.5,0,1)[...,None]
tint=curve([(500,440),(508,460)],.0060); C=C*(1-tint)+H('FAB195')*tint
for A,w in(([(370,598),(410,628),(470,648),(525,654),(585,648),(640,628),(682,598)],.0058),([(518,386),(495,388),(470,402),(457,430),(463,462),(480,482),(512,486)],.0050)): k_=curve(A,w); C=C*(1-k_)+INK*k_; D=D*(1-k_)+INK*k_
ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); g2=lambda q:q[ix[0],ix[1]]
Image.fromarray(np.clip(g2(C),0,255).astype('uint8')).save('col.png'); Image.fromarray(np.clip(g2(D),0,255).astype('uint8')).save('shade.png'); Image.fromarray(np.repeat((g2(c)*20)[...,None],3,2)).save('id.png'); print({i:int((c==i).sum()) for i in range(1,11)})
Image.fromarray(np.clip(np.hstack([g2(C),np.repeat((g2(c)*22.)[...,None],3,2)]),0,255).astype('uint8')).resize((2000,1000)).save('b2.png')
