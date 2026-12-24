# снять палитру с готовых картинок: python3 tools/palette.py картинка… → главные цвета (#код и доля), контур
import sys, numpy as np
from PIL import Image
W = np.array([.3, .59, .11])
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGBA'); im.thumbnail((700, 700), Image.LANCZOS); a = np.asarray(im).astype(float)
    m = a[..., 3] > 245; q = a[m][:, :3]; q = q[::max(1, len(q) // 20000)]; r = np.random.RandomState(1); C = q[r.choice(len(q), 8, False)]
    for _ in range(25):
        k = ((q[:, None] - C[None]) ** 2).sum(2).argmin(1); C = np.array([np.median(q[k == i], 0) if (k == i).any() else C[i] for i in range(8)])
    n = np.bincount(k, minlength=8) / len(q); o = np.argsort(-(C @ W)); d = q[q @ W <= np.percentile(q @ W, 2)]
    print(f.split('/')[-1].ljust(24), ' '.join('#%02X%02X%02X·%d' % (*C[i].round().astype(int), round(n[i] * 100)) for i in o), '| контур #%02X%02X%02X' % tuple(np.median(d, 0).astype(int)))
