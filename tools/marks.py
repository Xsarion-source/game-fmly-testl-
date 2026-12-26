# разметка листа с предметами для промпта: python3 tools/marks.py gates | roadside → docs/sprite-guides/marks_<имя>.png
# лист 4:3, 3×2 места; красный ромб — основание предмета в клетках карты (длина вдоль фасада, глубина), у ворот — два ромба под столбы (5 стадий ворот фермы + арка ярмарки)
import sys
from PIL import Image, ImageDraw
W, H, S = 1600, 1200, 3
G = [[(0, .45), (2.75, 3.2)]] * 6
SH = {'gates': (100, .45, G), 'roadside': (105, .4, [[(1.3, 1.7)], [(0, 3)], [(0, 3)], [(0, 3)], [(0, 3)], [(.1, 1.3), (2.3, 2.6)]])}
h, dep, slots = SH[sys.argv[1]]; im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im)
for i, sl in enumerate(slots):
    L = max((b for a, b in sl), default=0); L = L if sys.argv[1] == 'gates' else 3   # ширина места одна у всех в листе
    cx = (i % 3) * W / 3 + W / 6 - 35; by = (i // 3 + 1) * H / 2 - 45   # левее середины: справа место для тени
    P = lambda u, v: ((cx + (u - L / 2 + v - dep / 2) * h) * S, (by - (L + dep) * h / 2 + (u + dep - v) * h / 2) * S)   # u — вдоль левого нижнего края, v — вглубь
    for a, b in sl:
        t = dep if b - a > .35 or sys.argv[1] == 'gates' else b - a; q = [P(a, 0), P(b, 0), P(b, t), P(a, t)]; d.polygon(q, fill='#F6D3D0'); d.line(q + q[:2], fill='#DC1E1E', width=5 * S, joint='curve')
o = f'docs/sprite-guides/marks_{sys.argv[1]}.png'; im.resize((W, H), Image.LANCZOS).save(o); print(o)
