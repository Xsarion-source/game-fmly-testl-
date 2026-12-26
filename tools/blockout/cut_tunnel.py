# гора с тоннелем: Gemini дорисовал её на снимке карты (docs/sprite-guides/tunnel_place.png). Берём то, чем картинка отличается от чистой земли игры (tun_clean — тот же снимок без серого места:
#   node tools/scene.js _clean -2550 -2700 2600 1733 '[]' '[[-9000,-9000],[-8999,-9000],[-8999,-8999]]' и переложить в tests/out/tun_clean.png); тень у подножия — полупрозрачной, чтобы годилась для любого сезона.
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)) + '/'; R = D + '../../'
im = Image.open(R + 'docs/sprites/tunnel.jpg').convert('RGB'); W, H = im.size; a = np.asarray(im).astype(float); c = np.asarray(Image.open(R + 'tests/out/tun_clean.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
g = lambda x, s: nd.gaussian_filter(x, (s, s, 0)); L = lambda x: x @ np.array([.3, .59, .11])
def poly(*p, blur=0):
    q = Image.new('L', (W, H)); ImageDraw.Draw(q).polygon([tuple(v) for v in p], fill=255); q = np.asarray(q) / 255.; return nd.gaussian_filter(q, blur) if blur else q
m = np.abs(g(a, 1.5) - g(c, 1.5)).max(2) > 20; m = nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(m, iterations=4)), iterations=2)
l, k = nd.label(m); m = l == 1 + int(np.argmax(nd.sum(m, l, range(1, k + 1))))
m |= poly((960, 215), (985, 194), (1030, 190), (1080, 200), (1120, 215), (1160, 240), (1160, 320), (1000, 300)) > 0   # дальний край верхней шапки сливается с лугом
foot = poly((395, 1010), (470, 985), (640, 940), (830, 905), (1010, 890), (1080, 820), (1110, 792), (1149, 775), (1149, 740), (1240, 690), (1295, 700), (1400, 690), (1560, 645), (1720, 600), (1905, 560), (1905, 640), (1400, 790), (1100, 1020), (395, 1070)) > 0
rail = poly((1145, 735), (1212, 693), (1392, 783), (1325, 825)) > 0   # рельсы у порога: дальше их рисует игра
grass = (a[..., 1] > a[..., 0] * 1.08) & (a[..., 1] > a[..., 2] * 1.35); dark = g(L(c)[..., None], 3)[..., 0] - g(L(a)[..., None], 1.5)[..., 0]
sh = foot & ~rail & grass & (L(a) < L(c) + 6); sl, n = nd.label(sh | (foot & ~m)); out = np.unique(sl[foot & ~m]); sh = np.isin(sl, out[out > 0]) & sh & m   # трава в тени: то, что связано с лугом снаружи
sh = nd.binary_opening(sh, iterations=1); solid = nd.binary_opening(m & ~sh, iterations=1) | rail | (m & ~foot)
Ls = L(np.array([39, 47, 72.])); al = nd.gaussian_filter(np.where(solid, 0, 1.) * np.where(foot, np.clip(dark / (g(L(c)[..., None], 3)[..., 0] - Ls), 0, .5), 0), 1.2); near = nd.binary_dilation(solid, iterations=7); q, n = nd.label(al > .1); ok = np.unique(q[near & (al > .1)]); ok = nd.binary_dilation(np.isin(q, ok[ok > 0]), iterations=2) & (nd.distance_transform_edt(~solid) < 95) & (poly((1335, 740), (1460, 800), (1420, 900), (1315, 830)) == 0); al = al * ok
v = al > .1; dd, ix = nd.distance_transform_edt(~v, return_indices=True); al = np.where(~v & solid & (dd < 9), al[ix[0], ix[1]], al); al = nd.gaussian_filter(al, 2.6); al[al < .02] = 0   # тень заходит под камни: между камнем и тенью нет светлой каёмки
A = np.clip(nd.gaussian_filter((nd.binary_erosion(nd.binary_opening(solid, iterations=3), iterations=1) | rail).astype(float), .9) * 1.2 - .1, 0, 1)
soft = poly((130, 735), (260, 690), (400, 680), (520, 740), (520, 800), (420, 900), (350, 1000), (290, 1030), (170, 860), blur=12); A = np.maximum(A, soft)   # слева камень врастает в склон: кусок склона берём с картинки, край растворяется
o = np.zeros((H, W, 4)); T = A + al * (1 - A); o[..., :3] = np.where(T[..., None] > 0, (a * A[..., None] + np.array([39, 47, 72.]) * (al * (1 - A))[..., None]) / np.maximum(T, 1e-6)[..., None], 0); o[..., 3] = T * 255
ys, xs = np.where(T > .02); b = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]; o = o.clip(0, 255).astype('u1'); Image.fromarray(o).crop(b).save(D + 'g_tunnel.webp', quality=90, alpha_quality=92)
print('рамка', b, 'в мире', [round(-2550 + b[0] * 1.3), round(-2700 + b[1] * 1733 / H)], os.path.getsize(D + 'g_tunnel.webp') // 1024, 'КБ')
if __name__ == '__main__':
    for i, bg in enumerate(((255, 0, 255), (235, 240, 246))): q = Image.new('RGBA', (W, H), bg + (255,)); q.alpha_composite(Image.fromarray(o)); q.convert('RGB').crop((60, 110, 1940, 1090)).save(R + f'tests/out/q7{i}.jpg', quality=90)
