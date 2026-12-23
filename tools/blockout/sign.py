# иконка товара на пустую вывеску здания: put(картинка RGBA, 'beef', cx, cy, ширина, side)
# side: 'x' — вывеска смотрит вправо-вниз (торец), 'y' — влево-вниз (фасад); 0 — прямо на игрока
import os
from PIL import Image, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__))
def put(im, icon, cx, cy, w, side='x', light=.96):
    k = {'x': -.5, 'y': .5, 0: 0}[side]
    i = Image.open(f'{D}/gm_{icon}.webp').convert('RGBA'); i = i.crop(i.getbbox()).convert('RGBa')
    S = 4; W = w * S; H = round(i.height / i.width * W * (1.12 if side else 1)); i = i.resize((W, H), Image.LANCZOS)   # в развороте вывеска уже, чем выше
    s = abs(k) * W; o = Image.new('RGBa', (W, round(H + s)))
    o = i.transform(o.size, Image.AFFINE, (1, 0, 0, -k, 1, -s if k < 0 else 0), Image.BICUBIC)
    o = o.resize((w, round(o.height / S)), Image.LANCZOS).convert('RGBA')
    a = o.getchannel('A'); o = ImageEnhance.Brightness(o.convert('RGB')).enhance(light); o.putalpha(a)
    im.alpha_composite(o, (round(cx - o.width / 2), round(cy - o.height / 2)))
    return im
