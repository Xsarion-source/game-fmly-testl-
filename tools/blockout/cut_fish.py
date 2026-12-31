"""Экран рыбалки: куски утверждённых картинок → fish_*.webp. Ничего не дорисовано: доски мостков выпрямлены из косой проекции, удочка выпрямлена.
Вода — прямо из g_water (сборка берёт тот же файл)."""
from PIL import Image, ImageDraw
import os
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
op = lambda f: Image.open(S + f + '.webp').convert('RGBA')
def save(im, n, q=86): im.save(f'{D}/fish_{n}.webp', quality=q, method=6); print(n, im.size, os.path.getsize(f'{D}/fish_{n}.webp') // 1024, 'КБ')
def poly(im, pts):   # вырезать по контуру, край мягкий
    k = 4; m = Image.new('L', (im.width * k, im.height * k)); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255); m = m.resize(im.size, Image.LANCZOS)
    a = im.getchannel('A'); im = im.copy(); im.putalpha(Image.composite(a, Image.new('L', im.size), m)); return im
# мостки: 7 досок длинных мостков, параллелограмм → прямоугольник (доски лежат поперёк, дальние — сверху)
sh = op('shore'); X, Y = 300, 120
A, U, V = (345 + X, 50 + Y), (-202, 102), (51.7, 26.2)   # угол настила, вдоль доски, на одну доску вперёд
n0, n = 5.02, 7; o = (A[0] + V[0] * n0 + U[0] * .985, A[1] + V[1] * n0 + U[1] * .985); W, H = 900, 1120; u = [-c * .955 for c in U]; v = [c * n for c in V]
save(sh.transform((W, H), Image.AFFINE, (u[0] / W, v[0] / H, o[0], u[1] / W, v[1] / H, o[1]), Image.BICUBIC).convert('RGB'), 'deck', 82)
# столбик с верёвкой
c = sh.crop((1320 + X, 500 + Y, 1405 + X, 610 + Y)); p = [(1334, 520), (1345, 511), (1363, 508), (1382, 512), (1394, 522), (1391, 555), (1399, 566), (1397, 590), (1386, 600), (1364, 604), (1340, 599), (1330, 588), (1330, 568), (1337, 555)]
c = poly(c, [(x - 1320, y - 500) for x, y in p]); save(c.crop(c.getbbox()).resize((c.width * 2, c.height * 2), Image.LANCZOS), 'post')
# рукоять с катушкой и поплавок — с иконки «Снасти»
ic = op('icons_actions').crop((0, 500, 500, 1000)); k = 500 / 700
import numpy as np
from math import hypot, atan2, sin, cos
# удочка целиком с картинки, тремя частями: body — рукоять с кольцами-муфтами (ось вертикально, верх муфты в точке (52, 10)), spool — катушка с ручкой (крутится вокруг центра), blank — гнущаяся часть, выпрямленная в полосу (комель слева, кончик справа)
P0, a = (174, 261), 27.8 * 3.14159265 / 180; R, Dn = (cos(a), sin(a)), (-sin(a), cos(a))
DC, DR = (207.5, 344), 47.6   # центр и радиус катушки
def cut(im, ox, oy, w, h, r=R, d=Dn, o=P0, z=2): return im.transform((w * z, h * z), Image.AFFINE, (r[0] / z, d[0] / z, o[0] - ox * r[0] - oy * d[0], r[1] / z, d[1] / z, o[1] - ox * r[1] - oy * d[1]), Image.BICUBIC)
m = Image.new('L', (2000, 2000)); q = ImageDraw.Draw(m); q.ellipse([(c + e * DR) * 4 for e in (-1, 1) for c in DC], fill=255); q.polygon([(x * 4, y * 4) for x, y in [(200, 344), (226, 336), (243, 392), (268, 388), (272, 410), (242, 434), (218, 424), (224, 402)]], fill=255); m = m.resize((500, 500), Image.LANCZOS)
al = ic.getchannel('A'); Z = Image.new('L', ic.size); sp = ic.copy(); sp.putalpha(Image.composite(al, Z, m))
save(cut(sp, 92, 92, 184, 184, (1, 0), (0, 1), DC), 'spool')
bo = poly(ic, [(50, 450), (50, 410), (148, 250), (168, 246), (194, 262), (184, 292), (172, 306), (176, 330), (150, 400), (110, 450)]); bo.putalpha(Image.composite(Z, bo.getchannel('A'), m.point(lambda v: v)))
save(cut(bo, 26, 5, 76, 215), 'body')
# ось гнущейся части: точки на глаз → уточняем по краям дерева → гладкая кривая
C = np.array([(181, 251), (205, 217), (239, 176), (280, 135), (327, 101), (360, 80), (400, 65), (431, 56)], float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]; t /= t[-1]
A = np.asarray(al).astype(float); fx, fy = np.polyfit(t, C[:, 0], 4), np.polyfit(t, C[:, 1], 4)
at = lambda x, y: A[int(round(y)), int(round(x))] if 0 <= x < 499 and 0 <= y < 499 else 0
def frame(u): x, y, dx, dy = np.polyval(fx, u), np.polyval(fy, u), np.polyval(np.polyder(fx), u), np.polyval(np.polyder(fy), u); l = hypot(dx, dy); return x, y, dx / l, dy / l
for _ in range(3):
    U, X, Y = [], [], []
    for u in np.linspace(.0, .97, 60):
        if any(abs(u - r) < .05 for r in (.27, .3, .33, .62, .66, .92, .95)): continue   # у колец край не виден
        x, y, dx, dy = frame(u); e = [next((k for k in np.arange(0, 24, .5) if at(x - s * dy * k, y + s * dx * k) < 128), 0) for s in (-1, 1)]; o = (e[1] - e[0]) / 2; U.append(u); X.append(x - dy * o); Y.append(y + dx * o)
    U.append(1); X.append(431); Y.append(56.5); fx, fy = np.polyfit(U, X, 4), np.polyfit(U, Y, 4)
