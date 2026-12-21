"""Поля картинкой: python3 tools/blockout/cut_fields.py  (исходники docs/sprites/field_*.webp: soil 2×1, культуры 2×2 по 1000 px)"""
from PIL import Image
import numpy as np, os, glob
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites')
def load(f):
    a = np.array(Image.open(f).convert('RGBA')); a[a[..., 3] < 24] = 0; return Image.fromarray(a)
def small(im, w, h):   # уменьшение с предумноженной альфой — без цветной каймы от мусора в прозрачных точках
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
so = load(f'{S}/field_soil.webp'); at = Image.new('RGBA', (800, 210))
for i in range(2): at.paste(small(so.crop((i * 1000 + 76, 314, i * 1000 + 924, 744)), 396, 201), (i * 400 + 2, 2))
at.save(f'{D}/f_soil.webp', quality=88, method=6)
def carrot_ripe():   # созревшая морковь: одно растение с листа, утопленное в землю, и посадка 3×3 заново
    import math, random
    from PIL import ImageDraw, ImageFilter
    im = load(f'{S}/field_carrot_ripe.webp'); a = np.array(im); solid = a[..., 3] > 200
    seen = np.zeros(solid.shape, bool); st = [(1440, 475)]; seen[st[0]] = True   # связная область крайнего левого растения
    while st:
        y, x = st.pop()
        for u, v in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if solid[u, v] and not seen[u, v] and v < 640: seen[u, v] = True; st.append((u, v))
    a[~np.array(Image.fromarray(seen).filter(ImageFilter.MaxFilter(3)))] = 0
    ys, xs = np.where(seen); base = 1580   # подошва корня на листе
    cx = 475; cut = 96                            # на сколько утопить (px листа)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; lim = base - cut + 16 * np.sqrt(np.clip(1 - ((xx - cx) / 105.) ** 2, 0, 1)) + 3 * np.sin(xx * .21)
    a[yy > lim] = 0; pl = Image.fromarray(a).crop((300, 1080, 660, 1580)); soil = base - cut - 1080
    d = ImageDraw.Draw(pl); r = random.Random(4)
    for i in range(46):   # валик земли у основания
        t = math.pi * (i + .5) / 46; x = cx - 300 - math.cos(t) * 112; y = soil + 6 + 14 * math.sin(t); q = r.uniform(7, 13); d.ellipse((x - q, y - q * .55, x + q, y + q * .6), fill=(0x5c, 0x3a, 0x24, 255))
    for i in range(30):
        t = math.pi * r.random(); x = cx - 300 - math.cos(t) * 112; y = soil + 4 + 13 * math.sin(t); q = r.uniform(3, 6); d.ellipse((x - q, y - q * .5, x + q, y + q * .5), fill=(0x94, 0x64, 0x3e, 255))
    k = 1.15; pl = small(pl, int(pl.width * k), int(pl.height * k)); ax, ay = int((cx - 300) * k), int(soil * k)
    out = Image.new('RGBA', (2000, 2000))
    for i, j in sorted(((i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)), key=sum): out.alpha_composite(pl, (1000 + (i - j) * 236 - ax, 1500 + (i + j) * 118 - ay))
    return out
for f in glob.glob(f'{S}/field_*.webp'):
    n = os.path.basename(f)[6:-5]
    if n in ('soil', 'carrot_ripe'): continue
    im = load(f); at = Image.new('RGBA', (2048, 512))
    for i in range(4): at.paste(small(im.crop((i % 2 * 1000, i // 2 * 1000, i % 2 * 1000 + 1000, i // 2 * 1000 + 1000)), 512, 512), (i * 512, 0))
    if n == 'carrot': at.paste(small(carrot_ripe(), 512, 512), (1536, 0))
    at.save(f'{D}/f_{n}.webp', quality=86, method=6); print(n, os.path.getsize(f'{D}/f_{n}.webp') // 1024, 'КБ')
