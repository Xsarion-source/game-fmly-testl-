# мельница: python3 tools/blockout/cut_mill.py — docs/sprites/mill.webp (новые цвета 23.12, тень своя) → tools/blockout/mill.webp
# до перекраски была вырезкой (1010,40,1960,990) из mill_variants2.webp; место на холсте то же, поэтому опорные точки в build.js не меняются
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
Image.open(D + '/../../docs/sprites/mill.webp').convert('RGBa').resize((950, 950), Image.LANCZOS).crop((70, 0, 970, 950)).convert('RGBA').save(D + '/mill.webp', quality=90, method=6)
