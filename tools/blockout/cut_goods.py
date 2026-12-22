"""Сезонные товары: docs/sprites/goods_season.webp (4×2) → gs_*.webp 192×192, низ по центру (96, 184)"""
from PIL import Image
import os
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..', '..', 'docs', 'sprites')
N = ['blini', 'carrotcake', 'icecream', 'shake', 'pumpkinpie', 'caramelapple', 'ginger', 'xmascake']
im = Image.open(f'{S}/goods_season.webp').convert('RGBA'); w, h = im.width / 4, im.height / 2; G = {}
for i, n in enumerate(N):
    c = im.crop((round(i % 4 * w), round(i // 4 * h), round((i % 4 + 1) * w), round((i // 4 + 1) * h))); c = c.crop(c.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); G[n] = c
    k = min(184 / c.width, 184 / c.height, (184 * 150 / (c.width * c.height)) ** .5)   # одинаковая «масса»: широкие чуть ниже, узкие — в полный рост
    z = c.convert('RGBa').resize((round(c.width * k), round(c.height * k)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (192, 192)); o.alpha_composite(z, (96 - z.width // 2, 186 - z.height)); o.save(f'{D}/gs_{n}.webp', quality=90, method=6)
