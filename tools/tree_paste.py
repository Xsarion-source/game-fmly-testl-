# вернуть дерево, нарисованное крупно (холст 2000), на общий лист: python3 tools/tree_paste.py birch картинка.webp
# тень остаётся с общего листа (там она одинаковая у всех), из новой картинки берётся само дерево
import sys, numpy as np
from PIL import Image, ImageFilter
SHEET = 'docs/sprite-guides/now/wild_summer.png'
BOX = {'birch': ((1150, 110, 1800, 970), (285, 54, 1715, 1946), 670), 'maple': ((1040, 1060, 1950, 1980), (67, 57, 1932, 1943), 1690), 'oak': ((50, 130, 900, 980), (65, 65, 1935, 1935), 690)}   # место на листе, место на крупном холсте, выше какого y тени не бывает
k, f = sys.argv[1:3]; (x0, y0, x1, y1), big, ys = BOX[k]; W, H = x1 - x0, y1 - y0
n = Image.open(f).convert('RGBA'); n = n if n.width == 2000 else n.convert('RGBa').resize((2000, 2000), Image.LANCZOS).convert('RGBA')
n.save(f'docs/sprites/{k}_summer_big.webp', quality=95, method=4)
c = np.asarray(n.crop(big).convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')).astype(float)
s = np.asarray(Image.open(SHEET).convert('RGBA')).copy(); old = s[y0:y1, x0:x1].astype(float)
grow = lambda m, r: np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.MaxFilter(r))) > 0
m, ob = grow(c[..., 3] > 200, 5), grow(old[..., 3] > 150, 7); print('силуэт совпал на', round(((c[..., 3] > 200) & (old[..., 3] > 200)).sum() / ((c[..., 3] > 200) | (old[..., 3] > 200)).sum(), 3))
sh = old.copy(); sh[ob] = 0; sh[:ys - y0] = 0; med = np.median(sh[sh[..., 3] > 85], 0)
for y in np.where((sh[..., 3] > 80).any(1))[0]:   # тень под стволом — ровная
    xs = np.where(sh[y, :, 3] > 80)[0]; q = np.zeros(W, bool); q[xs[0]:xs[-1] + 1] = 1; sh[y][q & ob[y]] = med
r = np.where(m[..., None], c, 0); al, sa = r[..., 3:] / 255, sh[..., 3:] / 255; oa = al + sa * (1 - al)
rgb = np.where(oa > 0, (r[..., :3] * al + sh[..., :3] * sa * (1 - al)) / np.maximum(oa, 1e-6), 0)
s[y0:y1, x0:x1] = np.concatenate([rgb, oa * 255], -1).round().clip(0, 255).astype('u1'); s[s[..., 3] < 6] = 0
im = Image.fromarray(s); im.save(SHEET); im.save('docs/sprites/trees_wild_summer.webp', quality=95, method=4)
