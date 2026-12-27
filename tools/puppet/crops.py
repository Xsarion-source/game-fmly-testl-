import os; R=os.path.dirname(os.path.abspath(__file__))+'/../../'; O=R+'tests/out/puppet/'; os.makedirs(O,exist_ok=True)
from PIL import Image, ImageDraw
I=Image.open(R+'docs/sprites/farmer_turn.webp').convert('RGB'); V=dict(f0=(22,548,287),f45=(550,1056,818),f135=(1541,2034,1786),f180=(2044,2550,2296))
for k,(a,b,c) in V.items():
    o=Image.new('RGB',(900,1080),'white'); o.paste(I.crop((a,60,b,1060)),(450-(c-a),40)); o.save(O+k+'.png')
def z(k,b,s,step=20):
    c=Image.open(O+k+'.png').crop(b).resize(((b[2]-b[0])*s,(b[3]-b[1])*s),Image.LANCZOS); d=ImageDraw.Draw(c)
    for x in range((b[0]//step+1)*step,b[2],step): d.line([((x-b[0])*s,0),((x-b[0])*s,c.height)],fill=(0,150,0) if x%100 else (220,0,200),width=1); d.text(((x-b[0])*s+2,2),str(x),fill=(0,0,0))
    for y in range((b[1]//step+1)*step,b[3],step): d.line([(0,(y-b[1])*s),(c.width,(y-b[1])*s)],fill=(0,150,0) if y%100 else (220,0,200),width=1); d.text((2,(y-b[1])*s+2),str(y),fill=(0,0,0))
    c.save(O+'z_'+k+'.png')
for k in V: z(k,(250,440,650,1030),3)
