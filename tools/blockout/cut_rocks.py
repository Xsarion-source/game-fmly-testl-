# скалы с водопадом: rocksfall.webp — картинка целиком (так видно зимой и без видеокарты); g_fall.webp — только падающая вода, края продлены вбок и вниз (её двигает water.js);
# g_fallmask.webp — где в картинке вода: там холст игры прорезан, и сквозь дырку видно живую. Рисунок не тронут; цвет — вариант 2, выбран пользователем: камень и трава чуть холоднее, под луг и остальные скалы (tone)
import os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/rocks_fall.webp').convert('RGBA'); a = np.asarray(im).copy(); A = a[..., 3]
near = nd.binary_dilation(A > 60, iterations=26); A[(~near) | (A < 6)] = 0                       # едва заметная грязь вокруг
ys, xs = np.where(A > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def tone(a):
    c = a[..., :3].astype(float); ch = c.max(-1) - c.min(-1); L = c @ [.3, .59, .11]
    k = np.clip((40 - ch) / 16, 0, 1) * (c[..., 2] <= c[..., 0] + 12); g = np.clip((c[..., 1] - c[..., 2] - 22) / 24, 0, 1) * (c[..., 1] >= c[..., 0] - 2)
    q = c + (k * L / 170)[..., None] * np.array([-6, -.5, 6.]); a[..., :3] = (q + g[..., None] * (c * np.array([.86, 1.02, .82]) - q)).clip(0, 255).round()
tone(a)
P = [(1098, 676), (1160, 708), (1210, 733), (1206, 800), (1180, 828), (1177, 900), (1175, 1000), (1163, 1040), (1160, 1090), (1146, 1113), (1147, 1130), (1112, 1147), (1086, 1163), (1076, 1185), (1074, 1300), (1073, 1500), (850, 1420), (858, 1150), (866, 1085), (884, 1054), (925, 1028), (955, 1000), (980, 984), (981, 900), (984, 830), (990, 770), (1008, 727)]
g = Image.new('L', im.size, 0); ImageDraw.Draw(g).polygon(P, fill=255); g = np.asarray(g) > 0
c = a[..., :3].astype(int); L = c @ [.3, .59, .11]; w = g & (((c[..., 2] - c[..., 0] > 16) & (L > 88)) | ((L > 200) & (c[..., 2] >= c[..., 0] - 2)))
w = nd.binary_closing(nd.binary_opening(w, iterations=1), iterations=3); lab, n = nd.label(~w); big = np.bincount(lab.ravel()) > 700; w = ~(big[lab] & (lab > 0)) & g
w &= L > 96; lab, n = nd.label(w); w = np.isin(lab, np.where(np.bincount(lab.ravel()) > 1500)[0]) & (lab > 0)
T = Image.new('L', im.size, 0); ImageDraw.Draw(T).polygon([(1096, 672), (1214, 730), (1212, 780), (1010, 780), (1004, 736), (1060, 706)], fill=255)   # у перелива тёмная вода и сам край картинки — тоже вода: иначе видна ниточка на стыке с рекой
w |= (np.asarray(T) > 0) & ((A < 250) | (c[..., 2] - c[..., 0] > 40))
F = [840, 660, 1230, 1510]; m = nd.gaussian_filter(w.astype(float), .9)
i = nd.distance_transform_edt(~nd.binary_erosion(w & (A > 250), iterations=2), sampling=(.35, 1), return_distances=False, return_indices=True); d = a[..., :3][i[0], i[1]]   # за краем воды — цвет ближайшей воды
sm = np.stack([nd.gaussian_filter1d(d[..., k].astype(float), 9, axis=0) for k in range(3)], -1); d = np.where(w[..., None], a[..., :3], sm).clip(0, 255).astype('u1')
q = lambda z: z[F[1]:F[3], F[0]:F[2]]
Image.fromarray(q(d)).save(D + '/g_fall.webp', quality=90, method=6)
M = np.zeros(m.shape + (4,), 'u1'); M[..., 3] = (m * 255).round(); Image.fromarray(q(M)).save(D + '/g_fallmask.webp', lossless=True, method=6)
o = Image.fromarray(a[y0:y1, x0:x1]); o.save(D + '/rocksfall.webp', quality=90, method=6, exact=True)
print('кадр', [int(v) for v in (x0, y0, x1, y1)], 'вода', F, 'точек', w.sum(), {f: os.path.getsize(f'{D}/{f}.webp') // 1024 for f in ('rocksfall', 'g_fall', 'g_fallmask')})
