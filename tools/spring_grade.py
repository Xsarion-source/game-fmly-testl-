#!/usr/bin/env python3
# Весна: снять оливковый налёт с листвы дуба и берёзы (яркость, серёжки, ветки, клён и ель не трогаются): python3 tools/spring_grade.py вход.png выход.png
import sys
from grade_lib import *
a = load(sys.argv[1]); l = lab(a[..., :3]); h = cv2.cvtColor(a[..., :3] / 255, cv2.COLOR_RGB2HSV); g0 = np.zeros(a.shape[:2], np.float32)
H = lambda s: lab(np.array([[int(x[i:i + 2], 16) for i in (0, 2, 4)] for x in s.split()], np.float32)[None])[0][::-1]
for x0, y1, p in ((0, 760, 'D8EB78 ABD24E 78AE3C 447F31'), (1000, 760, 'E4F39A BFE16C 8CC252 548D3D')):
    q = (slice(0, y1), slice(x0, x0 + 1000)); ql = l[q]; hh = h[q]; T = H(p); L = ql[..., 0]
    g = np.clip((hh[..., 0] - 60) / 10, 0, 1) * np.clip((hh[..., 1] - .22) / .15, 0, 1) * np.clip((L - 14) / 14, 0, 1) * (a[q][..., 3] > 0)
    m = (g > .9) & (a[q][..., 3] > 250); zs = np.arange(30, 82, 4); ok = [z for z in zs if (m & (abs(L - z) < 3)).sum() > 200]
    d = [min(0, .7 * (np.interp(z, T[:, 0], T[:, 1]) - np.median(ql[..., 1][m & (abs(L - z) < 3)]))) for z in ok]
    ql[..., 1] += g * np.interp(L, ok, d); g0[q] = g; print('сдвиг', [round(float(v), 1) for v in d])
u = a.copy(); u[..., :3] = np.where((g0 > 0)[..., None], rgb(l), a[..., :3]); Image.fromarray(u.round().clip(0, 255).astype('u1')).save(sys.argv[2])
