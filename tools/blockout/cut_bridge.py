# мост поезда: python3 tools/blockout/cut_bridge.py — docs/sprites/rail_bridge2.webp (2048) → rbridge.webp (мост с берегами) и rbridge_k.webp (бортики — поверх рельсов)
# берега к краям картинки сходят на нет: дальше их продолжает нарисованный кодом склон реки (riverBake)
import os, numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); k = 2048 / 1932; a = np.asarray(Image.open(D + '/../../docs/sprites/rail_bridge2.webp').convert('RGBA')).astype('f4'); a[a[..., 3] < 10] = 0
Y, X = np.mgrid[:2048, :2048] / k; CX, CY, C = 989, 942, 208   # середина моста на рельсах и клетка, пиксели картинки 1932
u, v = (X - CX) / C, (Y - CY) / C; x, y = u / 2 + v, v - u / 2   # клетки карты от середины моста (на уровне травы)
f = lambda q, q0, q1: np.clip((q - q0) / (q1 - q0), 0, 1) ** 2 * (3 - 2 * np.clip((q - q0) / (q1 - q0), 0, 1))
m = f(x, -2.25, -1.85) * f(-x, -2.75, -2.3)                                    # трава — только у самого обрыва
m *= np.where((y > .5) & (x < 0), f(X - (Y - 980) * .68, 262, 400), 1)         # склон слева спереди
m *= np.where((y < -.5) & (x < .8), 1 - f(X - (Y - 600) * .6, 850, 985), 1)    # склон слева сзади
m *= np.where((y > .5) & (x > -.2), 1 - f(y, 1.15 + .9 * (x < 1.95), 1.7 + .9 * (x < 1.95)), 1)
m *= np.where((y < -.5) & (x > .8), f(y, -1.5, -.95), 1)
l = lambda x0, y0, x1, y1: y0 + (X - x0) * (y1 - y0) / (x1 - x0)
s = lambda q: np.clip(q / 1.5 + .5, 0, 1)
K = np.maximum(s(Y - l(475, 789, 1287, 1204)) * s(l(445, 834, 1265, 1246) - Y) * (X > 440) * (X < 1290), s(Y - l(735, 657, 1525, 1066)) * s(l(703, 692, 1495, 1093) - Y) * (X > 700) * (X < 1528))
m *= 1 - s(1091 - X) * (X > 840) * s(Y - np.interp(X, [840, 1000, 1050, 1091], [1385, 1312, 1284, 1277]))   # песчаная коса под правой аркой: в воде она висела отдельным куском
grn = np.clip((a[..., 1] - a[..., 0] + 6) / 12, 0, 1) * (a[..., 1] > a[..., 2] + 14); G = np.asarray(Image.fromarray((grn * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8))) / 255.   # трава — отдельным слоем, только летом
crop = [int(q * k) for q in (40, 430, 1900, 1510)]; Z = .5
def save(m, n):
    o = a.copy(); o[..., 3] *= m; im = Image.fromarray(o.clip(0, 255).round().astype('uint8')).crop(crop); im.convert('RGBa').resize((round(im.width * Z), round(im.height * Z)), Image.LANCZOS).convert('RGBA').save(D + '/' + n + '.webp', quality=90, method=6)
save(m * (1 - G), 'rbridge'); save(m * G, 'rbridge_g'); save(K * (1 - G), 'rbridge_k')
print('середина', [round(float((q * k - c) * Z), 1) for q, c in zip((CX, CY), crop)], 'клетка', round(C * k * Z, 2))
