# общее для tree_grade.py и autumn_grade.py: Lab, кривая оттенка, подгонка к образцу, единая тень
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
NEW = np.array([39, 47, 72], np.float32); SA = 108 / 255   # единая тень на земле: #272F48, 42 %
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
    dd, ix = nd.distance_transform_edt(~keep, return_indices=True); S = np.where(dd < 7, A[ix[0], ix[1]], 0); S[keep] = A[keep]; S = np.minimum(S, A)   # за край тени не выходить
    b = np.where(keep, 0, np.clip((A - S) / np.maximum(1 - S, 1e-3), 0, 1)); b[A > .985] = 1
    body = np.where(keep[..., None], 0, P - col * (S * (1 - b))[..., None]).clip(0, 255); b[(d > 12) & ~keep & (A < .1)] = 0   # крошки вдали
    body *= (b > 0)[..., None]; C = np.where(b[..., None] > .02, body / np.maximum(b, .02)[..., None], 0).clip(0, 255)
    print('   тень была', col.round().astype(int), f'{med:.0%}'); return C, b, np.clip(S / med, 0, 1) * SA
def ovals(b, s):   # тень каждого из четырёх деревьев — ровный овал с одинаково мягким краем (Gemini даёт то мягкий, то резкий)
    soft = np.zeros_like(s, np.float32)
    for k in range(4):
        q = (slice(1000 * (k // 2), 1000 * (k // 2) + 1000), slice(1000 * (k % 2), 1000 * (k % 2) + 1000)); m = nd.binary_opening((s[q] > SA * .5) & (b[q] < .02), iterations=6)
        e = np.zeros((1000, 1000), np.uint8); cv2.fillConvexPoly(e, cv2.convexHull(np.argwhere(m)[:, ::-1].astype(np.int32)), 255, cv2.LINE_AA); soft[q] = cv2.GaussianBlur(e.astype(np.float32) / 255, (0, 0), 5)
    return soft * SA
def save(C, b, s, o):   # предмет поверх тени
    al = b + (1 - b) * s; P = C * b[..., None] + NEW * (s * (1 - b))[..., None]
    u = np.dstack([np.where(al[..., None] > 0, P / np.maximum(al, 1e-4)[..., None], 0), al * 255]).clip(0, 255).round().astype('u1'); u[u[..., 3] < 2] = 0; Image.fromarray(u).save(o)
