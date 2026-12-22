"""Лавка, 6 стадий → s_stall1…6.webp (1000×1000, общая система координат последней стадии, stall_7: лист 2000, пополам) и s_tray.webp.
Выравнивание — по прилавку: левый край нижней полки и нижний передний угол. Тень — мягкая, вправо-вниз от правой стены."""
from PIL import Image, ImageFilter, ImageDraw
import numpy as np, os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites')
CELL = 2000 / 3
# стадия: лист, левый и верхний край ячейки, где искать передний угол (x на листе)
SRC = [('stall_sheet2', 0, 0, 378), ('stall_sheet', 1, 0, 1046), ('stall_sheet2', 1, 0, 988), ('stall_4', 0, 0, 969), ('stall_5', 0, 0, 325), ('stall_7', 0, 0, 960)]
LX, FX, FY = 235, 960, 1856   # стадия 7 в листе 2000: левый край нижней полки, нижний передний угол
def anchors(a, fx, s):   # передний угол — самая низкая непрозрачная точка у fx; левый край — самая левая точка полки
    r = round(9 * s); sub = a[:, fx - r:fx + r]; ys, xs = np.nonzero(sub); y = ys.max(); x = fx - r + xs[ys >= y - 1].mean()
    band = a[round(y - 185 * s):round(y - 140 * s)]; xx = np.nonzero(band[:, max(0, round(x - 262 * s)):round(x - 200 * s)].any(0))[0]
    return max(0, round(x - 262 * s)) + xx.min(), x, y
for n, (f, cx, cy, fx) in enumerate(SRC, 1):
    im = Image.open(f'{S}/{f}.webp').convert('RGBA'); big = im.width == im.height == 2000; s = 725 / 243 if big else 1
    if not big:
        x0, y0 = round(cx * CELL), round(cy * CELL); im = im.crop((x0, y0, min(im.width, round(x0 + CELL)), min(im.height, round(y0 + CELL)))); fx -= x0
    a = np.array(im)[..., 3] > 128; l, x, y = anchors(a, fx, s); k = (FX - LX) / 2 / (x - l)
    z = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
    if not big: z = z.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    c = Image.new('RGBA', (1000, 1000)); ox, oy = round(FX / 2 - x * k), round(FY / 2 - y * k)
    c.alpha_composite(z.crop((max(0, -ox), max(0, -oy), z.width, z.height)), (max(0, ox), max(0, oy)))
    sh = Image.new('L', (1000, 1000)); d = ImageDraw.Draw(sh)
    d.polygon([(480, 926), (606, 860), (650, 868), (545, 930)], fill=95)                                   # от прилавка
    if n > 2: d.polygon([(600, 895), (636, 905), (870, 788), (960, 800), (716, 922), (640, 912)], fill=95)   # от правой стены
    o = Image.new('RGBA', (1000, 1000), (38, 30, 20, 0)); o.putalpha(sh.filter(ImageFilter.GaussianBlur(9))); o.alpha_composite(c)
    o.save(f'{D}/s_stall{n}.webp', quality=88, method=6); print(n, 'k', round(k, 3), 'сдвиг', ox, oy, os.path.getsize(f'{D}/s_stall{n}.webp') // 1024, 'КБ')
# лоток: наклон сторон — как у полок (вдоль .509 → .495, вглубь −.586 → −.52): y' = b·x + c·y
t = Image.open(f'{S}/stall_tray.webp').convert('RGBa'); _b, _c = .023, .927; t = t.transform(t.size, Image.AFFINE, (1, 0, 0, -_b / _c, 1 / _c, -6 / _c), Image.BICUBIC).resize((151, 98), Image.LANCZOS).convert('RGBA'); t.save(f'{D}/s_tray.webp', quality=90, method=6)

# сезонная лавка: лист 2000 → 700 (×.35), тень вправо от боковой стенки
im = Image.open(f'{S}/season_stand.webp').convert('RGBA'); 
# доска вывески: мороженое стираем (товар сезона рисует код) — плавная заливка от краёв и линии досок
bx = (900, 200, 1110, 500); c = im.crop(bx).convert('RGB'); mk = Image.new('L', c.size); d = ImageDraw.Draw(mk)
d.polygon([(x / 2 + 800 - bx[0], y / 2 + 100 - bx[1]) for x, y in ((258, 440), (300, 385), (300, 335), (345, 285), (420, 262), (460, 256), (555, 256), (550, 285), (520, 305), (548, 380), (540, 480), (522, 520), (518, 590), (470, 605), (335, 755), (290, 745), (280, 515), (258, 490))], fill=255)
m = np.array(mk) > 0; a = np.array(c).astype(float); a[m] = a[~m].mean(0)
for r in (24, 12, 6, 3):
    for _ in range(60): b = np.array(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float); a[m] = b[m]
a[m] += np.random.default_rng(1).normal(0, 1.2, (m.sum(), 1)); f = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); l = f.resize((f.width * 4, f.height * 4), Image.LANCZOS); d = ImageDraw.Draw(l)
for (x0, y0), (x1, y1) in (((300, 327), (560, 432)), ((270, 558), (450, 630))):
    q = [((x / 2 + 800 - bx[0]) * 4, (y / 2 + 100 - bx[1]) * 4) for x, y in ((x0, y0), (x1, y1))]; d.line(q, fill=(150, 122, 98), width=6)
f = l.resize(f.size, Image.LANCZOS); im.paste(f, bx[:2], mk.filter(ImageFilter.GaussianBlur(1)))
im.save(f'{S}/season_stand_clean.webp', lossless=True)
sh = Image.new('L', im.size); ImageDraw.Draw(sh).polygon([(1190, 1862), (1530, 1690), (1830, 1700), (1330, 1880)], fill=95)
o = Image.new('RGBA', im.size, (38, 30, 20, 0)); o.putalpha(sh.filter(ImageFilter.GaussianBlur(22))); o.alpha_composite(im); o.convert('RGBa').resize((700, 700), Image.LANCZOS).convert('RGBA').save(f'{D}/s_season.webp', quality=88, method=6)
