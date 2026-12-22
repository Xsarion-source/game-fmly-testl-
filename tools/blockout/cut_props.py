"""Предметы на клетку карты (размер — под клетки карты ×2: клумба и качели почти во всю клетку): python3 tools/blockout/cut_props.py  (листы docs/sprites/props_*.webp, 3×2 по шаблону guide_props_3x2.png)
Ромб клетки в ячейке 682: центр (341, 500), 500×250; нижний угол (341, 625). Тень на земле — силуэт, положенный вправо-вниз (свет сверху слева)."""
from PIL import Image, ImageFilter
import numpy as np, os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites'); N = 682
# лист: по ячейкам — имя и линия земли (y в ячейке 682), от которой ложится тень; дальше, если надо: середина основания (x, y), масштаб, отразить
SHEETS = {'props_fert': [(f'fert{i + 1}', y, (341, 500), 1.12) for i, y in enumerate((475, 480, 484, 484, 484))],
          'props_yard': [None, ('kennel', 530, (342, 503), .86), ('well', 529, (341, 547), .95), ('bed', 525, (341, 435), 1), ('swing', 514, (345, 505), 1, True), None]}
# ящик: флажок отдельно (props_mail: ящик, поднятый, опущенный) — втулка флажка ставится на болт стенки; mail1 — опущен (заказа нет), mail2 — поднят
def mail_sheet():
    im = Image.open(f'{S}/props_mail.webp').convert('RGBA'); w = im.width // 3; K = .9; o = Image.new('RGBA', (w * 3, im.height * 2))
    for i, (x0, hx, hy) in enumerate([(w * 2, 1734, 369), (w, 1013, 416)]):   # левый край ячейки флажка, центр втулки
        b = im.crop((0, 0, w, im.height)); f = im.crop((x0, 0, x0 + w, im.height)); f = f.convert('RGBa').resize((round(w * K), round(im.height * K)), Image.LANCZOS).convert('RGBA')
        t = Image.new('RGBA', b.size); dx, dy = round(351 - (hx - x0) * K), round(254 - hy * K); t.paste(f.crop((max(0, -dx), max(0, -dy), f.width, f.height)), (max(0, dx), max(0, dy))); b.alpha_composite(t); o.paste(b, (i * w, 0))
    return o
SHEETS['mail'] = [('mail1', 500, (313, 624), .62), ('mail2', 500, (313, 624), .62)]
# клумба у курятника: одна картинка по guide_flowerbed.png (лист 1364 = ячейка 682, середина основания (682, 900))
def bed_sheet():
    o = Image.new('RGBA', (2046, 1364)); o.paste(Image.open(f'{S}/props_flowerbed.webp').convert('RGBA').convert('RGBa').resize((955, 955), Image.LANCZOS).convert('RGBA').crop((136, 130, 818, 812)), (0, 0)); return o   # сразу ×1,4, центр основания → (341, 500)
SHEETS['flowerbed'] = [('flowerbed', 521)]
MAKE = {'mail': mail_sheet, 'flowerbed': bed_sheet}
def shadow(im, y0):   # точка на высоте h над землёй ложится на (x + .42h, y0 + .12h)
    a = np.array(im)[..., 3] > 120; ys, xs = np.nonzero(a); h = y0 - ys; X = xs + .42 * np.maximum(h, 0) + 5; Y = np.where(h > 0, y0 + .12 * h, ys + 4) - .22 * np.clip(h, 0, 60)
    m = np.zeros(a.shape, np.uint8)
    for dx in (0, 1):
        for dy in (0, 1): m[np.clip(Y.astype(int) + dy, 0, m.shape[0] - 1), np.clip(X.astype(int) + dx, 0, m.shape[1] - 1)] = 255
    m = Image.fromarray(m).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(5)); sh = Image.new('RGBA', im.size, (38, 30, 20, 0)); sh.putalpha(m.point(lambda v: int(v * .36))); return sh
for f, names in SHEETS.items():
    sh = MAKE[f]() if f in MAKE else Image.open(f'{S}/{f}.webp').convert('RGBA'); w, h = sh.width / 3, sh.height / 2
    for i, q in enumerate(names):
        if not q: continue
        n, y0, *pos = q
        c = sh.crop((round(i % 3 * w), round(i // 3 * h), round(i % 3 * w + w), round(i // 3 * h + h))).convert('RGBa').resize((682, 682), Image.LANCZOS).convert('RGBA')
        if pos:   # ставим середину основания в центр ромба (341, 500)
            (cx, cy), k, *fl = pos
            if fl: c = c.transpose(Image.FLIP_LEFT_RIGHT); cx = 682 - cx
            z = c.convert('RGBa').resize((round(682 * k), round(682 * k)), Image.LANCZOS).convert('RGBA'); c = Image.new('RGBA', (682, 682)); c.alpha_composite(z, (round(341 - cx * k), round(500 - cy * k)))
        o = shadow(c, y0); o.alpha_composite(c); o.convert('RGBa').resize((N, N), Image.LANCZOS).convert('RGBA').save(f'{D}/p_{n}.webp', quality=88, method=6); print(n, os.path.getsize(f'{D}/p_{n}.webp') // 1024, 'КБ')
