# берег: мостки двух длин и лодка: python3 tools/blockout/cut_shore.py → p_pier1.webp (5 клеток), p_pier2.webp (7), p_boat.webp + shore.json
# docs/sprites/shore.webp; якорь мостков — низ ближней сваи у свободного конца, лодки — левый угол её места; второе весло, что лежит на воде, выброшено
# низ свай и борта уходит под воду (решение пользователя, вариант Б): голубеет и становится прозрачным — вшито в картинку; piles — где сваи входят в воду, там круги (water.js)
import json, numpy as np, cut_road as C
from PIL import Image
from scipy import ndimage as nd
W = np.array([52, 132, 196.])
def dip(n, h, posts):   # h — точек картинки под водой; posts — [x0, x1, y0]: свая по ширине и откуда смотреть вниз
    f = C.D + f'/p_{n}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).astype(float); H, w = a.shape[:2]; body = nd.binary_opening(a[..., 3] > 225, iterations=1); k = np.zeros((H, w)); piles = []; Y = np.arange(H)
    for x0, x1, y0 in posts:
        lo = np.array([(np.nonzero(body[y0:, x])[0].max(initial=-1) + y0) for x in range(x0, x1)]).astype(float); ok = lo > y0; xs = np.arange(x0, x1)[ok]; lo = lo[ok]
        c = (xs[0] + xs[-1]) / 2; r = (xs[-1] - xs[0]) / 2 + 1; b = lo.max(); lo = b - r * .42 * (1 - np.sqrt(np.clip(1 - ((xs - c) / r) ** 2, 0, 1))); piles.append([round(float(c), 1), round(float(b - r * .42 - h * .6), 1)])   # край воды — ровная дуга вокруг сваи
        for x, y in zip(xs, lo): k[:, x] = np.maximum(k[:, x], np.clip((Y - y + h) / h, 0, 1) * (Y >= y0))
    b = nd.binary_dilation(body, iterations=3) & (a[..., 3] > 0); k = np.where(b, k, 0); e = nd.gaussian_filter(k, .7) * b
    a[..., :3] = a[..., :3] * (1 - .6 * e[..., None]) + W * .6 * e[..., None]; a[..., 3] *= 1 - .85 * e ** 1.4
    Image.fromarray(a.clip(0, 255).astype('u1')).save(f, 'WEBP', quality=90, method=6); C.J[n]['piles'] = piles; print(n, piles)
def film(n, h, x1):   # лодка качается, а край воды стоит на месте: сама картинка целая, отдельно — плёнка воды поверх низа борта (inject.js, BOAT)
    a = np.asarray(Image.open(C.D + f'/p_{n}.webp').convert('RGBA')); H, w = a.shape[:2]; body = nd.binary_opening(a[..., 3] > 225, iterations=1); xs = np.array([x for x in range(x1) if body[:, x].any()]); lo = nd.gaussian_filter1d(np.array([np.nonzero(body[:, x])[0][-1] for x in xs]).astype(float), 6); X, Y = np.meshgrid(np.arange(w), np.arange(H)); L = np.interp(X, xs, lo)
    k = np.clip((Y - L + h) / h, 0, 1) * np.clip((L + 6 - Y) / 2, 0, 1) * (X >= xs[0] - 4) * (X < x1); k = nd.gaussian_filter(k, 1.2)
    o = np.zeros((H, w, 4)); o[..., :3] = W; o[..., 3] = k * 255; Image.fromarray(o.clip(0, 255).astype('u1')).save(C.D + f'/p_{n}_film.webp', 'WEBP', quality=60, alpha_quality=90, method=6)
C.sheet('shore.webp', 137.5)
C.cut('pier2', (310, 130, 1600, 830), [(1301, 797)])
C.cut('pier1', (20, 875, 1030, 1430), [(733, 1407)])
C.cut('boat', (1165, 925, 1830, 1370), [(1200, 1075)], drop=[(1170, 1158), (1210, 1155), (1300, 1212), (1385, 1262), (1480, 1300), (1480, 1370), (1170, 1370)])
dip('pier2', 17, [[238, 277, 215], [415, 453, 305], [592, 629, 395], [765, 803, 480], [879, 919, 438]])
dip('pier1', 17, [[229, 267, 210], [382, 420, 290], [539, 579, 370], [654, 694, 325]])
film('boat', 22, 408)   # правее — железное кольцо на носу, оно над водой
json.dump(C.J, open(C.D + '/shore.json', 'w'))
