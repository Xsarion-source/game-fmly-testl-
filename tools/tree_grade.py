#!/usr/bin/env python3
# Цветокоррекция листов плодовых деревьев: python3 tools/tree_grade.py папка молодые.webp пустые.webp зелёные.webp спелые.webp саженцы.webp
# Образец — пустые деревья. Листва и стволы того же вида приводятся к ним по яркости и оттенку, плоды не трогаются,
# тень у всех одна: #272F48, 42 %. Форма, рисунок и места не меняются.
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
O = sys.argv[1]; F = dict(zip(('young', 'bare', 'unripe', 'fruit', 'sapling'), sys.argv[2:]))
K = 2000 / 1932; NEW = np.array([39, 47, 72], np.float32); SA = 108 / 255
SPOT = [(382,312),(632,370),(232,466),(459,487),(310,629),(656,629),(1367,300),(1228,415),(1567,357),(1393,496),(1255,635),(1567,611),(450,1180),(300,1330),(549,1312),(422,1470),(270,1580),(592,1580),(1220,1270),(1433,1232),(1662,1302),(1124,1412),(1337,1420),(1549,1437)]
load = lambda f: np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
lab = lambda c: cv2.cvtColor(c / 255, cv2.COLOR_RGB2LAB)
rgb = lambda l: (cv2.cvtColor(l.astype(np.float32), cv2.COLOR_LAB2RGB) * 255).clip(0, 255)
Q = np.linspace(1, 99, 50)
def masks(a):   # мягкие маски листвы и дерева, 0…1
    h = cv2.cvtColor((a[..., :3] / 255), cv2.COLOR_RGB2HSV); H, S = h[..., 0], h[..., 1]
    leaf = np.clip((H - 42) / 8, 0, 1) * np.clip((200 - H) / 10, 0, 1) * np.clip((S - .12) / .1, 0, 1)
    return leaf * (a[..., 3] > 0), (1 - leaf) * (a[..., 3] > 0)
def curve(l, m):   # оттенок как функция яркости
    L = l[..., 0][m]; e = np.linspace(0, 100, 41); i = np.digitize(L, e); x, A, B = [], [], []
    for k in range(1, 41):
        s = i == k
        if s.sum() > 60: x.append(L[s].mean()); A.append(np.median(l[..., 1][m][s])); B.append(np.median(l[..., 2][m][s]))
    f = lambda v: nd.gaussian_filter1d(np.array(v), 1, mode='nearest')
    return np.array(x), f(A), f(B)
def grade(l, m, w, ref, kl):   # привести область m к образцу ref; kl — насколько тянуть яркость, w — вес
    L = l[..., 0]; q = np.maximum.accumulate(np.percentile(L[m], Q)); q = q + np.arange(50) * 1e-4; T = np.interp(L, q, ref[0]); T = np.where(L < q[0], L + ref[0][0] - q[0], np.where(L > q[-1], L + ref[0][-1] - q[-1], T))
    N = L + (T - L) * kl; x, A, B = curve(l, m); X, RA, RB = ref[1]; o = l.copy(); o[..., 0] = N
    o[..., 1] = np.interp(N, X, RA) + (l[..., 1] - np.interp(L, x, A)) * .7
    o[..., 2] = np.interp(N, X, RB) + (l[..., 2] - np.interp(L, x, B)) * .7
    return l + (o - l) * w[..., None]
def shade(a):   # снять старую тень, положить единую
    A = a[..., 3] / 255; P = a[..., :3] * A[..., None]; solid = A > .95; solid = nd.binary_opening(solid, iterations=1) | (nd.uniform_filter(solid.astype(np.float32), 5) > .6)
    d = nd.distance_transform_edt(~solid); c = a[..., :3]; blue = c[..., 2] >= c[..., 1] - 2
    s = (A > .01) & (A < .93) & (d > 3.5) & (blue | (A < .1)); lb, k = nd.label(nd.binary_dilation(s, iterations=2)); n = nd.sum(s, lb, range(k + 1)); big = np.where(n > 4000)[0]; big = big[big > 0]
    keep = np.isin(lb, big) & s; med = np.median(A[keep & (A > .2)]); col = np.median(c[keep & (A > .2)], 0)
    dd, ix = nd.distance_transform_edt(~keep, return_indices=True); S = np.where(dd < 7, A[ix[0], ix[1]], 0); S[keep] = A[keep]
    b = np.where(keep, 0, np.clip((A - S) / np.maximum(1 - S, 1e-3), 0, 1)); b[A > .985] = 1
    body = np.where(keep[..., None], 0, P - col * (S * (1 - b))[..., None]).clip(0, 255); b[(d > 12) & ~keep & (A < .1)] = 0   # крошки вдали
    body *= (b > 0)[..., None]; C = np.where(b[..., None] > .02, body / np.maximum(b, .02)[..., None], 0).clip(0, 255)
    print('   тень была', col.round().astype(int), f'{med:.0%}'); return C, b, np.clip(S / med, 0, 1) * SA
