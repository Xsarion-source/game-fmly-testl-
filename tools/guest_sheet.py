# Схемы для гостей (задачи guests, guest_turn, guest_hats1, guest_hats2). Из листа мальчика берём позу и размер, голова — болванкой без волос и шляпы.
# python3 tools/guest_sheet.py            → docs/sprite-guides/guest_places.png (пять одинаковых фигур вполоборота), guest_heads.png (3 ряда голов × 5 сторон, под шляпы)
# python3 tools/guest_sheet.py turn N     → guest_sheet.png: гость N (1–5) с одобренного docs/sprites/guests.webp на втором месте листа пяти сторон; дальше prompt.py guest_turn
# python3 tools/guest_sheet.py turn N helpers1 → helpers1_N.png: помощник N с листа docs/sprites/helpers1.webp (или helpers2); дальше prompt.py helper_<имя>_turn
import sys, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
G='docs/sprite-guides/'; INK=(74,36,22); C1,C2,C3=(226,226,226),(205,205,205),(184,184,184)
def boxes(im,big=20000):
    m=nd.binary_closing(np.asarray(im).min(2)<235,iterations=3); l,_=nd.label(m); return sorted((s[1].start,s[0].start,s[1].stop,s[0].stop) for i,s in enumerate(nd.find_objects(l),1) if (l[s]==i).sum()>big)
T=Image.open('docs/sprites/farmer_turn.webp').convert('RGB'); B=boxes(T)
def skull(d,cx,cy,k,view,face=True):   # cx,cy — середина головы, k — масштаб к листу мальчика; view 0 спереди, 1 вполоборота, 2 сбоку, 3 сзади вполоборота, 4 сзади
    w=max(3,round(6*k)); E=lambda x,y,a,b,f=C1:d.ellipse((cx+(x-a)*k,cy+(y-b)*k,cx+(x+a)*k,cy+(y+b)*k),fill=f,outline=INK,width=w); L=lambda p:d.line([(cx+x*k,cy+y*k) for x,y in p],fill=INK,width=w,joint='curve')
    ears={0:(-138,138),1:(),2:(),3:(),4:(-138,138)}[view]
    for x in ears: E(x,38,26,32)
    if view==2: d.polygon([(cx+x*k,cy+y*k) for x,y in((112,28),(148,50),(112,70))],fill=C1,outline=INK,width=w)
    E(0,0,136,146)
    if view==2: d.ellipse((cx+90*k,cy+34*k,cx+128*k,cy+64*k),fill=C1); E(-28,38,24,32)
    if view==1: E(-104,38,24,32)
    if view==3: E(104,38,24,32)
    if face and view<3:
        for x in {0:(-58,58),1:(-14,84),2:(84,)}[view]: d.ellipse((cx+(x-12)*k,cy+13*k,cx+(x+12)*k,cy+47*k),fill=INK)
        if view<2: n={0:0,1:46}[view]; L([(n-6,62),(n+6,62)]); L([(n-28,88),(n,98),(n+28,88)])
def places():
    b=B[1]; c=np.asarray(T.crop((b[0]-8,b[1]-8,b[2]+8,b[3]+8))).astype(int); lum=c@[.3,.59,.11]; m=nd.binary_fill_holes(c.min(2)<235); m=nd.binary_opening(m,iterations=2)
    H=490-b[1]+8; body=m.copy(); body[:H-6]=0; r,g,bl=c[...,0],c[...,1],c[...,2]
    red=(r-g>70)&(r>150)&(bl<150); red=nd.binary_closing(red,iterations=6); blue=nd.binary_closing((bl>r+30),iterations=6); boot=body&~blue&~red&(np.indices(m.shape)[0]>m.shape[0]-125); skin=(r>225)&(g>140)&(bl>110)&(r-bl>40)&~red
    skin=nd.binary_closing(skin,iterations=3)
    skin[:H+100]&=(np.indices(m.shape)[1][:H+100]>m.shape[1]*.42)&(np.indices(m.shape)[0][:H+100]<H+28)   # пряжки — не кожа
    o=np.full(c.shape,255); o[body]=C2; o[body&skin]=C1; o[boot]=C3
    dark=(lum<115)&body; edge=nd.distance_transform_edt(m)<9; hand=nd.binary_dilation(skin,iterations=7); yy=np.indices(m.shape)[0]
    o[dark&(edge|(hand&(yy>H+120)))]=INK
    im=Image.fromarray(o.astype('uint8')); S=Image.new('RGB',T.size,'white'); d=ImageDraw.Draw(S); W=T.width/5
    for i in range(5):
        x=round(W*(i+.5)-im.width/2); S.paste(im,(x,b[1]-8)); skull(d,W*(i+.5)+6,340,1,1)
    S.save(G+'guest_places.png')
def heads():
    S=Image.new('RGB',(3200,1800),'white'); d=ImageDraw.Draw(S)
    for r in range(3):
        for v in range(5): skull(d,320+640*v,360+600*r,1.12,v)
    S.save(G+'guest_heads.png')
def turn(n,src='guests'):
    F=Image.open(f'docs/sprites/{src}.webp').convert('RGB'); g=boxes(F,F.width*F.height*.004)
    if len(g)!=5: sys.exit(f'на листе гостей нашлось фигур: {len(g)}, нужно 5')
    g=g[n-1]; b=B[1]; k=T.height/F.height; k=min(k,(T.height-20)/(g[3]-g[1])); c=F.crop((g[0]-6,g[1]-6,g[2]+6,g[3]+6)); c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    S=Image.new('RGB',T.size,'white'); S.paste(c,(round((b[0]+b[2])/2-c.width/2),round(b[3]+6*k-c.height))); a=np.asarray(S).copy(); a[a.min(2)>246]=255; Image.fromarray(a).save(G+('guest_sheet.png' if src=='guests' else f'{src}_{n}.png'))
if sys.argv[1:2]==['turn']: turn(int(sys.argv[2]),*sys.argv[3:4])
else: places(); heads()
