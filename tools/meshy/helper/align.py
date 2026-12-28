# Лист пяти сторон помощника от Gemini → docs/sprites/helper_<кто>_turn.webp: каждая фигура сдвинута и увеличена так, чтобы тело легло на тело мальчика (farmer_turn). Тогда все рамки мальчика (голова, кисти, пряжки) годятся и помощнику.
# python3 tools/meshy/helper/align.py <лист> <кто>
import sys, numpy as np, cv2; from PIL import Image; from scipy import ndimage as nd; from scipy.optimize import minimize
T=Image.open('docs/sprites/farmer_turn.webp').convert('RGB'); V=Image.open(sys.argv[1]).convert('RGB').resize(T.size,Image.LANCZOS)
def boxes(im):
    m=nd.binary_closing(np.asarray(im).min(2)<235,iterations=3); l,_=nd.label(m); return sorted((s[1].start,s[0].start,s[1].stop,s[0].stop) for i,s in enumerate(nd.find_objects(l),1) if (l[s]==i).sum()>20000)
bt,bv=boxes(T),boxes(V); assert len(bv)==5,bv; t=np.asarray(T); v=np.asarray(V); lt=(255-t.min(2)).astype(np.float32); out=np.full(t.shape,255,np.uint8)
ink=lambda a:cv2.GaussianBlur((np.asarray(Image.fromarray(a).convert('L'))<100).astype(np.float32),(0,0),5)
it,iv=ink(t),ink(v)
for k in range(5):
    x0,_,x1,_=bt[k]; a,b=max(x0-8,0),min(x1+8,t.shape[1]); R=it[500:1060,a:b]; cv=(bv[k][0]+bv[k][2])/2; ct=(x0+x1)/2
    vb=v.copy(); vb[:,:max(bv[k][0]-6,0)]=255; vb[:,bv[k][2]+6:]=255; ib=iv.copy(); ib[:,:max(bv[k][0]-6,0)]=0; ib[:,bv[k][2]+6:]=0
    M=lambda p:np.array([[p[0],0,ct+p[1]-p[0]*cv],[0,p[0],1036+p[2]-p[0]*1036]],np.float32)
    f=lambda p:-float((cv2.warpAffine(ib,M(p),(t.shape[1],t.shape[0]))[500:1060,a:b]*R).sum()/np.sqrt((cv2.warpAffine(ib,M(p),(t.shape[1],t.shape[0]))[500:1060,a:b]**2).sum()+1))
    best=min((minimize(f,[s,d,0],method='Nelder-Mead',options=dict(initial_simplex=[[s,d,0],[s+.02,d,0],[s,d+8,0],[s,d,8]],maxiter=90)) for s in(1,1.05) for d in(-24,0,24)),key=lambda r:r.fun); p=best.x
    if abs(p[0]-1)<.006 and abs(p[2])<3: p=[1,p[1],p[2]]
    print(k,'масштаб %.3f сдвиг %.1f %.1f'%(p[0],ct+p[1]-cv,p[2]),'совпадение %.3f'%(-best.fun/np.sqrt((R**2).sum())))
    q=cv2.warpAffine(vb,M(p),(t.shape[1],t.shape[0]),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)); out=np.minimum(out,q)
out[out.min(2)>246]=255; Image.fromarray(out).save(f'docs/sprites/helper_{sys.argv[2]}_turn.webp',quality=95,method=6)
