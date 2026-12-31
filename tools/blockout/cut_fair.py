# палатки ярмарки: python3 tools/blockout/cut_fair.py [--build] → p_fair2…6.webp (хлеб, ромашка, усы, солнышко, сладости) + fair.json; потом python3 tools/blockout/shade.py p_fair2 … p_fair6 p_fairrow
# docs/sprites/fair_stalls.webp — лист 3×2. Палатка 2×1 клетки: фасад 273 точки листа = 2 клетки (128 точек карты). a — передний нижний угол, box — середина двух ящиков, sign — середина доски и высота букв
import json, os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); a = np.asarray(Image.open(D + '/../../docs/sprites/fair_stalls.webp').convert('RGBA')).copy(); a[a[..., 3] < 8] = 0
# хлебная — перерисована пользователем с зелёным навесом (docs/sprites/fair_bread.webp, 30.12), пучки пшеницы отдельно (fair_wheat.webp): стоят на столешнице у передних столбиков, рисуются после товара (over). Тень пучка — в картинке палатки, только на дереве
n = np.asarray(Image.open(D + '/../../docs/sprites/fair_bread.webp').convert('RGBA').resize((681, 745), Image.LANCZOS)).copy(); a[:745, 680:1370] = 0; a[:745, 680:1361] = n; a[a[..., 3] < 8] = 0
wh = np.asarray(Image.open(D + '/../../docs/sprites/fair_wheat.webp').convert('RGBA')).copy(); WS, WB = 1 / 5.9, (512, 902); WHEAT = [(804, 474), (1063, 593)]   # масштаб, низ пучка на его листе, места на листе палаток
c = wh[..., :3].astype(float); y, x = np.mgrid[:1024, :1024]; sh = (y > 660) & (c[..., 2] > c[..., 0] + 12) & (wh[..., 3] < 235); body = wh.copy(); body[sh | (wh[..., 3] < 8)] = 0
shade = np.zeros_like(wh); shade[sh] = np.c_[np.tile([39, 47, 72], (sh.sum(), 1)), (wh[sh][:, 3] * .9).astype('u1')]
small = lambda im: Image.fromarray(im).resize((round(1024 * WS),) * 2, Image.LANCZOS); T = Image.fromarray(a)
for X, Y in WHEAT:
    q = Image.new('RGBA', T.size); q.paste(small(shade), (round(X - WB[0] * WS), round(Y - WB[1] * WS))); q = np.asarray(q).copy(); q[a[..., 3] < 240] = 0; T.alpha_composite(Image.fromarray(q))
a = np.asarray(T).copy(); w = small(body); wb = w.getbbox(); w.crop(wb).save(D + '/p_fairwheat.webp', quality=92, method=6, exact=True)
J = {}
for i, (fx, fy) in enumerate([(393, 706), (1062, 705), (1724, 705), (393, 1451), (1062, 1453), (1724, 1453)]):
    X0, X1 = [(0, 690), (690, 1370), (1370, 2000)][i % 3]; Y0, Y1 = [(0, 745), (745, 1500)][i // 3]
    c = Image.fromarray(a[Y0:Y1, X0:X1]); b = c.getbbox(); c = c.crop(b); q = lambda x, y: [x - X0 - b[0], y - Y0 - b[1]]; n = f'fair{i + 1}'
    J[n] = {'a': q(fx, fy), 's': round(128 / 273, 4), 'half': 1, 'trays': [q(fx - 161, fy - 247), q(fx - 43, fy - 190)] if i < 5 else [], **({'sign': q(334, 172) + [62]} if i == 0 else {})}
    if i == 1: J[n]['over'] = [q(X - WB[0] * WS + wb[0], Y - WB[1] * WS + wb[1]) for X, Y in WHEAT]
    if i == 0: del J[n]; continue   # ферма — ниже, с нового листа
    c.save(f'{D}/p_{n}.webp', quality=90, method=6, exact=True); print(n, c.size, b)
# прилавок фермы — с обновлённого листа (docs/sprites/fair_farm.webp, 30.12): секция без доски (p_fairrow) и доска отдельно (p_fairsign), одна на весь прилавок. Под доской конёк продолжен его же точками: столбик слева от доски и столбик справа
o = np.asarray(Image.open(D + '/../../docs/sprites/fair_farm.webp').convert('RGBA').resize((690, 745), Image.LANCZOS)).copy(); o[o[..., 3] < 8] = 0; r = o.copy(); K = .479
y, x = np.mgrid[:745, :690]; sg = o.copy(); sg[~((x > 215) & (x < 455) & (y < np.minimum(149.5 + (x - 217) * .487, 260 - (x - 443) * .9)))] = 0
edge = lambda X: 135.5 + (X - 185) * K
def col(X, t):   # точки конька на высоте t от его передней кромки
    v = edge(X) + t; k = np.floor(v).astype(int); f = (v - k)[:, None]; O = o.astype(float); p = lambda c: np.c_[c[:, :3] * c[:, 3:] / 255., c[:, 3]]; return p(O[k, X]) * (1 - f) + p(O[k + 1, X]) * f
for X in range(213, 457):
    n = int(edge(X)); Y = np.arange(0, n); r[Y, X] = 0; Y = np.arange(n - 34, n); t = Y - edge(X); w = (X - 209) / (461 - 209); c = col(209, t) * (1 - w) + col(461, t) * w; r[Y, X] = np.c_[c[:, :3] * 255 / np.maximum(c[:, 3:], 1), c[:, 3]].clip(0, 255).round()
r = Image.fromarray(r); b = r.getbbox(); r.crop(b).save(D + '/p_fairrow.webp', quality=90, method=6, exact=True); sg = Image.fromarray(sg); m = sg.getbbox(); sg.crop(m).save(D + '/p_fairsign.webp', quality=92, method=6, exact=True); q = lambda x, y: [x - b[0], y - b[1]]
J['fairrow'] = {'a': q(393, 706), 's': round(128 / 273, 4), 'half': 1, 'trays': [q(232, 459), q(350, 516)], 'mid': q((m[0] + m[2]) / 2, (m[1] + m[3]) / 2)}; J['fairsign'] = {'t': [331 - (m[0] + m[2]) / 2, 166 - (m[1] + m[3]) / 2], 'h': 45}; print(b, m, J['fairrow'], J['fairsign'])
json.dump(J, open(D + '/fair.json', 'w'))
