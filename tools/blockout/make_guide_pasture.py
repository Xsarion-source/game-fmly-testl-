# разметка пастбища 3×2 клетки: python3 tools/blockout/make_guide_pasture.py → guide_pasture_fence.png, guide_pasture_floor.png (одинаковый кадр 1600×900)
import os
from PIL import Image, ImageDraw
O = os.path.dirname(os.path.abspath(__file__)) + '/../../docs/sprite-guides/'; w, s = 280, 2
P = lambda x, y: ((100 + 2 * w + (x - y) * w) * s, (175 + (x + y) * w / 2) * s)
for n in ('fence', 'floor'):
    im = Image.new('RGB', (1600 * s, 900 * s), 'white'); d = ImageDraw.Draw(im)
    c = [P(0, 0), P(3, 0), P(3, 2), P(0, 2)]; d.polygon(c, fill='#d6ecc0'); d.line(c + c[:2], fill='#e02020', width=7 * s, joint='curve')
    if n == 'fence':
        d.line([P(1, 2), P(2, 2)], fill='#1f5fe0', width=13 * s)
        for x, y in [(i, j) for i in range(4) for j in (0, 2)] + [(0, 1), (3, 1)]:
            X, Y = P(x, y); r = 13 * s; d.ellipse((X - r, Y - r, X + r, Y + r), fill='#e02020')
    im.resize((1600, 900), Image.LANCZOS).save(O + f'guide_pasture_{n}.png', optimize=True)
