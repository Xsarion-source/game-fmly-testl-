# луг пастбища и кормушка: python3 tools/blockout/cut_feeders.py — docs/sprites/pasture_floor.webp, pasture_feeders.webp (2000 px) → past_floor, past_feed0 (пустые ясли), past_feed1 (полные), past_water
# углы луга и опорные точки (низ передней ноги) — в build.js, L.penRing; тени — из картинок
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
CLEAN = [*range(256)] * 3 + [0 if v < 6 else v for v in range(256)]   # едва видимый мусор на пустом фоне
def save(im, k, n):
    im.point(CLEAN).convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=88, method=6); print(n, os.path.getsize(f'{D}/{n}.webp') // 1024, 'КБ')
save(Image.open(S + 'pasture_floor.webp').convert('RGBA'), .7, 'past_floor')
F = Image.open(S + 'pasture_feeders.webp').convert('RGBA')
for x0, x1, n in ((130, 790, 'past_feed1'), (790, 1450, 'past_feed0'), (1436, 1916, 'past_water')): save(F.crop((x0, 310, x1, 890)), .8, n)
