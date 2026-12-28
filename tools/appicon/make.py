# Иконка приложения: собирается из утверждённых картинок. python3 tools/appicon/make.py <папка> — варианты a…f + лист сравнения; make.py final — выбранная (B) во всех размерах в корень
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)) + '/../../'; SP = R + 'docs/sprites/'; N = 1024; Q = 2

def cut_white(f):   # белый фон снаружи контура — прозрачный
    m = Image.open(SP + f).convert('RGB'); t = m.copy()
    for p in ((0, 0), (t.width - 1, 0), (0, t.height - 1), (t.width - 1, t.height - 1), (t.width // 2, 0), (t.width // 2, t.height - 1)): ImageDraw.floodfill(t, p, (255, 0, 255), thresh=60)
    a = np.array(t); out = (a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255)
    al = Image.fromarray(np.where(out, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    m = m.convert('RGBA'); m.putalpha(al); return m
def trim(m): return m.crop(m.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
def cell(f, c, r, n):
    m = Image.open(SP + f).convert('RGBA'); w = m.width / n; return trim(m.crop((round(c * w), round(r * w), round((c + 1) * w), round((r + 1) * w))))

F = cut_white('farmers.webp'); BOY = trim(F.crop((0, 0, 1000, 2000))); GIRL = trim(F.crop((1000, 0, 2000, 2000)))
COW = cell('icons_beasts.webp', 0, 1, 3); HEN = cell('icons_beasts.webp', 0, 0, 3); PIG = cell('icons_beasts.webp', 1, 1, 3)
HOUSE = trim(Image.open(SP + 'house1.webp').convert('RGBA'))
_s = Image.open(SP + 'crops_sunflower_corn_tomato.webp').convert('RGBA'); SUNF = trim(_s.crop((1500, 0, 2000, 500)))

def bg(top, bot, ray, cx=.5, cy=.42, hill=None):
    S = N * Q; y = np.linspace(0, 1, S)[:, None, None]; a = np.array(top) * (1 - y) + np.array(bot) * y
    m = Image.fromarray(np.broadcast_to(a, (S, S, 3)).astype('uint8')).convert('RGBA')
    l = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(l); k = 12
    for i in range(k):
        t = 2 * math.pi * i / k + .13; h = math.pi / k / 2
        d.polygon([(cx * S, cy * S)] + [(cx * S + 2 * S * math.cos(t + q), cy * S + 2 * S * math.sin(t + q)) for q in (-h, h)], fill=ray)
    m.alpha_composite(l)
    if hill:
        d = ImageDraw.Draw(m)
        d.ellipse((-.5 * S, hill * S, 1.1 * S, (hill + 1.2) * S), fill='#8EC049'); d.ellipse((.1 * S, (hill + .06) * S, 1.7 * S, (hill + 1.3) * S), fill='#729D3B')
    return m.resize((N, N), Image.LANCZOS)
def put(o, m, h, cx, top, flip=False):   # h — высота, доли стороны; cx — середина, top — верх
    H = round(h * N); m = m.resize((round(m.width * H / m.height), H), Image.LANCZOS)
    if flip: m = m.transpose(Image.FLIP_LEFT_RIGHT)
    x, y = round(cx * N - m.width / 2), round(top * N); l = Image.new('RGBA', o.size, (0, 0, 0, 0)); l.paste(m, (x, y), m); o.alpha_composite(l)
SKY = ((74, 178, 236), (190, 232, 250), (255, 255, 255, 60)); SUN = ((255, 206, 64), (255, 168, 44), (255, 240, 150, 120))

def A(): o = bg(*SKY, hill=.70); put(o, COW, 1.10, .47, .09); return o
def B(k=1, dx=0, up=0):   # выбрана пользователем 28.12. Корова — за мальчиком: он закрывает обрез портрета; k < 1 — герои мельче, для круглых значков Android
    o = bg(*SKY, hill=.66)
    for m, h, x, y in ((COW, .62, .70, .41), (BOY, 1.42, .32, .06)): put(o, m, h * k, .5 + (x - .5) * k + dx, 1 - (1 - y) * k - up)
    return o
def C(): o = bg(*SUN); put(o, BOY, 1.25, .27, .10); put(o, GIRL, 1.25, .73, .22); return o
def D(): o = bg(*SKY, hill=.66); put(o, GIRL, 1.62, .42, .05); put(o, HEN, .46, .80, .60, True); return o
def E(): o = bg(*SKY, hill=.52); put(o, HOUSE, .66, .53, .08); put(o, SUNF, .60, .82, .42); put(o, HEN, .46, .27, .50); return o
def G(): o = bg(*SUN); put(o, COW, 1.10, .47, .09); return o
V = dict(a=A, b=B, c=C, d=D, e=E, f=G)

if sys.argv[1:] == ['final']:
    m = B().convert('RGB'); w = lambda q, n, f: q.resize((n, n), Image.LANCZOS).save(R + f, optimize=True)
    for n in (120, 152, 167, 180): w(m, n, f'apple-touch-icon-{n}.png')
    w(m, 180, 'apple-touch-icon.png'); w(m, 192, 'icon-192.png'); w(m, 512, 'icon-512.png'); w(B(.76, -.01, .07).convert('RGB'), 512, 'icon-mask-512.png')
elif __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); from PIL import ImageFont
    s = Image.new('RGB', (1020, 960), '#e9edf0'); d = ImageDraw.Draw(s); ft = ImageFont.load_default(size=26)
    def rnd(m, w):
        m = m.resize((w, w), Image.LANCZOS); k = Image.new('L', (w * 4, w * 4)); ImageDraw.Draw(k).rounded_rectangle((0, 0, w * 4 - 1, w * 4 - 1), w * .9, fill=255); m.putalpha(k.resize((w, w), Image.LANCZOS)); return m
    for i, (k, f) in enumerate(V.items()):
        m = f(); m.convert('RGB').save(f'{out}/{k}.png'); x, y = 25 + i % 3 * 335, 45 + i // 3 * 470
        d.text((x, y - 36), str(i + 1), fill='#333', font=ft); b = rnd(m, 300); s.paste(b, (x, y), b); b = rnd(m, 60); s.paste(b, (x + 60, y + 325), b); b = rnd(m, 90); s.paste(b, (x + 150, y + 312), b)
    s.save(f'{out}/sheet.png')
