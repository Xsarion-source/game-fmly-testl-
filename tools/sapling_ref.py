# схема саженцев для Gemini: python3 tools/sapling_ref.py → docs/sprite-guides/guide_saplings.png
import os, math
from PIL import Image, ImageDraw, ImageFilter
S = 2; o = Image.new('RGBA', (2000 * S, 2000 * S), 'white'); INK = '#3a2a1c'
def leaf(d, x, y, ang, l, w, c):   # лист: от черенка (x, y) под углом ang
    a = math.radians(ang); p = []
    for i in range(41):
        t = i / 40; k = math.sin(math.pi * t ** .8) * w / 2; p.append((x + math.cos(a) * l * t - math.sin(a) * k, y - math.sin(a) * l * t - math.cos(a) * k))
    for i in range(40, -1, -1):
        t = i / 40; k = -math.sin(math.pi * t ** .8) * w / 2; p.append((x + math.cos(a) * l * t - math.sin(a) * k, y - math.sin(a) * l * t - math.cos(a) * k))
    p = [(u * S, v * S) for u, v in p]; d.polygon(p, fill=c); d.line(p + [p[0]], fill='#24522c', width=6 * S, joint='curve')
def line(d, p, w, c): p = [(u * S, v * S) for u, v in p]; d.line(p, fill=INK, width=(w + 12) * S, joint='curve'); d.line(p, fill=c, width=w * S, joint='curve')
# вид: ствол, цвет ствола, листья (x, y от корней, угол, длина, ширина), цвет листа
T = {(500, 830): ([(0, 0), (8, -200), (-4, -420), (4, -560)], '#8a6547', [(4, -540, 90, 150, 95), (0, -510, 25, 160, 95), (0, -500, 155, 160, 95), (0, -390, 20, 150, 85), (0, -370, 160, 150, 85), (4, -290, 30, 120, 70)], '#7cc242'),
     (1500, 830): ([(0, 0), (-6, -200), (10, -340), (70, -540)], '#8a4a3c', [(70, -530, 80, 150, 80), (66, -510, 10, 150, 80), (60, -500, 140, 140, 80), (-80, -470, 110, 140, 80), (-80, -460, 180, 140, 80), (30, -400, 0, 120, 65)], '#4c9a3e'),
     (500, 1830): ([(0, 0), (4, -300), (0, -640)], '#8a7a66', [(0, -620, 90, 150, 80), (0, -560, 50, 140, 75), (0, -550, 130, 140, 75), (0, -450, 50, 140, 75), (0, -430, 130, 140, 75), (0, -330, 55, 110, 65)], '#b6c23a'),
     (1500, 1830): ([(0, 0), (-6, -160), (4, -330), (0, -440)], '#7a5136', [(0, -430, 70, 190, 60), (0, -430, 110, 190, 60), (0, -420, 15, 210, 60), (0, -420, 165, 210, 60), (0, -380, -20, 200, 58), (0, -380, 200, 200, 58), (0, -290, 0, 170, 52)], '#3f9a5c')}
for (bx, by), (tr, tc, lv, lc) in T.items():
    sh = Image.new('RGBA', o.size); ImageDraw.Draw(sh).ellipse([(bx - 60) * S, (by - 62) * S, (bx + 330) * S, (by + 48) * S], fill=(70, 84, 104, 120)); o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9 * S))); d = ImageDraw.Draw(o)
    d.ellipse([(bx - 170) * S, (by - 62) * S, (bx + 170) * S, (by + 62) * S], fill='#7a4f30', outline=INK, width=6 * S)   # холмик земли
    line(d, [(bx - 88, by + 4), (bx - 70, by - 330)], 34, '#b98a55')   # колышек
    line(d, [(bx + x, by + y) for x, y in tr], 20, tc)
    if bx == 1500 and by == 830: line(d, [(bx + 4, by - 330), (bx - 80, by - 470)], 16, tc)   # вишня — вилкой
    line(d, [(bx - 92, by - 215), (bx + 16, by - 232)], 14, '#e0c48e')
    for x, y, a, l, w in lv: leaf(d, bx + x, by + y, a, l, w, lc)
o.resize((2000, 2000), Image.LANCZOS).convert('RGB').save(os.path.dirname(os.path.abspath(__file__)) + '/../docs/sprite-guides/guide_saplings.png', optimize=True)
