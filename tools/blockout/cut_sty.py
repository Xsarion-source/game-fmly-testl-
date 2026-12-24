# свинарник: python3 tools/blockout/cut_sty.py — docs/sprites/sty, pig_floor, pig_props, pig_fence .webp → tools/blockout/ (тени уже на картинках)
# забор одной картинкой → три слоя: pig_left и pig_right (у стен свинарника), pig_front (перед свиньями). У стены забор кончается ЦЕЛЫМ столбом вплотную к ней; опорные точки — в build.js, L.penRing
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
def save(o, k, n):
    o = np.asarray(o).copy(); o[o[..., 3] < 6] = 0; im = Image.fromarray(o)
    im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=89, method=6); print(n, os.path.getsize(f'{D}/{n}.webp') // 1024, 'КБ')
op = lambda n: Image.open(f'{S}{n}.webp').convert('RGBA')
save(op('sty').crop((0, 240, 2000, 1680)), .6, 'sty')
save(op('pig_floor'), .7, 'pig_floor')
P = op('pig_props')
for x, n in ((582, 'pig_feed0'), (45, 'pig_feed1')): save(P.crop((x, 430, x + 540, 785)), .8, n)   # кормушка: пустая, полная
save(P.crop((1170, 390, 1900, 765)), .8, 'pig_puddle')
a = np.asarray(op('pig_fence')).copy(); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W]
V, R, L = np.array([830, 243]), np.array([1840, 746]), np.array([162, 573])   # середины оснований угловых столбов: дальний, правый, левый
top = np.select([xx < 223, xx < 433, xx < 830, xx < 1443, xx < 1567, xx < 1777], [0, 446 + .49 * (xx - 205), 485, 620, 662, 638 + .494 * (1777 - xx)], 0)   # граница: выше — дальние стороны, ниже — ближние
front = yy > top
cut = lambda m: np.where(m[..., None], a, 0).astype(np.uint8)
def shift(o, d): r = np.zeros_like(o); im = Image.new('RGBA', (W, H)); im.paste(Image.fromarray(o), tuple(int(round(v)) for v in d)); return im
def over(b, t): b = Image.fromarray(b); b.alpha_composite(t); return b
solid = a[..., 3] > 170; OFF = .16   # центр последнего столба — в 0,16 клетки от стены (столб шириной 0,27)
tl = V + (L - V) / 3 * OFF; pl = cut(~front & solid & (((xx >= 433) & (xx < 558)) | ((xx < 582) & (xx >= 433) & (yy > 356))))
save(over(cut(~front & (xx >= 223) & (xx < tl[0])), shift(pl, tl - V - (np.array([496, 408]) - V))), .625, 'pig_left')
tr = V + (R - V) / 4.5 * (3 + OFF); pr = cut(~front & solid & (((xx >= 1440) & (xx < 1564)) | ((xx > 1412) & (xx < 1564) & (yy > 522))))
save(over(cut(~front & (xx > tr[0])), shift(pr, tr - np.array([1503, 578]))), .625, 'pig_right')
save(cut(front), .625, 'pig_front')
