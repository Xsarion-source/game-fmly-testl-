"""Поля картинкой: python3 tools/blockout/cut_fields.py  (исходники docs/sprites: field_soil.webp 2×1, культуры — листы crops_*.webp)"""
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
def mound(im, cx, y, w, n=1):   # валик земли у основания: дуга шириной 2w по передней стороне
    d = ImageDraw.Draw(im); r = random.Random(4)
    for col, N, lo, hi, dy in ((0x5c3a24, 46, 7, 13, 6), (0x94643e, 26, 3, 6, 4)):
        for i in range(N):
            t = math.pi * (i + .5) / N; x = cx - math.cos(t) * w; yy = y + dy + w * .13 * math.sin(t); q = r.uniform(lo, hi) * n; d.ellipse((x - q, yy - q * .55, x + q, yy + q * .6), fill=(col >> 16, col >> 8 & 255, col & 255, 255))
def plant22(pl, ax, ay, k):   # посадка 2×2 по клетке: pl с точкой основания (ax, ay), масштаб k; холст 2000, центр клетки (1000, 1504)
    pl = small(pl, int(pl.width * k), int(pl.height * k)); out = Image.new('RGBA', (2000, 2000))
    for x, y in ((0, -185), (-371, 0), (371, 0), (0, 185)): out.alpha_composite(pl, (int(1000 + x - ax * k), int(1504 + y + 14 - ay * k)))
    return out
def plant1(pl, ax, ay, k):   # созрело: один крупный урожай на всю клетку (одна клетка — одна единица), основание чуть ближе к зрителю от центра
    pl = small(pl, int(pl.width * k), int(pl.height * k)); out = Image.new('RGBA', (2000, 2000)); x, y = int(1000 - ax * k), int(1504 + 100 - ay * k)
    out.alpha_composite(pl.crop((max(0, -x), max(0, -y), pl.width, pl.height)), (max(0, x), max(0, y))); return out
# во сколько раз спелый урожай крупнее растений предыдущих стадий
BIG = {'carrot': 1.85, 'sunflower': 2.0, 'tomato': 2.05, 'potato': 2.3, 'beet': 2.35, 'lettuce': 1.8, 'strawberry': 1.75, 'cucumber': 1.9, 'pumpkin': 2.0}
def fat_root(pl, cx, k):   # корнеплод крупнее ботвы: оранжевое отдельно увеличиваем в k раз вокруг середины шейки, зелень остаётся сверху
    a = np.array(pl); r, g, al = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 3]
    ys = np.where(((r > g + 60) & (al > 200)).sum(1) > 20)[0]; top = ys.min(); rows = np.arange(a.shape[0])[:, None]; red = (r > g + 12) & (rows >= top - 4) & (al > 0)
    root = a.copy(); root[~red] = 0; leaf = a.copy(); leaf[red | (rows > top + 24)] = 0; cy = top + 16
    root = Image.fromarray(root); hole = Image.new('RGBA', root.size); ImageDraw.Draw(hole).ellipse((cx - 23, cy - 9, cx + 23, cy + 9), fill=(110, 44, 14, 255)); hole.alpha_composite(root)
    R = small(hole, int(pl.width * k), int(pl.height * k)); out = Image.new('RGBA', (pl.width, pl.height + 200))
    out.alpha_composite(R.crop((int(cx * k - cx), 0, int(cx * k - cx) + pl.width, R.height)).crop((0, int(cy * k - cy), pl.width, R.height)), (0, 0)); out.alpha_composite(Image.fromarray(leaf)); return out
# спелый урожай отдельной картинкой docs/sprites/crop_ripe_<культура>.webp: (середина основания x, y, масштаб, яркость[, тень на земле: x, y, полуширина, полувысота])
RIPE = {'wheat': (1035, 1815, .52, 1.16), 'corn': (1040, 1790, .5, 1.04, (860, 1700, 470, 110)), 'carrot': (215, 372, 2.0, 1.03, (175, 352, 120, 24))}   # морковь — та же картинка, что иконка товара
def ripe(n):
    im = load(f'{S}/crop_ripe_{n}.webp'); r = RIPE[n]
    if len(r) > 4: x, y, u, v = r[4]; sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).ellipse((x - u, y - v, x + u, y + v), fill=(38, 18, 8, 130)); sh = sh.filter(ImageFilter.GaussianBlur(26 * im.width / 2000 + 2)); sh.alpha_composite(im); im = sh
    return plant1(im, *r[:3])
