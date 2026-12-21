"""Поля картинкой: python3 tools/blockout/cut_fields.py  (исходники docs/sprites/field_*.webp: soil 2×1, культуры 2×2 по 1000 px)"""
from PIL import Image
from PIL import ImageDraw, ImageFilter
import numpy as np, os, glob, math, random
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites')
def load(f):
    a = np.array(Image.open(f).convert('RGBA')); a[a[..., 3] < 24] = 0; return Image.fromarray(a)
def small(im, w, h):   # уменьшение с предумноженной альфой — без цветной каймы от мусора в прозрачных точках
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
so = load(f'{S}/field_soil.webp'); at = Image.new('RGBA', (800, 210))
for i in range(2): at.paste(small(so.crop((i * 1000 + 76, 314, i * 1000 + 924, 744)), 396, 201), (i * 400 + 2, 2))
at.save(f'{D}/f_soil.webp', quality=88, method=6)
def part(im, y, x, xmax=9999):   # одно растение с листа: связная область от точки (y, x)
    a = np.array(im); solid = a[..., 3] > 200; seen = np.zeros(solid.shape, bool); st = [(y, x)]; seen[y, x] = True
    while st:
        y, x = st.pop()
        for u, v in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= u < solid.shape[0] and 0 <= v < min(xmax, solid.shape[1]) and solid[u, v] and not seen[u, v]: seen[u, v] = True; st.append((u, v))
    a[~np.array(Image.fromarray(seen).filter(ImageFilter.MaxFilter(3)))] = 0; return a
def mound(im, cx, y, w, n=1):   # валик земли у основания: дуга шириной 2w по передней стороне
    d = ImageDraw.Draw(im); r = random.Random(4)
    for col, N, lo, hi, dy in ((0x5c3a24, 46, 7, 13, 6), (0x94643e, 26, 3, 6, 4)):
        for i in range(N):
            t = math.pi * (i + .5) / N; x = cx - math.cos(t) * w; yy = y + dy + w * .13 * math.sin(t); q = r.uniform(lo, hi) * n; d.ellipse((x - q, yy - q * .55, x + q, yy + q * .6), fill=(col >> 16, col >> 8 & 255, col & 255, 255))
def plant22(pl, ax, ay, k):   # посадка 2×2 по клетке: pl с точкой основания (ax, ay), масштаб k; холст 2000, центр клетки (1000, 1504)
    pl = small(pl, int(pl.width * k), int(pl.height * k)); out = Image.new('RGBA', (2000, 2000))
    for x, y in ((0, -185), (-371, 0), (371, 0), (0, 185)): out.alpha_composite(pl, (int(1000 + x - ax * k), int(1504 + y + 14 - ay * k)))
    return out
def carrot(sheet):   # четыре стадии моркови 2×2 из отдельных растений: росток с листа, дальше — одна и та же морковь, всё выше из земли
    one = part(load(f'{S}/field_carrot_ripe.webp'), 1440, 475, 640); cx, base, top = 475, 1580, 1332
    yy, xx = np.mgrid[0:2000, 0:2000]; res = []
    sp = Image.fromarray(part(sheet, 745, 207)).crop((107, 640, 307, 790)); mound(sp, 100, 112, 22, .5); res.append(plant22(sp, 100, 118, 1.5))
    for cut, k in ((None, 1.15), (base - top - 62, 1.5), (96, 1.5)):
        a = one.copy(); f = a.astype(int)
        if cut is None: a[(yy > 1362) | ((yy > top - 12) & (f[..., 0] > f[..., 1] - 4))] = 0; soil, w = 1356, 40
        else:
            soil = base - cut; w = 112 if cut < 150 else 98
            a[yy > soil + 16 * np.sqrt(np.clip(1 - ((xx - cx) / 105.) ** 2, 0, 1)) + 3 * np.sin(xx * .21)] = 0
        pl = Image.fromarray(a).crop((300, 1080, 660, 1620)); mound(pl, cx - 300, soil - 1080, w, .7 if cut is None else 1); res.append(plant22(pl, cx - 300, soil - 1080 + 8, k))
    return res
for f in glob.glob(f'{S}/field_*.webp'):
    n = os.path.basename(f)[6:-5]
    if n in ('soil', 'carrot_ripe'): continue
    im = load(f); at = Image.new('RGBA', (2048, 512))
    for i in range(4): at.paste(small(im.crop((i % 2 * 1000, i // 2 * 1000, i % 2 * 1000 + 1000, i // 2 * 1000 + 1000)), 512, 512), (i * 512, 0))
    if n == 'carrot':
        for i, q in enumerate(carrot(im)): at.paste(small(q, 512, 512), (i * 512, 0))
    at.save(f'{D}/f_{n}.webp', quality=86, method=6); print(n, os.path.getsize(f'{D}/f_{n}.webp') // 1024, 'КБ')
