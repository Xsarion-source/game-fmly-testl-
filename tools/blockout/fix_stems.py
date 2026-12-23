"""Чёткие стебли у букетов: python3 tools/blockout/fix_stems.py  (goods_flowers_raw.webp → goods_flowers.webp)
Смазанный пучок убираем (зелёное ниже бумаги и его контур), новый рисуем ПОД бумагой и лентой."""
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import numpy as np, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'sprites')
im = Image.open(f'{S}/goods_flowers_raw.webp').convert('RGBA'); a = np.array(im)
B = [(i * 500 + 250, j * 500 + 422) for j in (0, 1) for i in range(4)] + [(250, 1422), (750, 1422)]
Q = 6
for cx, y0 in B:
    x0, x1, y1 = cx - 42, cx + 42, y0 + 72; p = a[y0:y1, x0:x1].astype(int); r, g, b, al = p[..., 0], p[..., 1], p[..., 2], p[..., 3]
    green = (g > r + 10) & (g > b + 18) & (al > 60); vis = al > 60
    lab, n = nd.label(nd.binary_dilation(green, iterations=2)); mid = lab[:, 30:54]; keep = np.bincount(mid[mid > 0]).argmax() if (mid > 0).any() else 0
    green &= lab == keep                                      # только пучок, без зелёных лент по бокам
    other = vis & ~green & (p[..., :3].max(-1) > 105)         # бумага и лента
    dg, do = nd.distance_transform_edt(~green), nd.distance_transform_edt(~other)
    kill = green | (~other & (dg < 6) & (dg < do + 1)); l2, n2 = nd.label(vis & ~kill); kill |= np.isin(l2, np.where(np.bincount(l2.ravel()) < 260)[0]) & (l2 > 0)   # и соринки
    yy = np.arange(p.shape[0])[:, None]
    if not green.any(): print('нет стеблей', cx, y0); continue
    kill |= ~vis & (dg < 9) & (do > 3)
    bot = np.where(green.any(1))[0].max(); q = a[y0:y1, x0:x1].copy(); q[kill] = 0
    W, H = (x1 - x0) * Q, (y1 - y0) * Q; st = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(st); c = 42
    def cap(x, y, X, Y, w, col):
        d.line([(x * Q, y * Q), (X * Q, Y * Q)], fill=col, width=round(w * Q)); 
        for u, v in ((x, y), (X, Y)): d.ellipse(((u - w / 2) * Q, (v - w / 2) * Q, (u + w / 2) * Q, (v + w / 2) * Q), fill=col)
    for k, dy, col, lt in ((-2, -9, (70, 104, 38), (108, 142, 60)), (2, -9, (58, 90, 34), (92, 126, 52)), (-1, -3, (82, 120, 44), (128, 164, 74)), (1, -3, (68, 102, 38), (108, 144, 62)), (0, 0, (92, 132, 50), (142, 178, 84))):
        t, X, Y = c + k * 3.4, c + k * 10.5, bot + dy - 3
        cap(t, -2, X, Y, 12.5, (45, 40, 18, 255)); cap(t, -2, X, Y, 8.4, col + (255,)); cap(t - 1.9, -2, X - 1.9, Y - 2, 2.6, lt + (255,))
        d.ellipse(((X - 3.6) * Q, (Y + .2) * Q, (X + 3.6) * Q, (Y + 4) * Q), fill=(176, 200, 122, 255))
    st = st.convert('RGBa').resize((x1 - x0, y1 - y0), Image.LANCZOS).convert('RGBA'); m = np.array(st)
    m[:, :][(nd.binary_fill_holes(green | other) == 0) & (yy < np.where(green.any(1))[0].min() - 6)] = 0
    st = Image.fromarray(m); st.alpha_composite(Image.fromarray(q)); a[y0:y1, x0:x1] = np.array(st)
Image.fromarray(a).save(f'{S}/goods_flowers.webp', lossless=True)
