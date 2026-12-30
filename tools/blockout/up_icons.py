# Иконки улучшений и меню → tools/blockout/ui_<имя>.webp (144×144); что каким значком в игре — uiicons.js.
# Листы пользователя docs/sprites/icons_*.webp (порядок клеток = порядок в промпте ic_*), здания — утверждённые картинки с карты, перед ними крупно товар или зверь.
from PIL import Image
import numpy as np, os, glob
S, G, O, Z = 'docs/sprites/', 'tools/blockout/gm_', 'tools/blockout/ui_', 144
SHEETS = dict(
    actions=(4, 'oven dome fridge gift rod harvest seeds up mail gear_hammer can coin notebook calendar purse cup'),
    beasts=(3, 'hen rooster nest cow pig sheep cow_grass pig_truffle yard'),
    helpers=(2, 'helper helper2 team sow'),
    menu=(4, 'menu gear battery film loupe news help save door restart lock star truck tent sun moon'),
    workshops=(3, 'clover milker tank kettle vats churn bin stones press'),
    weather=(4, 'w1 wind w3 w4 w5 w6 heat w8 w9 w10 snowman w12 w13 w14 w15 moonstar'),   # выбор пользователя: 2, 7, 11, 16
    weather2=(4, 'w1 windsnow w3 w4 w5 w6 w7 w8 w9 w10 w11 w12 w13 w14 w15 w16'),   # зимний ветер — со снежинками
    people=(4, 'x9 x1 x10 x11 postbox0 x2 x3 x4 x5 again spring autumn medal1 medal2 medal3 x6'),   # x — не взяты: реалистичный человек и эмодзи, вместо них — лист fix
    supply=(4, 'x12 feedcow feedpig fertbed ferttree barrel fire x13 x14 x7 x8 x15 cloud codeout codein unknown'),   # x7, x8 — тележка с хлебом и золотое яйцо, вместо них — лист fix
    fix=(4, 'buyer happy calm angry resting wreath basket find chart postbox boot queue dayoff feedhen box clock'),   # белый — нейтральный, люди — наши
    farm=(4, 'beds fert axe scarecrow tree blossom rain snow horn crate trays sign bench tulips fairstall breadbasket'))
SKIP = {'seeds', 'can', 'helper2', 'gear_hammer', 'oven'} | {f'w{i}' for i in range(1, 17)} | {f'x{i}' for i in range(1, 16)}   # пока негде показать
BLD = dict(b_house=('house2', 0), b_mill=('mill', 0), b_feedmill=('feedmill', 0), b_store=('store', 0), b_station=('station', 0), b_greenhouse=('greenhouse', 'tomato'),
    b_bakery=('bakery', 'bread'), b_dhouse=('dairy', 'milk'), b_kitchen=('kitchen', 'soup'), b_weave=('weave', 'yarn'), b_press=('press', 'jamCherry'), b_floral=('floral', 'bqMix'), b_winery=('winery', 'grape'),
    b_butcher=('barn_butcher', 'beef'), b_season=('season_stand_clean', 'icecream'), b_hive=('hives_red', 'honey'), b_tractor=('tractor', 0), b_stall=('stall_7', 0),
    b_coop=('coop', '@hen'), b_barn=('barn', '@cow'), b_sty=('sty', '@pig'), b_fold=('fold', '@sheep'))
def box(i): return i.crop(i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
def scale(i, k): return i.convert('RGBa').resize((round(i.width * k), round(i.height * k)), Image.LANCZOS).convert('RGBA')
CUT = {}
for f, (n, names) in SHEETS.items():
    im = Image.open(f'{S}icons_{f}.webp').convert('RGBA'); c = im.width / n
    for k, m in enumerate(names.split()): CUT[m] = box(im.crop((round(k % n * c), round(k // n * c), round((k % n + 1) * c), round((k // n + 1) * c))))
def bld(n):
    i = Image.open(f'{S}{n}.webp').convert('RGBA')
    if n == 'hives_red': i = i.crop((0, 0, i.width // 4, i.height))   # первый улей из четырёх
    q = np.array(i).astype(int); q[..., 3][(q[..., 3] < 150) & (abs(q[..., :3] - (39, 47, 72)).max(-1) < 45)] = 0   # без тени на земле
    i = box(Image.fromarray(q.astype('uint8'))); return scale(i, 400 / max(i.size))
def icon(b, h):
    b = bld(b)
    if not h: return b
    h = CUT[h[1:]] if h[0] == '@' else box(Image.open(f'{G}{h}.webp').convert('RGBA')); h = scale(h, 280 / max(h.size))
    W = Image.new('RGBA', (440, 440)); W.paste(b, (440 - b.width, 400 - b.height), b); W.alpha_composite(h, (0, 440 - h.height)); return box(W)
def pile(*parts):   # (картинка, размер, x, низ): дальние — первыми
    W = Image.new('RGBA', (460, 460))
    for i, m, x, y in parts: i = scale(i, m / max(i.size)); W.alpha_composite(i, (x, y - i.height))
    return box(W)
def good(n): return box(Image.open(f'{G}{n}.webp').convert('RGBA'))
def save(i, n):
    z = scale(i, (Z - 4) / max(i.size)); o = Image.new('RGBA', (Z, Z)); o.alpha_composite(z, ((Z - z.width) // 2, (Z - z.height) // 2)); o.save(f'{O}{n}.webp', quality=86, method=6)
if __name__ == '__main__':
    for f in glob.glob(O + '*.webp'): os.remove(f)
    for n, i in CUT.items(): n in SKIP or save(i, n)
    for n, v in BLD.items(): save(icon(*v), n)
    save(pile((bld('cheese'), 400, 60, 400), (good('cheese'), 270, 0, 450)), 'b_cheese')   # сыроварня до перестройки в Молочный дом
    save(pile((good('jamStraw'), 270, 185, 300), (good('bread'), 290, 0, 400), (good('cheese'), 260, 200, 430)), 'works')   # кнопка «Цеха»: что в них делают
