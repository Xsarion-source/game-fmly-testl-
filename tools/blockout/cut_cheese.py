# сыроварня: python3 tools/blockout/cut_cheese.py — docs/sprites/cheese.webp → tools/blockout/cheese.webp (тень уже на картинке, сыр на вывеске ставим сами)
import os, numpy as np
from PIL import Image
from sign import put
D = os.path.dirname(os.path.abspath(__file__))
im = put(Image.open(D + '/../../docs/sprites/cheese.webp').convert('RGBA'), 'cheese', 1734, 1204, 92, 'y', 1)
a = np.asarray(im.crop((200, 140, 1900, 1840))).copy()
a[a[..., 3] < 5] = 0
Image.fromarray(a).convert('RGBa').resize((800, 800), Image.LANCZOS).convert('RGBA').save(D + '/cheese.webp', quality=90, method=6)