def quarter(k): return (slice(0, 1000) if k < 2 else slice(1000, 2000), slice(0, 1000) if k % 2 == 0 else slice(1000, 2000))
fruit = np.zeros((2000, 2000), np.float32)
for i, (x, y) in enumerate(SPOT): cv2.ellipse(fruit, (round(x * K), round((y - 12) * K)), (62, 72), 0, 0, 360, 1, -1)
R = {}
YEL = 3.5; PAL = [lab(np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], np.float32)[None])[0][::-1] for s in ('AFCE4A 8DBB3C 59932E 346B29', '83BA4C 629D42 407939 245832', 'ABB336 919D2C 738228 566921', 'A2D05D 72AC51 3B7A45 235939')]
for n in ('bare', 'fruit', 'unripe', 'young', 'sapling'):
    a = load(F[n]); print(n); C, b, s = shade(a); l = lab(C); lf, wd = masks(np.dstack([C, b * 255])); low = np.zeros((2000, 2000), bool); low[700:1000] = True; low[1560:2000] = True
    for k in range(4):
        q = quarter(k); full = b[q] > .98; ql = l[q]; fr = fruit[q] > 0; ml = full & (lf[q] > .9); mw = full & (wd[q] > .9) & low[q]
        if n == 'bare':
            R[k] = [(np.percentile(ql[..., 0][m], Q), curve(ql, m)) for m in (ml, mw)]; continue
        if n == 'fruit': continue        # это те же пустые деревья с плодами
        if n == 'unripe':
            ab = np.hypot(ql[..., 1], ql[..., 2]); leafy = np.interp(ql[..., 0], R[k][0][1][0], np.hypot(*R[k][0][1][1:])); pale = fr & (ql[..., 0] > 62) & (ab < leafy - 6)
            hole = 1 - cv2.GaussianBlur(nd.binary_dilation(nd.binary_closing(nd.binary_opening(pale, iterations=2), iterations=8), iterations=5).astype(np.float32), (0, 0), 1.5)
            r = grade(ql, ml & ~fr, lf[q] * hole, R[k][0], 1); r = grade(r, mw, wd[q] * low[q], R[k][1], 1)
        else: r = grade(ql, ml, lf[q], R[k][0], 1 if n == 'young' else .6)
        l[q] = r
    # желтизна ИИ: листва — к кодам палитры (ART.md) при той же яркости, со всего остального снимается столько же жёлтого
    for k in range(4):
        q = quarter(k); full = b[q] > .98; ql = l[q]; wl = lf[q]; m = full & (wl > .9) & (fruit[q] == 0); x, A, B = curve(ql, m); T = PAL[k]
        dA = np.interp(T[:, 0], x, A) - T[:, 1]; dB = np.interp(T[:, 0], x, B) - T[:, 2]; L = ql[..., 0]; r = ql.copy()
        r[..., 1] -= np.interp(L, T[:, 0], dA) * wl; warm = np.clip(ql[..., 2] / 12, 0, 1)
        r[..., 2] -= np.interp(L, T[:, 0], dB) * wl + YEL * (1 - wl) * warm; l[q] = r
    C = np.where((b > 0)[..., None], rgb(l), 0)
    al = b + (1 - b) * s; P = C * b[..., None] + NEW * (s * (1 - b))[..., None]
    o = np.dstack([np.where(al[..., None] > 0, P / np.maximum(al, 1e-4)[..., None], 0), al * 255]).clip(0, 255).round().astype('u1'); o[o[..., 3] < 2] = 0
    Image.fromarray(o).save(f'{O}/trees_{n}.png')
