import struct, json, numpy as np
class G:
    def __init__(s,fn):
        f=open(fn,'rb'); f.read(12); n,t=struct.unpack('<II',f.read(8)); s.j=json.loads(f.read(n)); n,t=struct.unpack('<II',f.read(8)); s.B=f.read(n); j=s.j
        p=j['meshes'][0]['primitives'][0]['attributes']; s.P,s.N,s.U=[s.acc(p[k]).astype(np.float64) for k in('POSITION','NORMAL','TEXCOORD_0')]; s.F=s.acc(j['meshes'][0]['primitives'][0]['indices']).reshape(-1,3).astype(int); s.J=s.acc(p['JOINTS_0']).astype(int); s.W=s.acc(p['WEIGHTS_0']).astype(np.float64)
        k=j['skins'][0]; s.jn=k['joints']; s.names=[j['nodes'][i]['name'].replace('mixamorig:','').replace('mixamorig','') for i in s.jn]; s.ibm=s.acc(k['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(np.float64); s.par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
        s.rest=np.linalg.inv(s.ibm)[:,:3,3]
    def acc(s,i):
        a=s.j['accessors'][i]; v=s.j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); T={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; return np.frombuffer(s.B,T,a['count']*k,o).reshape(-1,k)
    def anim(s,name,u):   # матрицы костей (как двигается точка из исходной позы), u — доля цикла
        a=[q for q in s.j['animations'] if q['name']==name][0]; ov={}
        for c in a['channels']:
            sm=a['samplers'][c['sampler']]; t=s.acc(sm['input'])[:,0]; v=s.acc(sm['output']).astype(np.float64); x=u*t[-1]; i=min(max(np.searchsorted(t,x)-1,0),len(t)-2); f=np.clip((x-t[i])/(t[i+1]-t[i]),0,1); p,q=v[i],v[i+1]
            if c['target']['path']=='rotation' and p@q<0: q=-q
            r=p*(1-f)+q*f; ov[c['target']['node'],c['target']['path']]=r/np.linalg.norm(r) if c['target']['path']=='rotation' else r
        def loc(i):
            n=s.j['nodes'][i]
            if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
            T=ov.get((i,'translation'),n.get('translation',[0,0,0])); R=ov.get((i,'rotation'),n.get('rotation',[0,0,0,1])); S=ov.get((i,'scale'),n.get('scale',[1,1,1])); m=np.eye(4); m[:3,:3]=q2m(R)*np.array(S); m[:3,3]=T; return m
        W={}
        def wor(i): 
            if i not in W: W[i]=(wor(s.par[i]) if i in s.par else np.eye(4))@loc(i)
            return W[i]
        return {n:wor(i)@s.ibm[k] for k,(n,i) in enumerate(zip(s.names,s.jn))}
def q2m(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
