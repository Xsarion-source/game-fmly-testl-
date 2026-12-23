# образец стиля для Gemini: python3 tools/style_ref.py → docs/sprite-guides/style_buildings.png
# готовые здания как есть, БЕЗ правки цвета. ТОЛЬКО уже перекрашенные (промпт recolor): старые жёлтые сюда не ставить — Gemini берёт с образца и цвет.
# Придут курятник, коровник, Молочный дом в новых цветах — добавить их
import os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + '/../docs/'
out = Image.new('RGBA', (2460, 900), 'white'); x = 30
for n in ("mill", "stall_7", "season_stand"):
    i = Image.open(f'{D}sprites/{n}.webp').convert('RGBA') if os.path.exists(f'{D}sprites/{n}.webp') else Image.open(f'{D}../tools/blockout/{n}.webp').convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); k = min(780 / i.width, 840 / i.height); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    out.alpha_composite(i, (x + (790 - i.width) // 2, 870 - i.height)); x += 805
out.convert('RGB').save(D + 'sprite-guides/style_buildings.png', optimize=True)
