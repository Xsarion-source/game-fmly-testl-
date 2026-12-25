# схема из клеток для промпта здания: python3 tools/cells.py 3x3 [ворота: с-по] → docs/sprite-guides/cells_3x3.png
# только пол: клетки основания, красный край, синяя линия — проём на фасаде (в клетках слева направо). Само здание не рисовать — Gemini его обводит
import sys
from PIL import Image, ImageDraw
n, m = map(int, sys.argv[1].split('x')); gate = [float(v) for v in sys.argv[2].split('-')] if len(sys.argv) > 2 else None
Z = 1600; S = 3; c = min(1240 / (n + m), 230) * S; im = Image.new('RGB', (Z * S, Z * S), 'white'); d = ImageDraw.Draw(im)
Fx = (Z * S - (m - n) * c) / 2; Fy = 1430 * S
P = lambda u, v: (Fx + (u - n) * c + v * c, Fy + (u - n) * c / 2 - v * c / 2)   # u — вдоль фасада, v — вглубь
for i in range(n):
    for j in range(m): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill='#CFE3B4' if (i + j) % 2 else '#E6F1D6')
for i in range(n + 1): d.line([P(i, 0), P(i, m)], fill='#7FA35A', width=4 * S)
for j in range(m + 1): d.line([P(0, j), P(n, j)], fill='#7FA35A', width=4 * S)
q = [P(0, 0), P(n, 0), P(n, m), P(0, m), P(0, 0), P(n, 0)]; d.line(q, fill='#DC1E1E', width=9 * S, joint='curve')
if gate: d.line([P(gate[0], 0), P(gate[1], 0)], fill='#1E5FDC', width=20 * S)
o = f'docs/sprite-guides/cells_{n}x{m}' + ('_gate' if gate else '') + '.png'; im.resize((Z, Z), Image.LANCZOS).save(o); print(o)
