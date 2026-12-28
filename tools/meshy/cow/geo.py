import json,struct,numpy as np
f=open('m.glb','rb');f.read(12);n,_=struct.unpack('<II',f.read(8));j=json.loads(f.read(n));f.read(8);B=f.read()
T={5126:'f4',5125:'u4',5123:'u2',5121:'u1'};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i];b=j['bufferViews'][a['bufferView']];o=b.get('byteOffset',0)+a.get('byteOffset',0);c=C[a['type']];d=np.dtype(T[a['componentType']]);s=b.get('byteStride')or d.itemsize*c
    return np.stack([np.frombuffer(B,d,c,o+s*k) for k in range(a['count'])])
p=j['meshes'][0]['primitives'][0];A={k:acc(v) for k,v in p['attributes'].items()};P,N,UV,J,W=[A[k] for k in('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')];I=acc(p['indices']).reshape(-1,3)
names=[j['nodes'][k].get('name') for k in j['skins'][0]['joints']]
_,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel()
Bbytes=B
