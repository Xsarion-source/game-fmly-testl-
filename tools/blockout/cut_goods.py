"""Сезонные товары: docs/sprites/goods_season.webp (4×2) → gs_*.webp 192×192, низ по центру (96, 184)"""
from PIL import Image
import os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites')
N = ['blini', 'carrotcake', 'icecream', 'shake', 'pumpkinpie', 'caramelapple', 'ginger', 'xmascake']
def put(c, n):   # одинаковая «масса»: широкие чуть ниже, узкие — в полный рост; низ по центру
    a = c.getchannel('A').point(lambda v: 255 * (v > 40)); c = c.crop(a.getbbox())
    k = min(184 / c.width, 184 / c.height, (184 * 150 / (c.width * c.height)) ** .5)
    z = c.convert('RGBa').resize((round(c.width * k), round(c.height * k)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (192, 192)); o.alpha_composite(z, (96 - z.width // 2, 186 - z.height)); o.save(f'{D}/gs_{n}.webp', quality=90, method=6)
def cell(f, i, j, nx, ny):
    im = Image.open(f'{S}/{f}.webp').convert('RGBA'); w, h = im.width / nx, im.height / ny
    return im.crop((round(i * w), round(j * h), round((i + 1) * w), round((j + 1) * h)))
for k, n in enumerate(N): put(cell('goods_season', k % 4, k // 4, 4, 2), n)
# спелый урожай с листов культур — готовые иконки
for n, (f, j) in {'potato': ('potato_beet_lettuce', 0), 'beet': ('potato_beet_lettuce', 1), 'lettuce': ('potato_beet_lettuce', 2), 'strawberry': ('strawberry_cucumber_pumpkin', 0), 'cucumber': ('strawberry_cucumber_pumpkin', 1), 'pumpkin': ('strawberry_cucumber_pumpkin', 2)}.items(): put(cell('crops_' + f, 3, j, 4, 3), n)
put(cell('crop_ripe_corn', 0, 0, 1, 1), 'corn')
for k, n in enumerate('wheat carrot tomato sunflower apple cherry egg milk flour sugar oil tulip glad dahlia fern rose'.split()): put(cell('goods_basic', k % 4, k // 4, 4, 4), n)
for k, n in enumerate('burger cheeseburger baconburger combo soup borsch stew salad omelet breakfast sandwich ketchup steak puree fries draniki'.split()): put(cell('goods_kitchen', k % 4, k // 4, 4, 4), n)
for k, n in enumerate('cheese sour butter honey bread croissant pie cherrypie cake medovik peachtart pizza cherryyog peachmousse comb pickles'.split()): put(cell('goods_bakery', k % 4, k // 4, 4, 4), n)
for n in ('cake', 'honey', 'bread', 'croissant'): put(cell('good_' + n, 0, 0, 1, 1), n)   # отдельными картинками, вместо листа
put(cell('goods_bakery2', 0, 0, 2, 1), 'pie'); put(cell('goods_bakery2', 1, 0, 2, 1), 'peachtart')
