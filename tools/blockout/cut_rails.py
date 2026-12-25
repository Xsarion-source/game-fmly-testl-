# рельсы: python3 tools/blockout/cut_rails.py — docs/sprites/rails.webp (2048) → tools/blockout/rails.webp: кусок пути на 17 шпал, который повторяется вдоль всей линии
# шпалы 6–8 нарисованы теснее остальных — промежутки растянуты поровну; левый край куска плавно проявляется поверх хвоста предыдущего, поэтому стыка не видно
import os, sys, numpy as np, cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); k = 2048 / 1932; a = np.asarray(Image.open(D + '/../../docs/sprites/rails.webp').convert('RGBA')).astype('f4'); a[a[..., 3] < 10] = 0
A, V, B = [np.array(p) * k for p in ((45, 725), (435, 520), (1495, 1455))]   # углы полосы: левый, верхний, нижний
S = np.array([210, 283, 351, 424, 492, 566, 622, 685, 757, 826, 898, 969, 1040, 1113, 1185, 1257, 1327, 1400, 1473, 1545.]) * k   # шпалы: x накладок у ближнего рельса
e = B - A; w = V - A; P = 72 * k; E0 = (S - S[0]); T0 = np.arange(20) * P   # по пути: сколько пикселей x от первой накладки — на картинке и после выравнивания
H = 16 * k; K = np.sort(np.concatenate([T0 - H, T0 + H])); Ks = np.sort(np.concatenate([E0 - H, E0 + H])); K = np.concatenate([[K[0] - 400], K, [K[-1] + 400]]); Ks = np.concatenate([[Ks[0] - 400], Ks, [Ks[-1] + 400]])
pl = np.array([210, 688]) * k - A; M = np.linalg.inv(np.stack([e / e[0], w], 1)); s00 = (M @ pl)[0]   # положение первой накладки вдоль пути
N = int(sys.argv[1]) if len(sys.argv) > 1 else 17; i0 = float(sys.argv[2]) if len(sys.argv) > 2 else 1; F = 12 * k   # F — половина ширины плавного стыка (целиком между шпалами)
c0 = (i0 - .5) * P; L = N * P; Z = .5; pad = 70   # новая картинка: x вдоль пути, наклон ровно 2:1
W = w[0]; out_w = int((L + 2 * F + W) * Z) + 2 * pad; out_h = int(((L + 2 * F) / 2 + W / 2) * Z) + 2 * pad
Y, X = np.mgrid[:out_h, :out_w].astype('f4'); ox, oy = pad, pad + W / 2 * Z   # (ox, oy) — левый угол куска (u = c0 - F, v = 0)
dx, dy = (X - ox) / Z, (Y - oy) / Z; v = (dx / 2 - dy) / W; u = dx - v * W + c0 - F   # dy = u/2 - v*W/2
us = np.interp(u, K, Ks) + s00; sx = A[0] + us * 1 + v * w[0]; sy = A[1] + us * e[1] / e[0] + v * w[1]
pm = a.copy(); pm[..., :3] *= a[..., 3:] / 255
b2 = cv2.GaussianBlur(pm, (0, 0), .8); r = cv2.remap(b2, sx.astype('f4'), sy.astype('f4'), cv2.INTER_CUBIC, borderValue=0)
f = np.clip((u - (c0 - F)) / (2 * F), 0, 1) * (u <= c0 + L + F); r *= f[..., None]
o = np.zeros_like(r); q = r[..., 3:].clip(0, 255); o[..., :3] = np.where(q > 0, r[..., :3] * 255 / np.maximum(q, 1e-3), 0); o[..., 3:] = q
Image.fromarray(o.clip(0, 255).round().astype('uint8')).save(D + '/rails.webp', quality=90, method=6)
pt = lambda uu, vv: [round(float(ox + (uu + vv * W) * Z), 2), round(float(oy + (uu - vv * W) / 2 * Z), 2)]
print('картинка', o.shape, 'L', pt(F, 0), 'V', pt(F, 1), 'R', pt(F + W, 1), 'период в клетках', round(L / W, 4))
