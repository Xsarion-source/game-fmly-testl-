# Здание — из чёткого оригинала, тень на земле — из второй картинки Gemini (та же картинка с дорисованной тенью; само здание в ней «плывёт», поэтому берём только тень).
import numpy as np
from PIL import Image, ImageFilter
def merge(orig, shaded, color=None):
    a = np.asarray(orig.convert('RGBA')).copy(); b = np.asarray(shaded.convert('RGBA')); a[a[..., 3] < 5] = 0
    if a.shape != b.shape: raise SystemExit('размеры картинок разные')
    sa, sb = a[..., 3] > 247, b[..., 3] > 247
    if (sa ^ sb).sum() > .004 * sa.sum(): raise SystemExit('контуры не совпали — тень с этой картинки брать нельзя')
    near = np.asarray(Image.fromarray((a[..., 3] > 0).astype('uint8') * 255).filter(ImageFilter.MaxFilter(7))) > 0   # кромка здания: там во второй картинке его же контур
    clean = np.where(near, 0, b[..., 3]).astype('uint8'); clean[clean < 6] = 0
    under = np.asarray(Image.fromarray(clean).filter(ImageFilter.MaxFilter(13)))   # под саму кромку тень заводим из соседних точек
    al = np.where(near, under, clean).astype('uint8')
    c = color or np.median(b[(clean > 40)], 0)[:3]
    s = Image.fromarray(np.dstack([np.full(al.shape, int(v), 'uint8') for v in c] + [al]), 'RGBA'); s.alpha_composite(Image.fromarray(a)); return s
