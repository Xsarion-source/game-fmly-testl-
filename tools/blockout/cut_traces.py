# следы ярмарки на земле (docs/sprites/fair_traces.webp, лист по схеме marks_fairtraces.png): python3 tools/blockout/cut_traces.py → p_tr_{circus,wheel,stage,s1,s2,s3}.webp, traces.json
# a — левый угол места (клетка x0, y1) в картинке, s — масштаб на карте
import json, os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/fair_traces.webp').convert('RGBA'); q = im.width / 1600; K = .75; J = {}
for n, X, Y, w, up, dn in [('circus', 50, 235, 704, 200, 200), ('wheel', 846, 235, 704, 200, 200), ('stage', 40, 800, 616, 200, 165)] + [(f's{i + 1}', 715 + i * 290, 800, 264, 62, 108) for i in range(3)]:
    m = 14 if n[0] == 's' and n != 'stage' else 38; x0, y0, x1, y1 = [round(v * q) for v in (max(0, X - m), Y - up, X + w + m, Y + dn)]; c = im.crop((x0, y0, x1, y1)); a = np.asarray(c).copy(); a[a[..., 3] < 10] = 0; c = Image.fromarray(a); b = c.getbbox(); c = c.crop(b)
    c.resize((round(c.width * K), round(c.height * K)), Image.LANCZOS).save(f'{D}/p_tr_{n}.webp', quality=88, method=6, exact=True); J[n] = {'a': [round((X * q - x0 - b[0]) * K, 1), round((Y * q - y0 - b[1]) * K, 1)], 's': round(64 / (88 * q * K), 4)}; print(n, c.size, b, J[n])
json.dump(J, open(D + '/traces.json', 'w'))
