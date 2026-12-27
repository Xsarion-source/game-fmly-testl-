# GLB из Meshy (m.glb) → mesh.npz, A.npz и раскраска tex.png без белых швов
import struct,json,io,numpy as np; from PIL import Image; from scipy import sparse; from scipy.sparse.csgraph import connected_components
Image.MAX_IMAGE_PIXELS=None
f=open('m.glb','rb'); f.read(12); n,t=struct.unpack('<II',f.read(8)); j=json.loads(f.read(n)); n,t=struct.unpack('<II',f.read(8)); B=f.read(n)
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); T={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; return np.frombuffer(B,T,a['count']*k,o).reshape(-1,k)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']); U=acc(p['attributes']['TEXCOORD_0']); F=acc(p['indices']).reshape(-1,3).astype(int)
def img(i): v=j['bufferViews'][j['images'][i]['bufferView']]; return Image.open(io.BytesIO(B[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB')
base=img(j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']); em=img(j['textures'][0]['source']); print('карта',base.size,'свечение макс',np.asarray(em.resize((256,256))).max())
b=np.asarray(base.resize((2048,2048),Image.BOX)); C=b[np.clip((U[:,1]*2047).astype(int),0,2047),np.clip((U[:,0]*2047).astype(int),0,2047)].astype(float)
_,wi,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); G=inv[F]; G=G[(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2])]; nv=len(wi); E=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); A=sparse.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(nv,nv)).tocsr(); A=((A+A.T)>0).astype(float); nc,lab=connected_components(A); s=np.bincount(lab)
print('вершин',nv,'кусков',nc,'крупные',np.sort(s)[::-1][:12])
Q=P[wi]; cnt=np.bincount(inv); K=np.stack([np.bincount(inv,C[:,i])/cnt for i in range(3)],1)
for c in np.argsort(-s)[:12]: q=Q[lab==c]; print(s[c],q.min(0).round(2),q.max(0).round(2),np.median(K[lab==c],0).astype(int))
np.savez('mesh.npz',P=P,N=N,U=U,F=F,inv=inv,Q=Q,K=K,lab=lab,G=G); sparse.save_npz('A.npz',A)

from scipy import ndimage as nd; import cv2
S=2048; t=np.asarray(base.resize((S,S),Image.LANCZOS)); m=np.zeros((S,S),np.uint8)
for q in np.round(U[F]*S).astype(np.int32): cv2.fillConvexPoly(m,q,1)
ix=nd.distance_transform_edt(~nd.binary_erosion(m>0,iterations=2),return_distances=False,return_indices=True); Image.fromarray(t[ix[0],ix[1]]).save('tex.png')
