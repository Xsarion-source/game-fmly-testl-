# перевести зелень кроны на палитру набора (лето): python3 tools/leaf_color.py вход.png выход.png y_низа_кроны
import sys, numpy as np
from PIL import Image
T = [np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float) for s in ('255020', '3E6F26', '61972F', '8EC049')]; W = np.array([.3, .59, .11])
f, o, yb = sys.argv[1], sys.argv[2], int(sys.argv[3])
a = np.asarray(Image.open(f).convert('RGBA')).astype(float).copy(); a[a[..., 3] < 20] = 0; c = a[..., :3]
def pal(c):
    q = c[:yb][a[:yb, :, 3] > 240]; q = q[(q[:, 1] > q[:, 0] + 8) & (q[:, 1] > q[:, 2] + 8) & (q.sum(1) > 110)]; l = q @ W
    return [np.median(q[(l >= x) & (l <= y)], 0) for x, y in (np.percentile(l, p) for p in ((12, 25), (42, 55), (72, 84), (94, 99)))]
hx = lambda P: ' '.join('#%02X%02X%02X' % tuple(p.round().astype(int)) for p in P)
F = pal(c); print('было ', hx(F)); l = c @ W; L = [p @ W for p in F]; R = np.array([t / p for t, p in zip(T, F)])
r = np.dstack([np.interp(l, [0] + L, [1] + list(R[:, k])) for k in range(3)])
w = np.clip((c[..., 1] - np.maximum(c[..., 0], c[..., 2]) - 4) / 12, 0, 1)[..., None]; w[yb:] = 0   # ствол, трава и тень не трогаются
a[..., :3] = np.clip(c * (1 + (r - 1) * w), 0, 255); print('стало', hx(pal(a[..., :3]))); print('нужно', hx(T))
Image.fromarray(a.round().astype('u1')).save(o)
