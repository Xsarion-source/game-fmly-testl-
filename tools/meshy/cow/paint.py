from geo import *; from PIL import Image; from scipy import ndimage as nd; import io
S=2048
# --- вмятина: точки и нормали по гладкой поверхности вокруг
C=np.array([.428,.356,.093]); dent=np.linalg.norm((P-C),axis=1)<.03; mir=np.array([1,1,-1])
fc=I[(np.linalg.norm(P[I].mean(1)*mir-C,axis=1)<.09)]; uu=np.array([(i/24,k/24) for i in range(25) for k in range(25-i)]); uu=np.c_[1-uu.sum(1),uu]
MP=np.einsum('ij,tjk->tik',uu,P[fc]).reshape(-1,3)*mir; MN=np.einsum('ij,tjk->tik',uu,N[fc]).reshape(-1,3)*mir; ii=np.argmin(((P[dent][:,None]-MP)**2).sum(2),1)
P2=P.copy(); N2=N.copy(); P2[dent]=MP[ii]; N2[dent]=MN[ii]/np.linalg.norm(MN[ii],axis=1,keepdims=True); print('dent',dent.sum(),'сдвиг',np.linalg.norm(P2-P,axis=1)[dent].round(3))   # по гладкой левой стороне носа
# --- ошейник и колокольчик — цельное кольцо: одинаковые веса; кожа рядом плавно переходит к своим (у Meshy веса шумят, кольцо мялось)
WW=np.zeros((len(P),len(names))); np.add.at(WW,(np.arange(len(P))[:,None],J.astype(int)),W); ring=np.zeros(len(names)); ring[[names.index(q) for q in('head','chest','spine_03','spine2')]]=.5,.16,.2,.14
co=P@np.array([.715,.699,0])-.3637; far=np.maximum(np.maximum(-.02-co,co-.029),0); bell=(P[:,0]>.2025)&(P[:,0]<.32)&(np.abs(P[:,2])<.057)&(P[:,1]>.15)&(P[:,1]<.31)
f=np.clip(1-far/.075,0,1); f=f*f*(3-2*f)*np.clip((P[:,1]-.20)/.06,0,1); f[bell]=1; f[(far==0)&(P[:,1]>.255)]=1; WW=WW*(1-f[:,None])+ring*f[:,None]
from scipy.sparse import coo_matrix,diags
nv=inv.max()+1; F_=inv[I]; e=np.vstack([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A_=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nv,nv)).tocsr(); A_.data[:]=1; A_=diags(1/np.asarray(A_.sum(1)).ravel())@A_
fi=np.zeros(nv,int); fi[inv]=np.arange(len(P)); V=WW[fi]; free=(np.clip((.17-np.abs(co))/.05,0,1)*np.clip((P[:,1]-.22)/.08,0,1)*(f<1)*(P[:,0]<.24))[fi][:,None]
for _ in range(40): V=V*(1-.8*free)+.8*free*(A_@V)
WW=V[inv]; q=[names.index(b) for b in('spine2','hips')]; mv=np.clip((P[:,0]+.25)/.1,0,1)[:,None]*WW[:,q]; WW[:,names.index('spine_03')]+=mv.sum(1); WW[:,q]-=mv   # эти кости в движениях жёстко вместе
WW=np.maximum(WW-np.sort(WW,1)[:,-5:-4],0)   # в точке не больше 4 костей: лишнее убираем плавно, иначе край пятна ступеньками
J2=np.argsort(-WW,1)[:,:4]; W2=np.take_along_axis(WW,J2,1); W2/=W2.sum(1,keepdims=True); J2=np.where(W2>0,J2,0)
# --- развёртка → точка в объёме
pos=np.full((S,S,3),np.nan,'f4'); nor=np.zeros((S,S,3),'f4')
for t in I:
    a=UV[t]*S-.5; lo=np.maximum(np.floor(a.min(0)).astype(int)-1,0); hi=np.minimum(np.ceil(a.max(0)).astype(int)+2,S); X,Y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]))
    M=np.array([a[1]-a[0],a[2]-a[0]]).T; D=np.linalg.det(M)
    if abs(D)<1e-9: continue
    q=np.linalg.solve(M,np.stack([X.ravel()-a[0,0],Y.ravel()-a[0,1]])); b=np.stack([1-q[0]-q[1],q[0],q[1]],1); m=b.min(1)>-.02; y,x=Y.ravel()[m],X.ravel()[m]; pos[y,x]=b[m]@P2[t]; nor[y,x]=b[m]@N2[t]
