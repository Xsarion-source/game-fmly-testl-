# коровник без мясной лавки и с ней: python3 tools/blockout/cut_barn.py — docs/sprites/barn*.webp → tools/blockout/ (тень уже на картинке)
import os, numpy as np
from PIL import Image
from sign import put
D = os.path.dirname(os.path.abspath(__file__))
for n in ('barn', 'barn_butcher'):
    im = Image.open(f'{D}/../../docs/sprites/{n}.webp').convert('RGBA')
    if n == 'barn_butcher': put(im, 'beef', 1389, 1609, 66)   # мясо на вывеске
    a = np.asarray(im.crop((0, 240, 2000, 1840))).copy()
    a[a[..., 3] < 5] = 0   # еле видная пыль на пустом фоне
    a[:, 1960:] = 0
    Image.fromarray(a).convert('RGBa').resize((1000, 800), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=90, method=6)
