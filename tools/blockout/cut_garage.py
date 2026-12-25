# гараж: python3 tools/blockout/cut_garage.py — docs/sprites/garage.webp → tools/blockout/garage.webp; потом shade.py garage
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/garage.webp').convert('RGBA').crop((0, 270, 2000, 1750))
im.convert('RGBa').resize((1200, 888), Image.LANCZOS).convert('RGBA').save(D + '/garage.webp', quality=89, method=6)
