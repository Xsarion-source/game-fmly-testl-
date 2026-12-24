"""Земля картинкой: python3 tools/blockout/cut_ground.py  (исходники docs/sprites/ground_*)"""
from PIL import Image, ImageFilter
import numpy as np, os
R = os.path.join(os.path.dirname(__file__), '..', '..'); SRC = os.path.join(R, 'docs/sprites'); OUT = os.path.dirname(os.path.abspath(__file__))
def even(im, k, tgt):   # земля: убрать крупные грязные пятна (k — сколько от них оставить), привести к светлому песочному tgt
    a = np.array(im).astype(float); t = np.tile(a, (3, 3, 1)).clip(0, 255).astype('uint8')
    b = np.array(Image.fromarray(t).filter(ImageFilter.GaussianBlur(45))).astype(float)[1024:2048, 1024:2048]
    base = np.array(tgt, float) * (1 + k * (b / b.mean((0, 1)) - 1)); return Image.fromarray((a / b * base).clip(0, 255).astype('uint8'))
for n in ('grass', 'dirt'):
    im = Image.open(f'{SRC}/ground_{n}.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS)
    if n == 'dirt': im = even(im, .25, (212, 170, 112))
    im.save(f'{OUT}/g_{n}.webp', quality=86, method=6)
sh = Image.open(f'{SRC}/ground_tufts.webp').convert('RGBA')
def cell(c, r): return sh.crop((c * 500 + 4, r * 500 + 4, c * 500 + 496, r * 500 + 496))
def green(im):   # только трава, без земли и камешков
    a = np.array(im); f = a.astype(int); g = (f[..., 1] > f[..., 0] + 4) & (f[..., 1] > f[..., 2] + 12)
    m = Image.fromarray((g * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8))
    a[..., 3] = np.minimum(a[..., 3], np.array(m)); return Image.fromarray(a)
items = [cell(0, 0), cell(1, 0), cell(2, 0), cell(3, 0), green(cell(2, 1)), green(cell(3, 1))]
W = 200; atlas = Image.new('RGBA', (W * 6, W)); meta = []
for i, im in enumerate(items):
    im = im.crop(im.split()[3].point(lambda v: 255 if v > 12 else 0).getbbox()); im.thumbnail((W - 4, W - 4), Image.LANCZOS)
    atlas.paste(im, (i * W + 2, 2)); meta.append([i * W + 2, 2, im.width, im.height])
atlas.save(f'{OUT}/g_tufts.webp', quality=90, method=6); print(meta)
def seam(im, m=110):   # стык плитки: перепад общей яркости между краями разгоняется на m px в обе стороны, рисунок не трогается
    a = np.array(im).astype(float); n = len(a); w = np.clip(1 - np.arange(n) / m, 0, 1); w = w * w * (3 - 2 * w) / 2
    for ax in (1, 0):
        b = np.moveaxis(a, ax, 0); d = b[-10:].mean(0) - b[:10].mean(0); k = np.hanning(61); k /= k.sum(); d = np.stack([np.convolve(np.pad(d[:, c], 30, 'wrap'), k, 'valid') for c in range(3)], 1)
        b += w[:, None, None] * d - w[::-1, None, None] * d
    return Image.fromarray(a.round().clip(0, 255).astype('uint8'))
import cv2
lab = lambda c: cv2.cvtColor((np.asarray(c, np.float32) / 255), cv2.COLOR_RGB2LAB)
G0 = np.median(lab(Image.open(f'{OUT}/g_grass.webp').convert('RGB')).reshape(-1, 3), 0); T0 = np.array(atlas)
for n, k in (('spring', 'p'), ('autumn', 'a'), ('winter', 'w')):   # другие сезоны: g_grass_<буква>.webp; кустики (кроме зимы) сдвинуты по цвету ровно настолько, насколько ушла трава
    im = seam(Image.open(f'{SRC}/ground_{n}.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS)); im.save(f'{OUT}/g_grass_{k}.webp', quality=88, method=6); g = np.median(lab(im).reshape(-1, 3), 0); print(n, 'трава', g.round(1), 'сдвиг', (g - G0).round(1))
    if k == 'w': continue
    l = lab(T0[..., :3]); w = np.clip((-l[..., 1] - 3) / 8, 0, 1)[..., None]; l += (g - G0) * w * np.array([1, 1, 1]); c = (cv2.cvtColor(l.astype(np.float32), cv2.COLOR_LAB2RGB) * 255).clip(0, 255)
    Image.fromarray(np.dstack([c, T0[..., 3]]).round().astype('uint8')).save(f'{OUT}/g_tufts_{k}.webp', quality=90, method=6)
# зимняя дорожка: расчищенная земля плиткой (g_dirt_w) и сугробы по краям (g_bank: дальние — видна передняя стенка, ближние — виден верх)
import json
seam(Image.open(f'{SRC}/ground_path_winter.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS)).save(f'{OUT}/g_dirt_w.webp', quality=86, method=6)
atlas = Image.new('RGBA', (640, 800)); meta = []   # четыре листа по 10; порядок: 17 дальних, потом 19 ближних; последнее число — наклон: 0 — вправо вверх, 1 — вправо вниз
for row in range(2):
    for s, f in enumerate(('snow_banks', 'snow_banks2', 'snow_banks3', 'snow_banks4')):
        sh = Image.open(f'{SRC}/{f}.webp').convert('RGBA')
        for c in range(5):
            if s == 3 and (c == 0 or row == 0 and c in (2, 4)): continue   # гладкие валики и «пещерки» выбиваются из ряда (замечания пользователя)
            im = sh.crop((c * 400, row * 562, c * 400 + 400, row * 562 + 562)); im = im.crop(im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox())
            im = im.convert('RGBa').resize((124, round(im.height * 124 / im.width)), Image.LANCZOS).convert('RGBA'); assert im.height < 98
            p = (c * 128 + 2, (row * 4 + s) * 100 + 2); atlas.paste(im, p); meta.append([*p, *im.size, int(s == 3)])
atlas.save(f'{OUT}/g_bank.webp', quality=90, method=6); json.dump(meta, open(f'{OUT}/g_bank.json', 'w')); print('сугробы', len(meta))
