# лес: Gemini дорисовал его мазками на снимке карты (docs/sprite-guides/forest_place.png, −1300 −600 2600×1733). Чистая земля — как в cut_tunnel.py, в tests/out/for_clean.png.
# Из одной картины — лист кусков: целый лес, две половины, две купы и целый с другими концами, у всех настоящий низ; разрезы идут неровными кронами и темнеют. forest.json: [x, y, w, h, середина, низ, точки внутри куска, точки на разрезе — от (середина, низ)] на листе.
import os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)) + '/'; R = D + '../../'; Z = .72
im = Image.open(R + 'docs/sprites/forest.jpg').convert('RGB'); W, H = im.size; a = np.asarray(im).astype(float); c = np.asarray(Image.open(R + 'tests/out/for_clean.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
g = lambda x, s: nd.gaussian_filter(x, (s, s, 0)); L = lambda x: x @ np.array([.3, .59, .11]); yy, xx = np.mgrid[:H, :W]
m = np.abs(g(a, 1.5) - g(c, 1.5)).max(2) > 22; m[950:] = False; z = Image.new('L', (W, H)); ImageDraw.Draw(z).polygon([(395, 330), (430, 300), (470, 262), (520, 246), (570, 262), (610, 300), (620, 400), (420, 400)], fill=255); m |= np.asarray(z) > 0; m = nd.binary_fill_holes(nd.binary_closing(m, iterations=5)); m = nd.binary_opening(m, iterations=3); l, k = nd.label(m); m = l == 1 + int(np.argmax(nd.sum(m, l, range(1, k + 1))))
# низ: тёмная зелень тает в траве — полупрозрачной; всё, что светлее земли или кроны, — плотное
dist = nd.distance_transform_edt(m); La = g(L(a)[..., None], 2)[..., 0]; Lc = g(L(c)[..., None], 6)[..., 0]; dark = np.array([36, 62, 34.]); q = np.clip((Lc - La) / (Lc - L(dark)), 0, 1)
under = yy > np.interp(np.arange(W), [100, 250, 330, 700, 900, 1000, 1200, 1500, 1740, 1840, 1900], [610, 800, 868, 850, 835, 868, 850, 775, 730, 600, 560])[None]
al = np.where(under, np.maximum(q * (q > .06), 0) * (nd.binary_dilation(m, iterations=14)), np.clip(nd.gaussian_filter(nd.binary_erosion(m, iterations=1).astype(float), .9) * 1.2 - .1, 0, 1)); al = np.where(under, nd.gaussian_filter(al, 2.5), al)
rgb = np.where(under[..., None], np.where(q[..., None] > .97, a, a * .25 + dark * .75), a)
def disc(cs): z = Image.new('L', (W, H)); d = ImageDraw.Draw(z); [d.ellipse([x - r, y - r, x + r, y + r], fill=255) for x, y, r in cs]; return np.asarray(z) > 0
def cut(p, seed):
    if p is None: return al, rgb, np.zeros((H, W), bool)
    ends = p == 'ends'; p = END if ends else p; r = np.random.default_rng(seed); z = Image.new('L', (W, H)); ImageDraw.Draw(z).polygon(p, fill=255); z = np.asarray(z) > 0; cs = []
    for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]):
        n = max(1, round(np.hypot(x1 - x0, y1 - y0) / 70)); cs += [(x0 + (x1 - x0) * (i + r.random() * .5) / n, y0 + (y1 - y0) * (i + r.random() * .5) / n, r.uniform(34, 78)) for i in range(n)]
    s = nd.gaussian_filter((z | disc(EC if ends else cs)).astype(float), 4 if ends else 9) + (1.7 if ends else 2.2) * nd.gaussian_filter(r.standard_normal((H, W)), 4 if ends else 7) > .5; s = nd.binary_opening(s | (ends & (yy > 790) & (xx > 270) & (xx < 1690)), iterations=4); q, n = nd.label(s); s = q == 1 + int(np.argmax(nd.sum(s, q, range(1, n + 1)))); e = np.clip(nd.gaussian_filter(s.astype(float), 1.6) * 1.6 - .3, 0, 1); d = nd.distance_transform_edt(np.pad(s, 1))[1:-1, 1:-1]
    dn = np.zeros((H, W)); b = np.where(s.any(0), H - 1 - s[::-1].argmax(0), 0); dn = np.clip(1 - nd.gaussian_filter((b[None] - yy).astype(float), 5) / 80, 0, 1) * s * .85   # низ разреза уходит в темноту
    sd = np.clip(1 - d / 26, 0, 1) * .3; t = np.maximum(dn, sd)[..., None] * (al > .97)[..., None]; 
    if ends: e = e * np.clip((1870 - (yy - 680) * 2.1 - xx) / 150, 0, 1) * np.clip((xx - 232 - np.maximum(yy - 800, 0) * 1.3) / 70, 0, 1)   # по краям тень под кронами сходит на нет
    return al * e, rgb * (1 - t) + dark * t, nd.binary_dilation(s & (d < 3) & (dist > 30), iterations=3) & (not ends)
