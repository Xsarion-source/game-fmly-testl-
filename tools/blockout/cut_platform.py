# перрон станции 6×2: python3 tools/blockout/cut_platform.py — docs/sprites/platform.webp (2048) → tools/blockout/platform.webp; потом shade.py platform
# углы основания на картинке: нижний (1425, 1837), левый (234, 1241), правый (1818, 1641) — по ним картинка ложится на клетки (L.padArt в build.js)
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); im = Image.open(D + '/../../docs/sprites/platform.webp').convert('RGBA').crop((170, 880, 1990, 1890))
im.convert('RGBa').resize((1300, 721), Image.LANCZOS).convert('RGBA').save(D + '/platform.webp', quality=90, method=6)
