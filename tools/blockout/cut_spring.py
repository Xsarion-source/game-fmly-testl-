"""Весенние мелочи на траву: python3 tools/blockout/cut_spring.py — docs/sprites/spring_patches.webp (нижний ряд: 4 остатка снега) и spring_flowers.webp (3 ряда × 4: крокусы, подснежники, нарциссы; один, один, два, три)
→ g_spring.webp (одна картинка) + g_spring.json: [x, y, ш, в, ширина в мире, x корня 0…1, y корня 0…1]. Тень — единая #272F48 42 %."""
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
def load(f):
    a = np.asarray(Image.open(S + f).convert('RGBA')).astype(float); c, A = a[..., :3], a[..., 3] / 255
    m = (A > .02) & (A < .62) & (nd.minimum_filter(A, 5) < .62) & (c.max(-1) - c.min(-1) < 70); core = nd.binary_opening(m & (A > .12), iterations=2); k = np.median(A[core]); print(f, 'тень была', np.median(c[core], 0).astype(int), f'{k:.0%}')
    z = m & nd.binary_dilation(core, iterations=9, mask=A < .62); a[z, :3] = (39, 47, 72); a[z, 3] = np.minimum(A[z] / k, 1) * .42 * 255; return a.round().clip(0, 255).astype('u1')
def crop(a, x0, y0, x1, y1):
    q = Image.fromarray(a[y0:y1, x0:x1]); return q.crop(q.split()[3].point(lambda v: 255 if v > 12 else 0).getbbox())
p = load('spring_patches.webp'); f = load('spring_flowers.webp'); H, W = f.shape[:2]; items = []
for b in ((10, 470, 335, 665), (345, 470, 665, 665), (690, 480, 992, 665), (1025, 480, 1335, 665)): im = crop(p, *b); items.append((im, im.width * .42, .5, .8))
FK, FW = .3, .078   # сжатие картинки и размер цветка на карте
for r in range(3):
    for c in range(4):
        im = crop(f, W * c // 4 + 4, H * r // 3 + 4, W * (c + 1) // 4 - 4, H * (r + 1) // 3 - 4); a = np.asarray(im); g = np.where((a[-60:, :, 3] > 220).any(0))[0]
        items.append((im.convert('RGBa').resize((round(im.width * FK), round(im.height * FK)), Image.LANCZOS).convert('RGBA'), im.width * FW, (g.min() + g.max()) / 2 / im.width, .97))
at = Image.new('RGBA', (max(sum(i[0].width + 4 for i in items[:4]), sum(i[0].width + 4 for i in items[4:])), 200 + max(i[0].height for i in items[4:]))); m = []; x = 0
for k, (im, w, ax, ay) in enumerate(items):
    if k == 4: x = 0
    y = 0 if k < 4 else 198; at.paste(im, (x, y)); m.append([x, y, im.width, im.height, round(w, 1), round(ax, 3), ay]); x += im.width + 4
at.save(D + '/g_spring.webp', quality=92, method=6); json.dump(m, open(D + '/g_spring.json', 'w')); print(at.size, os.path.getsize(D + '/g_spring.webp') // 1024, 'КБ', m[4:7])
