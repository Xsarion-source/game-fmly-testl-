# мосты дорожек и дороги: python3 tools/blockout/cut_bridges2.py — docs/sprites/{path,road}_bridge.webp (2048) → pbridge/dbridge.webp (мост с берегами) и *_k.webp (передние перила — поверх людей)
# берега к краям картинки сходят на нет: дальше их продолжает склон реки из кода (riverBake)
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); k = 2048 / 1932; Y, X = np.mgrid[:2048, :2048] / k
def f(q, a, b): q = np.clip((q - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)
s = lambda q: np.clip(q / 1.5 + .5, 0, 1); ln = lambda x0, y0, x1, y1: y0 + (X - x0) * (y1 - y0) / (x1 - x0); R = lambda a, b: (X > a) * (X < b)
# c — середина моста, C — клетка (px 1932), fr — передние перила: [x0, x1, верх слева, верх справа, низ слева, низ справа], bk — задние, pl — опоры в воде, w — половина ширины настила в клетках, L/B — линии среза склонов
SP = {'pbridge': dict(src='path_bridge', c=(1018, 1023), C=212, w=.62, hp=(131,), rail=(39, 15, 77, 51), posts=[(510 + i * 148.7, 558 + i * 148.7) for i in range(6)], fr=[504, 1304, 771, 1157, 901, 1293], bk=[737, 1538, 636, 1022, 775, 1165], pl=[600, 1075, 1205, 1410], L=(1015, .8, 285, 410), B=(650, .55, 770, 885)),
      'dbridge': dict(src='road_bridge', c=(983, 985), C=181, w=1.05, hp=(124, 117), rail=(37, 13, 66, 43), posts=[(456, 503)] + [(566 + i * 115.5, 607 + i * 115.4) for i in range(5)] + [(1147, 1193)], fr=[456, 1192, 770, 1132, 894, 1255], bk=[773, 1516, 612, 972, 742, 1096], pl=[612, 1100, 1170, 1420], L=(1025, .62, 240, 370), B=(650, .55, 840, 960))}
for n, q in SP.items():
    a = np.asarray(Image.open(f'{D}/../../docs/sprites/{q["src"]}.webp').convert('RGBA')).astype('f4'); a[a[..., 3] < 10] = 0
    u, v = (X - q['c'][0]) / q['C'], (Y - q['c'][1]) / q['C']; x, y = u / 2 + v, v - u / 2; w = q['w']
    m = f(x, -2.35, -1.95) * f(-x, -2.45, -2.0); y0, kk, a0, a1 = q['L']; m *= np.where((y > w) & (x < .3), f(X - (Y - y0) * kk, a0, a1), 1)
    y0, kk, a0, a1 = q['B']; m *= np.where((y < -w) & (x < .8), 1 - f(X - (Y - y0) * kk, a0, a1), 1)
    m *= np.where((y > w) & (x >= .3), 1 - f(y, w + .55, w + 1.1), 1); m *= np.where((y < -w) & (x >= .8), f(y, -w - 1, -w - .4), 1)
    band = lambda r: R(r[0], r[1]) * (Y > ln(r[0], r[2], r[1], r[3])) * (Y < ln(r[0], r[4], r[1], r[5]))
    m = np.maximum(m, np.maximum(band(q['fr']), band(q['bk']))); p = q['pl']; m = np.maximum(m, R(p[0], p[1]) * (Y > ln(p[0], 1040, p[1], 1270)) * (Y < ln(p[0], p[2], p[1], p[3])) * (1 if n == 'pbridge' else Y < 1352 - (X - 975) * .5))
    # передние перила — точно по чёрному контуру: у каждого столба и бруса своё место подбирается по самой тёмной линии, настил в маску не попадает
    x0, x1, t0, t1, b0, b1 = q['fr']; g = 255 - a[..., :3].mean(2); P = q['posts']
    def dark(ps):
        s = 0; c = 0
        for (ax, ay), (bx, by) in ps:
            n1 = int(max(abs(bx - ax), abs(by - ay))) + 1; e = np.linspace(0, 1, n1); s += g[((ay + (by - ay) * e) * k).round().astype(int), ((ax + (bx - ax) * e) * k).round().astype(int)].sum(); c += n1
        return s / c
    def fit(v, make, r):      # покоординатный подбор: v — числа, make(v) — отрезки контура
        v = list(v)
        for step in (1, 1, .5):
            for m1 in range(len(v)): v[m1] = max((v[m1] + d * step for d in range(-r, r + 1)), key=lambda z: dark(make(v[:m1] + [z] + v[m1 + 1:])))
        return v
    hexa = lambda l, r, t, b: [((l + r) / 2, t), (r, t + 13), (r, b - 12), ((l + r) / 2, b), (l, b - 12), (l, t + 13)]
    ring = lambda ps: list(zip(ps, ps[1:] + ps[:1])); N = len(P)
    H = q['hp']; bx = [fit((l, r, t0 + (t1 - t0) * i / (N - 1), t0 + (t1 - t0) * i / (N - 1) + H[0 if n == 'pbridge' or i in (0, N - 1) else 1]), lambda v: ring(hexa(*v)), 4) for i, (l, r) in enumerate(P)]
    im2 = Image.new('L', (4096, 4096)); dr = ImageDraw.Draw(im2); pol = lambda ps: (dr.polygon([(X1 * k * 2, Y1 * k * 2) for X1, Y1 in ps], fill=255), dr.line([(X1 * k * 2, Y1 * k * 2) for X1, Y1 in ps + ps[:2]], fill=255, width=6))
    for i in range(N - 1):
        A, B = bx[i], bx[i + 1]; h = q['rail']; r = fit([A[2] + h[0], B[2] + h[1], A[2] + h[2], B[2] + h[3]], lambda v: [((A[1] + 2, v[0]), (B[0] - 2, v[1])), ((A[1] + 2, v[2]), (B[0] - 2, v[3]))], 5)
        pol([(A[1] - 1, r[0]), (B[0] + 1, r[1]), (B[0] + 1, r[3]), (A[1] - 1, r[2])])
    for v in bx: pol(hexa(*v))
    K = np.asarray(im2.resize((2048, 2048), Image.BOX)).astype('f4') / 255; print([[round(z) for z in v] for v in bx])
    # трава с картинки — отдельным слоем *_g, он рисуется только летом; в другие сезоны край рисует код (riverBake) своим цветом
    grn = np.clip((a[..., 1] - a[..., 0] + 6) / 12, 0, 1) * (a[..., 1] > a[..., 2] + 14); gi = Image.fromarray((grn * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)); G = np.asarray(gi) / 255.; mg = m * G; m = m * (1 - G)
    crop = [int(z * k) for z in (0, 440, 1932, 1580)]; Z = .5
    def save(m, n2):
        o = a.copy(); o[..., 3] *= m; im = Image.fromarray(o.clip(0, 255).round().astype('uint8')).crop(crop); im.convert('RGBa').resize((round(im.width * Z), round(im.height * Z)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n2}.webp', quality=90, method=6)
    save(m, n); save(K, n + '_k'); save(mg, n + '_g'); print(n, 'c', [round(float((z * k - o) * Z), 1) for z, o in zip(q['c'], crop)], 'cell', round(q['C'] * k * Z, 2))
