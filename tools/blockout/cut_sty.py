# свинарник: python3 tools/blockout/cut_sty.py — docs/sprites/sty, pig_floor, pig_props, pig_fence .webp → tools/blockout/ (тени уже на картинках)
# забор одной картинкой → три слоя: pig_left и pig_right (у стен свинарника), pig_front (перед свиньями). У стены забор кончается ЦЕЛЫМ столбом вплотную к ней; опорные точки — в build.js, L.penRing
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
def save(o, k, n):
    o = np.asarray(o).copy(); o[o[..., 3] < 6] = 0; im = Image.fromarray(o)
    im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=89, method=6); print(n, os.path.getsize(f'{D}/{n}.webp') // 1024, 'КБ')
op = lambda n: Image.open(f'{S}{n}.webp').convert('RGBA')
save(op('sty').crop((0, 240, 2000, 1680)), .6, 'sty')
save(op('pig_floor'), .7, 'pig_floor')
P = op('pig_props')
for x, n in ((582, 'pig_feed0'), (45, 'pig_feed1')): save(P.crop((x, 430, x + 540, 785)), .8, n)   # кормушка: пустая, полная
save(P.crop((1170, 390, 1900, 765)), .8, 'pig_puddle')
# забор (29.12, лёгкий: круглые столбики и жерди)
a = np.asarray(op('pig_fence')).copy(); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W]
V, R, L = np.array([824, 247]), np.array([1874, 765]), np.array([125, 590])   # середины оснований угловых столбов: дальний, правый, левый
A, B = (R - V) / 3, (L - V) / 2; OFF = .16   # секция по фасаду и вбок; центр последнего столба — в 0,16 клетки от стены (в секции 1,5 клетки)
top = np.interp(np.arange(W), [152, 153, 445, 446, 899, 900, 1550, 1551, 1848, 1849], [0, 470, 615, 560, 560, 700, 700, 793, 646, 0])   # граница: выше — дальние стороны, ниже — ближние
front = yy > top[xx]; al = a[..., 3]; green = a[..., 1].astype(int) > a[..., 0].astype(int) + 8
cut = lambda m: np.where(m[..., None], a, 0).astype(np.uint8)
def shift(o, d): im = Image.new('RGBA', (W, H)); im.paste(Image.fromarray(o), tuple(int(round(v)) for v in d)); return im
def over(b, t): b = Image.fromarray(np.asarray(b)); b.alpha_composite(t); return b
c = lambda x0, x1, y0, y1: (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
tl = V + B * OFF / 1.5; pl = cut(((al > 112) & c(449, 499, 240, 432)) | (green & c(484, 522, 384, 432)))
save(over(cut(~front & (xx < tl[0])), shift(pl, tl - (V + B))), .625, 'pig_left')
# справа: целая секция от второго столба до третьего, сдвинутая на своё место, — в углу её заслоняет ближняя сторона, и при растягивании загона там были бы дыры
d = A * (1 + OFF / 1.5); sec = np.asarray(shift(cut(c(1151, 1500, 0, 700) & ~front), A)); post = cut((al > 112) & c(1150, 1200, 240, 434)); x0 = 1150 + round(d[0])
save(over(np.where((xx >= x0 + 24)[..., None], sec, 0).astype(np.uint8), shift(post, d)), .625, 'pig_right'); print('e:', x0 * .625, (x0 + 50) * .625)
back = c(1551, 1849, 0, H) & (yy < 765 + (1874 - xx) * .493 - 22) & (al <= 112)   # тень дальней стороны под ближними жердями: она уже есть в правом слое
save(cut(front & ~back), .625, 'pig_front')
