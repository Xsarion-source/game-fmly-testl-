#!/usr/bin/env python3
# Цветокоррекция листов плодовых деревьев: python3 tools/tree_grade.py папка молодые.webp пустые.webp зелёные.webp спелые.webp саженцы.webp
# Образец — пустые деревья. Листва и стволы того же вида приводятся к ним по яркости и оттенку, плоды не трогаются,
# тень у всех одна: #272F48, 42 %. Форма, рисунок и места не меняются.
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from grade_lib import *
O = sys.argv[1]; F = dict(zip(('young', 'bare', 'unripe', 'fruit', 'sapling'), sys.argv[2:]))
K = 2000 / 1932
SPOT = [(382,312),(632,370),(232,466),(459,487),(310,629),(656,629),(1367,300),(1228,415),(1567,357),(1393,496),(1255,635),(1567,611),(450,1180),(300,1330),(549,1312),(422,1470),(270,1580),(592,1580),(1220,1270),(1433,1232),(1662,1302),(1124,1412),(1337,1420),(1549,1437)]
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
