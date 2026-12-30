# свои веса стоящей: в скелете Meshy кости хвоста и спины держат щёки и бока. Остаются тело, голова, уши, хвост и по две кости на ногу
import json,struct,numpy as np; from scipy.sparse import coo_matrix,diags
D={5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1'}; b=open('stand.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; pr=j['meshes'][0]['primitives'][0]
def g(i,k): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; return np.frombuffer(B,D[a['componentType']],a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
P=g(pr['attributes']['POSITION'],3).astype(float); J=g(pr['attributes']['JOINTS_0'],4).astype(int); W=g(pr['attributes']['WEIGHTS_0'],4).astype(float); I=g(pr['indices'],1).reshape(-1,3).astype(int); nm=[j['nodes'][q]['name'] for q in j['skins'][0]['joints']]
_,fi,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V=P[fi]; F=inv[I]; nv=len(V); e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nv,nv)).tocsr(); A.data[:]=1; M=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
S=lambda t:t*t*(3-2*t); ss=lambda a,b,v:S(np.clip((v-a)/(b-a),0,1)); sm=lambda w,n:[w:=M@w for _ in range(n)][-1]
def grp(*names): return sum((W*(J==nm.index(q))).sum(1) for q in names)[fi]
O={}; x,y,z=V.T
O['ear.L_01']=sm(grp('ear.L_01','ear.L_02','ear.L'),12); O['ear.R_01']=sm(grp('ear.R_01','ear.R_02','ear.R'),12)
O['tail_06']=ss(-.575,-.605,z)*ss(.40,.44,y)
for s,sg in(('L',1),('R',-1)):
    for up,lo,zc,u,l in(('frontLwr','frontHorselink',.155,.31,.13),('rearLwr','rearFoot',-.295,.31,.13)):
        r=np.hypot(x-sg*.22,z-zc); w=ss(.31,.17,y)*ss(.17,.10,r)*(x*sg>.05); w=np.maximum(w,(y<.14)*(r<.16)*(x*sg>.05)*1.); w=sm(w,14); k=ss(.17,.09,y); O[f'{up}.{s}']=w*(1-k); O[f'{lo}.{s}']=w*k
legs=sum(v for k,v in O.items() if 'Lwr' in k or 'link' in k or 'Foot' in k); O['head']=sm(ss(.13,.33,z+.12*(y-.4)),6)*(1-legs)*(1-O['ear.L_01']-O['ear.R_01'])
O['hips']=np.clip(1-sum(O.values()),0,1); ks=list(O); w=np.stack([O[k] for k in ks],1); w/=w.sum(1,keepdims=True); t=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,t,1); ww/=ww.sum(1,keepdims=True); id_=np.array([nm.index(k) for k in ks])[t]
open('ji.bin','wb').write(id_[inv].astype('<u2').tobytes()); open('jw.bin','wb').write(ww[inv].astype('<f4').tobytes()); print({k:round(float(O[k].mean()),3) for k in ks})

# уши и голова по развёртке — для контура (ids.py)
import numpy as _n; E=_n.clip(O['ear.L_01']+O['ear.R_01'],0,1)[inv]; H=_n.clip(O['head'],0,1)[inv]+E; UV=g(pr['attributes']['TEXCOORD_0'],2).astype(float); T=1536; out=_n.full((T,T,2),_n.nan,'f4')
a3=UV[I]*T-.5; lo=_n.maximum(_n.floor(a3.min(1)).astype(int),0); hi=_n.minimum(_n.ceil(a3.max(1)).astype(int)+1,T); C=_n.stack([E,H],1)
for a,l0,h0,q in zip(a3,lo,hi,I):
    d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(d)<1e-9: continue
    X,Y=_n.meshgrid(_n.arange(l0[0],h0[0]),_n.arange(l0[1],h0[1])); X=X.ravel(); Y=Y.ravel(); u=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d; v=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d; t=_n.stack([1-u-v,u,v],1); m=t.min(1)>-.12
    if m.any(): out[Y[m],X[m]]=t[m]@C[q]
_n.savez('regs.npz',r=out)
