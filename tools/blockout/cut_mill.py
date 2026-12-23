# мельница: python3 tools/blockout/cut_mill.py — вариант 2 (верхний правый) из листа docs/sprites/mill_variants2.webp → tools/blockout/mill.webp + короткая тень
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = os.path.dirname(os.path.abspath(__file__))
a = np.asarray(Image.open(D + '/../../docs/sprites/mill_variants2.webp').convert('RGBA').crop((1080, 40, 1900, 990))).copy()
l, n = N.label(a[..., 3] > 40); z = N.sum(l > 0, l, range(1, n + 1)); a[~N.binary_dilation(np.isin(l, 1 + np.flatnonzero(z > 200)), iterations=2)] = 0   # крошки прочь
o = Image.new('RGBA', (900, 950)); o.paste(Image.fromarray(a, 'RGBA'), (0, 0))
sh = Image.new('L', o.size); d = ImageDraw.Draw(sh)   # короткая мягкая тень вправо, как у дома
d.ellipse([200, 640, 740, 890], fill=105); d.polygon([(540, 905), (590, 925), (830, 815), (760, 760)], fill=105); d.polygon([(110, 830), (420, 905), (470, 915), (470, 880), (200, 780)], fill=90)
sh = sh.filter(ImageFilter.GaussianBlur(13)); b = Image.new('RGBA', o.size, (58, 48, 78, 0)); b.putalpha(sh); b.alpha_composite(o); b.save(D + '/mill.webp', quality=90, method=6)