ok=~np.isnan(pos[...,0]); p=pos[ok]; n=nor[ok]; x,y,z=p.T; az=np.abs(z); print('развёртка занята',ok.mean().round(2))
# --- пятна: с вида сбоку (правый), насквозь до середины спины; слева — те же без пятна на голове
art=np.asarray(Image.open('../cow/cow_3_side.png').convert('RGB')).astype(int); body=nd.binary_fill_holes(art.min(2)<225); ys,xs=np.where(body); bx=(xs.min(),xs.max(),ys.min(),ys.max())
gray=(art.max(2)-art.min(2)<40)&(art.max(2)<135)&(art.max(2)>80); l,m=nd.label(nd.binary_opening(gray,iterations=3)); s=nd.sum(gray,l,range(1,m+1)); 
def sd(mask): return nd.gaussian_filter(nd.distance_transform_edt(mask)-nd.distance_transform_edt(~mask),7)*.984/(bx[1]-bx[0])
u=np.clip((x+.493)/.984*(bx[1]-bx[0])+bx[0],0,1499); v=np.clip(bx[3]-y/.75*(bx[3]-bx[2]),0,1499)
smp=lambda f:nd.map_coordinates(f,[v,u],order=1)
patch=np.full(len(p),-1.)
for i in np.argsort(-s)[:9]:
    q=l==i+1; cy,cx=nd.center_of_mass(q); X=(cx-bx[0])/(bx[1]-bx[0])*.984-.493; Y=(bx[3]-cy)/(bx[3]-bx[2])*.75
    if Y<.1 or s[i]<3000: continue
    print('пятно',round(X,2),round(Y,2),int(s[i])); q=nd.binary_dilation(q,iterations=4)
    if X>.12 and Y>.45: q=nd.binary_fill_holes(nd.binary_closing(q,iterations=110)); f=np.where((z>0)&(x*.715+y*.699>.38),smp(sd(q)),-1)   # голова: только справа
    elif X<-.42: continue   # кисточка
    elif X<-.28: q[:,:int(cx)]|=(np.arange(1500)[:,None]>=np.where(q.any(1))[0].min())&(np.arange(1500)[:,None]<=np.where(q.any(1))[0].max()); f=smp(sd(q)); g=az-.085; h=.035; f=np.minimum(f,g)-np.maximum(h-np.abs(f-g),0)**2/(4*h)   # круп: не заходит под хвост
    else: f=smp(sd(q))
    patch=np.maximum(patch,f)
patch=np.where((z>.05)&(((x-.225)/.075)**2+((y-.635)/.055)**2<1),1,patch)   # у рога
# --- части
B=np.interp(y,[.30,.33,.35,.38,.42,.45,.475,.495,.505],[.362,.356,.352,.356,.367,.384,.402,.425,.45]); L=np.zeros(len(p),int); col=x*.715+y*.699
jw=np.zeros((len(P),len(names))); np.add.at(jw,(np.arange(len(P))[:,None],J.astype(int)),W); ear=(az>.172+(.6-y)*.15)&(((x-.235)/.046)**2+((y-.582)/.068)**2<1)|(az>.2)&(y>.5)&(y<.65)
L[patch>0]=1
L[(y<.0465)&(y>-1)]=2
L[((x+.205)**2/.085**2+z**2/.087**2<1)&(y<.168)&(y>.062)&~((az>.078)&(x<-.215))]=3
L[(x<-.405)&(y<.228)]=4
mz=(x>B)&(y<.508); L[mz]=5
no=np.hypot(((az-.072)*.85+(y-.4425)*.5)/.0165,((y-.4425)*.85-(az-.072)*.5)/.0125)<1; L[mz&no]=6
zz=np.linspace(-.054,.052,60); yy=.3665-.0165*(np.abs(zz+.001)/.053)**2.2; md=np.min(np.hypot(z[:,None]-zz,y[:,None]-yy),1) if len(z)<1 else np.hypot(0,np.abs(y-(.3665-.0165*(np.abs(z+.001)/.053)**2.2)))*np.where(az<.054,1,99); L[mz&(x>.40)&(md<.0042)]=7
L[(((y-.538)/.027)**2+(((x-.363)**2+(az-.105)**2)/.0195**2)<1)]=8
if __import__('os').environ.get('SHUT'):   # спящая: вместо глаза — чёрточка, чуть прогнутая вниз (color_s.png, id_s.png; модель не пересобирается)
    ey=L==8; L[ey]=np.where(patch[ey]>0,1,0); t=(az-.105)*.93-(x-.363)*.36; L[(np.hypot(x-.363,az-.105)<.05)&(np.abs(t)<.032)&(np.abs(y-(.529+.012*(t/.032)**2))<.0075)]=8
L[ear]=9; cr=np.interp(az,[.16,.2,.24,.28,.32,.35],[.570,.572,.588,.598,.595,.585]); L[ear&(n[:,0]>-.1)&(y<cr-.002)&(x>.222)&(az>.185)]=10
L[(y>.636+.80*np.maximum(0,.142-az))&(az>.075)&(x>.175)&(x<.275)]=11
# ошейник: в модели это приподнятое кольцо со своими стенками; края ищем по стенкам (на разных сторонах шеи они чуть в разных местах)
Ax=np.array([-.699,.715,0]); cv=P@Ax; cvo=P@np.array([.715,.699,0])-.3637; an=np.arctan2(P[:,2],cv-.1439); EG=[]
for a0 in np.linspace(-np.pi,np.pi,37):
    d=np.abs((an-a0+np.pi)%(2*np.pi)-np.pi)<.26; lo=cvo[d&(cvo>-.0165)&(cvo<-.004)]; hi=cvo[d&(cvo>.0145)&(cvo<.030)]; EG.append((np.percentile(lo,20) if len(lo)>3 else -.011,np.percentile(hi,80) if len(hi)>3 else .023))
