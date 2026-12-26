# скалы для стены по краю карты: листы docs/sprites/rocks_set.webp (6 групп с круглым подножием, встают куда угодно) и rocks_set2.webp (6 групп наискосок, с травой) → один общий лист rockset.webp + rockset.json
# в json — рамка группы, середина и низ подножия. Рисунок и цвета не тронуты; тень, которая дотянулась до соседа, остаётся у своей группы (она всегда справа от скал)
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); G = []
for f in ('rocks_set', 'rocks_set2'):
    a = np.asarray(Image.open(f'{D}/../../docs/sprites/{f}.webp').convert('RGBA')).copy(); A = a[..., 3]; c = a[..., :3].astype(int)
    solid = (A > 235) & ~((c[..., 2] > c[..., 0] + 34) & (c.sum(-1) < 330)); lab, n = nd.label(nd.binary_opening(solid, iterations=3)); s = np.bincount(lab.ravel()); s[0] = 0; ids = np.argsort(-s)[:6]
    C = np.stack([np.isin(lab, i) for i in ids]); bx = [np.where(m) for m in C]; order = sorted(range(6), key=lambda i: (bx[i][0].mean() > 1024, bx[i][1].mean())); C = C[order]; bx = [bx[i] for i in order]
    dist = np.stack([nd.distance_transform_edt(~m) for m in C]); X = np.arange(a.shape[1])[None]; sh = (A > 5) & (A < 215) & (c[..., 2] > c[..., 0] + 14) & (c[..., 2] > c[..., 1] + 6) & (dist.min(0) > 5)
    # точка тени чья: ближайшей группы слева, а не соседа справа
    d2 = np.where(sh[None] & (X < np.array([b[1].min() + 20 for b in bx])[:, None, None]), dist + 400, dist); own = np.where(sh, d2.argmin(0), dist.argmin(0)); near = np.take_along_axis(dist, own[None], 0)[0]
    for i, (ys, xs) in enumerate(bx):
        m = (own == i) & (A > 5) & ((near < 60) | sh & (near < 170) & (A > 20)); L2, k2 = nd.label(m & (A > 12)); z = np.bincount(L2.ravel()); z[0] = 0; m &= nd.binary_dilation(np.isin(L2, np.where(z > 160)[0]), iterations=3); y, x = np.where(m & (A > 12)); r = [x.min() - 2, y.min() - 2, x.max() + 3, y.max() + 3]; r = [max(0, int(v)) for v in r]
        q = a[r[1]:r[3], r[0]:r[2]].copy(); q[..., 3] *= m[r[1]:r[3], r[0]:r[2]]; q = Image.fromarray(q); K = .85; G.append((q.resize((round(q.width * K), round(q.height * K)), Image.LANCZOS), round((int(xs.min() + xs.max()) / 2 - r[0]) * K), round((int(ys.max()) - r[1]) * K)))   # .85 — память телефона
W = 1800; x = y = h = 0; R = []; put = []   # раскладка по полкам
for k in sorted(range(len(G)), key=lambda k: -G[k][0].height):
    im = G[k][0]
    if x + im.width > W: x, y, h = 0, y + h + 4, 0
    put.append((k, x, y)); h = max(h, im.height); x += im.width + 4
o = Image.new('RGBA', (W, y + h)); R = [None] * len(G)
for k, x, y in put: o.paste(G[k][0], (x, y)); R[k] = [x, y, x + G[k][0].width, y + G[k][0].height, x + G[k][1], y + G[k][2]]
o.save(D + '/rockset.webp', quality=88, method=4, exact=True); json.dump(R, open(D + '/rockset.json', 'w')); print(o.size, os.path.getsize(D + '/rockset.webp') // 1024, 'КБ', R)
x0, y0, x1, y1 = R[8][:4]; assert (x0, y0) == (0, 0); o.crop((0, 0, x1, y1)).save(D + '/rockset8.webp', quality=88, method=4, exact=True)   # на карте стоит только группа 8 (rockRows в edge.js) — весь лист телефону не нужен
