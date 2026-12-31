# лавка: столешница, бумага, вывеска, ящики, ценник и мелочи из листов пользователя (docs/sprites/shop_*)
from PIL import Image
S, O = 'docs/sprites/', 'tools/blockout/shop_'
def put(im, n, w, q=88):
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(f'{O}{n}.webp', quality=q, method=6); print(n, im.size)
def tight(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
put(Image.open(S + 'shop_wood.jpg').convert('RGB'), 'top', 1080, 82); put(Image.open(S + 'shop_white.jpg').convert('RGB'), 'white', 1080, 82)
p = Image.open(S + 'shop_paper_raw.webp').convert('RGBA'); put(tight(p.crop((0, 0, 1024, 640))), 'paper', 880, 84)
# полоска под «Товары сезона»: кусок листа не по центру (иначе заломы в углах смотрятся зеркально) + его же правый и нижний рваные края
from PIL import ImageChops as X
q = tight(p.crop((0, 0, 1024, 640))); W, H = q.size; w, h = 640, 170; s = q.crop((0, 0, w, h))
def lay(e, x, y, f):   # край поверх с мягким переходом; прозрачность — общая
    m = Image.new('L', e.size); m.putdata([f(i, j) for j in range(e.height) for i in range(e.width)]); a = s.getchannel('A').copy(); t = s.crop((x, y, x + e.width, y + e.height))
    a.paste(X.multiply(t.getchannel('A'), X.lighter(e.getchannel('A'), X.invert(m))), (x, y)); s.paste(Image.composite(e.convert('RGB'), t.convert('RGB'), m), (x, y)); s.putalpha(a)
lay(q.crop((W - 50, 200, W, 200 + h)), w - 50, 0, lambda i, j: min(255, i * 8)); lay(q.crop((60, H - 50, 60 + w, H)), 0, h - 50, lambda i, j: min(255, j * 8))
put(s, 'strip', 640, 84)
# загнутый уголок бумаги отдельно: лежит поверх карточек склада (место — правые 15 % и нижние 20,8 % листа)
from PIL import ImageDraw
u = tight(p.crop((0, 0, 1024, 640))); u = u.resize((880, 549), Image.LANCZOS); m = Image.new('L', (3520, 2196)); C = [(336, 235), (400, 240), (480, 240), (590, 247), (680, 232), (740, 197), (775, 172), (800, 172), (800, 745), (150, 745), (150, 698), (228, 643), (288, 558), (327, 440), (344, 340)]
ImageDraw.Draw(m).polygon([((720 + x / 5) * 4, (400 + y / 5) * 4) for x, y in C], fill=255); u.putalpha(X.multiply(u.getchannel('A'), m.resize((880, 549), Image.LANCZOS))); put(u.crop((748, 435, 880, 549)), 'curl', 132, 90)
b = Image.open(S + 'shop_board.webp').convert('RGBA'); put(tight(b.crop((0, 90, 2000, 1050))), 'board', 620)
a = Image.open(S + 'shop_props.webp').convert('RGBA')
cell = lambda im, r, c: tight(im.crop((c * 667, r * 667, min(2000, c * 667 + 667), min(2000, r * 667 + 667))))
put(cell(a, 0, 1), 'closed', 260)
t = a.crop((1484, 214, 1901, 460)); put(t, 'tag', 208, 92)   # сам листок, без свисающей верёвочки
for n, im, r, c in (('coins', a, 1, 1), ('nuts', a, 2, 2)): put(cell(im, r, c), n, 200)
# окно ярмарки: афиши — по одной на тему (docs/sprites/fairw_posters: 3×2)
F = Image.open(S + 'fairw_posters.webp').convert('RGBA')
for n, x, y in (('strawberry', 369, 39), ('pumpkin', 1111, 39), ('cheese', 1854, 39), ('corn', 369, 776), ('winter', 1854, 776)): put(F.crop((x, y, x + 466, y + 698)), 'po_' + n, 466, 86)
put(Image.open(S + 'fairw_poster_egg.webp').convert('RGBA').resize((466, 698), Image.LANCZOS), 'po_goldegg', 466, 86)   # с нашими курицей и цыплятами
put(Image.open(S + 'fairw_showcase.webp').convert('RGBA'), 'stand', 510, 88)   # подушка для находки (конкурс)
