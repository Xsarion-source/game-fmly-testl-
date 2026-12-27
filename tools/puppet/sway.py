# движение туловища и головы при ходьбе: поворот плеч навстречу шагу, наклон, покачивание. Общее для view.py и side.py
import numpy as np
from scipy import ndimage as nd
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); A,B=115.,90.   # полуоси туловища: в ширину и в глубину, точки листа
class Sway:
    def __init__(s,fr,ph,yaw,cx,belt,neck=470,D=8.,amp=22.):
        t=np.radians(yaw); s.C,s.S=np.cos(t),np.sin(t); s.cx,s.belt,s.neck=cx,belt,neck; k=np.clip((fr['arms'][1]['a']-fr['arms'][0]['a'])/(2*amp),-1.1,1.1)
        s.dl=np.radians(D)*k; s.dh=-.4*s.dl; sn=np.sin(2*np.pi*ph); c2=np.cos(4*np.pi*ph+.7); s.ro=np.radians(1.7*s.C*sn+s.S*(2.6+.9*c2)); s.rh=np.radians(-.7*s.C*sn+s.S*(.8+1.3*np.cos(4*np.pi*ph+1.5))); s.sq=3.2*c2
    def f(s,x,y):   # сдвиг точки рисунка (x,y)
        w=ss((s.belt-40-y)/170.); hd=1-ss((y-(s.neck-10))/32.); X=x-s.cx; W=np.sqrt((A*s.C)**2+(B*s.S)**2); q=np.clip(X/W,-1,1); d=q*W*(B*B-A*A)*s.S*s.C/W**2+(1-q*q)*A*B/W; dx=s.dl*d*w; dy=-np.sin(np.radians(14))*s.dl*np.clip(X,-A,A)*w
        up=np.maximum(s.belt-40-y,0); dx=dx+np.sin(s.ro)*np.where(up<170,up*w,up); dy=dy+np.sin(s.ro)*X*w+s.sq*np.clip(up/300,0,1.3)
        nx=s.dl*A*B/W+np.sin(s.ro)*(s.belt-40-s.neck); hu=np.maximum(s.neck-y,0); hx=nx+np.sin(s.rh)*hu+s.dh*110*np.clip(1-(X/175)**2,0,1)*ss(hu/90); hy=np.sin(s.rh)*X+s.sq*1.15
        return dx*(1-hd)+hx*hd,dy*(1-hd)+hy*hd
    def arm(s,i,S):   # сдвиг плеча
        p=-A if i==1 else A; X=S[0]-s.cx; up=s.belt-40-S[1]; return np.array([-s.dl*p*s.S*.95+np.sin(s.ro)*up,-np.sin(np.radians(14))*s.dl*p*s.C+np.sin(s.ro)*X+s.sq*.6])
    def warp(s,*im):
        H,W=im[0].shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(float); x,y=xx,yy
        for _ in range(3): dx,dy=s.f(x,y); x,y=xx-dx,yy-dy
        o=[]
        for a in im: o.append(np.stack([nd.map_coordinates(a[...,i],[y,x],order=1,mode='nearest') for i in range(3)],-1) if a.ndim==3 else nd.map_coordinates(a,[y,x],order=1))
        return o
