# модель → массивы; точки швов склеены (fi — представитель, inv — номер склеенной точки)
import json,struct,numpy as np; from scipy.sparse import coo_matrix,diags; from scipy.sparse.csgraph import connected_components
b=open('m.glb','rb').read();n_=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n_]);Bb=b[28+n_:];pr=j['meshes'][0]['primitives'][0]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2',5121:'u1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];return np.frombuffer(Bb,'<'+t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
at=pr['attributes'];P,N,UV,J,W=[acc(at[k]) for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')];P=P.astype(float);I=acc(pr['indices']).reshape(-1,3).astype(int);names=[j['nodes'][q]['name'] for q in j['skins'][0]['joints']];W=W.astype(float)/(255 if W.dtype==np.uint8 else 65535 if W.dtype==np.uint16 else 1)
_,fi,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();nv=len(fi);F=inv[I];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])];V=P[fi]
e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nv,nv)).tocsr();A.data[:]=1;M=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def normals(V):
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n=np.zeros((nv,3));[np.add.at(n,F[:,k],f) for k in range(3)];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def smooth(a,k,l=1.):
    for _ in range(k): a=a*(1-l)+l*(M@a)
    return a
