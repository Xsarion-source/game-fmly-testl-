# плодовые деревья: python3 tools/blockout/cut_trees.py — docs/sprites/trees_sapling.webp (0 — саженец), trees_young.webp (1 — молодое), trees_bare.webp (2 — без плодов), trees_fruit.webp (4 — спелое) → t_<вид><стадия>.webp (дерево) и t_<вид><стадия>_sh.webp (тень с картинки, отдельным слоем: лежит на земле под соседними деревьями); якоря и ширина — trees.json
import os, sys, json, numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); K = .5; SHADE = (39, 47, 72, 108)
# лист, стадия; у вида — четверть листа, середина корней, ширина кроны в клетках карты
SH = {('trees_fruit', 4): {'apple': (0, 0, (435, 880), 1.5), 'cherry': (1, 0, (1434, 880), 1.32), 'pear': (0, 1, (453, 1850), 1.12), 'peach': (1, 1, (1436, 1852), 1.6)},
      ('trees_bare', 2): {'apple': (0, 0, (435, 880), 1.5), 'cherry': (1, 0, (1434, 880), 1.32), 'pear': (0, 1, (453, 1850), 1.12), 'peach': (1, 1, (1436, 1852), 1.6)},
      ('trees_unripe', 3): {'apple': (0, 0, (435, 880), 1.5), 'cherry': (1, 0, (1434, 880), 1.32), 'pear': (0, 1, (453, 1850), 1.12), 'peach': (1, 1, (1436, 1852), 1.6)},
      ('trees_young', 1): {'apple': (0, 0, (453, 880), .98), 'cherry': (1, 0, (1437, 878), .86), 'pear': (0, 1, (450, 1842), .74), 'peach': (1, 1, (1440, 1846), 1.06)},
      ('trees_sapling', 0): {'apple': (0, 0, (500, 830), .42), 'cherry': (1, 0, (1500, 830), .52), 'pear': (0, 1, (500, 1830), .42), 'peach': (1, 1, (1500, 1830), .49)},
      # деревья окружения: стадия = сезон (s — лето), все четыре в одном масштабе листа
      ('trees_wild_summer', 's'): {'oak': (0, 0, (471, 885), 2.15), 'birch': (1, 0, (1434, 875), 1.4), 'spruce': (0, 1, (455, 1837), 1.5), 'maple': (1, 1, (1434, 1843), 1.77)}}
ONLY = sys.argv[1:]   # можно назвать листы: cut_trees.py trees_wild_summer — остальные не трогаются
out = json.load(open(D + '/trees.json')) if ONLY else {}
for (sheet, st), P in SH.items():
    if ONLY and sheet not in ONLY: continue
    a = Image.open(f'{D}/../../docs/sprites/{sheet}.webp').convert('RGBA'); a = np.asarray(a.convert('RGBa').resize((2000, 2000), Image.LANCZOS).convert('RGBA') if 'wild' in sheet else a).copy()   # якоря диких — в листе 2000 px
    for n, (cx, cy, (rx, ry), cw) in P.items():
        y0, x0 = 1000 * cy + (40 if cy else 0), 980 * cx; q = a[y0:(1000 if not cy else 2000), x0:(980 if not cx else 2000)].copy()
        A = q[..., 3]; body = np.asarray(Image.fromarray(((A > 190) * 255).astype('u1')).filter(ImageFilter.MaxFilter(5))) > 0
        t = np.where(body[..., None], q, 0).astype('u1'); s = np.where(body[..., None], 0, q).astype('u1'); s[:ry - y0 - 260] = 0
        m = s[..., 3] > (90 if 'wild' not in sheet else 70); col = np.median(s[m], 0).astype('u1')
        for y in np.where(m.any(1))[0]:   # дыра под стволом закрывается ровной тенью
            xs = np.where(m[y])[0]; r = slice(xs[0], xs[-1] + 1); h = body[y, r]; s[y, r][h] = col
        s[..., 3] = np.clip(s[..., 3] / col[3] * SHADE[3], 0, SHADE[3]); s[..., :3] = SHADE[:3]   # форма тени с картинки, цвет и плотность — одни у всех, как у коровника
        ys, xs = np.where(t[..., 3] > 60); crown = xs.max() - xs.min()
        W = q.shape[1] / crown * cw * 128
        out[f'{n}{st}'] = dict(ax=(rx - x0) / q.shape[1], ay=(ry - y0) / q.shape[1], w=round(W, 1)); print(n, 'крона', crown, 'тень', col, end=' ')
        for im, f in ((t, f't_{n}{st}'), (s, f't_{n}{st}_sh')):
            im = Image.fromarray(im); im.convert('RGBa').resize((round(im.width * K), round(im.height * K)), Image.LANCZOS).convert('RGBA').save(f'{D}/{f}.webp', quality=89, method=6); print(os.path.getsize(f'{D}/{f}.webp') // 1024, 'КБ', end=' ')
        print()
json.dump(out, open(D + '/trees.json', 'w'))
