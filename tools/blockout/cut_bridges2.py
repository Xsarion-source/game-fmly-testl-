# мосты дорожек и дороги: python3 tools/blockout/cut_bridges2.py — docs/sprites/{path,road}_bridge.webp (2048) → pbridge/dbridge.webp (мост с берегами) и *_k.webp (передние перила — поверх людей)
# берега к краям картинки сходят на нет: дальше их продолжает склон реки из кода (riverBake)
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); k = 2048 / 1932; Y, X = np.mgrid[:2048, :2048] / k
def f(q, a, b): q = np.clip((q - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
s = lambda q: np.clip(q / 1.5 + .5, 0, 1); ln = lambda x0, y0, x1, y1: y0 + (X - x0) * (y1 - y0) / (x1 - x0); R = lambda a, b: (X > a) * (X < b)
# c — середина моста, C — клетка (px 1932), fr — передние перила: [x0, x1, верх слева, верх справа, низ слева, низ справа], bk — задние, pl — опоры в воде, w — половина ширины настила в клетках, L/B — линии среза склонов
SP = {'pbridge': dict(src='path_bridge', c=(1018, 1023), C=212, w=.62, fr=[504, 1304, 768, 1158, 906, 1300], bk=[737, 1538, 636, 1022, 775, 1165], pl=[600, 1075, 1205, 1410], L=(1015, .8, 285, 410), B=(650, .55, 770, 885)),
      'dbridge': dict(src='road_bridge', c=(983, 985), C=181, w=1.05, fr=[456, 1192, 765, 1130, 895, 1258], bk=[773, 1516, 612, 972, 742, 1096], pl=[612, 1100, 1170, 1420], L=(1025, .62, 240, 370), B=(650, .55, 840, 960))}
for n, q in SP.items():
    a = np.asarray(Image.open(f'{D}/../../docs/sprites/{q["src"]}.webp').convert('RGBA')).astype('f4'); a[a[..., 3] < 10] = 0
    u, v = (X - q['c'][0]) / q['C'], (Y - q['c'][1]) / q['C']; x, y = u / 2 + v, v - u / 2; w = q['w']
    m = f(x, -2.35, -1.95) * f(-x, -2.45, -2.0); y0, kk, a0, a1 = q['L']; m *= np.where((y > w) & (x < .3), f(X - (Y - y0) * kk, a0, a1), 1)
    y0, kk, a0, a1 = q['B']; m *= np.where((y < -w) & (x < .8), 1 - f(X - (Y - y0) * kk, a0, a1), 1)
    m *= np.where((y > w) & (x >= .3), 1 - f(y, w + .55, w + 1.1), 1); m *= np.where((y < -w) & (x >= .8), f(y, -w - 1, -w - .4), 1)
    band = lambda r: R(r[0], r[1]) * (Y > ln(r[0], r[2], r[1], r[3])) * (Y < ln(r[0], r[4], r[1], r[5]))
    m = np.maximum(m, np.maximum(band(q['fr']), band(q['bk']))); p = q['pl']; m = np.maximum(m, R(p[0], p[1]) * (Y > ln(p[0], 1040, p[1], 1270)) * (Y < ln(p[0], p[2], p[1], p[3])) * (1 if n == 'pbridge' else Y < 1352 - (X - 975) * .5))
    # передние перила: только дерево столбов и бруса — столбы по сетке, брус между ними; настил в просветах не берём
    x0, x1, t0, t1, b0, b1 = q['fr']; N, W = (6, 46) if n == 'pbridge' else (7, 42); st = (x1 - x0 - W) / (N - 1); K = np.zeros_like(X)
    for i in range(N): xa = x0 + i * st; ty = t0 + (t1 - t0) * i / (N - 1); by = b0 + (b1 - b0) * i / (N - 1); K = np.maximum(K, R(xa - 1, xa + W + 1) * (Y > ty) * (Y < by - 4 + np.minimum(0, 11 - abs(X - xa - W / 2) * .5)))
    top = ln(x0 + W / 2, t0, x1 - W / 2, t1); r0, r1 = (40, 78) if n == 'pbridge' else (36, 68); K = np.maximum(K, R(x0 + 10, x1 - 10) * (Y > top + r0) * (Y < top + r1))
    crop = [int(z * k) for z in (0, 440, 1932, 1580)]; Z = .5
    def save(m, n2):
        o = a.copy(); o[..., 3] *= m; im = Image.fromarray(o.clip(0, 255).round().astype('uint8')).crop(crop); im.convert('RGBa').resize((round(im.width * Z), round(im.height * Z)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n2}.webp', quality=90, method=6)
    save(m, n); save(K, n + '_k'); print(n, 'c', [round(float((z * k - o) * Z), 1) for z, o in zip(q['c'], crop)], 'cell', round(q['C'] * k * Z, 2))
