# схема плодовых деревьев для Gemini: python3 tools/trees_ref.py → docs/sprite-guides/guide_trees.png (густые силуэты, размер плодов, место тени)
import os, sys
from PIL import Image, ImageDraw, ImageFilter
S = 2; G = os.path.dirname(os.path.abspath(__file__)) + '/../docs/sprite-guides/'
# комья кроны (dx, dy от корней, r), от дальних к ближним; плоды (dx, dy); размер и цвет плода
T = {
 'apple': dict(at=(420, 850), trunk=(70, 210), crown=[(0, -560, 190), (-190, -470, 175), (190, -470, 175), (-270, -320, 150), (270, -320, 150), (-110, -300, 170), (110, -300, 170), (0, -420, 200)], fruit=[(-40, -650), (-200, -540), (130, -560), (-300, -390), (-110, -430), (60, -400), (270, -430), (-210, -260), (-20, -240), (170, -250), (330, -280)], r=52, c='#d8322c'),
 'cherry': dict(at=(1400, 850), trunk=(52, 220), crown=[(30, -640, 150), (-80, -590, 130), (190, -450, 160), (-190, -420, 170), (0, -450, 190), (-120, -290, 140), (130, -290, 150)], fruit=[(20, -680), (-120, -570), (140, -560), (-250, -430), (-60, -430), (120, -400), (270, -420), (-160, -260), (20, -270), (190, -250)], r=40, c='#a3122e', pair=1),
 'pear': dict(at=(420, 1850), trunk=(60, 190), crown=[(0, -760, 100), (0, -650, 150), (-90, -520, 160), (90, -520, 160), (-150, -350, 160), (150, -350, 160), (0, -400, 190), (0, -270, 140)], fruit=[(0, -740), (-80, -600), (90, -610), (-180, -450), (10, -480), (190, -450), (-220, -290), (-70, -310), (90, -300), (230, -290)], r=46, c='#d9cf3a', pear=1),
 'peach': dict(at=(1400, 1850), trunk=(76, 150), crown=[(-150, -400, 150), (150, -420, 160), (0, -370, 150), (-310, -290, 150), (310, -290, 150), (-160, -240, 150), (160, -240, 150), (0, -250, 160)], fruit=[(-160, -470), (140, -500), (-10, -410), (-330, -350), (-150, -310), (150, -330), (330, -360), (-250, -200), (-20, -230), (120, -190), (270, -210)], r=52, c='#f58b52'),
}
def tree(k, W=2000, H=2000, at=None):
    t = T[k]; bx, by = at or t['at']; im = Image.new('RGBA', (W * S, H * S)); p = lambda *a: [v * S for v in a]
    w = max(x + r for x, y, r in t['crown'])
    sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).ellipse(p(bx - .2 * w, by - .3 * w, bx + 1.12 * w, by + .24 * w), fill=(70, 84, 104, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9 * S)))
    d = ImageDraw.Draw(im); tw, th = t['trunk']
    d.polygon(p(bx - tw * 1.5, by + 8, bx - tw, by - 60, bx - tw * .9, by - th - 60, bx + tw * .9, by - th - 60, bx + tw, by - 60, bx + tw * 1.5, by + 8, bx, by + 26), fill='#8a6547', outline='#4f3725', width=5 * S)
    for g, c in ((7, '#24522c'), (0, None)):
        for x, y, r in t['crown']:
            if c: d.ellipse(p(bx + x - r - g, by + y - r * .92 - g, bx + x + r + g, by + y + r * .92 + g), fill=c)
            else:
                d.ellipse(p(bx + x - r, by + y - r * .92, bx + x + r, by + y + r * .92), fill='#2f7a37'); d.ellipse(p(bx + x - r * .97, by + y - r * .92, bx + x + r * .7, by + y + r * .5), fill='#55a83f'); d.ellipse(p(bx + x - r * .8, by + y - r * .85, bx + x + r * .3, by + y + r * .05), fill='#86c94c')
    r = t['r']
    for x, y in t['fruit']:
        for q in ((-.62, .62) if t.get('pair') else (0,)):
            X, Y = bx + x + q * r * 1.5, by + y
            if t.get('pear'): d.ellipse(p(X - r * .62, Y - r * 1.5, X + r * .62, Y), fill=t['c'], outline='#4a3a14', width=4 * S)
            d.ellipse(p(X - r, Y - r, X + r, Y + r), fill=t['c'], outline='#4a1a14' if not t.get('pear') else '#4a3a14', width=4 * S)
            if t.get('pear'): d.ellipse(p(X - r * .55, Y - r * 1.35, X + r * .55, Y + r * .2), fill=t['c'])
            d.ellipse(p(X - r * .55, Y - r * .6, X - r * .1, Y - r * .15), fill='#ffffffaa')
    return im.resize((W, H), Image.LANCZOS)
if __name__ == '__main__':
    o = Image.new('RGBA', (2000, 2000), 'white')
    for k, x, y in (('apple', 60, 40), ('cherry', 1040, 40), ('pear', 60, 1010), ('peach', 1040, 1010)):   # каждое дерево — в своей четверти
        t = tree(k, 1200, 1100, (480, 960)).resize((1032, 946), Image.LANCZOS); o.alpha_composite(t, (x - 20, y))
    o.convert('RGB').save(G + 'guide_trees.png', optimize=True)
