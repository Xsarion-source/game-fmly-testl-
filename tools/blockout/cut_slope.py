# склон края карты: Gemini дорисовал его на снимке карты (docs/sprite-guides/slope_place.png). Берём только то, чем картинка отличается от травы игры, с мягким краем,
# и кладём полосой: столбцы сдвинуты по 1 px на каждые 2 px (уклон 1:2), поэтому полоса ровная и лёгкая. Обратно на карту её сдвигает edge.js.   python3 tools/blockout/cut_slope.py r r2 l2 l3
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)) + '/'; R = D + '../../docs/'
S = {'r': dict(src='slope_r.jpg', place='slope_place.png', dir=1), 'r2': dict(src='slope_r2.jpg', place='slope_place.png', dir=1), **{f'l{i}': dict(src=f'slope_l{i}.jpg', place='slope_place_l.png', dir=-1, at=(-4180, -1940)) for i in (1, 2, 3)}}
UP, DN, H = 250, 330, 280   # запас над бровкой и под подножием, высота склона, пиксели мира
def cut(n):
    s = S[n]; g = np.asarray(Image.open(R + 'sprite-guides/' + s['place']).convert('RGB')).astype(float); h, w = g.shape[:2]
    im = Image.open(R + 'sprites/' + s['src']).convert('RGB').resize((w, h), Image.LANCZOS); a = np.asarray(im).astype(float)
    grey = nd.binary_dilation(np.abs(g - (185, 188, 192)).max(2) < 6, iterations=3); ys = np.arange(h)[:, None]
    top = np.where(grey.any(0), grey.argmax(0), 0); bot = h - 1 - grey[::-1].argmax(0)
    d = np.abs(nd.gaussian_filter(a, (5, 5, 0)) - nd.gaussian_filter(np.where(grey[..., None], 255 - a, g), (5, 5, 0))).max(2)   # серое место — «отличается» всегда
    m = d > 13; m = nd.binary_closing(m, iterations=9) | grey; m = nd.binary_opening(m, iterations=6) | grey
    lab, k = nd.label(m); m = lab == lab[grey][0]; m = nd.binary_fill_holes(m) & (ys > top - UP + 30) & (ys < bot + DN - 90)
    al = np.clip(nd.gaussian_filter(nd.binary_dilation(m, iterations=8).astype(float), 9) * 1.5 - .25, 0, 1)
    x = np.arange(w); al = al * np.clip(np.minimum(x, w - 1 - x) / 60, 0, 1)   # края куска растворяются: на карте они спрятаны за скалами
    return a, al, top, bot, w, h
def strip(n, u0, v0):
    a, al, top, bot, w, h = cut(n); HH = UP + H + DN; x = np.arange(w); wall = -2480 + .5 * np.hypot(u0 + x, 600) - v0   # подножие в картинке — как wallV в игре
    base = np.round(wall[0] + .5 * S[n]['dir'] * (x // 2 * 2 - 0)).astype(int); o = np.zeros((HH, w, 4)); pre = np.dstack([a, al * 255])
    for c in range(w):
        y0 = base[c] - H - UP; lo, hi = max(0, y0), min(h, y0 + HH); o[lo - y0:hi - y0, c] = pre[lo:hi, c]
    if n == 'l2': o[..., 3] *= np.clip((x[None] - 1150 - (np.arange(HH)[:, None] - 200) * .475 + 45) / 90, 0, 1)   # склон кончается зелёным языком: левее земля вровень с фермой
    o = o.clip(0, 255).astype('u1'); o[o[..., 3] == 0] = 0; Image.fromarray(o).convert('RGBa').resize((2000, round(HH / 1.2)), Image.LANCZOS).convert('RGBA').save(D + f'g_slope_{n}.webp', quality=88, alpha_quality=90)   # картинки приходят шириной 2000 — крупнее хранить нечего
    print(n, o.shape, 'уход от прямой', round(float((wall - base)[-1])), 'вес', os.path.getsize(D + f'g_slope_{n}.webp') // 1024, 'КБ'); return o, a, al
if __name__ == '__main__':
    for n in sys.argv[1:]: strip(n, *S[n].get('at', (1500, -2030)))