EG=np.array(EG); EG=nd.gaussian_filter1d(EG,1,axis=0,mode='wrap'); print('края ошейника',EG.min(0).round(4),EG.max(0).round(4)); ap=np.arctan2(z,(np.c_[x,y,z]@Ax)-.1439); gr=np.linspace(-np.pi,np.pi,37); cl=col-.3637; inb=(cl>np.interp(ap,gr,EG[:,0])-.0005)&(cl<np.interp(ap,gr,EG[:,1])+.0045)
L[inb&((y>.282)|(y>.24)&(az>.017+(.285-y)*.75)&(x<.222))]=12
L[(x>.2025)&(x<.32)&(az<.056)&(y<.292)&(y>.15)&(((y<.283)&((y<.24)|(x>=.222)|(az<=.017+(.285-y)*.75)))|((az<.021)&(col>.352)&(y<.31)))]=13
PAL=['FCFBF8','575254','4E4A4D','F5A6A8','4E4A4D','F7ACAE','A96E72','5A3024','4B2A1C','575254','F5A6A8','EFDDB8','B4733F','F8C840']   # белый чистый: на рисунке он кремовый (#FBF4E3) и на траве желтил
rgb=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in PAL])
if __import__('os').environ.get('SHUT'): rgb[8]=(36,18,14)
lab=np.full((S,S),-1); lab[ok]=L; print(np.bincount(L))
def pad(a): i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); return a[tuple(i)]
lab=pad(lab); sh='_s' if __import__('os').environ.get('SHUT') else ''; Image.fromarray(rgb[lab].astype('uint8')).save(f'color{sh}.png'); Image.fromarray((lab*18).astype('uint8')).convert('RGB').save(f'id{sh}.png'); sh and __import__('sys').exit()
nm=np.asarray(Image.open('nm.png').convert('RGB')).astype(float).copy(); w=np.zeros((S,S)); w[ok]=np.clip((.034-np.linalg.norm(p-C,axis=1))/.006,0,1); w=w[...,None]; nm=nm*(1-w)+np.array([128,128,255])*w; Image.fromarray(nm.round().astype('uint8')).save('normal.png')
# --- новый GLB
def png(f): return open(f,'rb').read()
import copy; G=copy.deepcopy(j); raw=bytearray(globals()['Bbytes']) 
def put(i,arr): A_=G['accessors'][i]; b=G['bufferViews'][A_['bufferView']]; o=b.get('byteOffset',0)+A_.get('byteOffset',0); st=b.get('byteStride') or 12; [raw.__setitem__(slice(o+st*q,o+st*q+12),arr[q].astype('<f4').tobytes()) for q in range(len(arr))]
at=G['meshes'][0]['primitives'][0]['attributes']; put(at['POSITION'],P2); put(at['NORMAL'],N2)
def putn(i,arr):
    A_=G['accessors'][i]; b=G['bufferViews'][A_['bufferView']]; t=np.dtype(T[A_['componentType']]); st=b.get('byteStride') or t.itemsize*4; o=b.get('byteOffset',0)+A_.get('byteOffset',0)
    if t.kind=='u' and arr.dtype.kind=='f': arr=np.round(arr*np.iinfo(t).max)
    for q,v in enumerate(arr.astype(t)): raw[o+st*q:o+st*q+t.itemsize*4]=v.tobytes()
putn(at['JOINTS_0'],J2); putn(at['WEIGHTS_0'],W2)
def add(b): 
    while len(raw)%4: raw.append(0)
    G['bufferViews'].append({'buffer':0,'byteOffset':len(raw),'byteLength':len(b)}); raw.extend(b); return len(G['bufferViews'])-1
G['images']=[{'bufferView':add(png('normal.png')),'mimeType':'image/png'},{'bufferView':add(png('color.png')),'mimeType':'image/png'}]; G['textures']=[{'source':0},{'source':1}]; G['materials'][0]['pbrMetallicRoughness']['baseColorTexture']={'index':1}
while len(raw)%4: raw.append(0)
G['buffers'][0]['byteLength']=len(raw); J_=json.dumps(G,separators=(',',':')).encode(); J_+=b' '*(-len(J_)%4)
open('cow.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(J_)+len(raw))+struct.pack('<I4s',len(J_),b'JSON')+J_+struct.pack('<I4s',len(raw),b'BIN\0')+bytes(raw))
