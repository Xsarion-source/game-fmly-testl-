# вокзал: python3 tools/blockout/cut_station.py — docs/sprites/station.webp (2000) → tools/blockout/station.webp; потом shade.py station. Стрелки часов рисует код (L.sprites['Вокзал'].clocks)
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); k = 2000 / 1932; im = Image.open(D + '/../../docs/sprites/station.webp').convert('RGBA').crop([int(v * k) for v in (225, 135, 1870, 1715)])
im.convert('RGBa').resize((1250, 1201), Image.LANCZOS).convert('RGBA').save(D + '/station.webp', quality=89, method=6)
