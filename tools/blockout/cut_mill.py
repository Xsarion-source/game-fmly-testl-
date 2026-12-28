# мельница: python3 tools/blockout/cut_mill.py — docs/sprites/mill_tower.webp (башня без крыльев) + mill_sails.webp (крылья, 27.12) → mill.webp (башня со ступицей), mill_sails.webp (четыре крыла), mill_back.webp и mill_front.webp (ступица: положения оборота — под крыльями и поверх), mill.json
# обе картинки лежат на холсте старой mill.webp точка в точку, поэтому опорные точки в build.js прежние
import os, json, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
T, A = [Image.open(S + n + '.webp').convert('RGBA') for n in ('mill_tower', 'mill_sails')]
P = np.array([708., 722.])                                      # ось: где сходятся балки четырёх крыльев
C, RX, RY, E = np.array([685., 730.]), 41, 51, np.array([51., -24.])   # ступица: передний круг и сдвиг до заднего
def sweep(t0, t1, g=0):   # круг, протянутый вдоль ступицы
    m = Image.new('L', A.size); d = ImageDraw.Draw(m)
    for t in np.linspace(t0, t1, 40): x, y = C + E * t; d.ellipse((x - RX - g, y - RY - g, x + RX + g, y + RY + g), fill=255)
    return m
a = np.asarray(A).astype(float).copy(); hubm = np.asarray(sweep(0, 1.02, 2)) > 0
# на ступице лежал корень правого верхнего крыла: под ним — тот же бок ступицы, цвет тянется вдоль неё от переднего круга
hub = a.copy(); hub[~hubm] = 0
stub = Image.new('L', A.size); ImageDraw.Draw(stub).polygon([(706, 676), (738, 645), (812, 628), (812, 702), (746, 724)], fill=255); stub = np.asarray(stub) > 0
e = E / np.hypot(*E)
for y, x in zip(*np.nonzero(stub & hubm)):
    q = np.array([x, y], float)
    while stub[int(round(q[1])), int(round(q[0]))]: q -= e
    q -= e * 2; hub[y, x] = a[int(round(q[1])), int(round(q[0]))]
hub = Image.fromarray(hub.astype(np.uint8))
# крылья: ступица убрана, балки продолжены до оси тем же срезом
arms = a.copy(); arms[np.asarray(sweep(0, 1.02, 5)) > 0] = 0; arms = Image.fromarray(arms.astype(np.uint8)); out = Image.new('RGBA', A.size)
for tip in ((314, 145), (1107, 1306), (1130, 344), (306, 1083)):
    d = np.array(tip) - P; L = np.hypot(*d); d /= L; n = np.array([-d[1], d[0]]); r0 = 92.   # срез балки на этом расстоянии от оси
    yy, xx = np.mgrid[560:900, 560:900]; u = (xx - P[0]) * d[0] + (yy - P[1]) * d[1]; v = (xx - P[0]) * n[0] + (yy - P[1]) * n[1]; w = (u >= 0) & (u < r0) & (abs(v) < 34)
    sx, sy = P[0] + d[0] * r0 + n[0] * v, P[1] + d[1] * r0 + n[1] * v; g = np.asarray(A).astype(float); o = np.zeros((2000, 2000, 4), np.uint8); o[yy[w], xx[w]] = g[np.round(sy[w]).astype(int), np.round(sx[w]).astype(int)]; out.alpha_composite(Image.fromarray(o))
