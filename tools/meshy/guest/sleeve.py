# рукав футболки: ровная трубка от плеча до локтя, рисуется поверх руки (вместо закатанного рукава модели)
import os, cv2, numpy as np
INK=np.array([74,36,22.]); H=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],float); st=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
W0,W1=.070,.073; Y,X=np.mgrid[0:1440,0:960].astype(np.float32); SS=4
def sleeve(Ps,Ph,toward,PX,top,fr=False):   # плечо, край, наклон отверстия к зрителю (−1…1) → цвет, прозрачность, доля вдоль рукава, расстояние до края фигуры
    v=Ph-Ps; L=max(np.hypot(*v),1.); d=v/L; p=np.array([-d[1],d[0]]); w0,w1=(.061*PX,.066*PX) if fr else (W0*PX,W1*PX); b=w1*np.clip(abs(toward),.10,.9); s=-1 if toward>0 else 1; a=np.linspace(0,2*np.pi,90)[:,None]
    pts=np.r_[Ps+w0*(np.cos(a)*d+np.sin(a)*p),Ph+b*np.cos(a)*d+w1*np.sin(a)*p]; m=np.zeros((1440,960),np.uint8); cv2.fillPoly(m,[np.round(cv2.convexHull(pts.astype(np.float32))*256).astype(np.int32)],255,cv2.LINE_AA,8)
    al=m/255.; di=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5); x,y=X-Ps[0],Y-Ps[1]; t=x*d[0]+y*d[1]; n=(x*p[0]+y*p[1])/(w0+(w1-w0)*np.clip(t/L,0,1)); c=np.sqrt(np.clip(1-n*n,0,1)); g=np.clip(t/L,.35,1); q=(t-s*b*c*g)/L
    aa=1.3/L; k=(st(.36-aa,.36+aa,q)*(1-st(.72-aa,.72+aa,q)))[...,None]; col=top*(1-k)+H('F8F3E8')*k; sh=st(.62,.78,n*np.sign(p[0] or 1))[...,None]*.13*(st(.40,.75,q)[...,None] if fr else 1); col=col*(1-sh)
    if s<0: i=st(1-aa,1+aa,q)[...,None]; col=col*(1-i)+top*.70*i; e=np.clip(3.4-np.abs(q-1)*L+.5,0,1)[...,None]; col=col*(1-e)+INK*e
    return col,al,q,di
