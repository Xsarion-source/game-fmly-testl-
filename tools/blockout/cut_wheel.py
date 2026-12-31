# колесо обозрения: python3 tools/blockout/cut_wheel.py → p_wheel_{base,legs,face,back,hub,cab}.webp + wheel.json; p_circus.webp, p_stage.webp, p_fairarch.webp; потом shade.py p_wheel_base p_circus p_stage p_fairarch
# docs/sprites/fair_wheel.webp — лист пользователя (30.12). Обод повёрнут в «плоский круг» (face): игра крутит его и наклоняет обратно, толщина — тёмными копиями вглубь. Числа — в точках листа, приведённого к 2000×1500
import json, os, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); G = Image.open(D + '/../../docs/sprites/fair_wheel.webp').convert('RGBA'); g = G.resize((2000, 1500), Image.LANCZOS); a = np.asarray(g).copy(); a[a[..., 3] < 8] = 0
save = lambda im, n: im.save(f'{D}/p_wheel_{n}.webp', quality=92, method=6, exact=True)
y, x = np.mgrid[:1500, :2000]; J = {'s': 128 / 231 * 4 / 3}   # помост 4×4 клетки (слово пользователя 30.12: крупнее)
soft = lambda c: (c[..., 3] < 215) & (c[..., 2] > c[..., 0].astype(int) + 14)   # тень на земле
# плоский круг: 660 точек, радиус болтов 300
N, R, k = 660, 300, G.width / 2000; cx, cy, U, Z = 349 * k, 384.5 * k, (208 * k, 101.5 * k), 260 * k; h = N / 2
f = G.transform((N, N), Image.AFFINE, (U[0] / R, 0, cx - h * U[0] / R, U[1] / R, Z / R, cy - h * U[1] / R - h * Z / R), Image.BICUBIC)
Y, X = np.mgrid[:N, :N] - h + .5; rr = np.hypot(X, Y); an = np.degrees(np.arctan2(-Y, X)); out = Image.new('RGBA', (N, N))
def part(m, turns, rot=0):
    c = np.asarray(f).copy(); c[..., 3] = (c[..., 3] * m.clip(0, 1)).astype('u1'); c = Image.fromarray(c).rotate(rot, Image.BICUBIC)
    for t in turns: out.alpha_composite(c.rotate(t, Image.BICUBIC))
def part(m, turns, mv=(0, 0), flip=False):
    c = np.asarray(f).copy(); c[..., 3] = (c[..., 3] * m.clip(0, 1)).astype('u1'); c = Image.fromarray(c); c = c.transform(c.size, Image.AFFINE, (1, 0, -mv[0], 0, 1, -mv[1]), Image.BICUBIC)
    for i, t in enumerate(turns): out.alpha_composite((c.transpose(Image.FLIP_TOP_BOTTOM) if flip and i % 2 else c).rotate(t, Image.BICUBIC))
