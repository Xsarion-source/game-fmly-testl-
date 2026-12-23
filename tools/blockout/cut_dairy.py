# Молочный дом: python3 tools/blockout/cut_dairy.py — docs/sprites/dairy.webp → tools/blockout/dairy.webp
import os, numpy as np
from PIL import Image
from scipy import ndimage as N
from sign import put
D = os.path.dirname(os.path.abspath(__file__))
im = Image.open(D + '/../../docs/sprites/dairy.webp').convert('RGBA')
# тень Gemini светлее травы и с жёстким краем — та же по форме, но тёмная, холодная и мягкая, как у коровника
a = np.asarray(im).copy(); A = a[..., 3]
m = N.binary_opening((A > 10) & (A < 225), iterations=3); m = N.binary_dilation(m, iterations=4) & (A < 225)
a[m] = 0
under = N.binary_dilation(m, iterations=26) & (A >= 225)   # чуть заходит под здание, чтобы у стен не было светлой щели
sh = N.gaussian_filter((m | under).astype(float), 9) * 82
s = np.zeros_like(a); s[..., :3] = (38, 48, 66); s[..., 3] = sh.round()
im = Image.alpha_composite(Image.fromarray(s), Image.fromarray(a))
put(im, 'milk', 1747, 1106, 54, 'y', 1)
a = np.asarray(im.crop((100, 170, 1920, 1890))).copy()
a[a[..., 3] < 5] = 0
Image.fromarray(a).convert('RGBa').resize((910, 860), Image.LANCZOS).convert('RGBA').save(D + '/dairy.webp', quality=90, method=6)
