# раскраска свиньи: python3 paint.py stand|seat → id_<…>.png (части), mud_<…>.png (грязь), <…>.pos/nor.bin (сглаженная форма). Части: 0 кожа 1 пятачок 2 ноздря 3 копыто 4 глаз 5 рот 6 язык 8 румянец 9 ухо внутри
import sys,json,struct,numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.sparse import coo_matrix,diags
K=sys.argv[1]; f={'stand':'stand','seat':'dirt'}[K]+'.glb'; T=1536; D={5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1'}
b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; pr=j['meshes'][0]['primitives'][0]
def g(i,k): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; return np.frombuffer(B,D[a['componentType']],a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
P=g(pr['attributes']['POSITION'],3).astype(float); N=g(pr['attributes']['NORMAL'],3).astype(float); UV=g(pr['attributes']['TEXCOORD_0'],2).astype(float); I=g(pr['indices'],1).reshape(-1,3).astype(int)
_,fi,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V=P[fi]; F=inv[I]; nv=len(V); e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nv,nv)).tocsr(); A.data[:]=1; M=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def scr(p):   # вид спереди, как на пробном снимке: 900×900, .0008 на точку (стоящая)
    c,s=np.cos(np.radians(5)),np.sin(np.radians(5)); return p[:,0]/.0008+450,450-((p[:,1]-.375)*c-p[:,2]*s)/.0008
if K=='stand':   # вдавленные глаза, ноздри и рот — разгладить, рисунок ляжет краской
    sx,sy=scr(V); w=np.zeros(nv); fr=V[:,2]>.3
    for x,y,a,c in((252,370,48,62),(648,370,48,62)): w=np.maximum(w,fr*ss(1.25,.9,np.hypot((sx-x)/a,(sy-y)/c)))
    w=np.maximum(w,(V[:,2]>.55)*ss(1.1,.8,np.hypot((sx-449)/120,(sy-520)/62)))
    t=(sx-450)/215; yc=636-60*np.abs(t)**2.2; w=np.maximum(w,fr*(np.abs(t)<1.25)*ss(34,18,np.abs(sy-yc))*(V[:,2]<.62))
    w=np.maximum(w,.6*ss(.02,.0,np.abs(V[:,1]-.07))*(V[:,1]<.1)); it=40
else:
    x,y,z=V.T; zs=z[(np.abs(x)<.06)&(np.abs(y-1.38)<.03)].max(); w=(z>.25)*ss(1.2,.85,np.hypot(x/.38,(y-1.04)/.24))*ss(zs-.16,zs-.24,z); w=np.maximum(w,(z>.3)*ss(1.2,.9,np.hypot((np.abs(x)-.31)/.13,(y-1.42)/.10))); it=260
V2=V.copy(); w=w[:,None]
for _ in range(it): V2=V2*(1-w)+w*(M@V2)
nr=np.zeros((nv,3)); fc=np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]); [np.add.at(nr,F[:,k],fc) for k in range(3)]
for _ in range(6): nr=M@nr
nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9)
open(K+'.pos.bin','wb').write(V2[inv].astype('<f4').tobytes()); open(K+'.nor.bin','wb').write(nr[inv].astype('<f4').tobytes())
pos=np.full((T,T,3),np.nan,'f4'); nn=np.zeros((T,T,3),'f4'); a3=UV[I]*T-.5; lo=np.maximum(np.floor(a3.min(1)).astype(int),0); hi=np.minimum(np.ceil(a3.max(1)).astype(int)+1,T)
for a,l0,h0,q in zip(a3,lo,hi,F):
    d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(d)<1e-9: continue
    X,Y=np.meshgrid(np.arange(l0[0],h0[0]),np.arange(l0[1],h0[1])); X=X.ravel(); Y=Y.ravel(); u=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d; v=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d; s=np.stack([1-u-v,u,v],1); m=s.min(1)>-.12
    if m.any(): pos[Y[m],X[m]]=s[m]@V[q]; nn[Y[m],X[m]]=s[m]@nr[q]
ok=~np.isnan(pos[...,0]); np.savez(K+'.npz',pos=pos,nn=nn,ok=ok); print(K,ok.mean().round(2),V.min(0),V.max(0))
