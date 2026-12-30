# части и грязь по готовой развёртке: python3 ids.py → id_stand[_s].png (_s — глаза закрыты), id_seat[_o].png (_o — рот открыт), mud_*.png
import numpy as np; from PIL import Image; from scipy import ndimage as nd
def save(im,ok,f): ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); Image.fromarray((im[tuple(ix)]*18).astype('uint8')).convert('RGB').save(f)
el=lambda x,y,cx,cy,a,b:((x-cx)/a)**2+((y-cy)/b)**2
q=np.load('stand.npz'); ok=q['ok']; p=q['pos'][ok]; n=q['nn'][ok]; rg=np.nan_to_num(np.load('regs.npz')['r'])[ok]; x,y,z=p.T; c_,s_=np.cos(np.radians(5)),np.sin(np.radians(5)); X=x/.0008+450; Y=450-((y-.375)*c_-z*s_)/.0008; fr=z>.3; c=np.zeros(len(p),int); ax=np.abs(X-450)
zt=z[(np.abs(x)<.05)&(np.abs(Y-470)<20)].max(); print('пятачок z',zt,z.max())
c[fr&(np.abs(Y-(633-60*np.abs(ax/212)**2.2))<10)&(ax<212)&(z<zt-.03)&(n[:,2]>-.2)]=5
c[(z>zt-.055)&(el(X,Y,449,515,152,107)<1)&(n[:,2]>.25)]=1; c[(z>zt-.07)&(el(ax,Y,70,522,24,37)<1)]=2
def fit():   # ухо — то, что выступает над гладкой головой: радиус головы от направления — многочленом, по точкам без ушей
    d=p-[0,.42,.30]; r=np.linalg.norm(d,axis=1); u=d/r[:,None]; near=(z>.06)&(z<.55)&(y>.40); X=np.abs(u[:,0]); B=np.stack([X**i*u[:,1]**j*u[:,2]**k for i in range(5) for j in range(5) for k in range(2) if i+j+k<5],1)
    t=near&(rg[:,0]<.04); a=np.flatnonzero(t)[::7]; w=np.linalg.lstsq(B[a],r[a],rcond=None)[0]; e=r-B@w; print('голова: ошибка',np.abs(e[a]).mean().round(4),'ухо выступает до',e[near].max().round(3)); return near&(rg[:,0]>.03)&(e>EAR)
import sys; EAR=float(sys.argv[1]) if len(sys.argv)>1 else .015; ear=fit()&(np.abs(x)>.12)
c[y<.071]=3; c[ear]=9   # 9 — ухо: контур по границе, а не по глубине

for f in('','_s'):
    d=c.copy()
    if f: t=(ax-198)/44; d[fr&(np.abs(t)<1)&(np.abs(Y-(368+20*(1-t*t)))<8)]=4
    else: d[fr&(el(ax,Y,198,370,29,43)<1)]=4
    im=np.zeros(ok.shape,int); im[ok]=d; save(im,ok,f'id_stand{f}.png')
# грязь стоящей: зад и брюхо по волнистому краю, кляксы на боках, щёках, лбу
def blot(cx,cy,cz,r,sd): g=np.random.RandomState(sd); m=np.linalg.norm(p-[cx,cy,cz],axis=1)<r*.72; return m|np.any([np.linalg.norm(p-(np.array([cx,cy,cz])+g.normal(0,1,3)*r*.62),axis=1)<r*g.uniform(.42,.62) for _ in range(9)],0)
an=np.arctan2(x,-z-.1); m=(z<-.12)&(y<.30+.04*np.sin(an*5+.6)+.025*np.sin(an*9)+.12*np.clip((-z-.45)/.2,0,1)); m|=(y<.235+.02*np.sin(z*22))&(z<.22)&(y>.05)&(n[:,1]<.1)
for a in((-.33,.47,-.12,.085,1),(.34,.44,-.05,.08,2),(-.22,.62,-.38,.06,3),(.12,.70,-.25,.07,4),(-.26,.36,.44,.055,5),(.27,.40,.42,.05,6),(.07,.66,.37,.06,7),(.27,.62,.30,.06,8),(-.34,.36,.10,.03,9),(.33,.33,.12,.032,10),(-.15,.71,-.05,.03,11)): m|=blot(*a)
m&=~np.isin(c,(1,2,3)); im=np.zeros(ok.shape,int); im[ok]=m; save(im,ok,'mud_stand.png'); hd=np.zeros(ok.shape,int); hd[ok]=rg[:,1]>.5; save(hd,ok,'t.png'); a=np.asarray(Image.open('mud_stand.png')).copy(); a[...,1]=np.asarray(Image.open('t.png'))[...,0]; Image.fromarray(a).save('mud_stand.png')
q=np.load('seat.npz'); ok=q['ok']; p=q['pos'][ok]; n=q['nn'][ok]; x,y,z=p.T; X=x/.0016667+450; Y=450-(y-.95)/.0016667; ax=np.abs(X-450); fr=(z>.25)&(n[:,2]>-.1); T=ok.shape[0]
t=np.asarray(Image.open('dtex1.png').resize((T,T),Image.BOX)).astype(float); t=nd.median_filter(t,(3,3,1))[ok]; R,G,B=t.T; br=(R-B>38)&(R<200)&(G<140)&(R>70)
hand=(np.abs(x)>.78)&(y>.9); foot=(z>.72)&(y<.45)&(np.abs(x)>.52)
print('кисти',(hand&br).sum(),'стопы',(foot&br).sum(),[p[foot&br].min(0).round(2),p[foot&br].max(0).round(2)])
c=np.zeros(len(p),int); zt=z[(ax<40)&(np.abs(Y-190)<15)].max(); c[br&(hand|foot)]=3
c[(z>zt-.10)&(el(X,Y,450,228,127,99)<1)&(n[:,2]>.25)]=1; c[(z>zt-.12)&(el(ax,Y,55,226,21,34)<1)&fr]=2
c[fr&(c==0)&(el(ax,Y,300,285,58,42)<1)]=8
r=np.hypot((ax-185)/50,(Y-178)/57); e=fr&(np.abs(r-1)<.16)&(Y<176); c[e]=4
S=fr&~np.isin(c,(1,2))&(z<zt-.06); yt=325+28*(1-(ax/161)**2)
for f in('','_o'):
    d=c.copy()
    if f: mo=S&(ax<172)&(Y>yt)&(Y<325+185*np.sqrt(np.clip(1-(ax/172)**2,0,1))); d[mo]=5; d[mo&(el(X,Y,450,478,100,72)<1)]=6
    else: d[S&(ax<158)&(np.abs(Y-(338+60*(1-(ax/158)**2)))<9)]=5
    im=np.zeros(ok.shape,int); im[ok]=d; save(im,ok,f'id_seat{f}.png')
m=br&~(hand|foot)&~np.isin(c,(1,2)); im=np.zeros(ok.shape,int); im[ok]=m; im=(nd.gaussian_filter(im*1.,1.5)>.5).astype(int); save(im,ok,'mud_seat.png')
