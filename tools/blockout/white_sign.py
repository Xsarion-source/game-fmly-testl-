# доски ворот 2–4 и вывеска лавки без желтизны (решение пользователя 26.12): python3 tools/blockout/white_sign.py — правит только ровное поле доски, рисунок досок остаётся
# запускать после cut_gates.py и cut_stall.py; уже чистые пропускает
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import os
T = os.path.dirname(os.path.abspath(__file__)) + '/'
M = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]); Wp = np.array([.9505, 1, 1.089])
def lab(c):
    c = c / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92); x = c @ M.T / Wp; f = np.where(x > .008856, np.cbrt(np.maximum(x, 1e-9)), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def rgb(L):
    y = (L[..., 0] + 16) / 116; f = np.stack([y + L[..., 1] / 500, y, y - L[..., 2] / 200], -1); x = np.where(f > .2069, f ** 3, (f - 16 / 116) / 7.787) * Wp; c = x @ np.linalg.inv(M).T; return np.where(c > .0031308, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055, 12.92 * c).clip(0, 1) * 255
def white(n, box=None):   # box — где искать доску
    a = np.asarray(Image.open(T + n + '.webp').convert('RGBA')).astype(float); L = lab(a[..., :3]); m = (a[..., 3] > 200) & (L[..., 0] > 70) & (np.hypot(L[..., 1], L[..., 2]) < 34) & (L[..., 2] > 6)
    if box: z = np.zeros_like(m); z[box[1]:box[3], box[0]:box[2]] = 1; m &= z
    m = nd.binary_opening(m); l, k = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, k + 1))); hx = lambda c: '#%02X%02X%02X' % tuple(np.median(c, 0).astype(int)); b = np.median(L[..., 2][m])
    if b < 12: print(n, 'уже чистая', hx(a[m][:, :3])); return
    w = np.clip(nd.gaussian_filter(nd.binary_closing(m, iterations=3) * 1., .8), 0, 1)[..., None]; Q = L.copy(); Q[..., 0] = np.minimum(97, L[..., 0] + 3.5); Q[..., 1] *= .4; Q[..., 2] *= 8.4 / b
    o = a.copy(); o[..., :3] = a[..., :3] * (1 - w) + rgb(Q) * w; Image.fromarray(o.clip(0, 255).astype('u1')).save(T + n + '.webp', quality=92, method=6); print(n, hx(a[m][:, :3]), '→', hx(o[m][:, :3]), int(m.sum()))
if __name__ == '__main__':
    for i in (2, 3, 4): white(f'p_gate{i}')
    for i in (2, 3, 4, 5, 6): white(f's_stall{i}', (260, 200, 515, 395) if i == 2 else (390, 125, 640, 325))
