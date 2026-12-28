# портреты помощника для окон — с готовой стойки вполоборота (в шапке): p_face_<кто>.webp, p_body_<кто>.webp. python3 tools/meshy/helper/face.py <кто>   — после build.sh; имя добавить в L.face в build.js
import sys, numpy as np; from PIL import Image
w=sys.argv[1]; a=np.asarray(Image.open(f'tests/out/{w}/v2/o/i0_1.png')).astype(np.float32); a[...,:3]*=a[...,3:]/255; ys,xs=np.where(a[...,3]>127); cx=(xs.min()+xs.max())//2
def save(x,y,W,H,ow,oh,n):
    p=np.pad(a,((200,200),(400,400),(0,0)))[y+200:y+200+H,x+400:x+400+W]; t=np.dstack([np.asarray(Image.fromarray(p[...,k]).resize((ow,oh),Image.LANCZOS)) for k in range(4)]); A=t[...,3:].clip(0,255); Image.fromarray(np.dstack([(t[...,:3]/np.maximum(A/255,1e-3)).clip(0,255),A]).round().astype('uint8')).save(f'tools/blockout/p_{n}_{w}.webp',quality=88,method=6)
h=ys.max()-ys.min(); s=round(h*.56); save(cx-s//2,ys.min()-round(s*.05),s,s,160,160,'face'); H=round(h*1.07); W=round(H*2/3); save(cx-W//2,ys.min()-round(h*.045),W,H,300,450,'body')
