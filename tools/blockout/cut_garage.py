# гараж: python3 tools/blockout/cut_garage.py — docs/sprites/garage.webp → tools/blockout/garage.webp; потом shade.py garage
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/garage.webp').convert('RGBA').crop((0, 270, 2000, 1750))
im.convert('RGBa').resize((1200, 888), Image.LANCZOS).convert('RGBA').save(D + '/garage.webp', quality=89, method=6)
# площадка перед воротами: garage_pad.webp — лето, garage_pad_p/_a/_w.webp — весна, осень, зима (правки той же картинки, места плит совпадают) → pad*.webp
for s in ('', '_p', '_a', '_w'):
    f = D + '/../../docs/sprites/garage_pad' + s + '.webp'
    if os.path.exists(f): im = Image.open(f).convert('RGBA'); k = im.width / 1024; im.crop([int(v * k) for v in (80, 420, 940, 880)]).convert('RGBa').resize((860, 460), Image.LANCZOS).convert('RGBA').save(D + '/pad' + s + '.webp', quality=90, method=6)
# тюки у гаража (bales_w — зимние, в снегу): ромб клетки 500 px из 682, нижний угол (341, 625); трактор — точка на земле под серединой (см. L.padArt.park в build.js)
k = 2000 / 1932
for s in ('', '_w'):
    f = D + '/../../docs/sprites/bales' + s + '.webp'
    if os.path.exists(f): Image.open(f).convert('RGBA').crop([int(v * k) for v in (195, 115, 1805, 1725)]).convert('RGBa').resize((682, 682), Image.LANCZOS).convert('RGBA').save(D + '/p_bales' + s + '.webp', quality=90, method=6)
Image.open(D + '/../../docs/sprites/tractor.webp').convert('RGBA').crop([int(v * k) for v in (240, 470, 1780, 1640)]).convert('RGBa').resize((770, 585), Image.LANCZOS).convert('RGBA').save(D + '/tractor.webp', quality=90, method=6)
