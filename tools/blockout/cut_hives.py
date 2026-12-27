# ульи: python3 tools/blockout/cut_hives.py [шаг в клетках] [размер] — docs/sprites/hives.webp (4 улья в ряд через 490 px) и красный из hives_red.webp → hive0…4.webp и hive_sh.webp — одна тень на всю пасеку 5×2 (соседние тени не складываются), якоря — hives.json
# белая кромка крыши у Gemini кремовая — приводится к белому дома (#E9E7E1), остальное не трогается; тень — единая #272F48 42 %
import os, sys, json
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D + '/..')
from grade_lib import *
X0, X1, Y0, Y1, AX, AY = 28, 518, 462, 998, 229, 912   # вырез и середина основания первого улья
def sheet(f):
    C, b, s = shade(load(f'{D}/../../docs/sprites/{f}.webp')); l = lab(C.astype(np.float32)); L = l[..., 0]
    ch = np.hypot(l[..., 1], l[..., 2]); m = np.clip((19 - ch) / 4, 0, 1) * np.clip((L - 52) / 8, 0, 1) * (l[..., 2] > 3) * (b > .3); m[735:] = 0; m = np.minimum(m, nd.binary_dilation(nd.binary_opening(m > .5, iterations=2), iterations=3))
    l[..., 2] -= m * np.clip(l[..., 2] - 4, 0, 9) * .85; l[..., 1] -= m * np.clip(l[..., 1], 0, 4) * .6; return np.where((m > 0)[..., None], rgb(l), C), b, s
def cut(C, b, k, n):
    q = (slice(Y0, Y1), slice(X0 + 490 * k, min(X1 + 490 * k, 2000))); im = np.dstack([C[q], b[q] * 255]).round().clip(0, 255).astype('u1'); im[im[..., 3] < 3] = 0
    # остаток тени Gemini между левыми ножками — прочь (тень рисует общий слой), кромка дерева не трогается
    r = nd.binary_opening((im[..., 3] > 8) & (im[..., 3] < 200), iterations=2); r[:330] = 0; r = nd.binary_dilation(r, iterations=5, mask=im[..., 3] < 200); im[r] = 0
    im = np.pad(im, ((0, 0), (0, X1 - X0 - im.shape[1]), (0, 0))); im[:, 400:][im[:, 400:, 3] < 40] = 0; Image.fromarray(im).save(f'{D}/hive{n}.webp', quality=92, method=6)
C, b, _ = sheet('hives_red'); cut(C, b, 3, 4)
C, b, s = sheet('hives')
for k in range(4): cut(C, b, k, k)
q = (slice(Y0, Y1), slice(X0, X1)); a0 = load(D + '/../../docs/sprites/hives.webp')[q][..., 3] / 255; u = (a0 > .2) & (a0 < .7); u[:330] = 0
u = nd.binary_opening(u, iterations=2) & (np.arange(X1 - X0) < 400); lit = np.maximum(s[q], nd.gaussian_filter(nd.binary_dilation(u, iterations=2).astype(np.float32), 1) * SA)   # и малый кусок тени между левыми ножками
d, ix = nd.distance_transform_edt(lit < SA * .8, return_indices=True); t = np.where((b[q] > .3) & (d < 8), np.maximum(lit, SA), lit)   # под край улья тень заходит на 8 px, чтобы не было щели
ST, SC = (float(x) for x in (sys.argv[1:] + ['1', '1'][len(sys.argv) - 1:])); U = 1.25; w = (X1 - X0) * 128 / 330 * SC; z = w * U / (X1 - X0)   # U — точек картинки на пиксель мира
hs, ws = round(t.shape[0] * z), round(t.shape[1] * z); small = cv2.resize(t.astype(np.float32), (ws, hs), interpolation=cv2.INTER_AREA)
off = [((c - r) * 64 * ST * U, (c + r) * 32 * ST * U) for r in range(2) for c in range(5)]; mx = -min(o[0] for o in off); G = np.zeros((round(hs + max(o[1] for o in off)) + 2, round(ws + mx + max(o[0] for o in off)) + 2), np.float32)
for k, n in ((1, '1'), (2, '2'), (3, '3'), (5, '')):   # пасека растёт столбцами по два улья: тень на 2, 4, 6 и все 10 (hive_sh1…3 и hive_sh), холст один
    G[:] = 0
    for i, (ox, oy) in enumerate(off):
        if i % 5 < k: y, x = round(oy), round(ox + mx); G[y:y + hs, x:x + ws] = np.maximum(G[y:y + hs, x:x + ws], small)
    e = np.zeros(G.shape + (4,), 'u1'); e[..., :3] = NEW; e[..., 3] = (G * 255).round(); e[e[..., 3] < 2] = 0; Image.fromarray(e).save(f'{D}/hive_sh{n}.webp', quality=90, method=6)
gw = G.shape[1]; ax, ay = (AX - X0) / (X1 - X0), (AY - Y0) / (X1 - X0)
json.dump(dict(hive=dict(ax=ax, ay=ay, w=round(w, 1)), sh=dict(ax=(ax * ws + mx) / gw, ay=ay * ws / gw, w=round(gw / U, 1)), step=ST), open(D + '/hives.json', 'w'))
