# образцы для листов иконок (docs/prompts/tasks/ic_*.md): наши готовые постройки и вещи, разложенные по клеткам в порядке из промпта
from PIL import Image
import numpy as np
S, O = 'docs/sprites/', 'docs/sprite-guides/'
def sheet(names, cols, rows, out, cell=512, box=440):
    W = Image.new('RGB', (cols * cell, rows * cell), 'white')
    for k, n in enumerate(names):
        crop = None
        if isinstance(n, tuple): n, crop = n
        i = Image.open(f'{S}{n}.webp').convert('RGBA')
        if crop: i = i.crop([round(c * i.size[j % 2]) for j, c in enumerate(crop)])
        q = np.array(i).astype(int); sh = (q[..., 3] < 150) & (abs(q[..., :3] - (39, 47, 72)).max(-1) < 45)   # тень на земле убрать: у иконок её нет
        q[..., 3][sh] = 0; i = Image.fromarray(q.astype('uint8')); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
        i.thumbnail((box, box), Image.LANCZOS)
        W.paste(i, (k % cols * cell + (cell - i.width) // 2, k // cols * cell + (cell - i.height) // 2), i)
    W.save(O + out)
sheet('house2 coop barn sty fold mill feedmill dairy greenhouse store kitchen weave press floral winery station'.split(), 4, 4, 'icons_buildings.png')
sheet(['stall_7', 'season_stand_clean', 'tractor', 'road_bridge', ('hives_red', (0, 0, .25, 1)), 'barn_butcher'], 3, 2, 'icons_things.png')
sheet('coop barn sty fold dairy kitchen weave press floral'.split(), 3, 3, 'icons_buildings2.png')
# icons_ready.png — семь принятых иконок первого листа (docs/sprites/icons_buildings1.webp)
