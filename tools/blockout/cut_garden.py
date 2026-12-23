# сад: соки и варенье, букеты — python3 tools/blockout/cut_garden.py: docs/sprites/{press,floral}.webp → tools/blockout/ (тень уже на картинке, на пустые вывески — бутылка сока и букет)
import os, numpy as np
from PIL import Image
from sign import put
D = os.path.dirname(os.path.abspath(__file__))
for n, s, y1 in (('press', ('juiceApple', 1701, 1158, 44, 'y', 1), 1740), ('floral', ('bqMix', 271, 1132, 74, 'x', 1), 1790)):
    im = put(Image.open(f'{D}/../../docs/sprites/{n}.webp').convert('RGBA'), *s)
    a = np.asarray(im.crop((0, 240, 2000, y1))).copy(); a[a[..., 3] < 5] = 0
    Image.fromarray(a).convert('RGBa').resize((1200, round((y1 - 240) * .6)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=90, method=6)
