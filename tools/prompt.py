# полный промпт для Gemini: python3 tools/prompt.py <задача>   (docs/prompts/tasks/<задача>.md)
# В задаче — только сам предмет. Шапка: kind: building|object|ground|scene|character|icons; canvas: 16:9; variants: yes; sign: yes; guide: файл | описание; extra: файл | описание. Всё общее берётся из BASE.md.
import os, re, sys
P = os.path.dirname(os.path.abspath(__file__)) + '/../docs/'
B = dict(re.findall(r'^## (\S+)\n(.*?)(?=\n## |\Z)', open(P + 'prompts/BASE.md').read(), re.S | re.M)); B = {k: v.strip() for k, v in B.items()}
head, body = open(f'{P}prompts/tasks/{sys.argv[1]}.md').read().split('\n---\n', 1)
h = {'guide': [], 'extra': []}
for l in head.splitlines():
    k, v = [q.strip() for q in l.split(':', 1)]
    if k in ('guide', 'extra'): h[k].append([q.strip() for q in v.split('|', 1)])
    else: h[k] = v
if h['kind'] == 'keep':   # повтор одобренного рисунка линия в линию: только свои картинки (guide), без референсов — они тянут перерисовку
    for n, _ in h['guide']:
        if not any(os.path.exists(P + d + n) for d in ('sprite-guides/', 'sprites/')): sys.exit('нет файла ' + n)
    t, r = body.strip().split('\n\n', 1); n = len(h['guide'])
    print('ХОЛСТ', h['canvas'], '| ФАЙЛЫ ПО ПОРЯДКУ:', ', '.join(q for q, _ in h['guide']), '\n\n' + t + f'\n\nI attach {n} picture{"s" if n > 1 else ""}:\n' + '\n'.join(f'{i}) {q[1]}' for i, q in enumerate(h['guide'], 1)) + '\n\n' + r); sys.exit()
if h['kind'] == 'raw' and not ('Hay Day' in body and 'Warcraft 3' in body): sys.exit('В промпте должны быть ОБА референса: Hay Day и Warcraft 3')
if h['kind'] == 'raw': print('ХОЛСТ', h['canvas'], '\n\n' + body.strip()); sys.exit()   # правка готовой картинки: общие блоки не нужны
if h['kind'] == 'shadow':   # только тень к готовой картинке: шапка picture: файл | что это; scheme: файл со схемой тени. Тело — чем предмет касается земли
    f = [h['picture'].split('|')[0].strip(), h['scheme'], 'barn.png', 'ref_hayday.jpg', 'ref_wc3.jpg']
    for n in f:   # .png для Gemini делается из полного .webp в docs/sprites
        if not any(os.path.exists(P + d + m) for m in (n, n.replace('.png', '.webp')) for d in ('sprite-guides/', 'sprites/')): sys.exit('нет файла ' + n)
    print('ХОЛСТ', h['canvas'], '| ФАЙЛЫ ПО ПОРЯДКУ:', ', '.join(f), '\n\n' + B['shadow-only'].replace('{PICTURE}', h['picture'].split('|')[1].strip()).replace('{PARTS}', body.strip()) + f' Picture format {h["canvas"]}.'); sys.exit()
scene = h['kind'] == 'scene'   # дорисовать пустое место на куске карты (guide — снимок карты, место залито серым): своё солнце, ответ — вся картинка без прозрачности
CH = h['kind'] == 'character'   # персонаж: игра отражает и перекрашивает его — свет спереди-сверху, без тени на земле и без sun.png
IC = h['kind'] == 'icons'   # лист иконок 4×4 для интерфейса: образец — готовые иконки товаров, без камеры, sun.png и тени на земле
if h['kind'] not in ('building', 'object', 'ground', 'scene', 'character', 'icons'): sys.exit('kind: building | object | ground | scene | character | icons')
bad = re.findall(r'\b(?:warm|golden|dusty|cream|straw|beige|sun-faded|cosy|medieval|storybook)\b', body, re.I)
if bad: sys.exit('Слова, которые уводят в жёлтый фильтр или средневековье, убрать: ' + ', '.join(bad))
own = re.findall(r'\b(?:shadows?|' + ('' if IC else 'sun|') + r'sunlight|daylight|white balance|saturated|the light|light comes)\b', body, re.I)
if own: sys.exit('Солнце, тень и цвет заданы раз и навсегда в BASE.md, из задачи убрать: ' + ', '.join(own))
f = [p for p in h['guide']] + [[n, None] for n in (('icons_actions.webp',) if IC else ()) + ('ref_hayday.jpg', 'ref_wc3.jpg') + (() if IC else ('style_buildings.png',)) + (() if h['kind'] in ('ground', 'scene', 'character', 'icons') else ('sun.png',))] + h['extra']
for n, _ in f:
    if not any(os.path.exists(P + d + n) for d in ('sprite-guides/', 'sprites/')): sys.exit('нет файла ' + n)
r = iter(B['refs-icons' if IC else 'refs'].splitlines()); L = [(f'{os.path.basename(n)} - {t}' if t else next(r)) for n, t in f]
o = [body.split('\n\n', 1)[0].strip(), f'I attach {len(f)} pictures:\n' + '\n'.join(f'{i}) {t}' for i, t in enumerate(L, 1)), body.split('\n\n', 1)[1].strip(), B['camera-character' if CH else 'camera']] + ([] if h['kind'] == 'ground' else [B['sun-scene' if scene else 'sun-character' if CH else 'sun']]) + [B['color-character' if CH else 'color']]
o += [B[k + '-character' if CH and k == 'variants' else k] for k in ('sign', 'variants') if h.get(k) == 'yes'] + [B['style'], B['out-' + h['kind']] + f' Picture format {h["canvas"]}.']
if IC: g = h.get('grid', '4'); o = o[:3] + [B[k].replace('{N}', g).replace('{COUNT}', {'3': 'nine', '4': 'sixteen'}[g]) for k in ('icons', 'color', 'out-icons')]   # grid: 3 — лист 3×3
print('ХОЛСТ', h['canvas'], '| ФАЙЛЫ ПО ПОРЯДКУ:', ', '.join(n for n, _ in f), '\n\n' + '\n\n'.join(o))
