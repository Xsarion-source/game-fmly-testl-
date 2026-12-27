# Лист поз для Gemini: тело модели в 12 фазах шага + голова с одобренного рисунка (farmer_turn.webp), чтобы Gemini её только сохранял.
# FIG=640 TURN=0 HEAD=0 node tools/hero/render.js <папка> 2 ; python3 tools/hero/sheet.py <папка> side  ->  docs/sprite-guides/walk_side.png  (6×2, 16:9)
import sys, json, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
D, name = sys.argv[1:3]; G = 'docs/sprite-guides/'; J = json.load(open(D + '/info.json'))['hd']
# сторона, картинка, низ головы по вороту (многоугольник), точка рисунка, которая ложится на центр головы модели
V = dict(side=(2, 'farmer_side.png', [(0, 0), (900, 0), (900, 470), (505, 470), (490, 474), (440, 461), (402, 452), (380, 460), (0, 460)], (455, 300)))
d, f, P, A = V[name]; S = Image.open(G + f).convert('RGB'); a = np.asarray(S).astype(float); k = 640 / 943
l, n = nd.label(a.min(2) > 236); q = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); al = 1 - np.clip(nd.gaussian_filter(nd.binary_dilation(np.isin(l, q[q > 0])).astype(float), .8), 0, 1)
a[nd.binary_dilation(al < .5, iterations=4) & (a.sum(2) > 330) & (al > 0)] = (75, 32, 20)
m = Image.new('L', S.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); head = Image.fromarray(np.dstack([a, al * np.asarray(m)]).astype('uint8')).resize((round(S.width * k), round(S.height * k)), Image.LANCZOS)
W, H = 2752, 1536; o = Image.new('RGB', (W, H), 'white')
for i in range(12):
    c = Image.open(f'{D}/{d}_{i:02d}.png').convert('RGBA'); x, y, r = J[f'{d}_{i}']; ax, ay = A[0] * k, A[1] * k; t = Image.new('RGBA', c.size); t.paste(head.rotate(J[f'{d}_12'][2] - r, Image.BICUBIC, center=(ax, ay)), (round(x - ax), round(y - ay))); c.alpha_composite(t)
    b = np.where(np.asarray(c)[..., 3].any(1))[0][-1]; o.paste(c, (round((i % 6 + .5) * W / 6 - c.width / 2 - 8), (i // 6 + 1) * H // 2 - 46 - b), c)
o.save(G + f'walk_{name}.png'); print(o.size)
