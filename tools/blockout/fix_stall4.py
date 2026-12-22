"""docs/sprites/stall_4_raw.webp → stall_4.webp: убирает с верхней полки волнистую тень тента (на стадии 4 тента нет)."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'sprites')
im = Image.open(f'{S}/stall_4_raw.webp').convert('RGBA')
m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(363, 1205), (495, 1140), (1218, 1494), (1090, 1561)], fill=255); pm = np.array(m) > 0
bl = lambda i, r: np.array(Image.fromarray((np.clip(i, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255
a = np.array(im).astype(float); L = np.array(im.convert('RGB').filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1.5))).astype(float).mean(2)
lit = np.array([212., 163, 103]); dark = np.array([159., 109, 65])
t = bl(np.clip((146 - L) / 18, 0, 1) * pm, 1.2) * pm
o = a[..., :3] * (1 + (lit / dark - 1) * t[..., None])
seam = bl(np.array(Image.fromarray(((t > .03) & (t < .97) & pm).astype('uint8') * 255).filter(ImageFilter.MaxFilter(9))) / 255., 1.5)[..., None] * pm[..., None]
o = o * (1 - seam) + np.minimum(o, lit * 1.0) * seam                      # по краю тени — не светлее освещённой доски
w = np.clip((np.array(im.convert('L')).astype(float) - 55) / 35, 0, 1)[..., None]   # тёмный контур не трогаем
a[..., :3] = np.clip(a[..., :3] * (1 - w) + o * w, 0, 255); Image.fromarray(a.astype('uint8')).save(f'{S}/stall_4.webp', lossless=True)
