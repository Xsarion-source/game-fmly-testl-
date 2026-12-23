# забор пастбища: python3 tools/blockout/cut_pasture.py — docs/sprites/pasture_fence.webp → tools/blockout/past_back.webp, past_front.webp
# одна картинка забора режется на задний слой (за коровами) и передний (перед ними); две клетки у стены коровника выброшены
import os, numpy as np
from scipy import ndimage as N
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__))
a = np.asarray(Image.open(D + '/../../docs/sprites/pasture_fence.webp').convert('RGBA')).astype(float).copy()
R, G, B, A = [a[..., k].copy() for k in range(4)]; H, W = A.shape; yy, xx = np.mgrid[:H, :W]
mx, mn = a[..., :3].max(2), a[..., :3].min(2); sat = (mx - mn) / np.maximum(mx, 1)
# бежевая краска → чистый белый; трава и железо не трогаются
w = np.clip((.3 - sat) / .08, 0, 1) * np.clip((mx - 70) / 60, 0, 1) * (G <= R + 14)
L = .3 * R + .59 * G + .11 * B; L2 = 255 * (L / 255) ** .62
for k, t in enumerate((-.22, 0, .16)): a[..., k] = a[..., k] * (1 - w) + np.minimum(L2 + t * (255 - L2), 255) * w   # тень на досках чуть холоднее
sh = N.binary_dilation(N.binary_opening((A > 6) & (A < 170) & (G < R + 14), np.ones((7, 7))), iterations=2) & (A < 170) & (G < R + 14)   # тень на земле: холодная, всегда под коровами
F = Image.new('L', (W, H)); f = ImageDraw.Draw(F); poly = lambda *p: f.polygon(p, fill=255)
f.rectangle((74, 400, 162, 612), 255); f.rectangle((1836, 578, 1925, 790), 255)   # угловые столбы
for y in (458, 530): poly((134, y - 6), (450, y + 146), (450, y + 206), (134, y + 50))   # доски слева внизу
for y in (636, 706): poly((1866, y - 6), (1552, y + 143), (1552, y + 203), (1866, y + 48))   # доски справа
front = (np.asarray(F) > 0) | ((xx >= 425) & (xx < 1488) & (yy > 565)) | ((xx >= 1488) & (xx < 1575) & (yy > 750))
back = ~front & ~((xx > 858) & (xx < 1489))
def save(o, n):
    o = o.copy(); o[o[..., 3] < 4] = 0; l, c = N.label(o[..., 3] > 0); z = N.sum(o[..., 3] > 0, l, range(c + 1)); o[z[l] < 150] = 0   # без случайных крошек
    Image.fromarray(o.round().clip(0, 255).astype(np.uint8)).convert('RGBa').resize((1250, round(H * 1250 / W)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=88, method=6)
cut = lambda m: np.where(m[..., None], a, 0)
a[sh, :3] = (38, 56, 66)
save(cut(front & ~sh), 'past_front')
# у стен коровника забор кончается ЦЕЛЫМ столбом вплотную к стене, но не на ней: столб сдвинут вдоль линии забора, доски короче
def shift(o, dx, dy): r = np.zeros_like(o); r[max(dy, 0):H + min(dy, 0), dx:] = o[max(-dy, 0):H + min(-dy, 0), :W - dx]; return r
def over(b, t): k = t[..., 3:] / 255; al = k + b[..., 3:] / 255 * (1 - k); return np.concatenate([(t[..., :3] * k + b[..., :3] * b[..., 3:] / 255 * (1 - k)) / np.maximum(al, .001), al * 255], 2)
# слева: последний столб — копия среднего (у него доска подходит только слева)
post = cut((back | sh) & (xx >= 430) & (xx < 518) & (yy < 440) & ((xx < 507) | (yy < 267) & (xx < 510) | (yy > 386)))
save(over(cut((back | sh) & (xx < 745)), shift(post, 315, -156)), 'past_left')
# справа: столб сдвинут за белую угловую планку
post = cut((back | sh) & (xx >= 1484) & (xx < 1582) & (yy < 640) & ((xx >= 1494) | (yy < 442) & (xx >= 1490) | (yy > 562)))
save(over(cut((back | sh) & (xx >= 1634)), shift(post, 54, 27)), 'past_right')