# листы «одно растение на стадию»: строки — культуры, столбцы — 4 стадии. На стадию: (масштаб, полуширина валика земли, минус — лежит на земле: мягкая тень вместо валика[, во сколько раз увеличить корнеплод[, на сколько px утопить в землю]])
SHEETS = {'crops_wheat_carrot': {'wheat': ((1.25, 24), (1.15, 44), (1.2, 40), (1.25, 70)), 'carrot': ((1.2, 14), (1.3, 16), (1.2, 62, 1.3), (1.2, 104, 1.95, 92))},
          'crops_sunflower_corn_tomato': {'sunflower': ((1.4, 14), (1.35, 16), (1.3, 20), (1.35, 22)), 'corn': ((1.4, 16), (1.35, 18), (1.3, 20), (1.1, 30)), 'tomato': ((1.4, 14), (1.3, 28), (1.25, 30), (1.3, 32))},
          'crops_potato_beet_lettuce': {'potato': ((1.1, 14), (.98, 24), (.95, 30), (1, -130)), 'beet': ((1.1, 14), (1.15, 18), (1.05, 62), (1, -88)), 'lettuce': ((1.3, 12), (1.15, 34), (.98, -130), (1, -165))},
          'crops_strawberry_cucumber_pumpkin': {'strawberry': ((1.4, 12), (1.2, -90), (.98, -110), (1, -165)), 'cucumber': ((1.3, 14), (1.2, 40), (1.1, 48), (1, -125)), 'pumpkin': ((1.15, 16), (1.1, 20), (.95, -130), (1, -150))}}
for f, crops in SHEETS.items():
    sh = load(f'{S}/{f}.webp'); w, h = sh.width // 4, sh.height // len(crops)
    for r, (n, st) in enumerate(crops.items()):
        at = Image.new('RGBA', (2048, 512))
        for i, (k, m, *fat) in enumerate(st):
            if i == 3 and n in RIPE:
                a = np.array(small(ripe(n), 512, 512)).astype(float); a[..., :3] = (a[..., :3] * RIPE[n][3]).clip(0, 255); at.paste(Image.fromarray(a.astype('uint8')), (i * 512, 0)); continue
            pl = sh.crop((i * w, r * h, i * w + w, r * h + h)); cx = w // 2
            if fat: pl = fat_root(pl, cx, fat[0])
            base = int(np.where(np.array(pl)[..., 3] > 200)[0].max()) - (10 if fat else 4)
            if len(fat) > 1:   # низ корня уходит в землю по дуге
                base -= fat[1]; a = np.array(pl); yy, xx = np.mgrid[0:a.shape[0], 0:w]; a[yy > base - 14 + m * .13 * np.sqrt(np.clip(1 - ((xx - cx) / m) ** 2, 0, 1))] = 0; pl = Image.fromarray(a)
            big = Image.new('RGBA', (w, base + 60))
            if m < 0: ImageDraw.Draw(big).ellipse((cx + 8 + m, base - 4 + m * .3, cx + 14 - m, base + 12), fill=(38, 18, 8, 120)); big = big.filter(ImageFilter.GaussianBlur(7))
            big.alpha_composite(pl.crop((0, 0, w, base + 5)))
            if m > 0: mound(big, cx, base - int(m * .13), m, .6)
            at.paste(small(plant1(big, cx, base, BIG[n]) if i == 3 else plant22(big, cx, base, k), 512, 512), (i * 512, 0))
        at.save(f'{D}/f_{n}.webp', quality=86, method=6); print(n, os.path.getsize(f'{D}/f_{n}.webp') // 1024, 'КБ')
