# проверка теней на земле: python3 tools/blockout/shade_audit.py → таблица и tests/out/shade.png (каждый предмет на траве)
import glob, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); G = np.array([122, 161, 60.]); W = np.array([.3, .59, .11]); L = []
for f in sorted(glob.glob(D + '/*.webp')):
    n = os.path.basename(f)[:-5]
    if n[:3] in ('gm_', 'gs_') or n[:2] in ('f_', 'g_'): continue
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float); m = (a[..., 3] > 25) & (a[..., 3] < 232)
    c = nd.binary_opening(m, iterations=3)
    if c.sum() < 120: print(n.ljust(14), 'тени нет', a.shape[1], 'x', a.shape[0]); continue
    q = np.median(a[c], 0); k = q[3] / 255; r = q[:3] * k + G * (1 - k); L.append((r @ W, n, q, k, f))
    print(n.ljust(14), '#%02X%02X%02X' % tuple(q[:3].astype(int)), '%d%%' % (k * 100), 'яркость %d' % (r @ W), 'СЕРАЯ' if r @ W > 116 else 'ок', 'точек', c.sum())
L.sort(key=lambda t: -t[0]); C = 230; w = 9; im = Image.new('RGB', (w * C, -(-len(L) // w) * (C + 24)), (122, 161, 60)); d = ImageDraw.Draw(im); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
for i, (l, n, q, k, f) in enumerate(L):
    p = Image.open(f).convert('RGBA'); p = p.crop(p.getbbox()); p.thumbnail((C - 8, C - 8), Image.LANCZOS); x, y = i % w * C, i // w * (C + 24); im.paste(p, (x + (C - p.width) // 2, y + 22 + C - p.height), p); d.text((x + 4, y + 3), f'{n} {l:.0f}', font=F, fill='white' if l > 116 else 'black')
im.save('tests/out/shade.png')
