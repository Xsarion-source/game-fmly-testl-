# овчарня и её забор: python3 tools/blockout/cut_fold.py — docs/sprites/fold, fold_fence, fold_floor, fold_props .webp → tools/blockout/; потом shade.py fold fold_left fold_right fold_front fold_feed0 fold_feed1 fold_water
# исходник — картинка пользователя с его гвоздиком (194) + ставни в цвет крыши из следующей картинки (195), соединены маской
import os, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/fold.webp').convert('RGBA').crop((0, 240, 2000, 1700))
im.convert('RGBa').resize((1200, 876), Image.LANCZOS).convert('RGBA').save(D + '/fold.webp', quality=89, method=6)
# забор одной картинкой → три слоя, как у свиней (cut_sty.py): fold_left и fold_right (у стен овчарни кончаются целым столбом), fold_front (перед овцами)
a = np.asarray(Image.open(D + '/../../docs/sprites/fold_fence.webp').convert('RGBA')).copy(); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W]
V, R, L = np.array([828, 249]), np.array([1866, 748]), np.array([135, 585])   # середины оснований угловых столбов: дальний, правый, левый
top = np.interp(np.arange(W), [165, 166, 200, 240, 290, 340, 390, 420, 447, 448, 540, 541, 900, 901, 1489, 1490, 1553, 1554, 1580, 1610, 1660, 1720, 1770, 1810, 1835, 1836],
                [0, 411, 420, 433, 452, 477, 512, 533, 549, 520, 520, 560, 560, 650, 650, 660, 660, 712, 697, 680, 645, 615, 600, 592, 583, 0])   # граница: выше — дальние стороны, ниже — ближние
front = yy > top[xx]; solid = a[..., 3] > 170; OFF = .16   # центр последнего столба — в 0,16 клетки от стены
cut = lambda m: np.where(m[..., None], a, 0).astype(np.uint8)
def shift(o, d): im = Image.new('RGBA', (W, H)); im.paste(Image.fromarray(o), tuple(int(round(v)) for v in d)); return im
def over(b, t): b = Image.fromarray(b); b.alpha_composite(t); return b
def save(o, n): o = np.asarray(o).copy(); o[o[..., 3] < 6] = 0; im = Image.fromarray(o); im.convert('RGBa').resize((round(W * .625), round(H * .625)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=89, method=6)
tl = V + (L - V) / 3 * OFF; pl = cut(solid & (xx >= 449) & (xx < 514) & (yy < 440))
left = cut(~front & (xx < tl[0])); soft = left[..., 3] < 170; left[..., 3] = np.where(soft, left[..., 3] * np.clip((tl[0] - xx) / 70, 0, 1), left[..., 3])   # тень к стене сходит на нет, а не обрывается
save(over(left, shift(pl, tl - (V + (L - V) / 2))), 'fold_left')
tr = V + (R - V) / 4.5 * (3 + OFF); pr = cut(solid & (xx >= 1488) & (xx < 1553) & (yy > 360) & (yy < 606))
save(over(cut(~front & (xx > tr[0])), shift(pr, (R - V) / 4.5 * OFF)), 'fold_right')
save(cut(front), 'fold_front')
im = Image.open(D + '/../../docs/sprites/fold_floor.webp').convert('RGBA'); im.convert('RGBa').resize((1250, round(im.height * 1250 / im.width)), Image.LANCZOS).convert('RGBA').save(D + '/fold_floor.webp', quality=89, method=6)   # лужок
P = Image.open(D + '/../../docs/sprites/fold_props.webp').convert('RGBA'); CLEAN = [*range(256)] * 3 + [0 if v < 6 else v for v in range(256)]
for x, y, w, h, n in ((130, 340, 640, 490, 'fold_feed1'), (792, 340, 640, 490, 'fold_feed0'), (1432, 505, 460, 290, 'fold_water')):   # кормушка: полная, пустая; корыто
    P.crop((x, y, x + w, y + h)).point(CLEAN).convert('RGBa').resize((round(w * .8), round(h * .8)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=89, method=6)
