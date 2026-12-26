# дальний план: картинка пользователя → кольцо. Правый край накладывается на левый (OV px), шов идёт по строкам там, где разница меньше всего, — по кромкам леса и холмов. Ничего не дорисовано
from PIL import Image
import numpy as np, os
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/panorama.webp').convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]; OV = 560
A, B = a[:, W - OV:], a[:, :OV]   # A — конец картинки, B — её начало; слева от шва A, справа B
g = lambda q: np.abs(np.diff(q.mean(2), axis=1, prepend=q[:, :1].mean(2)))
c = np.abs(A - B).sum(2) + .6 * np.abs(g(A) - g(B)); c[:, :12] += 900; c[:, -12:] += 900
S = c.copy(); K = 3
for y in range(1, H):
    p = np.pad(S[y - 1], K, constant_values=1e9); S[y] += np.min([p[K + d:K + d + OV] + abs(d) * 2 for d in range(-K, K + 1)], axis=0)
x = np.zeros(H, int); x[-1] = S[-1].argmin()
for y in range(H - 2, -1, -1): lo = max(0, x[y + 1] - K); x[y] = lo + S[y][lo:x[y + 1] + K + 1].argmin()
X = np.arange(OV)[None]; f = np.where(np.arange(H) < H * .40, 200, np.where(np.arange(H) < H * .56, 60, 7))[:, None].astype(np.float32); k = np.clip((X - x[:, None]) / f + .5, 0, 1)[..., None]   # небо и дальние горы — мягко, лес — по контуру
o = np.concatenate([A * (1 - k) + B * k, a[:, OV:W - OV]], 1); r = Image.fromarray(o.clip(0, 255).round().astype(np.uint8)); r.save(D + '/g_pano.webp', quality=86, method=6); print(r.size, os.path.getsize(D + '/g_pano.webp') // 1024, 'КБ, шов', x.min(), x.max())
