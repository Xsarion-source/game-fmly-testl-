# склад: python3 tools/blockout/cut_store.py — docs/sprites/store.webp (здание) + store_shadow.webp (только тень) → tools/blockout/store.webp
import os
from PIL import Image
from shadow import merge
D = os.path.dirname(os.path.abspath(__file__)); S = D + '/../../docs/sprites/'
merge(Image.open(S + 'store.webp'), Image.open(S + 'store_shadow.webp')).crop((0, 280, 2000, 1930)).convert('RGBa').resize((1280, 1056), Image.LANCZOS).convert('RGBA').save(D + '/store.webp', quality=90, method=6)
