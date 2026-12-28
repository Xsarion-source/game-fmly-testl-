# кадр: тело из объёмной модели (чистые линии, мягкая тень) + голова с рисунка
import cv2; cv2.setNumThreads(1)
import sys, os, json, glob, numpy as np; from PIL import Image; from scipy import ndimage as nd
INK=np.array([74,36,22.],np.float32); SC=1.9/946*1440/2.2; PX=1440/2.2; EL=10
DIR=[(0,0,0),(1,0,-32),(2,0,-68),(3,0,-148),(4,0,180),(3,1,148),(2,1,68),(1,1,32)]   # порядок рядов: вниз, вниз-вправо, вправо, вверх-вправо, вверх, …
OFF=json.load(open('v2/off.json')); INFO=json.load(open('v2/info.json')); G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s); DT=lambda m:cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)
def near(m):   # для каждой точки — ближайшая точка вне m
    _,l=cv2.distanceTransformWithLabels(m.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); z=np.flatnonzero(~m.ravel()); t=np.zeros(l.max()+1,int); t[l.ravel()[z]]=z; return np.unravel_index(t[l],m.shape)
st=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
HD={}
def head(k):
    if k not in HD:
        h=Image.open(f'v2/head_{k}.png'); a=np.asarray(h).astype(np.float32)/255; a[...,:3]*=a[...,3:]; lo=np.asarray(Image.open(f'v2/low_{k}.png')).astype(np.float32)/255; HD[k]=np.dstack([a,lo])
    return HD[k]
def proj(p,yaw):
    a,e=np.radians(yaw),np.radians(EL); x,y,z=p; y-=.95; r=x*np.cos(a)-z*np.sin(a); f=x*np.sin(a)+z*np.cos(a); return np.array([480+r*PX,720-(y*np.cos(e)-f*np.sin(e))*PX])
HA,HJ={},json.load(open('v2/hand.json'))
ARM={0:('F','F*'),1:('S','P'),2:('N','P'),3:('B','Q'),4:('Q*','Q')}   # вид: (правая рука, левая рука); * — отражённая
def dproj(p,yaw): a,e=np.radians(yaw),np.radians(EL); return 5-(p[0]*np.sin(a)*np.cos(e)+(p[1]-.95)*np.sin(e)+p[2]*np.cos(a)*np.cos(e))
def hand(nm):
    if nm not in HA: a=np.asarray(Image.open(f'v2/hand_{nm}.png')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; HA[nm]=a
    return HA[nm],HJ[nm]
def arm_layer(k,mi,yaw,pose,sd):   # слой предплечья с кистью: цвет, прозрачность, глубина
    nm=ARM[k][(sd=='Left')^bool(mi)]; fl=nm.endswith('*'); fl^=bool(mi); q,j=hand(nm[0]); c3,w3=INFO[pose]['arm'][sd]; P0,P1=proj(c3,yaw),proj(w3,yaw); v=P1-P0; L=np.hypot(*v); L0=np.linalg.norm(np.subtract(w3,c3))*PX; f=np.clip(L/L0,.66,1.); an=np.arctan2(v[1],v[0])
    C,Wp=np.array(j['C']),np.array(j['W']); 
    if fl: C=C*[-1,1]; Wp=Wp*[-1,1]
    a0=np.arctan2(*(Wp-C)[::-1]); R=lambda t:np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); M=R(an)@np.diag([f,1])@R(-a0)*SC
    if fl: M=M@np.diag([-1,1]); C=C*[-1,1]
    m=np.c_[M,P0-M@C]; l=cv2.warpAffine(q,m,(960,1440),flags=cv2.INTER_CUBIC).clip(0,1); Y,X=np.mgrid[0:1440,0:960].astype(np.float32); t=((X-P0[0])*np.cos(an)+(Y-P0[1])*np.sin(an))/max(f*L0,1); d0,d1=dproj(c3,yaw),dproj(w3,yaw); return l[...,:3]*255,l[...,3],d0+(d1-d0)*np.clip(t,-.3,2)-.02,.06*(1-np.clip(t/.22,0,1)),(1 if sd=='Right' else 2)
