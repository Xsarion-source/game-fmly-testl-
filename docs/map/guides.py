# python3 docs/map/guides.py → docs/sprite-guides/guide_NxM.png (шаблон-сетка: тайл 320×160, красный ромб — основание, нижний угол у низа картинки)
from PIL import Image, ImageDraw
import sys
def guide(n, m, out):
    TW, TH = 320, 160
    W = (n + m) * TW // 2 + 160; H = (n + m) * TH // 2 + 520
    im = Image.new('RGBA', (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(im)
    bx, by = W / 2 + (n - m) * TW / 4 * 0, H - 24   # нижний угол ромба (по центру)
    # локальные оси: x — вниз-вправо, y — вниз-влево; нижний угол = (n, m)
    def P(x, y): return (bx + (x - n) * TW / 2 - (y - m) * TW / 2 * -1 * -1 + 0, 0)
    ox, oy = W / 2 + (m - n) * TW / 4, by - (n + m) * TH / 2   # ромб по центру картинки
    def pt(x, y): return (ox + (x - y) * TW / 2, oy + (x + y) * TH / 2)
    for x in range(n):
        for y in range(m):
            c = (214, 236, 190, 255) if (x + y) % 2 else (200, 226, 176, 255)
            d.polygon([pt(x, y), pt(x + 1, y), pt(x + 1, y + 1), pt(x, y + 1)], fill=c, outline=(90, 140, 70, 255))
    d.polygon([pt(0, 0), pt(n, 0), pt(n, m), pt(0, m)], outline=(220, 40, 40, 255), width=6)
    d.text((14, 14), f'{n}x{m} tiles, tile 320x160; draw ON the red diamond; bottom corner touches the image bottom', fill=(15, 15, 15, 255))
    im.save(out); print(out, im.size)
for a in sys.argv[1:]:
    n, m = map(int, a.split('x')); guide(n, m, f'docs/sprite-guides/guide_{n}x{m}.png')
