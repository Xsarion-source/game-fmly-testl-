#!/usr/bin/env python3
# Цветокоррекция осени: python3 tools/autumn_grade.py вход.webp выход.png летний_лист.png набор   (набор: wild | maples)
# Листва — к кодам расцветки, стволы — к летнему листу, тень единая. Яркость, рисунок и форма не меняются.
import sys
from grade_lib import *
f, o, ref, kind = sys.argv[1:5]
hexs = lambda s: lab(np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], np.float32)[None])[0][::-1]
OAK, BIRCH, MAPLE = 'E0A03C C46A2B 93431F 5C2716', 'F2D54A DDB02C AD7F22 74541C', 'F2B13A E2702A B63A22 74201C'
RED, GOLD = 'F08A4A D63A2B A3202A 5E1420', 'FBE160 F2BC35 E08A2A 8C4A1C'
SET = {'wild': [OAK, BIRCH, None, MAPLE], 'maples': ['mix', RED, GOLD, 'mix']}[kind]
a = load(f); C, b, s = shade(a); l = lab(C)
s = ovals(b, s)
r0 = load(ref); rl = lab(r0[..., :3])
h = cv2.cvtColor(C / 255, cv2.COLOR_RGB2HSV); sh = cv2.cvtColor(r0[..., :3] / 255, cv2.COLOR_RGB2HSV)
leafy = ((sh[..., 0] > 60) & (sh[..., 0] < 200) & (sh[..., 1] > .25) & (r0[..., 3] > 250)).astype(np.float32)   # где летом зелень — там листва
gr = np.clip((h[..., 0] - 52) / 12, 0, 1) * np.clip((200 - h[..., 0]) / 10, 0, 1) * (h[..., 1] > .15)   # зелёное сейчас — не трогать
D = {}
for k in (1, 2, 0, 3):
    q = (slice(1000 * (k // 2), 1000 * (k // 2) + 1000), slice(1000 * (k % 2), 1000 * (k % 2) + 1000)); T = SET[k]; ql = l[q]; L = ql[..., 0]
    lf = leafy[q].copy(); lf = nd.binary_closing(lf > 0, iterations=3).astype(np.float32); ys = np.where((lf * (b[q] > .98)).sum(1) > 60)[0]; low = ys.max() if len(ys) else 0
    fallen = np.zeros_like(lf); fallen[low - 40:] = 1; warm = (h[q][..., 1] > .45) * (1 - gr[q])
    wood = (1 - np.maximum(lf, 0)) * (sh[q][..., 0] < 45) * (r0[q][..., 3] > 250) * (h[q][..., 1] > .3)
    # стволы: оттенок как летом при той же яркости
    m = (wood > 0) & (b[q] > .98) & (np.arange(1000)[:, None] > 640); r = ql.copy()
    if T is not None and m.sum() > 2000 and k != (1 if kind == 'wild' else 9):
        x, A, B = curve(ql, m); X, RA, RB = curve(rl[q], m); w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)
        r[..., 1] += (np.interp(L, X, RA) - np.interp(L, x, A)) * w; r[..., 2] += (np.interp(L, X, RB) - np.interp(L, x, B)) * w
    if T is None: l[q] = r; continue
    # листва и опавшие листья; крона при этом до контура, серое и чёрное не трогается
    m = (lf > 0) & (b[q] > .98) & (warm > .5); w = np.clip(cv2.GaussianBlur(((lf > 0) | ((b[q] > 0) & (r0[q][..., 3] < 5)) | ((fallen > 0) & (sh[q][..., 1] < .2) & (b[q] > 0))).astype(np.float32), (0, 0), .8), 0, 1) * np.clip((h[q][..., 1] - .3) / .2, 0, 1) * (1 - gr[q])
    if T == 'mix':   # несколько цветов на дереве: средний сдвиг двух одноцветных клёнов
        z = np.arange(0, 101, 5.); dA = np.mean([np.interp(z, *D[i][:2]) for i in D], 0); dB = np.mean([np.interp(z, D[i][0], D[i][2]) for i in D], 0)
    else:
        P = hexs(T); x, A, B = curve(ql, m); z = P[:, 0]; dA = P[:, 1] - np.interp(z, x, A); dB = P[:, 2] - np.interp(z, x, B)
        if kind == 'maples': D[k] = (z, dA, dB)
    fade = np.clip(L / 18, 0, 1); r[..., 1] += np.interp(L, z, dA) * w * fade; r[..., 2] += np.interp(L, z, dB) * w * fade
    print(k, 'сдвиг', dA.round().astype(int), dB.round().astype(int)); l[q] = r
C = np.where((b > 0)[..., None], rgb(l), 0); al = b + (1 - b) * s; P = C * b[..., None] + NEW * (s * (1 - b))[..., None]
u = np.dstack([np.where(al[..., None] > 0, P / np.maximum(al, 1e-4)[..., None], 0), al * 255]).clip(0, 255).round().astype('u1'); u[u[..., 3] < 2] = 0; Image.fromarray(u).save(o)
