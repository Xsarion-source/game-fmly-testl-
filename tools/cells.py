# схема из клеток для промпта здания: python3 tools/cells.py 3x3 [ворота: с-по | side:с-по — проём на правом нижнем краю | arrow — стрелка, куда смотрит перед] → docs/sprite-guides/cells_3x3.png
# python3 tools/cells.py resto0 | resto2 | resto3 — план ресторана по стадиям (★0–1, ★2, ★3–5) на одном поле 7×7: здание — красный край, веранда — синяя, двери; холст у всех один, чтобы стадии совпали
# только пол: клетки основания, красный край, синяя линия — проём на фасаде (в клетках слева направо). Само здание не рисовать — Gemini его обводит
import sys
from PIL import Image, ImageDraw
RS = sys.argv[1][:5] == 'resto'; n, m = (7, 7) if RS else map(int, sys.argv[1].split('x')); X = sys.argv[2] if len(sys.argv) > 2 else ''; arrow = X == 'arrow'; side = [float(v) for v in X[5:].split('-')] if X[:5] == 'side:' else None; gate = [float(v) for v in X.split('-')] if X and not arrow and not side else None
Z = 1600; S = 3; c = min(1240 / (n + m), 380) * S; im = Image.new('RGB', (Z * S, Z * S), 'white'); d = ImageDraw.Draw(im)
Fx = (Z * S - (m - n) * c) / 2; Fy = 1330 * S if n + m < 6 else 1430 * S
P = lambda u, v: (Fx + (u - n) * c + v * c, Fy + (u - n) * c / 2 - v * c / 2)   # u — вдоль фасада, v — вглубь
if RS:
    k = sys.argv[1][5:]; w = 5 if k == '2' else 4; B = [(1, 4, w, 7)] + ([(4, 2, 7, 7)] if k == '3' else []); V = (0, 0, w, 4)
    for (x0, y0, x1, y1), A in [(V, ('#BFD3F2', '#DCE7F9'))] + [(b, ('#CFE3B4', '#E6F1D6')) for b in B]:
        for i in range(x0, x1):
            for j in range(y0, y1): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill=A[(i + j) % 2], outline='#7FA35A', width=4 * S)
    W = 9 * S; L = lambda q, c, w=W: d.line([P(a, b) for a, b in q], fill=c, width=w, joint='curve')
    L([(1, 4), (0, 4), (0, 0), (w, 0), (w, 4 if k != '3' else 2)], '#1E5FDC')
    L([(1, 4), (4, 4), (4, 2), (7, 2), (7, 7), (1, 7), (1, 4), (4, 4)] if k == '3' else [(1, 4), (w, 4), (w, 7), (1, 7), (1, 4), (w, 4)], '#DC1E1E')
    L([(2, 4), (3, 4)], '#DC1E1E', 22 * S); L([(w, 1), (w, 2)], '#1E5FDC', 22 * S)
    o = f'docs/sprite-guides/cells_resto{k}.png'; im.resize((Z, Z), Image.LANCZOS).save(o); print(o); sys.exit()
for i in range(n):
    for j in range(m): d.polygon([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill='#CFE3B4' if (i + j) % 2 else '#E6F1D6')
for i in range(n + 1): d.line([P(i, 0), P(i, m)], fill='#7FA35A', width=4 * S)
for j in range(m + 1): d.line([P(0, j), P(n, j)], fill='#7FA35A', width=4 * S)
q = [P(0, 0), P(n, 0), P(n, m), P(0, m), P(0, 0), P(n, 0)]; d.line(q, fill='#DC1E1E', width=9 * S, joint='curve')
if gate: d.line([P(gate[0], 0), P(gate[1], 0)], fill='#1E5FDC', width=20 * S)
if side: d.line([P(n, side[0]), P(n, side[1])], fill='#1E5FDC', width=20 * S)
if arrow:   # перед смотрит вправо-вниз
    d.line([P(n - .6, m / 2), P(n + .25, m / 2)], fill='#1E5FDC', width=16 * S); d.polygon([P(n + .5, m / 2), P(n + .2, m / 2 - .16), P(n + .2, m / 2 + .16)], fill='#1E5FDC')
o = f'docs/sprite-guides/cells_{n}x{m}' + ('_gate' if gate else '_side' if side else '_arrow' if arrow else '') + '.png'; im.resize((Z, Z), Image.LANCZOS).save(o); print(o)
