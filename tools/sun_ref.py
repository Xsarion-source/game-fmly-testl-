# Схема солнца фермы → docs/sprite-guides/sun.png. Прикладывается к каждому промпту зданий и предметов. Солнце одно: тень точки высотой h ложится ровно вправо на K*h.
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os
K = .4; Z = 2; W, H = 1600*Z, 800*Z
P = lambda o, a, b, h=0, s=0: ((o[0]+(a-b)*2+s*K*h)*Z, (o[1]+(a+b)-(0 if s else h))*Z)   # a — вправо-вниз, b — влево-вниз
base = Image.new('RGBA', (W, H), 'white'); sh = Image.new('L', (W, H), 0); ob = Image.new('RGBA', (W, H), (0,0,0,0)); D, O = ImageDraw.Draw(sh), ImageDraw.Draw(ob)
def hull(p):
    p = sorted(set(p)); r = []
    for q in (p, p[::-1]):
        c = []
        for v in q:
            while len(c) > 1 and (c[-1][0]-c[-2][0])*(v[1]-c[-2][1])-(c[-1][1]-c[-2][1])*(v[0]-c[-2][0]) <= 0: c.pop()
            c.append(v)
        r += c[:-1]
    return r
def box(o, a, b, h, z=0):
    D.polygon(hull([P(o, x, y, t, 1) for x in (0, a) for y in (0, b) for t in (z, z+h)]), fill=255)
    for pts, c in (([(0,0,1),(a,0,1),(a,b,1),(0,b,1)], '#f4f5f6'), ([(0,b,0),(a,b,0),(a,b,1),(0,b,1)], '#d5d8dc'), ([(a,0,0),(a,b,0),(a,b,1),(a,0,1)], '#8f96a1')):
        O.polygon([P(o, x, y, z+t*h) for x, y, t in pts], fill=c, outline='#3c4048', width=3*Z)
box((430, 430), 75, 75, 230)                                        # дом
box((830, 520), 9, 9, 260)                                          # столб
A = (1150, 420); box(A, 9, 9, 210); box((A[0], A[1]), 9, 70, 16, 194); box((A[0]-122, A[1]+61), 9, 9, 210)   # ворота: две ноги и перекладина
s = Image.new('RGBA', (W, H), (88, 98, 112, 0)); s.putalpha(sh.filter(ImageFilter.GaussianBlur(4*Z)).point(lambda v: int(v*.45))); base.alpha_composite(s); base.alpha_composite(ob)
d = ImageDraw.Draw(base); d.ellipse([60*Z, 50*Z, 170*Z, 160*Z], fill='#ffd23a', outline='#c98f1c', width=4*Z)
f = ImageFont.load_default(34*Z); d.text((190*Z, 82*Z), 'SUN', fill='#333', font=f)
for x, y in ((430, 700), (830, 700), (1130, 700)):
    d.line([(x*Z, y*Z), ((x+150)*Z, y*Z)], fill='#d22', width=8*Z); d.polygon([((x+185)*Z, y*Z), ((x+145)*Z, (y-20)*Z), ((x+145)*Z, (y+20)*Z)], fill='#d22')
d.text((600*Z, 735*Z), 'SHADOWS GO THIS WAY', fill='#d22', font=f)
base.convert('RGB').resize((W//Z, H//Z), Image.LANCZOS).save(os.path.dirname(os.path.abspath(__file__)) + '/../docs/sprite-guides/sun.png', optimize=True)