P = [None,
 [(60, 100), (640, 150), (930, 180), (1010, 300), (1090, 420), (1180, 520), (1195, 940), (60, 940)],                                  # левая половина с большой кроной
 [(760, 500), (740, 330), (960, 90), (1950, 90), (1950, 940), (740, 940), (735, 690)],                                                # правая половина
 [(60, 330), (300, 200), (400, 330), (600, 420), (740, 520), (735, 940), (60, 940)],                                                  # купы
 [(1190, 560), (1330, 450), (1560, 330), (1700, 280), (1950, 330), (1950, 940), (1200, 940)],
 'ends']   # целый с другими концами: без ёлок и крайних крон, по их контурам
END = [(560, 90), (560, 250), (420, 380), (400, 500), (420, 640), (400, 760), (400, 940), (1560, 940), (1600, 760), (1600, 560), (1560, 420), (1560, 90)]
EC = [(505, 312, 92), (385, 408, 62), (338, 478, 46), (345, 565, 76), (300, 520, 30), (415, 660, 60), (343, 800, 100), (560, 330, 80), (620, 270, 70), (1480, 225, 92), (1590, 300, 62), (1625, 365, 74), (1648, 468, 80), (1560, 640, 125), (1652, 700, 78), (1600, 560, 60)]   # кроны на новых концах
o = []; KK = []
for i, p in enumerate(P):
    A, C, K = cut(p, i + 3); ys, xs = np.where(A > .03); b = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); q4 = np.dstack([C, A * 255])[b[1]:b[3], b[0]:b[2]]; pm = q4.copy(); pm[..., :3] *= q4[..., 3:] / 255
    s = [round((b[2] - b[0]) * Z), round((b[3] - b[1]) * Z)]; ch = [np.asarray(Image.fromarray(pm[..., j].astype('f4')).resize(s, Image.LANCZOS)) for j in range(4)]; t = np.dstack(ch); t[..., :3] /= np.maximum(t[..., 3:], 1) / 255; t[t[..., 3] < 2] = 0; o.append(Image.fromarray(t.clip(0, 255).astype('u1'))); KK.append(np.asarray(Image.fromarray((K[b[1]:b[3], b[0]:b[2]] * 255).astype('u1')).resize(s)) > 100)
# укладка на лист полками
WW = 1480; x = y = h = 0; pos = [None] * len(o)
for i in [0, 1, 2] + sorted(range(3, len(o)), key=lambda i: -o[i].height):
    if x + o[i].width > WW: x = 0; y += h + 4; h = 0
    pos[i] = (x, y); x += o[i].width + 4; h = max(h, o[i].height)
S = Image.new('RGBA', (WW, y + h)); r = []
for q, (x, y), K in zip(o, pos, KK): S.paste(q, (x, y)); A = np.asarray(q)[..., 3] > 128; ys = np.where(A.any(1))[0]; cx, by = q.width // 2, int(ys[-1]); r.append([x, y, q.width, q.height, cx, by, [[X - cx, Y - by] for Y in range(by - 12, 0, -84) for X in range(20, q.width, 84) if A[Y, X]], [[X - cx, Y - by] for Y in range(6, q.height, 48) for X in range(6, q.width, 48) if K[max(0, Y - 24):Y + 24, max(0, X - 24):X + 24].any()]])
S.save(D + 'g_forest.webp', quality=86, alpha_quality=90); json.dump(r, open(D + 'forest.json', 'w')); print(S.size, os.path.getsize(D + 'g_forest.webp') // 1024, 'КБ', [(q[:6], len(q[6]), len(q[7])) for q in r])
B = Image.new('RGBA', S.size, (116, 164, 62, 255)); B.alpha_composite(S); B.convert('RGB').save(R + 'tests/out/q9.jpg', quality=88)
