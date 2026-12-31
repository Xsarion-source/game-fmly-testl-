# разметка листа с предметами для промпта: python3 tools/marks.py gates | roadside | shore | smokehouse | guesthouse | fairstalls → docs/sprite-guides/marks_<имя>.png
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
if sys.argv[1] in ('fairwheel', 'faircircus', 'fairstage', 'fairarch', 'fairtraces'):   # колесо по частям, цирк 4×4, сцена 2×3. h — полклетки по ширине, V — высота в одну клетку; P(u, v): u — вдоль левого нижнего края, v — вдоль правого нижнего назад
    import math; im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im); R, B = '#DC1E1E', '#1E5FDC'
    def plan(X, Y, h, n, m, blue):
        P = lambda u, v, z=0: ((X + (u + v) * h) * S, (Y + (u - v) * h / 2 - z * h * 1.22) * S)
        for i in range(n):
            for j in range(m): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill='#CFE3B4' if (i + j) % 2 else '#E6F1D6', outline='#7FA35A', width=3 * S)
        d.line([P(0, 0), P(n, 0), P(n, m), P(0, m), P(0, 0), P(n, 0)], fill=R, width=6 * S, joint='curve'); d.line([P(*blue[0]), P(*blue[1])], fill=B, width=15 * S); return P
    dot = lambda q: d.ellipse([q[0] - 10 * S, q[1] - 10 * S, q[0] + 10 * S, q[1] + 10 * S], fill=B)
    if sys.argv[1] == 'fairwheel':
        h = 92; P = plan(50, 990, h, 3, 3, ((0, 0), (3, 0))); [dot(q) for q in (P(.5, 2), P(2.5, 2), P(1.5, 2, 2.6))]
        cx, cy, r = 280, 300, 2.2; q = [((cx + math.cos(t / 40 * math.pi) * r * h) * S, (cy + math.cos(t / 40 * math.pi) * r * h / 2 + math.sin(t / 40 * math.pi) * r * h * 1.22) * S) for t in range(80)]
        d.polygon(q, fill='#F6D3D0'); d.line(q + q[:2], fill=R, width=6 * S, joint='curve'); dot((cx * S, cy * S))
        F = lambda u, z: ((900 + u * h) * S, (420 + u * h / 2 - z * h * 1.22) * S); [dot(F(*q)) for q in ((0, 0), (2, 0), (1, 2.6))]
        d.rectangle([1000 * S, 800 * S, 1140 * S, 980 * S], fill='#F6D3D0', outline=R, width=6 * S); dot((1070 * S, 800 * S))
    elif sys.argv[1] == 'fairarch':   # арка ярмарки: проход 3 клетки, красные ромбы — ноги столбов, синяя линия — лицевая сторона
        h = 170; P = plan(380, 770, h, 3, 1, ((0, 0), (3, 0)))
        for u in (0, 3): q = [P(u + a, .5 + b) for a, b in ((-.16, -.16), (.16, -.16), (.16, .16), (-.16, .16))]; d.polygon(q, fill=R)
    elif sys.argv[1] == 'fairtraces':   # следы на площади в обычные дни: шатёр 4×4 (круг и колышки), колесо 4×4, сцена 3×4, три палатки 2×1 — всё в одном масштабе; красное — край следа, синее — ямки
        h = 88; r8 = [k * math.pi / 4 + math.pi / 8 for k in range(8)]
        for X, Y, n, m, holes in [(50, 235, 4, 4, None), (846, 235, 4, 4, [(.6, 2), (3.4, 2), (.6, 3.4), (3.4, 3.4)]), (40, 800, 3, 4, [(.3, .3), (2.7, .3), (2.7, 3.7), (.3, 3.7)])] + [(715 + i * 290, 800, 2, 1, [(.15, .15), (1.85, .15), (1.85, .85), (.15, .85)]) for i in range(3)]:
            P = lambda u, v: ((X + (u + v) * h) * S, (Y + (u - v) * h / 2) * S)
            for i in range(n):
                for j in range(m): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill='#CFE3B4' if (i + j) % 2 else '#E6F1D6', outline='#7FA35A', width=2 * S)
            q = [P(2 + math.cos(t / 30 * math.pi) * 1.55, 2 + math.sin(t / 30 * math.pi) * 1.55) for t in range(60)] if not holes else [P(.1, .1), P(n - .1, .1), P(n - .1, m - .1), P(.1, m - .1)]
            d.line(q + q[:2], fill=R, width=5 * S, joint='curve')
            for u, v in holes or [(2, 2)] + [(2 + math.cos(t) * 1.9, 2 + math.sin(t) * 1.9) for t in r8]: x, y = P(u, v); w = 9 if n > 2 else 6; d.ellipse([x - w * S, y - w * .55 * S, x + w * S, y + w * .55 * S], fill=B)
    elif sys.argv[1] == 'faircircus': plan(300, 870, 125, 4, 4, ((1.4, 0), (2.6, 0)))
    else: plan(450, 900, 140, 2, 3, ((2, 0), (2, 3)))
    o = f'docs/sprite-guides/marks_{sys.argv[1]}.png'; im.resize((W, H), Image.LANCZOS).save(o); print(o); sys.exit()
HS = {'smokehouse': (1600, 1200, 150, [(70, 850, 3, 2, ('side', .15, .85)), (1190, 420, 1, 1, None), (1190, 1010, 1, 1, None)]),   # дом и два котла (пустой и с раками)
      'guesthouse': (1600, 1600, 215, [(215, 1090, 3, 2, ('front', 2, 3))]),
      'fairstalls': (1600, 1200, 125, [(90 + c * 533, 485 + r * 600, 1, 1, ('front', 0, 1)) for r in (0, 1) for c in (0, 1, 2)])}   # палатки ярмарки: шесть мест 1×1, синяя линия — прилавок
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
