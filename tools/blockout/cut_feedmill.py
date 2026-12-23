# кормоцех: python3 tools/blockout/cut_feedmill.py — docs/sprites/feedmill.webp → tools/blockout/feedmill.webp (тень уже на картинке)
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
a = np.asarray(Image.open(D + '/../../docs/sprites/feedmill.webp').convert('RGBA').crop((0, 140, 2000, 1840))).copy()
a[a[..., 3] < 5] = 0
Image.fromarray(a).convert('RGBa').resize((900, 765), Image.LANCZOS).convert('RGBA').save(D + '/feedmill.webp', quality=90, method=6)
