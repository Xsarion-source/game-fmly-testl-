# ворота фермы (5 стадий), флажки и арка ярмарки: python3 tools/blockout/cut_gates.py → p_gate1…5.webp, p_flags.webp (награда «Флажки над тропинкой»), p_fairgate.webp
# docs/sprites/gates.webp — лист 3×2; шестая — флажки, награда (так решил пользователь); арка ярмарки с жёлтой вывеской — с первого листа gates_first.webp
# тень на листах — непрозрачная бледно-голубая или синяя краска: ищется по цвету и заменяется общей (#272F48, 42 %)
# потом — python3 tools/blockout/white_sign.py: доски стадий 2–4 без желтизны
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'; SH = np.array([39, 47, 72]); K = .75
J = {}
SHEET = {}
far = lambda m, r: nd.distance_transform_edt(~m) <= r
def cut(f, i, n, lo, hi, dl, dh, feet, cells, sign=None):   # feet — нижние углы столбов на листе (в долях 2000), cells — между центрами столбов, sign — середина доски и высота букв; lo…hi — яркость тени, dl…dh — насколько синий больше красного
    if f not in SHEET: SHEET[f] = np.asarray(Image.open(S + f + '.webp').convert('RGBA')).astype(float)
    a = SHEET[f]; H, W = a.shape[:2]
    a = a[i // 3 * H // 2:(i // 3 + 1) * H // 2, max(0, i % 3 * W // 3 - 20):(i % 3 + 1) * W // 3 + 40].copy(); al = a[..., 3]; L = a[..., :3] @ [.3, .59, .11]; d = a[..., 2] - a[..., 0]; g = a[..., 1]
    blue = (al > 15) & (g >= a[..., 0] - 3) & (a[..., 2] >= g - 3)
    core = nd.binary_opening(blue & (al > 25) & (d > dl) & (d < dh) & (L > lo) & (L < hi), iterations=2); l, k = nd.label(core); core = np.isin(l, [j + 1 for j, v in enumerate(nd.sum(core, l, range(1, k + 1))) if v > 500])
    l, k = nd.label(al > 200); big = l == 1 + np.argmax(nd.sum(al > 200, l, range(1, k + 1)))
    l2, k2 = nd.label(core); core &= ~np.isin(l2, np.unique(l2[:, :14]))   # тень соседа у левого края
    dark = nd.binary_opening(blue & far(core, 46) & (d > 4) & (L > lo * .55) & (L < hi), iterations=1)   # у самого столба тень темнее
    l, k = nd.label(dark | core); zone = np.isin(l, np.unique(l[core])); zone = nd.binary_dilation(zone, iterations=3, mask=(al < 235) | (blue & (L > lo * .6)) | zone)
    body = (al > 40) & ~zone; l, k = nd.label(body); z = nd.sum(body, l, range(1, k + 1)); body = l == 1 + np.argmax(z)
    s = nd.gaussian_filter(np.where(nd.binary_closing(zone | (body & far(zone, 6)), iterations=2), 1., 0), 2) * .42
    f0 = np.where(body, al / 255, 0); f0 = np.where(nd.binary_erosion(body, iterations=2), 1, f0); na = f0 + (1 - f0) * s
    c = (a[..., :3] * f0[..., None] + SH * ((1 - f0) * s)[..., None]) / np.maximum(na, 1e-6)[..., None]; o = np.dstack([c, na * 255]).clip(0, 255).astype('u1'); o[o[..., 3] < 4] = 0
    im = Image.fromarray(o); bb = im.getbbox(); im = im.crop(bb); q = lambda x, y: [round((x * W / 2000 - max(0, i % 3 * W // 3 - 20) - bb[0]) * K, 1), round((y * W / 2000 - i // 3 * H // 2 - bb[1]) * K, 1)]; (x0, y0), (x1, y1) = feet
    J[n] = {'a': q((x0 + x1) / 2, (y0 + y1) / 2), 's': round(cells * 64 / ((x1 - x0) * W / 2000 * K), 4), 'half': cells / 2, **({'sign': q(*sign[:2]) + [round(sign[2] * W / 2000 * K, 1)]} if sign else {})}
    im = im.convert('RGBa').resize((round(im.width * K), round(im.height * K)), Image.LANCZOS).convert('RGBA'); im.save(f'{D}/p_{n}.webp', quality=90, method=6); print(n, im.size)
if __name__ == '__main__':
    P = (150, 212, 9, 40)
    cut('gates', 0, 'gate1', *P, ((126, 530), (484, 690)), 2.75)
    cut('gates', 1, 'gate2', *P, ((792, 531), (1148, 693)), 2.75, (963, 302, 40))
    cut('gates', 2, 'gate3', *P, ((1468, 535), (1815, 692)), 2.75, (1633, 298, 40))
    cut('gates', 3, 'gate4', *P, ((143, 1303), (486, 1455)), 2.75, (304, 1000, 40))
    cut('gates', 4, 'gate5', *P, ((812, 1308), (1150, 1450)), 2.75, (967, 1023, 37))
    cut('gates', 5, 'flags', *P, ((1475, 1290), (1804, 1434)), 2.75)
    cut('gates_first', 5, 'fairgate', 60, 125, 22, 90, ((1476, 1290), (1764, 1433)), 2.05, (1611, 981, 50))
    json.dump(J, open(D + '/gates.json', 'w'))
