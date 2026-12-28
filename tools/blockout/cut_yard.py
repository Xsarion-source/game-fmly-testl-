# цеховой двор: кухня, ткацкая, винодельня; пекарня — python3 tools/blockout/cut_yard.py: docs/sprites/{kitchen,weave,winery,bakery}.webp → tools/blockout/ (тень уже на картинке, на пустые вывески — суп, пряжа, вино, хлеб)
import os, numpy as np
from PIL import Image
from sign import put
D = os.path.dirname(os.path.abspath(__file__))
for n, s, y0, y1 in (('kitchen', ('soup', 266, 1104, 84, 'x', 1), 260, 1780), ('weave', ('yarn', 293, 1065, 92, 'x', 1), 220, 1800), ('winery', ('wine', 236, 1041, 60, 'x', 1), 380, 1720), ('bakery', ('bread', 1790, 1104, 84, 'y', 1), 220, 1780)):
    im = put(Image.open(f'{D}/../../docs/sprites/{n}.webp').convert('RGBA'), *s)
    a = np.asarray(im.crop((0, y0, 2000, y1))).copy(); a[a[..., 3] < 5] = 0
    Image.fromarray(a).convert('RGBa').resize((1200, round((y1 - y0) * .6)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=90, method=6)