arms.paste((0, 0, 0, 0), (0, 0), Image.fromarray((np.hypot(*(np.mgrid[:2000, :2000][::-1] - P[:, None, None])) < 90).astype(np.uint8) * 255)); out.alpha_composite(arms)
# плоскость крыльев: x — вдоль фронтона (сжата в a раз, наклон s), y — вверх; a и s — из того, что балки равны и стоят крестом
X, Y = np.array([(1107 - 314) / 2, (1306 - 145) / 2]), np.array([(1130 - 306) / 2, (344 - 1083) / 2]); best = min((abs((X[0]**2 - Y[0]**2) * (-(X[1] - s * X[0]) * (Y[1] - s * Y[0])) / (X[0] * Y[0]) - ((Y[1] - s * Y[0])**2 - (X[1] - s * X[0])**2)), s) for s in np.linspace(0, .5, 2001))
s = best[1]; k = (X[0] * Y[0] / -((X[1] - s * X[0]) * (Y[1] - s * Y[0]))) ** .5
K = .475; small = lambda im: im.convert('RGBa').resize((950, 950), Image.LANCZOS).convert('RGBA')
tw = T.copy(); tw.alpha_composite(hub); small(tw).crop((70, 0, 970, 950)).save(D + '/mill.webp', quality=90, method=6)
J = {'a': round(float(k), 4), 's': round(float(s), 4), 'at': [round(float(P[0] * K - 70), 2), round(float(P[1] * K), 2)]}
b = (lambda b: (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2))(small(out).getbbox()); small(out).crop(b).save(D + '/mill_sails.webp', quality=92, method=6); J['sails'] = [round(float(P[0] * K - b[0]), 2), round(float(P[1] * K - b[1]), 2)]   # ось внутри вырезки
# ступица крутится вместе с крыльями (вал стоит — так решил пользователь 27.12): её рисунок снят с цилиндра (угол × глубина) и поворачивается, свет остаётся на месте. N положений на оборот; back — под крыльями (вся ступица), front — поверх (передняя половина со шляпкой)
from scipy import ndimage as nd
N, COL = 90, 10; LW = np.array([.3, .59, .11]); Mx = np.array([[k, 0], [s, 1]]); Mi = np.linalg.inv(Mx); BX = np.array([636, 620, 820, 788]); W2, H2 = BX[2] - BX[0], BX[3] - BX[1]; Y2, X2 = np.mgrid[BX[1]:BX[3], BX[0]:BX[2]]
def take(im, x, y): return np.stack([nd.map_coordinates(im[..., c], [y, x], order=1, mode='nearest') for c in range(3)], -1)
def cyl(im, C, E, R, cut=1.):   # → кадр(поворот): цвет и прозрачность; cut — оставить только переднюю часть (доля глубины), на срезе без обводки
    Q = np.einsum('ij,yxj->yxi', Mi, np.stack([X2 - C[0], Y2 - C[1]], -1)) / R; e = Mi @ E / R; edge = lambda q: (1 - np.hypot(q[..., 0], q[..., 1])) * R
    qe, ee, qq = Q @ e, e @ e, (Q ** 2).sum(-1); D2 = np.maximum(qe ** 2 - ee * (qq - 1), 0); tt = np.clip((qe - np.sqrt(D2)) / ee, 0, 1); face = qq < 1
    f0 = np.arctan2(e[1], e[0]); n = Q - tt[..., None] * e; ph = np.arctan2(n[..., 1], n[..., 0]); wrap = lambda v: (v + np.pi) % (2 * np.pi) - np.pi
    tm = np.clip(qe / ee, 0, 1); al = np.clip(edge(Q - tm[..., None] * e) + .5 + 1.6, 0, 1)                       # контур — чуть шире тела
    if cut < 1: al = np.minimum(al, np.clip(edge(Q - np.clip(qe / ee, 0, cut)[..., None] * e) + .5 + 1.6 * (qe / ee < cut), 0, 1))
    def side(d, t): u = f0 + d; p = np.stack([np.cos(u), np.sin(u)], -1) @ (Mx.T * R * .985); return take(im, C[0] + E[0] * t + p[..., 0], C[1] + E[1] * t + p[..., 1])
    dd = np.linspace(-np.pi / 2, np.pi / 2, 181); sh = np.mean([side(dd, np.full(181, v)) for v in np.linspace(.12, .9, 24)], 0); sh = nd.gaussian_filter1d(sh, 5, axis=0, mode='nearest'); light = lambda d: np.stack([np.interp(d, dd, sh[:, c]) for c in range(3)], -1)
    d0 = np.clip(wrap(ph - f0), -np.pi / 2, np.pi / 2); L0 = light(d0); AM = np.radians(72)
    fc = take(im, X2, Y2); rr = np.sqrt(qq); an = np.arctan2(Q[..., 1], Q[..., 0]); w = face.astype(float); lo = np.stack([nd.gaussian_filter(fc[..., c] * w, 13) for c in range(3)], -1) / np.maximum(nd.gaussian_filter(w, 13), 1e-3)[..., None]
    rim = np.clip((np.abs(edge(Q - tm[..., None] * e)) < 1.9) | (edge(Q - tm[..., None] * e) < 0), 0, 1)
    def frame(th):
        a1 = an - th; r = np.minimum(rr, .985); p = np.stack([np.cos(a1) * r, np.sin(a1) * r], -1) @ (Mx.T * R); x, y = C[0] + p[..., 0], C[1] + p[..., 1]
        F = take(im, x, y) * lo / np.maximum(np.stack([nd.map_coordinates(lo[..., c], [y - BX[1], x - BX[0]], order=1, mode='nearest') for c in range(3)], -1), 1)
        v = wrap(ph - th - f0) / np.pi * 2 * np.pi; v = wrap(v); v = np.where(np.abs(v) > np.pi / 2, np.sign(v) * np.pi - v, v) * AM / (np.pi / 2)   # рисунок видимой половины повторён зеркально на невидимой
        S = L0 * np.clip((side(v, np.minimum(tt, .86)) @ LW) / np.maximum(light(v) @ LW, 1), .55, 1.35)[..., None]; c = np.where(face[..., None], F, S); c = np.where(rim[..., None] > 0, np.array([58, 30, 16.]), c)
        return np.concatenate([c.clip(0, 255), al[..., None] * 255], -1)
    return frame
ha = np.asarray(hub).astype(float)
full = cyl(ha, C, E, 48.8); half = cyl(ha, C, E, 48.8, .5)
im8 = lambda a: Image.fromarray(a.round().astype(np.uint8)); w1, h1 = round(W2 * K), round(H2 * K); sheets = {n: Image.new('RGBA', (w1 * COL, h1 * (N // COL))) for n in ('back', 'front')}
for i in range(N):
    th = -2 * np.pi * i / N; bk = im8(full(th))
    for n, im in (('back', bk), ('front', im8(half(th)))): sheets[n].paste(im.convert('RGBa').resize((w1, h1), Image.LANCZOS).convert('RGBA'), (i % COL * w1, i // COL * h1))
for n in sheets: sheets[n].save(f'{D}/mill_{n}.webp', quality=88, method=6)
J['hub'] = {'n': N, 'col': COL, 'w': w1, 'h': h1, 'at': [round(float((P[0] - BX[0]) * K), 2), round(float((P[1] - BX[1]) * K), 2)]}
json.dump(J, open(D + '/mill.json', 'w')); print(J)
