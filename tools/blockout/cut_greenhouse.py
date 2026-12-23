# теплицы: python3 tools/blockout/cut_greenhouse.py — docs/sprites/greenhouse.webp → tools/blockout/greenhouse1.webp, greenhouse2.webp
# порядок слоёв: земляной пол → 6 грядок → ЗАДНИЕ стены (back) → растения → ПЕРЕДНИЕ стены, крыша и стекло (front). В игре грядки и растения будут рисоваться живыми.
import os, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__))
a = np.asarray(Image.open(D + '/../../docs/sprites/greenhouse.webp').convert('RGBA')).astype(float).copy()
R, G, B, A = [a[..., k] for k in range(4)]
L = .3 * R + .59 * G + .11 * B
m = Image.new('L', (a.shape[1], a.shape[0])); ImageDraw.Draw(m).polygon([(293, 1130), (262, 795), (540, 500), (1405, 95), (1460, 95), (1735, 635), (1708, 978), (827, 1397)], fill=255); inside = np.asarray(m) > 0
glass = inside & (A < 200) & (L > 118); a[..., 3] = np.where(glass, A * .6, A)   # стекло прозрачнее: видно растения
sh = ~inside & (A < 140) & (np.mgrid[:a.shape[0], :a.shape[1]][1] > 740)   # тень на земле: темнее и холоднее, как у остальных зданий
a[sh, :3] = (38, 56, 66); a[..., 3] = np.where(sh, np.minimum(A * 2.1, 95), a[..., 3])
a[a[..., 3] < 5] = 0
# что стоит ПЕРЕД растениями: передний фронтон с дверью, правая стена, крыша, горшки и лейка; остальные непрозрачные балки внутри — задние стены
F = Image.new('L', m.size); f = ImageDraw.Draw(F); poly = lambda *p, c=255: f.polygon(p, fill=c)
poly((262, 790), (540, 604), (545, 655), (285, 822)); f.rectangle((288, 795, 333, 1135), 255)   # скат и столб слева
poly((312, 782), (345, 780), (835, 1008), (812, 1052), (312, 820)); f.rectangle((544, 500, 582, 912), 255); f.rectangle((534, 500, 593, 662), 255)
poly((566, 622), (600, 600), (878, 1042), (832, 1072)); f.rectangle((803, 1035, 851, 1400), 255)
poly((290, 1087), (808, 1338), (850, 1400), (290, 1145)); poly((470, 870), (664, 960), (664, 1335), (470, 1240))   # нижняя рейка, дверь
for q in (((522, 953), (558, 970), (558, 1042), (522, 1025)), ((573, 977), (610, 995), (610, 1065), (573, 1048)), ((522, 1042), (558, 1060), (558, 1125), (522, 1105)), ((573, 1068), (610, 1085), (610, 1142), (573, 1126))): poly(*q, c=0)   # стёкла двери
f.rectangle((240, 1060, 336, 1215), 255); f.rectangle((336, 1100, 422, 1250), 255); f.rectangle((566, 1255, 742, 1400), 255)   # горшки, лейка
poly((588, 575), (1410, 180), (1436, 240), (590, 627)); poly((1400, 95), (1465, 95), (1737, 632), (1702, 660), (1424, 232))   # конёк, дальний скат
for x, y in ((715, 550), (858, 483), (1000, 415), (1145, 345), (1287, 278)): poly((x - 2, y + 26), (x - 2, y - 2), (x + 24, y - 7), (x + 278, y + 398), (x + 262, y + 420), (x + 250, y + 420))
poly((845, 1014), (1690, 610), (1706, 660), (855, 1062)); f.rectangle((1667, 640, 1712, 985), 255); poly((848, 1337), (1690, 943), (1712, 985), (848, 1402))
for x, y in ((966, 1310), (1110, 1240), (1251, 1172), (1394, 1105), (1537, 1036)): f.rectangle((x, y - 330, x + 27, y), 255)
bk = inside & ~glass & (A > 60) & (np.asarray(F) == 0)
to = lambda q: Image.fromarray(q.round().clip(0, 255).astype(np.uint8))
b = a.copy(); b[~bk] = 0; back = to(b)
a[bk] = (205, 234, 242, 34); house = to(a)   # где стояла задняя балка — в переднем слое просто стекло
Q, S, V = np.array([1173, 712.]), np.array([534, 267.]), np.array([-880, 415.])   # дальний угол, короткая сторона (вправо-вниз), длинная (влево-вниз)
P = lambda u, v: Q + u * S + v * V
def floor():
    d = Image.open(D + '/g_dirt.webp').convert('RGB'); o = Image.new('RGB', house.size)
    for x in range(0, 2000, d.width):
        for y in range(0, 1500, d.height): o.paste(d, (x, y))
    m = Image.new('L', house.size); ImageDraw.Draw(m).polygon([tuple(P(*q)) for q in ((.02, .02), (.98, .02), (.98, .98), (.02, .98))], fill=255)
    o.putalpha(m); return o
soil = Image.open(D + '/f_soil.webp').convert('RGBA').crop((0, 0, 400, 210))
def bed(im, u, v, du, dv):   # квадрат земли с поля — в клетку грядки
    p, s, t = P(u, v), du * S, dv * V   # верх, вправо, влево
    M = np.array([[s[0], t[0]], [s[1], t[1]]]) @ np.linalg.inv(np.array([[198, -198], [99, 99.]]))
    I = np.linalg.inv(M); o = np.array([200, 3]) - I @ p
    im.alpha_composite(soil.transform(im.size, Image.AFFINE, (I[0, 0], I[0, 1], o[0], I[1, 0], I[1, 1], o[1]), Image.BICUBIC))
def plant(im, crop, stage, u, v, k):
    f = Image.open(f'{D}/f_{crop}.webp').convert('RGBA').crop((stage * 512, 0, stage * 512 + 512, 512)); n = round(512 * k)
    c = P(u, v); im.alpha_composite(f.resize((n, n), Image.LANCZOS), (round(c[0] - n / 2), round(c[1] - 385 * k)))
for n, C in ((1, ('tomato', 'strawberry')), (2, ('cucumber', 'lettuce'))):
    im = floor()
    for j in range(3):
        for i in range(2): bed(im, .06 + i * .45, .05 + j * .305, .43, .29)
    im.alpha_composite(back)
    for j in range(3):
        for i in range(2): plant(im, C[i], 3, .275 + i * .45, .195 + j * .305, 1.6)
    im.alpha_composite(house)
    im.crop((230, 90, 1930, 1410)).convert('RGBa').resize((1020, 792), Image.LANCZOS).convert('RGBA').save(f'{D}/greenhouse{n}.webp', quality=88, method=6)
if os.environ.get('DBG'):
    for n, q in (('b', back), ('f', house)): o = Image.new('RGBA', q.size, '#d06030'); o.alpha_composite(q); o.resize((1000, 750)).save(f'{D}/../../tests/out/gh_{n}.png')
