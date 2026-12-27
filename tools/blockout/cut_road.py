# у дороги: реклама (4 стадии), доска почёта, скамейка, фонарь: python3 tools/blockout/cut_road.py → p_ads1…4.webp, p_honor.webp, p_bench.webp, p_lamp.webp + road.json
# docs/sprites/roadside.webp — лист 3×2, тень на нём полупрозрачная синяя: ищется по цвету и прозрачности и заменяется общей (#272F48, 42 %)
import json, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); SH = np.array([39, 47, 72]); K = .7; J = {}
def sheet(f, cell):   # cell — сколько точек листа 2000×1500 по ширине в шаге одной клетки вдоль фасада (64 точки мира)
    global A, U, S, CELL; A = np.asarray(Image.open(D + '/../../docs/sprites/' + f).convert('RGBA')).astype(float); U = A.shape[1] / 2000; CELL = cell; S = 64 / cell / U / K   # координаты ниже — в долях листа 2000×1500
def cut(n, box, feet, sign=None, left=0, drop=None):   # drop — многоугольник, где всё лишнее; left — левее этого тень чужая; box — место на листе, feet — низ опор (одна или две точки), sign — середина надписи и высота букв
    x0, y0, x1, y1 = [round(v * U) for v in box]; a = A[y0:y1, x0:x1].copy()
    if drop: m = Image.new('L', (x1 - x0, y1 - y0)); ImageDraw.Draw(m).polygon([(x * U - x0, y * U - y0) for x, y in drop], fill=255); a[np.asarray(m) > 0] = 0
    al = a[..., 3]; d = a[..., 2] - a[..., 0]
    zone = nd.binary_opening((al > 18) & (al < 225) & (d > 22), iterations=2); zone[:, :max(0, round(left * U) - x0)] = False
    zone = nd.binary_dilation(zone, iterations=4, mask=(al < 225) & (d > 0) | zone)
    l, k = nd.label((al > 60) & ~zone); z = nd.sum(l > 0, l, range(1, k + 1)); body = l == 1 + np.argmax(z)
    sh = nd.binary_closing(np.pad(zone | (body & (nd.distance_transform_edt(~zone) <= 7)), 9), iterations=4)[9:-9, 9:-9]; l, k = nd.label(sh); z = nd.sum(sh, l, range(1, k + 1)); sh = np.isin(l, [j + 1 for j, v in enumerate(z) if v > 700])
    s = nd.gaussian_filter(sh * 1., 2) * .42; f = np.where(body, al / 255, 0); f = np.where(nd.binary_erosion(body, iterations=2) & (al > 200), 1, f); na = f + (1 - f) * s
    c = (a[..., :3] * f[..., None] + SH * ((1 - f) * s)[..., None]) / np.maximum(na, 1e-6)[..., None]; o = np.dstack([c, na * 255]).clip(0, 255).astype('u1'); o[o[..., 3] < 4] = 0
    im = Image.fromarray(o); bb = im.getbbox(); im = im.crop(bb); q = lambda x, y: [round((x * U - x0 - bb[0]) * K, 1), round((y * U - y0 - bb[1]) * K, 1)]; F = feet if len(feet) > 1 else feet * 2
    J[n] = {'a': q((F[0][0] + F[1][0]) / 2, (F[0][1] + F[1][1]) / 2), 's': round(S, 4), 'half': round((F[1][0] - F[0][0]) / CELL / 2, 3), **({'sign': q(*sign[:2]) + [round(sign[2] * U * K, 1)]} if sign else {})}
    im = im.convert('RGBa').resize((round(im.width * K), round(im.height * K)), Image.LANCZOS).convert('RGBA'); im.save(f'{D}/p_{n}.webp', quality=90, method=6); print(n, im.size, J[n])
if __name__ == '__main__':
    sheet('roadside.webp', 132)   # щит 396 точек = 3 клетки
    cut('ads1', (90, 170, 600, 640), [(290, 600)], (262, 325, 50))
    cut('ads2', (715, 60, 1345, 715), [(793, 516), (1126, 686)], (944, 345, 80))
    cut('ads3', (1355, 20, 2000, 715), [(1461, 516), (1793, 684)], (1610, 375, 80))
    cut('ads4', (10, 770, 690, 1470), [(127, 1266), (460, 1435)], (246, 1112, 56))
    cut('honor', (715, 790, 1350, 1470), [(793, 1265), (1126, 1435)], (950, 942, 44))
    cut('bench', (1390, 1110, 1738, 1420), [(1424, 1301), (1580, 1381)])
    cut('lamp', (1640, 880, 2000, 1440), [(1740, 1396)], left=1742)
    json.dump(J, open(D + '/road.json', 'w'))
