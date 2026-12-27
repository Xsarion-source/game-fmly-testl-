# портреты фермера для окон — с рисунков пользователя (второй вид листов: вполоборота): p_face_<кто>.webp — голова и плечи, p_body_<кто>.webp — в полный рост
# python3 tools/blockout/cut_face.py   → потом собрать. Рисунок не меняется: только снят белый фон.
import numpy as np, os; from PIL import Image; from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); O = np.array([74, 36, 22.])   # цвет контура
for who, f, x0, x1, gaps in (('boy', 'farmer_turn', 540, 1070, [(715, 201)]), ('girl', 'girl_turn', 540, 1072, [])):   # gaps — просветы внутри контура (рука и бок): точка в каждом
    a = np.asarray(Image.open(f'{R}/docs/sprites/{f}.webp').convert('RGB')).astype(float); a = np.pad(a[:, x0:x1], ((0, 0), (40, 40), (0, 0)), constant_values=255)
    w = a.min(2) > 236; l, n = nd.label(w); out = l == l[0, 0]
    for y, x in gaps: out |= l == l[y, x]; assert l[y, x], 'просвет сдвинулся'
    b, _ = nd.label(~out); out |= b != 1 + np.argmax(np.bincount(b.ravel())[1:])   # край шляпы соседней фигуры
    for i in range(1, n + 1):   # остальное белое внутри — на проверку глазами: ромашка, клетка рубашки
        m = l == i; s = m.sum()
        if s > 500 and not out[m].any():
            ring = nd.binary_dilation(m, iterations=9) & ~nd.binary_dilation(m, iterations=6); print(who, 'внутри: точек', s, 'место', [int(v) for v in nd.center_of_mass(m)], 'вокруг', a[ring].mean(0).round().astype(int))
    d = nd.distance_transform_edt(~out); L = a @ [.3, .59, .11]; LO = O @ [.3, .59, .11]; A = np.where(out, 0, 1.); e = (d > 0) & (d < 3.5) & (L > LO); A[e] = np.clip((255 - L[e]) / (255 - LO), 0, 1); A[(d >= 2.2) & (d < 3.5)] = np.maximum(A[(d >= 2.2) & (d < 3.5)], .9)
    C = a.copy(); g = (A < 1) & (A > .02); C[g] = np.clip((a[g] - 255 * (1 - A[g])[:, None]) / A[g][:, None], 0, 255); C[A <= .02] = O; A[A <= .02] = 0
    p = np.dstack([C * A[..., None], A * 255]); ys, xs = np.where(A > .5); print(who, 'рамка', xs.min(), ys.min(), xs.max(), ys.max())
    def save(x, y, w_, h_, W, H, name, q_=90):
        q = np.zeros((h_, w_, 4)); X0, Y0 = max(x, 0), max(y, 0); s = p[Y0:min(y + h_, p.shape[0]), X0:min(x + w_, p.shape[1])]; q[Y0 - y:Y0 - y + s.shape[0], X0 - x:X0 - x + s.shape[1]] = s
        t = np.dstack([np.asarray(Image.fromarray(q[..., k].astype('f4')).resize((W, H), Image.LANCZOS)) for k in range(4)]); al = np.clip(t[..., 3:], 0, 255); rgb = np.clip(t[..., :3] / np.maximum(al / 255, 1e-3), 0, 255)
        Image.fromarray(np.dstack([rgb, al]).round().astype('u1')).save(f'{R}/tools/blockout/p_{name}_{who}.webp', quality=q_, method=6); print(name, os.path.getsize(f'{R}/tools/blockout/p_{name}_{who}.webp'))
    cx = (xs.min() + xs.max()) // 2; save(cx - 285, 14, 570, 570, 160, 160, 'face', 84); save(cx - 340, ys.max() - 990, 680, 1020, 300, 450, 'body')
