# Лист фермера из кадров render.js: ряд — сторона (0…7), столбец — фаза шага, последний — стойка. python3 tools/hero/pack.py <папка>  ->  tools/blockout/p_man_boy.webp, man.json
import sys, os, json, numpy as np
from PIL import Image
D = sys.argv[1]; B = os.path.dirname(os.path.abspath(__file__)) + '/../blockout/'; J = json.load(open(D + '/info.json')); N, s = J['N'] + 1, J['FIG'] / 1.7
im = {(d, i): Image.open(f'{D}/{d}_{i:02d}.png').convert('RGBA') for d in range(8) for i in range(N)}; W, H = im[0, 0].size; b = np.array([q.getbbox() for q in im.values()]); x0, y0, x1, y1 = b[:, 0].min() - 1, b[:, 1].min() - 1, b[:, 2].max() + 1, b[:, 3].max() + 1; w, h = int(x1 - x0), int(y1 - y0)
o = Image.new('RGBA', (w * N, h * 8)); [o.paste(q.crop((x0, y0, x1, y1)), (i * w, d * h)) for (d, i), q in im.items()]; o.save(B + 'p_man_boy.webp', quality=90, method=6)
q = np.radians(J['PITCH']); g = dict(w=w, h=h, ax=round(W / 2 - x0, 1), ay=round(H / 2 + .80 * np.cos(q) * s - y0, 1), n=J['N'], f=J['FIG'], path=round(J['path'] / 1.7, 4)); g = {k: float(v) if isinstance(v, np.floating) else v for k, v in g.items()}
json.dump(dict(boy=g), open(B + 'man.json', 'w')); print(g, o.size, os.path.getsize(B + 'p_man_boy.webp') // 1024, 'КБ')
