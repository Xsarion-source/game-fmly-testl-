"""Предметы на клетку карты (размер — под клетки карты ×2: клумба и качели почти во всю клетку): python3 tools/blockout/cut_props.py  (листы docs/sprites/props_*.webp, 3×2 по шаблону guide_props_3x2.png)
Ромб клетки в ячейке 682: центр (341, 500), 500×250; нижний угол (341, 625). Тень на земле — та, что нарисована в картинке (не срезать, свою не класть)."""
from PIL import Image, ImageFilter
import numpy as np, os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites'); N = 682
# лист: по ячейкам — имя и линия земли (y в ячейке 682), от которой ложится тень; дальше, если надо: середина основания (x, y), масштаб, отразить
SHEETS = {'props_fert': [(f'fert{i + 1}', y, (341, 500), 1.12) for i, y in enumerate((475, 480, 484, 484, 484))],
          'props_yard': [None, ('kennel', 530, (342, 503), .86), ('well', 529, (341, 547), .95), ('bed', 525, (341, 435), 1), None, None]}
# ящик: флажок отдельно (props_mail: ящик, поднятый, опущенный) — втулка флажка ставится на болт стенки; mail1 — опущен (заказа нет), mail2 — поднят
# тень флажка нарисована на листе рядом с ним — кладём её на землю, туда, где она падает от флажка на ящике (GX, GY — тень втулки): поднятый выглядывает из тени ящика, у опущенного она вся внутри неё
def mail_sheet():
    im = Image.open(f'{S}/props_mail.webp').convert('RGBA'); C, K, GX, GY = 800, .9, 606, 548; o = Image.new('RGBA', (C * 3, C * 2)); cut = lambda q, x, y: q.crop((x, y, x + C, y + C))
    box = np.array(cut(im, 0, 0)); box[:, 760:] = 0
    for i, (x0, x1, hx, hy) in enumerate([(1500, 2000, 1734, 369), (900, 1400, 1013, 416)]):   # ячейка флажка, центр втулки
        f = np.array(im.crop((x0, 0, x1, im.height))); v = f[..., :3].astype(int); m = (f[..., 3] < 200) & (v[..., 0] - v[..., 2] < 12); sf = f.copy(); sf[~m] = 0; f[m] = 0
        half = lambda q: Image.fromarray(q).convert('RGBa').resize((round((x1 - x0) * K), round(im.height * K)), Image.LANCZOS).convert('RGBA'); b = box.copy()
        if i: t = np.array(cut(half(sf), round((hx - x0) * K) - GX, round(hy * K) - GY)); g = (b[..., 3] < 200) & (t[..., 3] > b[..., 3]); b[g] = t[g]
        b = Image.fromarray(b); b.alpha_composite(cut(half(f), round((hx - x0) * K) - 351, round(hy * K) - 254)); o.paste(b, (i * C, 0))
    return o
SHEETS['mail'] = [('mail1', 500, (261, 520), .745), ('mail2', 500, (261, 520), .745)]
# клумба у курятника: одна картинка по guide_flowerbed.png (лист 1364 = ячейка 682, середина основания (682, 900))
def bed_sheet():
    o = Image.new('RGBA', (2046, 1364)); o.paste(Image.open(f'{S}/props_flowerbed.webp').convert('RGBA').convert('RGBa').resize((955, 955), Image.LANCZOS).convert('RGBA').crop((136, 130, 818, 812)), (0, 0)); return o   # сразу ×1,4, центр основания → (341, 500)
SHEETS['flowerbed'] = [('flowerbed', 521)]
CLEAN = [*range(256)] * 3 + [0 if v < 9 else v for v in range(256)]   # едва видимый мусор на пустом фоне
# качели: отдельная картинка, уже повёрнуты, со своей тенью
def swing_sheet():
    o = Image.new('RGBA', (2046, 1364)); o.paste(Image.open(f'{S}/props_swing.webp').convert('RGBA').convert('RGBa').resize((764, 764), Image.LANCZOS).convert('RGBA').crop((46, 43, 728, 725)).point(CLEAN), (0, 0)); return o
SHEETS['swing'] = [('swing', 514)]
MAKE = {'swing': swing_sheet, 'mail': mail_sheet, 'flowerbed': bed_sheet}
for f, names in SHEETS.items():
    sh = MAKE[f]() if f in MAKE else Image.open(f'{S}/{f}.webp').convert('RGBA'); w, h = sh.width / 3, sh.height / 2
    for i, q in enumerate(names):
        if not q: continue
        n, y0, *pos = q
        c = sh.crop((round(i % 3 * w), round(i // 3 * h), round(i % 3 * w + w), round(i // 3 * h + h))).convert('RGBa').resize((682, 682), Image.LANCZOS).convert('RGBA')
        if pos:   # ставим середину основания в центр ромба (341, 500)
            (cx, cy), k = pos
            z = c.convert('RGBa').resize((round(682 * k), round(682 * k)), Image.LANCZOS).convert('RGBA'); c = Image.new('RGBA', (682, 682)); c.alpha_composite(z, (round(341 - cx * k), round(500 - cy * k)))
        c.convert('RGBa').resize((N, N), Image.LANCZOS).convert('RGBA').save(f'{D}/p_{n}.webp', quality=88, method=6); print(n, os.path.getsize(f'{D}/p_{n}.webp') // 1024, 'КБ')