BAG={}
def bag_layer(pose,yaw):   # мешочек с семенами: плоская картинка (v2/bag.png), место — «bag» из acts.py
    if 'a' not in BAG: a=np.asarray(Image.open('v2/bag.png').convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; BAG['a']=a
    a=BAG['a']; b=INFO[pose]['bag']; z=BAGW*PX/a.shape[1]; c=proj(b,yaw); m=np.array([[z,0,c[0]-z*a.shape[1]/2],[0,z,c[1]-z*a.shape[0]/2]]); l=cv2.warpAffine(a,m,(960,1440),flags=cv2.INTER_CUBIC).clip(0,1); return l[...,:3]*255,l[...,3],np.full(l.shape[:2],dproj(b,yaw)-.07),0,-1
BAGW=.30
def frame(src,pose,d,lw=8.6):
    k,mi,yaw=DIR[d]; R=lambda m:np.asarray(Image.open(f'{src}/{pose}_{yaw}_{m}.png').convert('RGBA')).astype(np.float32); c0,c1,ax,nl=[R(m) for m in range(4)]; al=c0[...,3]>127; code=np.round(ax[...,0]).astype(int); cl=np.where(al,code//16,0); pt=np.where(al,code%16,-1); dep=np.where(al,(ax[...,1]+ax[...,2]/255)/255*2.4,9)
    # крошечные обрывки частей — к соседней части
    tiny=np.zeros(al.shape,bool)
    for q in np.unique(code[al]):
        if q//16==9: continue
        m_=(code==q)&al; n,l_=cv2.connectedComponents(m_.astype(np.uint8),connectivity=4); mx=np.zeros(n); zz=np.flatnonzero(m_.ravel()); np.maximum.at(mx,l_.ravel()[zz],DT(m_).ravel()[zz]); bad=1+np.where(mx[1:]<(9 if q//16 in(5,6) else 6.5))[0]
        if len(bad): tiny|=np.isin(l_,bad)
    if tiny.any(): ij=near(tiny|~al); f_=lambda q:np.where(tiny if q.ndim==2 else tiny[...,None],q[ij[0],ij[1]],q); c0,c1,cl,pt,dep=[f_(q) for q in(c0,c1,cl,pt,dep)]
    # узкий клочок спины между рукавом и краем фигуры — к рукаву, иначе две линии сливаются в чёрную полосу
    arm_=al&(pt>0)&(pt<3); t0=al&(pt==0)&(cl!=1); op=cv2.morphologyEx(t0.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)))>0
    if arm_.any():
        sl_=t0&~op&(DT(al)<24)&(DT(~arm_)<24); n,l_,sz,_=cv2.connectedComponentsWithStats(sl_.astype(np.uint8),connectivity=8); ok_=(sz[:,3]>45); ok_[0]=0; sl_=ok_[l_]
        if sl_.any(): ij=near(~arm_); f_=lambda q:np.where(sl_ if q.ndim==2 else sl_[...,None],q[ij[0],ij[1]],q); c0,c1,cl,pt,dep=[f_(q) for q in(c0,c1,cl,pt,dep)]
    # тень: сглаженные нормали внутри каждой части
    l=nl[...,0]/127.5-1; ls=l.copy()
    for p in range(5):
        m=(pt==p)
        if m.any(): ls=np.where(m,G(l*m,6)/np.maximum(G(m,6),1e-3),ls)
    th=np.where(cl==1,-.10,np.where(cl==5,-.06,-.03)); lit=st(th-.02,th+.02,ls)
    def drop(over,on,dy): return np.roll(over,dy,0)&on&~over
    sh=drop((cl==5)&(pt>0),(cl==1)&(pt>0),15)|drop((cl==6)&(pt>2),(cl==7),9); lit=np.minimum(lit,1-st(.35,.65,G(sh,2.5)))
    # линии
    e=np.zeros(al.shape,bool); thin=np.zeros(al.shape,bool); cx=np.where((cl==9)|(cl==10),0,cl)
    for ax_ in(0,1):
        for s in(1,-1):
            q=np.roll(dep,s,ax_); i2=np.roll(cl,s,ax_); p2=np.roll(pt,s,ax_); g=q-dep; f=al&(q<8); e|=f&(i2!=cl)&(i2>0)&(i2>cl)&(i2!=9)&(cl!=9); e|=f&(p2!=pt)&((g>.010)|((pt>2)&(p2>2)&(g>=0))); e|=f&(g>.032)
    gap=(cv2.morphologyEx(al.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((1,11),np.uint8))>0)&~al; gap=cv2.morphologyEx(gap.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,1),np.uint8))>0; e|=gap   # узкая щель внутри фигуры — линией
    n,lb,sz,_=cv2.connectedComponentsWithStats(e.astype(np.uint8),connectivity=8); ok_=sz[:,4]>60; ok_[0]=0; e=ok_[lb]
    def band(m,w): return st(.38,.62,G(DT(~m)<=w/2,2.0)) if m.any() else np.zeros(m.shape)
    a2=G(al|gap,2.6)>.5; di=DT(a2); do=DT(~a2); ink=np.maximum(np.maximum(band(e,lw*.72),.9*band(thin,lw*.34)),np.clip(lw*.42-di+.5,0,1)*a2); alpha=np.clip(lw*.58-do+.5,0,1); alpha[a2]=1
    c=c1[...,:3]*(1-lit[...,None])+c0[...,:3]*lit[...,None]; ix=near(~al); c=c[ix[0],ix[1]]; ink=np.where(a2,ink,1)[...,None]; c=c*(1-ink)+INK*ink
    # руки с рисунка: по глубине перед телом или за ним
    bd=dep[ix[0],ix[1]]+3.8; bp=pt[ix[0],ix[1]]; c=c*alpha[...,None]
    for col_,a_,dz,pu,sp in sorted([arm_layer(k,mi,yaw,pose,sd) for sd in('Right','Left')]+([bag_layer(pose,yaw)] if 'bag' in INFO[pose] else []),key=lambda q:-q[2][720,480]):
        dz=dz+pu*(bp==sp); fr=G((dz<bd),1.2)*a_; fr=np.where(alpha>0,np.clip(fr,0,1),a_); bk=(a_-fr)*(1-alpha)
        c=c*(1-fr[...,None])+col_*np.where(a_>0,fr/np.maximum(a_,1e-3),0)[...,None]+col_*np.where(a_>0,bk/np.maximum(a_,1e-3),0)[...,None]; alpha=alpha*(1-fr)+fr+bk; bd=np.where(fr>.5,dz,bd)
    c=c/np.maximum(alpha,1e-3)[...,None]
    # голова
    K,hm=(5,0) if k==3 and mi and '5' in OFF else (k,mi)   # у девочки сзади влево — свой рисунок головы, не зеркало
    h=head(K); hh,ww=h.shape[:2]; I0,I1=INFO['i0'],INFO[pose]; y_=-yaw if mi else yaw; n0,n1=proj(I0['neck'],yaw),proj(I1['neck'],yaw); t0,t1=proj(I0['top'],yaw),proj(I1['top'],yaw); an=lambda v:np.arctan2(v[0],-v[1]); roll=(an(t1-n1)-an(t0-n0))*.7
    dx,dy=OFF[str(K)]; x0=(6 if k==0 else 0)*SC-dx; y0=70*SC-dy; 
    # точка кадра → точка картинки головы
    co,si=np.cos(roll),np.sin(roll); fl=np.array([[-1,0,959],[0,1,0],[0,0,1.]]) if hm else np.eye(3); mv=np.array([[co,-si,n1[0]-co*n0[0]+si*n0[1]],[si,co,n1[1]-si*n0[0]-co*n0[1]],[0,0,1]]); m=(mv@fl@np.array([[SC,0,x0],[0,SC,y0],[0,0,1.]]))[:2]; w_=lambda q,f:cv2.warpAffine(q,m,(960,1440),flags=f); H_=np.dstack([w_(h[...,:4].copy(),cv2.INTER_CUBIC),w_(h[...,4].copy(),cv2.INTER_LINEAR)]).clip(0,1)
    ha=H_[...,3]; lw_=H_[...,4]>.5; dark=(H_[...,:3]@np.array([.3,.59,.11]))<.5*ha; under=lw_&((cl==5)|(cl==6)); ha=np.where(under,0,ha); hc=H_[...,:3]*255
    # тень от головы на шею и воротник
    if k in(0,1,2): 
        s_=(np.roll(H_[...,3]>.5,20,0))&a2&((cl==1)|(cl==5))&(pt==0); s2=st(.35,.65,G(s_,2.5))[...,None]*(1-ink); c=c*(1-s2)+np.where((cl==1)[...,None],np.array([242,167,140.]),c*np.array([.86,.80,.80]))*s2
    a_=ha[...,None]; k2=np.where(under[...,None],0,1); out=c*alpha[...,None]*(1-a_)+hc*k2; A=alpha*(1-ha)+ha; out=out/np.maximum(A,1e-3)[...,None]
    return Image.fromarray(np.dstack([out,A*255]).clip(0,255).astype('uint8'))
def go(a): src,p,d,o=a; frame(src,p,d).save(f'{o}/{p}_{d}.png',compress_level=1)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as X
    src,poses,ds,o=sys.argv[1:5]; os.makedirs(o,exist_ok=True); J=[(src,p,int(d),o) for p in poses.split(',') for d in ds.split(',')]
    with X(4) as e: list(e.map(go,J))
