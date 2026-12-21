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
