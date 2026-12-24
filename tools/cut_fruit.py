# плоды с листа деревьев отдельными картинками (масштаб листа 2000 px): python3 tools/cut_fruit.py → docs/sprites/fruit/*.png
import numpy as np
from PIL import Image
from scipy import ndimage as nd
T = Image.open('docs/sprites/trees_fruit.webp').convert('RGBA'); K, U = 2000 / 1932, 6
# имя: центр и полразмера вырезки, порог контура, точки внутри плода, точки просвета (между черенками)
F = {'apple_right': (487, 490, 62, 78, []), 'apple_left': (265, 362, 62, 78, []), 'cherry_left': (1400, 200, 74, 74, [(1400, 185)]), 'cherry_right': (1607, 460, 74, 66, [(1607, 447)]),
     'pear_right': (445, 1355, 68, 78, []), 'pear_left': (254, 1510, 68, 66, []), 'peach_right': (1367, 1398, 62, 78, []), 'peach_left': (1170, 1418, 62, 78, [])}
for n, (x, y, r, thr, gaps) in F.items():
    x0, y0, s = round((x - r) * K), round((y - r) * K), round(2 * r * K)
    c = T.crop((x0, y0, x0 + s, y0 + s)); g = Image.new('RGBA', c.size, (90, 150, 60, 255)); g.alpha_composite(c)
    a = np.asarray(g.convert('RGB').resize((s * U, s * U), Image.BICUBIC)).astype(float); L = a @ [.3, .59, .11]
    d = a[..., 0] - a[..., 1]; free = ~(((L < thr) & (d > -34)) | ((d > 10) & (L < 120))); free = nd.binary_erosion(free, iterations=2, border_value=1)            # мелкие щели в контуре не пропускают заливку
    l, _ = nd.label(free); ids = set(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])) - {0}
    for gx, gy in gaps: ids.add(l[int((gy * K - y0) * U), int((gx * K - x0) * U)])
    ids.discard(0); out = nd.binary_dilation(np.isin(l, list(ids)), iterations=2)
    m = nd.binary_opening(~out, iterations=6); q, _ = nd.label(m); cn = nd.sum(m, q, range(1, q.max() + 1)); m = nd.gaussian_filter((q == 1 + np.argmax(cn)).astype(float), 4) > .5
    al = np.asarray(Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m, iterations=4).astype(float), 1.5) * 255).astype('u1')).resize((s, s), Image.BOX)).astype(float)
    o = np.asarray(c).astype(float).copy(); solid = al > 235                 # край берёт цвет контура, а не листвы
    i = nd.distance_transform_edt(~solid, return_indices=True, return_distances=False); o[..., :3] = np.where((al < 235)[..., None], o[i[0], i[1], :3], o[..., :3]); o[..., 3] = al; o[al < 6] = 0
    im = Image.fromarray(o.astype('u1')); b = im.getbbox(); im = im.crop((b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2)); im.save(f'docs/sprites/fruit/{n}.png'); print(n, im.size)