uu = np.linspace(0, 1, 2000); L = np.r_[0, np.cumsum(np.hypot(np.diff(np.polyval(fx, uu)), np.diff(np.polyval(fy, uu))))]; n = int(L[-1]) + 3; UP, DN = 18, 40
im = ic.convert('RGBa'); arr = np.asarray(im).astype(float); out = np.zeros(((UP + DN) * 2, n * 2, 4))
rings = [(260, 195), (340, 119), (418, 74)]
for i in range(n * 2):
    x, y, dx, dy = frame(np.interp(i / 2, L, uu) + max(0, i / 2 - L[-1]) / L[-1])
    for j in range((UP + DN) * 2):
        v = j / 2 - UP; px, py = x - dy * v, y + dx * v
        if v > 15 - 7 * i / n / 2 and min(hypot(((px - a) * dx + (py - b) * dy) / r, max(0, (py - b) * dx - (px - a) * dy) / (r * 1.32)) for (a, b), r in zip(rings, (10.8, 9.6, 7.4))) > 1: continue   # леска с картинки не нужна
        if not (0 <= px < 498 and 0 <= py < 498): continue
        a0, b0 = int(px), int(py); fa, fb = px - a0, py - b0; out[j, i] = (arr[b0, a0] * (1 - fa) + arr[b0, a0 + 1] * fa) * (1 - fb) + (arr[b0 + 1, a0] * (1 - fa) + arr[b0 + 1, a0 + 1] * fa) * fb
save(Image.fromarray(out.clip(0, 255).round().astype('uint8'), 'RGBa').convert('RGBA'), 'blank')
for a, b in rings: k = min(uu, key=lambda u: hypot(np.polyval(fx, u) - a, np.polyval(fy, u) - b)); x, y, dx, dy = frame(k); print('кольцо: по длине', round(np.interp(k, uu, L) / n, 3), 'вбок', round(((b - y) * dx - (a - x) * dy) * 2))
k = 500 / 700; f = poly(ic, [(x * k, y * k) for x, y in [(455, 400), (516, 372), (530, 340), (570, 340), (560, 380), (585, 400), (590, 480), (510, 530), (490, 585), (460, 580), (480, 510), (450, 480)]]).rotate(-17, Image.BICUBIC, expand=True)
f = f.crop(f.getchannel('A').point(lambda a: 255 * (a > 60)).getbbox()); save(f, 'float')
# рыбы крупно: на крючке и тени в воде
g = op('goods_misc'); q = g.width / 4
for i, n in enumerate('karas perch bream pike catfish'.split(), 2):
    c = g.crop((round(i % 4 * q), round(i // 4 * q), round((i % 4 + 1) * q), round((i // 4 + 1) * q))); c = c.crop(c.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox()); c.thumbnail((400, 400), Image.LANCZOS); save(c, n)
