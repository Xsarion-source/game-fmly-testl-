# дом (3 стадии) и курятник: python3 tools/blockout/cut_house.py — docs/sprites/{house0,house1,house2,coop}.webp (2000) → tools/blockout/ (1100), тень уже на картинке
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
for n in ('house0', 'house1', 'house2', 'coop'):
    Image.open(f'{D}/../../docs/sprites/{n}.webp').convert('RGBA').convert('RGBa').resize((Z := 1100 if n == 'coop' else 1600, Z), Image.LANCZOS).convert('RGBA').save(f'{D}/{n}.webp', quality=90, method=6)
