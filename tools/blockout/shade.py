# одна тень у всех: python3 tools/blockout/shade.py — запускать после любого cut_*.py. Серые тени на земле переводит в тёмно-синюю (как у коровника); предмет и форма тени не меняются. Повторный запуск ничего не портит.
import glob, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); S1 = np.array([39, 47, 72.]); A1 = .42; G = np.array([122, 161, 60.]); W = np.array([.3, .59, .11])
ONLY = [x for x in sys.argv[1:] if x[0] != '-']   # можно назвать картинки: shade.py winery press
for f in sorted(glob.glob(D + '/*.webp')):
    n = os.path.basename(f)[:-5]
    if ONLY and n not in ONLY: continue
    if n[:3] in ('gm_', 'gs_') or n[:2] in ('f_', 'g_', 't_') or n in ('pig_puddle', 'rails'): continue
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float); c, A = a[..., :3], a[..., 3] / 255; L = c @ W
    m = (A > .06) & (A < .8) & (L < 165) & (c.max(-1) - c.min(-1) < 62)            # серое полупрозрачное: стекло светлее, листья и дерево цветнее
    core = nd.binary_opening(m, iterations=2)
    if core.sum() < 120: continue
    big = core & (A > .8 * np.median(A[core])); s0 = np.median(c[big], 0); a0 = np.median(A[big]); lum = (s0 * a0 + G * (1 - a0)) @ W
    if lum < 104: continue
    z = nd.binary_dilation(core, iterations=6, mask=(A < .985) & (A > 0))           # вместе с мягким краем и границей предмета
    t = np.clip((A - a0 * 1.12) / (1 - a0 * 1.12), 0, 1); sh = np.minimum(A, a0 * 1.12) # t — сколько в точке самого предмета, остальное тень
    na = t + (1 - t) * sh * A1 / a0; P = c * A[..., None] + ((1 - t) * sh)[..., None] * (S1 * A1 / a0 - s0)
    C = np.where((t < .02)[..., None], S1, P / np.maximum(na, 1e-6)[..., None])
    a[z] = np.concatenate([C.clip(0, 255), na[..., None] * 255], -1)[z]
    im = Image.fromarray(a.round().astype('u1')); im.save(f, quality=92, method=6, exact=True) if '-n' not in sys.argv else None
    print(n.ljust(14), '#%02X%02X%02X' % tuple(s0.astype(int)), '%d%%' % (a0 * 100), 'яркость на траве %d →' % lum, '%d' % ((S1 * A1 + G * (1 - A1)) @ W))