edge = lambda d: (d + .5).clip(0, 1); q = np.sqrt(.5); al, ac = (X + Y) * q, (Y - X) * q
part(edge(15 - np.abs(X - 1.5)) * edge(Y - 40) * edge(283 - Y), (0, 90, 180, 270), (-1.5, 0))   # красная спица — нижняя
part(edge(13.5 - np.abs(ac + 6)) * edge(al - 40) * edge(283 - al), (0, 90, 180, 270), (-6 * q, 6 * q))   # жёлтая — правая нижняя
part((np.abs(np.abs(an) - 180) < 23) * edge(rr - 281) * edge(318 - rr), range(0, 360, 45), flip=True)   # обод с болтом — левая восьмушка, через одну отражена: стыки сходятся
save(out, 'face'); c = np.asarray(out).copy(); c[..., :3] = (c[..., :3] * np.array([.62, .64, .7])).astype('u1'); save(Image.fromarray(c), 'back')   # back — толщина
# ступица стоит: круг с торцом
m = Image.new('L', (4000, 3000)); P = lambda b: (2 * (349 + (-3.5 + 47 * np.cos(b)) / R * 208), 2 * (384.5 + (-3.5 + 47 * np.cos(b)) / R * 101.5 + (-1 + 47 * np.sin(b)) / R * 260))
ImageDraw.Draw(m).polygon([P(b) for b in np.linspace(0, 2 * np.pi, 80)], fill=255); c = a.copy(); c[..., 3] = (c[..., 3] * (np.asarray(m.resize((2000, 1500), Image.LANCZOS)) / 255.)).astype('u1'); H = Image.fromarray(c); b = H.getbbox(); H = H.crop(b)
dk = np.asarray(H).copy(); dk[..., :3] = (dk[..., :3] * .62).astype('u1'); dk = Image.fromarray(dk); o = Image.new('RGBA', (H.width + 14, H.height + 7))
for t in range(14, 0, -2): o.alpha_composite(dk, (t, 7 - t // 2))
o.alpha_composite(H, (0, 7)); save(o, 'hub'); J['hub'] = [349 - b[0], 384.5 - b[1] + 7]
def cut(box, n, at, drop=True):
    c = a.copy(); c[(x < box[0]) | (x >= box[2]) | (y < box[1]) | (y >= box[3])] = 0
    if drop: c[soft(c)] = 0
    im = Image.fromarray(c); b = im.getbbox(); im = im.crop(b); save(im, n); J[n] = [at[0] - b[0], at[1] - b[1]]; return im, b
cut((1060, 160, 1420, 700), 'legs', (1232, 222)); cut((1200, 940, 1480, 1306), 'cab', (1338, 962))
# помост + тень колеса справа от него (та же, что на листе, сдвинута под помост)
B = a.copy(); B[(x > 880) | (y < 780)] = 0; W = a.copy(); W[(x > 900) | (y > 760) | (y < 480) | ~soft(a)] = 0; W[(x < 470) | (x + y * 1.6 < 1500) & (y < 560)] = 0
o = Image.new('RGBA', (2000, 1700)); o.paste(Image.fromarray(W), (190, 640)); o.alpha_composite(Image.fromarray(B)); b = o.getbbox(); save(o.crop(b), 'base'); J['a'] = [405 - b[0], 1457 - b[1]]
J.update(axle=[458 - b[0], 845 - b[1]], gap=[-161, 80.5], R=R, h=h, U=[208, 101.5], Z=260, D=[85, -42.5], kw=.86, kc=.44, wide=1.34)   # wide — обода раздвинуты, чтобы корзина помещалась между ними
# шатёр цирка 4×4 (docs/sprites/fair_circus.webp): низ плана — (1000, 1400), клетка 312,5 точки
c = np.asarray(Image.open(D + '/../../docs/sprites/fair_circus.webp').convert('RGBA')).copy(); c[c[..., 3] < 8] = 0; c = Image.fromarray(c); b = c.getbbox(); K = .8; c = c.crop(b); c = c.resize((round(c.width * K), round(c.height * K)), Image.LANCZOS); c.save(D + '/p_circus.webp', quality=90, method=6, exact=True)
J = {'wheel': J, 'circus': {'a': [(1000 - b[0]) * K, (1400 - b[1]) * K], 's': 128 / 312.5 / K}}
# сцена 2×3 (docs/sprites/fair_stage.webp): низ плана — (815, 1424) на листе 2000×1500, клетка 635 точек
c = np.asarray(Image.open(D + '/../../docs/sprites/fair_stage.webp').convert('RGBA').resize((2000, 1500), Image.LANCZOS)).copy(); c[c[..., 3] < 8] = 0; c = Image.fromarray(c); b = c.getbbox(); K = .6; c = c.crop(b); c = c.resize((round(c.width * K), round(c.height * K)), Image.LANCZOS); c.save(D + '/p_stage.webp', quality=90, method=6, exact=True)
J['stage'] = {'a': [(815 - b[0]) * K, (1424 - b[1]) * K], 's': 128 / 635 / K * 4 / 3}   # крупнее на треть, как колесо: 2,7×4 клетки
# арка ярмарки (docs/sprites/fair_arch.webp): ноги столбов — (516, 932) и (1486, 1378), между ними 3 клетки. Слово идёт по нижнему краю жёлтой доски: у каждой буквы своя матрица (буква повёрнута по дуге в плоскости арки)
c = np.asarray(Image.open(D + '/../../docs/sprites/fair_arch.webp').convert('RGBA').resize((2000, 1500), Image.LANCZOS)).copy(); c[c[..., 3] < 8] = 0; c = Image.fromarray(c); b = c.getbbox(); K = .5; c = c.crop(b); c.resize((round(c.width * K), round(c.height * K)), Image.LANCZOS).save(D + '/p_fairarch.webp', quality=90, method=6, exact=True)
low = np.polyfit(*zip(*[(565, 438), (615, 429), (665, 424), (715, 424), (765, 428), (815, 435), (865, 446), (915, 461), (965, 479), (1015, 501), (1065, 526), (1115, 554), (1165, 585), (1215, 620), (1265, 658), (1315, 701), (1365, 747)]), 4); q, sl = 1.22, .46
xx = np.linspace(552, 1412, 900); uu = (xx - 982) * q; zz = sl * (xx - 982) - np.polyval(low, xx); ll = np.concatenate([[0], np.cumsum(np.hypot(np.diff(uu), np.diff(zz)))]); W = [.95, .9, 1.15, 1, .9, .95, 1]; tot = sum(W); span = ll[-1] * .9; pos = ll[-1] * .05; let = []
for ch, wd in zip('ЯРМАРКА', W):
    i = int(np.searchsorted(ll, pos + wd / tot * span / 2)); pos += wd / tot * span; j, k = max(i - 40, 0), min(i + 40, 899); f = np.arctan2(zz[k] - zz[j], uu[k] - uu[j]); c1, s1 = np.cos(f), np.sin(f); u, z = uu[i] - s1 * 15, zz[i] + c1 * 15; pr = lambda du, dz: (du / q, sl * du / q - dz)
    a1, b1 = pr(c1, s1); a2, b2 = pr(s1, -c1); x, y = pr(u, z); let.append([ch] + [round(float(v), 3) for v in (a1, b1, a2, b2, (x + 982 - b[0]) * K, (y - b[1]) * K)])
J['arch'] = {'a': [(1001 - b[0]) * K, (1155 - b[1]) * K], 's': 192 / 970 / K, 'half': 1.5, 'arc': let, 'h': 134 * K}
json.dump(J, open(D + '/wheel.json', 'w')); print(J)
