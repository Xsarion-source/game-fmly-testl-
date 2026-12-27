# постройки у моря: python3 tools/blockout/cut_smoke.py → p_smokehouse.webp, p_pot1.webp (вода, не горит), p_pot2.webp (горит), p_guesthouse.webp + smoke.json
# docs/sprites/{smokehouse,guesthouse}.webp; якорь дома — нижний угол основания, котла — середина круга из камней. Котёл на листе крупнее дома — уменьшен (KP), чтобы встал в свою клетку
import json, cut_road as C
KP = .72
C.sheet('smokehouse.webp', 192)
C.cut('smokehouse', (40, 280, 1360, 1400), [(681, 1373)])
C.cut('pot1', (1330, 50, 1995, 710), [(1601, 598)])
C.cut('pot2', (1330, 765, 1995, 1420), [(1601, 1312)])
for n in ('pot1', 'pot2'): C.J[n]['s'] = round(C.J[n]['s'] * KP, 4)
C.sheet('guesthouse.webp', 297)
C.cut('guesthouse', (150, 230, 2000, 1830), [(1071, 1776)])
json.dump(C.J, open(C.D + '/smoke.json', 'w'))
import sys
if 'raw' not in sys.argv:   # (с аргументом raw — как прислал Gemini) поправка цвета к кодам промпта: крыша коптильни темнее и без рыжины, синий домика глубже и без лиловых черепиц, белое и камень без желтизны
    import numpy as np
    from PIL import Image, ImageDraw
    from scipy import ndimage as nd
    ss = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    def hs(c): M, m = c.max(-1), c.min(-1); d = np.maximum(M - m, 1e-6); r, g, b = c[..., 0], c[..., 1], c[..., 2]; h = np.where(M == r, ((g - b) / d) % 6, np.where(M == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; return h, np.where(M > 0, (M - m) / np.maximum(M, 1), 0), M
    def poly(sh, *ps):
        m = Image.new('L', sh[::-1]); d = ImageDraw.Draw(m)
        for p in ps: d.polygon(p, fill=255)
        return nd.gaussian_filter(np.asarray(m) / 255., 1.2)
    def load(n): a = np.asarray(Image.open(f'{C.D}/p_{n}.webp').convert('RGBA')).astype(float); return a, a[..., :3], a[..., 3]
    def save(n, a): Image.fromarray(a.clip(0, 255).round().astype('u1')).save(f'{C.D}/p_{n}.webp', quality=90, method=6)
    def neutral(c, A, k):   # светлое и серое — без желтизны: гасит разницу каналов только у почти бесцветных точек
        h, s, M = hs(c); w = (1 - ss(s, .10, .20)) * ss(M, 70, 110) * (A > 250) * ((h > 20) & (h < 110)) * k; L = c @ [.3, .59, .11]; cool = np.array([-.004, .001, .006]) * 255; return c + w[..., None] * (L[..., None] + cool - c)
    a, c, A = load('smokehouse'); h, s, M = hs(c)
    w = poly(A.shape, [(243, 75), (686, 305), (499, 606), (26, 377)]) * ss(s, .05, .13) * (A > 250); c = c + w[..., None] * (c * np.array([.80, .835, .885]) - c)
    h, s, M = hs(c); g = ((h > 50) & (h < 95)) * ss(s, .15, .25) * ss(M, 60, 90) * poly(A.shape, [(95, 465), (210, 520), (210, 615), (95, 560)], [(340, 595), (455, 640), (455, 735), (340, 690)], [(700, 560), (740, 560), (740, 660), (700, 660)], [(775, 525), (815, 525), (815, 625), (775, 625)]); c = c + g[..., None] * (c * np.array([.90, 1., 1.0]) - c)
    a[..., :3] = neutral(c, A, .8); save('smokehouse', a)
    a, c, A = load('guesthouse'); h, s, M = hs(c)
    R = poly(A.shape, [(330, 0), (990, 310), (985, 345), (790, 640), (640, 750), (0, 440), (0, 410), (145, 320)]) * (1 - poly(A.shape, [(357, 330), (448, 270), (540, 410), (640, 362), (590, 420), (528, 515), (380, 445), (375, 340)])); up = poly(A.shape, [(0, 0), (1236, 0), (1236, 1101), (590, 1101), (590, 640), (452, 640), (452, 800), (345, 800), (345, 640), (0, 500)])   # up — без гамака и подушки
    B = ((h > 198) & (h < 262)) * ss(s, .2, .3) * up; w = np.maximum(B, R * ss(M, 10, 60) * (M - c.min(-1) > 3)) * (A > 250)
    d = c * np.array([.71, .84, .925]); L = d @ [.3, .59, .11]; navy = np.array([57, 86, 130.]); t = navy / (navy @ [.3, .59, .11]) * L[..., None]; lil = R * ss(h, 219, 236); d = d + (.8 * lil * w)[..., None] * (t - d)   # лиловые черепицы — в тот же синий
    a[..., :3] = neutral(c + w[..., None] * (d - c), A, .7); save('guesthouse', a)
