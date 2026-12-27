# разметка листа с предметами для промпта: python3 tools/marks.py gates | roadside | shore | smokehouse | guesthouse → docs/sprite-guides/marks_<имя>.png
# лист 4:3, 3×2 места; красный ромб — основание предмета в клетках карты (длина вдоль фасада, глубина), у ворот — два ромба под столбы (5 стадий ворот фермы + арка ярмарки)
import sys
from PIL import Image, ImageDraw
W, H, S = 1600, 1200, 3
G = [[(0, .45), (2.75, 3.2)]] * 6
SH = {'gates': (100, .45, G), 'roadside': (105, .4, [[(1.3, 1.7)], [(0, 3)], [(0, 3)], [(0, 3)], [(0, 3)], [(.1, 1.3), (2.3, 2.6)]])}
if sys.argv[1] == 'shore':   # места разной длины: левый угол на листе, длина и ширина в клетках; синяя линия — где начинается вода
    im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im); h = 110
    for X, Y, n, m, wl in [(300, 190, 7, 1, 1.25), (60, 790, 5, 1, 1.25), (960, 860, 2.5, 1, 0)]:
        P = lambda u, v: ((X + (u + v) * h) * S, (Y + (u - v) * h / 2) * S)
        q = [P(0, 0), P(n, 0), P(n, m), P(0, m)]; d.polygon(q, fill='#F6D3D0')
        for u in range(1, int(n + .99)): d.line([P(u, 0), P(u, m)], fill='#E8A9A4', width=2 * S)
        d.line(q + q[:2], fill='#DC1E1E', width=4 * S, joint='curve')
        if wl: d.line([P(wl, -.25), P(wl, m + .25)], fill='#1E6FDC', width=6 * S)
    im.resize((W, H), Image.LANCZOS).save('docs/sprite-guides/marks_shore.png'); print('docs/sprite-guides/marks_shore.png'); sys.exit()
HS = {'smokehouse': (1600, 1200, 150, [(70, 850, 3, 2, ('side', .15, .85)), (1190, 420, 1, 1, None), (1190, 1010, 1, 1, None)]),   # дом и два котла (пустой и с раками)
      'guesthouse': (1600, 1600, 215, [(215, 1090, 3, 2, ('front', 2, 3))])}
if sys.argv[1] in HS:   # постройка у моря: левый угол на листе, длина фасада и глубина в клетках; синяя линия — дверь на торце (от переднего угла вглубь) или вход на фасаде (слева направо)
    W, H, h, L = HS[sys.argv[1]]; im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im)
    for X, Y, n, m, door in L:
        P = lambda u, v: ((X + (u + v) * h) * S, (Y + (u - v) * h / 2) * S)
        for i in range(n):
            for j in range(m): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill='#CFE3B4' if (i + j) % 2 else '#E6F1D6', outline='#7FA35A', width=3 * S)
        d.line([P(0, 0), P(n, 0), P(n, m), P(0, m), P(0, 0), P(n, 0)], fill='#DC1E1E', width=7 * S, joint='curve')
        if door: d.line([P(n, door[1]), P(n, door[2])] if door[0] == 'side' else [P(door[1], 0), P(door[2], 0)], fill='#1E5FDC', width=18 * S)
    o = f'docs/sprite-guides/marks_{sys.argv[1]}.png'; im.resize((W, H), Image.LANCZOS).save(o); print(o); sys.exit()
h, dep, slots = SH[sys.argv[1]]; im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im)
for i, sl in enumerate(slots):
    L = max((b for a, b in sl), default=0); L = L if sys.argv[1] == 'gates' else 3   # ширина места одна у всех в листе
    cx = (i % 3) * W / 3 + W / 6 - 35; by = (i // 3 + 1) * H / 2 - 45   # левее середины: справа место для тени
    P = lambda u, v: ((cx + (u - L / 2 + v - dep / 2) * h) * S, (by - (L + dep) * h / 2 + (u + dep - v) * h / 2) * S)   # u — вдоль левого нижнего края, v — вглубь
    for a, b in sl:
        t = dep if b - a > .35 or sys.argv[1] == 'gates' else b - a; q = [P(a, 0), P(b, 0), P(b, t), P(a, t)]; d.polygon(q, fill='#F6D3D0'); d.line(q + q[:2], fill='#DC1E1E', width=5 * S, joint='curve')
o = f'docs/sprite-guides/marks_{sys.argv[1]}.png'; im.resize((W, H), Image.LANCZOS).save(o); print(o)
