"""stall_sheet.webp → stall_5.webp: ячейка 5 листа без подвесной корзинки и без фонаря (эти места — из ячейки 3, там их нет)."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os, sys
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'sprites')
def make(sheet):
    a = np.array(sheet.crop((667, 667, 1333, 1333))).astype(float)
    def cell3(dx, dy): return np.array(sheet.crop((1333 + dx, dy, 1333 + dx + 666, dy + 666))).astype(float)
    ring = np.zeros(a.shape[:2], bool); ring[250:470, 440:610] = 1; ring[302:421, 487:565] = 0
    _, dx, dy = min((np.abs(cell3(x, y) - a)[ring].mean(), x, y) for x in range(-6, 7) for y in range(-6, 7)); c = cell3(dx, dy)
    m = Image.new('L', (666, 666)); d = ImageDraw.Draw(m); d.rectangle((484, 299, 568, 424), fill=255); d.rectangle((38, 215, 121, 372), fill=255); m = (np.array(m.filter(ImageFilter.GaussianBlur(1))) / 255.)[..., None]
    p = lambda z: np.concatenate([z[..., :3] * z[..., 3:] / 255, z[..., 3:]], 2)
    o = p(a) * (1 - m) + p(c) * m; al = o[..., 3:]; o[..., :3] = np.where(al > 0, o[..., :3] * 255 / np.maximum(al, 1), 0)
    return Image.fromarray(np.clip(o + .5, 0, 255).astype('uint8')), (dx, dy)
if __name__ == '__main__':
    im, d = make(Image.open(f'{S}/stall_sheet.webp').convert('RGBA')); print('сдвиг ячейки 3', d); im.save(sys.argv[1] if len(sys.argv) > 1 else f'{S}/stall_5.webp', lossless=True)
