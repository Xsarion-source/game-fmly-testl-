// node tools/blockout/build.js → dist/blockout.html (копия игры в одном состоянии; здания — блоки по docs/map/layout.js)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), GAME = process.argv[2] === 'game';   // game — сама игра: index.html и a/ в корне репозитория (сайт) и dist/game; без слова — болванка для проверок (dist/blockout.html)
let s = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
const L = require(path.join(root, 'docs/map/layout_x2.js'));   // карта ×2 (клетка вдвое крупнее); прежняя — layout.js
// расстановка пользователя: docs/map/user.json — то, что выдаёт кнопка «Копировать» в редакторе карты (зоны, блоки, дорожки)
const UP = path.join(root, 'docs/map/user_x2.json');
if (fs.existsSync(UP)) {
  const U = JSON.parse(fs.readFileSync(UP, 'utf8')), byN = new Map(L.items.map(i => [i.n, i]));
  L.items = U.items.map(u => { const b = byN.get(u.n) || {}; return { ...b, ...u, fin: u.r, r: undefined }; });
  const zN = new Map(L.zones.map(z => [z.n, z])); L.zones = U.zones.map(u => ({ ...(zN.get(u.n) || {}), n: u.n, fin: u.r }));
  L.pa = U.pathsAdded || []; L.pd = U.pathsErased || [];
  const CP = path.join(root, 'docs/map/user_cells_x2.json'); if (fs.existsSync(CP)) L.cells = JSON.parse(fs.readFileSync(CP, 'utf8'));   // дорожки как в редакторе (tools/blockout/paths.js)
  console.log('расстановка из user.json:', L.items.length, 'блоков,', L.pa.length, '+/', L.pd.length, '− клеток дорожек');
}
// картинки зданий: имя блока → спрайт (пока курятник 2×1, растянутый до размера блока). Якорь — нижний угол основания (400,685 из 655×693), длинная сторона 2 клетки = 375 px
const b64 = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');
// загон кур: пол (картинка 3:2) и секции забора. Углы ромба пола и опорные точки забора — в пикселях картинки 1000×1000
L.ground = { grass: b64('g_grass.webp'), dirt: b64('g_dirt.webp'), tufts: b64('g_tufts.webp'), ...Object.fromEntries(['grass_p', 'grass_a', 'grass_w', 'tufts_p', 'tufts_a', 'dirt_w', 'bank', 'water', 'bed', 'pano', 'slope_r', 'slope_r2', 'slope_l2', 'slope_l3', 'forest', 'fields', 'fall', 'fallmask'].map(k => [k, b64(`g_${k}.webp`)])), spring: b64('g_spring.webp'), bankR: JSON.parse(fs.readFileSync(path.join(__dirname, 'g_bank.json'))), springR: JSON.parse(fs.readFileSync(path.join(__dirname, 'g_spring.json'))) };   // земля картинкой (cut_ground.py)
L.fields = { soil: b64('f_soil.webp'), wheat: b64('f_wheat.webp'), carrot: b64('f_carrot.webp'), sunflower: b64('f_sunflower.webp'), corn: b64('f_corn.webp'), tomato: b64('f_tomato.webp'), potato: b64('f_potato.webp'), beet: b64('f_beet.webp'), lettuce: b64('f_lettuce.webp'), strawberry: b64('f_strawberry.webp'), cucumber: b64('f_cucumber.webp'), pumpkin: b64('f_pumpkin.webp') };   // поля картинкой (cut_fields.py)
L.penRing = { 'Пастбище (3-й ур., 9 коров)': { left: b64('past_left.webp'), right: b64('past_right.webp'), front: b64('past_front.webp'), K: { V: [516, 152], R: [1172, 477], L: [78, 368] },
  floor: b64('past_floor.webp'), FK: { V: [577, 155], R: [1310, 521], L: [90, 399] },   // луг (cut_feeders.py)
  feed: { imgs: [b64('past_feed0.webp'), b64('past_feed1.webp')], at: [8.3, 1.75], size: [1.7, .61], ax: 365 / 660, ay: 552 / 580, w: 660 * .17 }, water: { imgs: [b64('past_water.webp')], item: 'Корыто', size: [1.1, .61], ax: 251 / 480, ay: 455 / 580, w: 480 * .17 },
  steps: [{ w: 6, h: 3, feed: [5.5, 1.75], water: [1.5, 1.05] }, { w: 6, h: 4.5, feed: [5.5, 2], water: [1.5, 1.05] }, { w: 6, h: 6, feed: [5.5, 2.2], water: [1.5, 1.05] }, { w: 9, h: 6 }] } };   // steps — размеры загона по «Большому пастбищу» (3, 5, 7, 9 коров) и передние углы яслей и воды; ясли (пустые, полные) и вода: at — передний угол от угла загона в клетках движка (вода — в середине блока «Корыто» на схеме), ax/ay — он же в картинке, w — ширина на карте
// двор свиней (cut_sty.py): столбы у стены стоят перед свинарником (near); at — передний угол кормушки
const kk = (...p) => p.map(v => v * .625);
L.penRing['Загон свиней'] = { near: 1, left: b64('pig_left.webp'), right: b64('pig_right.webp'), front: b64('pig_front.webp'), K: { V: kk(830, 243), R: kk(1840, 746), L: kk(162, 573) }, floor: b64('pig_floor.webp'), FK: { V: [577.5, 154.7], R: [1309, 520], L: [91, 399] },
  feed: { imgs: [b64('pig_feed0.webp'), b64('pig_feed1.webp')], at: [3.6, 3.6], size: [3, 1], ax: 355 / 540, ay: 336 / 355, w: 540 * .284 } };
// загон овец (cut_fold.py): забор с тремя широкими досками; лужок с клевером, кормушка с сеном, корыто
L.penRing['Загон овец'] = { near: 1, left: b64('fold_left.webp'), right: b64('fold_right.webp'), front: b64('fold_front.webp'), K: { V: kk(828, 249), R: kk(1866, 748), L: kk(135, 585) }, floor: b64('fold_floor.webp'), FK: { V: kk(826, 221), R: kk(1870, 743), L: kk(128, 570) },
  feed: { imgs: [b64('fold_feed0.webp'), b64('fold_feed1.webp')], at: [7.7, 1.5], size: [1.7, .7], ax: 380 / 640, ay: 472 / 490, w: 640 * .17 }, water: { imgs: [b64('fold_water.webp')], at: [5.7, 4], size: [1.5, .5], ax: 313 / 460, ay: 263 / 290, w: 460 * .17 } };
// площадка у гаража (cut_garage.py): своя картинка на сезон, пока её нет — летняя
L.padArt = { 'Площадка у гаража': { imgs: Object.fromEntries(['', '_p', '_a', '_w'].filter(s => fs.existsSync(__dirname + '/pad' + s + '.webp')).map(s => [s.slice(1), b64('pad' + s + '.webp')])), K: { V: [234, 38], R: [820, 331], L: [44, 133] },
  park: { img: b64('tractor.webp'), at: [3.2, 1.05], ax: (1015 - 240) / 1540, ay: (1332 - 470) / 1170, w: 1540 * .103 } } };   // трактор стоит на площадке (клетки движка от её угла)
L.railArt = { n: 'Рельсы и поезд', img: b64('rails.webp'), T: 3.1385, K: { L: [76.36, 176.53], V: [283.07, 73.18], R: [489.78, 176.53] }, bridge: { imgs: [b64('rbridge.webp'), b64('rbridge_k.webp'), b64('rbridge_g.webp')], at: 29.3, c: [503.2, 271.8], cell: 110.25 } };   // кусок пути (cut_rails.py): углы первой клетки на картинке, T — длина повтора в клетках карты
L.bridgeArt = [{ c: [539.6, 309.2], cell: 112.36, w: .62, imgs: [b64('pbridge.webp'), b64('pbridge_k.webp'), b64('pbridge_g.webp')] }, { c: [521, 289.1], cell: 95.93, w: 1.05, imgs: [b64('dbridge.webp'), b64('dbridge_k.webp'), b64('dbridge_g.webp')] }];   // мосты дорожек и дороги (cut_bridges2.py): середина и клетка на картинке, w — половина ширины настила
L.padArt['Перрон (скамейки, фонари)'] = { imgs: { '': b64('platform.webp') }, K: (f => ({ V: f(627, 1045), R: f(1818, 1641), L: f(234, 1241) }))((x, y) => [(x - 170) * 1300 / 1820, (y - 880) * 1300 / 1820]) };
// плодовые деревья (cut_trees.py): по виду на ряд, сверху вниз; стадии роста: 0 — саженец, 1 — молодое, 2 — без плодов, 3 — зелёные плоды, 4 — спелое (посмотреть — ссылкой #tree0…4)
// деревья окружения: [вид, x, y] в клетках карты (точка корней) — docs/map/wild_x2.json, места как в игре (place_wild.js)
{ const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'trees.json'))); L.wildArt = Object.fromEntries(['oak', 'birch', 'spruce', 'maple'].map(k => [k, { ...T[k + 's'], img: b64(`t_${k}s.webp`), sh: b64(`t_${k}s_sh.webp`) }])); const WS = { p: ['oak', 'birch', 'maple'], a: ['oak', 'birch', 'maple'], w: ['oak', 'birch', 'spruce', 'maple'] };
  // сезоны: ключ «вид+сезон» (p — весна, a — осень, w — зима; лето без буквы), клёны осенью ещё в четырёх расцветках maplea1…a4; тень у всех летняя
  for (const n of [...Object.entries(WS).flatMap(([s, ks]) => ks.map(k => k + s)), 'maplea1', 'maplea2', 'maplea3', 'maplea4']) L.wildArt[n] = { ...T[n], img: b64(`t_${n}.webp`) }; L.wild = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/map/wild_x2.json'))).filter(t => !(t[3] && t[3].u));   // болванка — ферма, где куплено всё: деревья, которые убирают по ходу игры (u), не ставим

  for (const k of ['apple', 'pear', 'cherry', 'peach']) if (L.wild.some(t => t[0] === k)) L.wildArt[k] = { ...T[k + 4], img: b64(`t_${k}4.webp`), sh: b64(`t_${k}4_sh.webp`) }; }   // фруктовые, посаженные в редакторе поодиночке, — всегда спелые
{ const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'trees.json'))); L.treeArt = { 'Деревья: 5 столбцов × 4 ряда': ['peach', 'pear', 'cherry', 'apple'].map(k => Object.fromEntries([0, 1, 2, 3, 4].map(n => [n, { ...T[k + n], img: b64(`t_${k}${n}.webp`), sh: b64(`t_${k}${n}_sh.webp`) }]))) }; }
// ульи (cut_hives.py): mix — цвета по столбцам, в ряду все пять разные (0 жёлтый, 1 мятный, 2 голубой, 3 розовый, 4 красный)
{ const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'hives.json'))), H = [0, 1, 2, 3, 4].map(k => ({ ...T.hive, img: b64(`hive${k}.webp`) })); L.treeArt['Ульи: 2 столбца × 4'] = [[3, 1, 4, 2, 0], [4, 0, 2, 3, 1]].map((r, i) => ({ mix: r.map(k => H[k]), sh: i ? null : ['1', '2', '3', ''].map(n => ({ ...T.sh, sh: b64(`hive_sh${n}.webp`) })) })); }
L.flatArt = { 'Грязевая лужа': { img: b64('pig_puddle.webp'), w: 730 * .284 } };   // плоское на земле: картинка по центру блока
    // забор пастбища одной картинкой в два слоя (cut_pasture.py): V — дальний угол, R — правый, L — левый
L.penArt = { 'Загон кур (3-й ур.)': { st: 3, floor: b64('pen_floor.webp'), fence: b64('fence.webp'), post: b64('post.webp'), gate: b64('gate.webp'), corner: b64('corner.webp'), runA: b64('runA.webp'), runB: b64('runB.webp'), rK: { S: [58, 608], V: [334, 743], W: [930, 450] }, cK: { L: [83, 709], V: [502, 919], R: [920, 708] }, T: [406, 251], R: [973, 549], Lf: [26, 450], A: [106, 545], B: [950, 968] } };
const HS = [[980, 1797, .366], [1036, 1793, .366], [1058, 1785, .366]];   // нижний угол основания дома в картинках стадий (из 2000×2000)
L.sprites = { 'Вокзал': { img: b64('station.webp'), ax: 930 / 1645, ay: 1569 / 1580, span: 855 / 1645, ratio: 1580 / 1645, clocks: [[655 / 1645, 452 / 1580, .5], [829 / 1645, 452 / 1580, -.5]], clockR: 50 / 1645 }, 'Дом': { stages: HS.map(([x, y, sp], i) => ({ img: b64('house' + i + '.webp'), ax: x / 2000, ay: y / 2000, span: sp })), span: .381, ratio: 1 }, 'Курятник': { img: b64('coop.webp'), ax: 1216 / 2000, ay: 1983 / 2000, span: 1056 / 2000, ratio: 1 }, 'Коровник': { key: 'barn', stages: ['barn', 'barn_butcher'].map(n => ({ img: b64(n + '.webp'), ax: 1080 / 2000, ay: 1548 / 1600 })), span: 863 / 2000, ratio: .8 }, 'Пресс (соки)': { img: b64('press.webp'), ax: 1082 / 2000, ay: 1403 / 1500, span: 673 / 2000, ratio: .75 }, 'Букеты': { img: b64('floral.webp'), ax: 892 / 2000, ay: 1470 / 1550, span: 530 / 2000, ratio: .775 }, 'Кухня': { img: b64('kitchen.webp'), ax: 1001 / 2000, ay: 1460 / 1520, span: 644 / 2000, ratio: .76 }, 'Ткацкая': { img: b64('weave.webp'), ax: 1128 / 2000, ay: 1503 / 1580, span: 764 / 2000, ratio: .79 }, 'Винодельня': { img: b64('winery.webp'), ax: 1102 / 2000, ay: 1290 / 1340, span: 766 / 2000, ratio: .67 }, 'Свинарник': { img: b64('sty.webp'), ax: 1089 / 2000, ay: 1413 / 1440, span: 916 / 2000, ratio: .72 }, 'Гараж': { img: b64('garage.webp'), ax: 998 / 2000, ay: 1448 / 1480, span: 802 / 2000, ratio: .74 }, 'Овчарня': { img: b64('fold.webp'), ax: 1079 / 2000, ay: 1428 / 1460, span: 919 / 2000, ratio: .73 }, 'Склад': { img: b64('store.webp'), ax: 1165 / 2000, ay: 1482 / 1650, span: 939 / 2000, ratio: .825 }, 'Кормоцех': { img: b64('feedmill.webp'), ax: 950 / 2000, ay: 1630 / 1700, span: 750 / 2000, ratio: .85 }, 'Молочный дом': { key: 'dairy', stages: [{ img: b64('cheese.webp'), ax: 844 / 1700, ay: 1610 / 1700, span: 709 / 1700 * 4 / 3, ratio: 1 }, { img: b64('dairy.webp'), ax: 977 / 1820, ay: 1752 / 1720, span: 926 / 1820 / 1.15, ratio: 1720 / 1820 }] }, 'Теплица 1': { gh: 0, img: b64('greenhouse_f.webp'), b3: b64('greenhouse_b3.webp'), b6: b64('greenhouse_b6.webp'), ax: 597 / 1700, ay: 1305 / 1320, span: 534 / 1700, ratio: 1320 / 1700 }, 'Теплица 2': { gh: 1, img: b64('greenhouse_f.webp'), b3: b64('greenhouse_b3.webp'), b6: b64('greenhouse_b6.webp'), ax: 597 / 1700, ay: 1305 / 1320, span: 534 / 1700, ratio: 1320 / 1700 }, 'Мельница': { img: b64('mill.webp'), ax: 425 / 900, ay: 975 / 950, span: 345 / 900, ratio: 950 / 900 } };   // мельница: cut_mill.py, крылья пока на картинке
// трубы, из которых идёт дым, пока цех работает: [доля ширины, доля высоты картинки] — отверстие трубы; у дома — по стадиям (печёт пекарня)
L.smoke = { 'Кухня': [861 / 1200, 98 / 912], 'Ткацкая': [519 / 1200, 40 / 948], 'Пресс (соки)': [549 / 1200, 40 / 900], 'Молочный дом': [[417 / 800, 28 / 800], [521 / 910, 72 / 860]], 'Дом': [null, [848 / 1600, 645 / 1600], [1047 / 1600, 291 / 1600]] };
// предметы на клетку (cut_props.py): имя блока → картинка или картинки уровней
const PROP = f => ({ img: b64('p_' + f + '.webp') });
L.props = { 'Почтовый ящик': { key: 'mail', stages: [PROP('mail1'), PROP('mail2')] }, 'Будка': PROP('kennel'), 'Колодец': PROP('well'), 'Клумба у дома': PROP('bed'), 'Качели': PROP('swing'), 'Клумба с гирляндой': { ...PROP('flowerbed'), off: [.1, .75] }, 'Бак удобрений': { key: 'fert', off: [.55, .8], stages: [1, 2, 3, 4, 5].map(i => PROP('fert' + i)) } };
L.props['Тюки'] = { ...PROP('bales'), win: fs.existsSync(__dirname + '/p_bales_w.webp') ? PROP('bales_w') : null };   // тюки у гаража, зимой — в снегу
// ворота и арки (cut_gates.py): at — середина между столбами в клетках движка, стадия — #gate1…5 (по умолчанию последняя); text — строки на доске: [текст, доля высоты букв, сдвиг]
{ const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'gates.json'))), g = n => ({ ...G[n], ...PROP(n) });
  L.gateArt = { 'арка фермы': { key: 'gate', at: [-8, 30.45], stages: [1, 2, 3, 4, 5].map(i => g('gate' + i)), text: [['ФЕРМА', 1, 0]], ink: '#a8392c' }, 'арка ярмарки': { at: [-13, 46.6], stages: [g('fairgate')], text: [['ЯРМАРКА', 1, 0]], ink: '#a8281f' } }; }   // награда «Флажки над тропинкой» (p_flags.webp, в gates.json — flags) пока спрятана по просьбе пользователя 26.12: вернуть — запись { at: [x, y], stages: [g('flags')] } и блок карты с тем же именем
// у дороги (cut_road.py): реклама — 4 стадии (#ads1…4), доска почёта, две скамейки с фонарём (в игре скамеек до пяти — по уровню); solid — сквозь не пройти
{ const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'road.json'))), g = n => ({ ...G[n], ...PROP(n) }), bench = g('bench'), W = { solid: 1, e: .18 };
  Object.assign(L.gateArt, { 'Рекламный щит': { ...W, key: 'ads', at: [43, 30.9], stages: [1, 2, 3, 4].map(i => g('ads' + i)), text: [['ФЕРМА', 1, 0]], ink: '#a8392c' }, 'Доска почёта': { ...W, at: [29, 30.9], stages: [g('honor')], text: [['ДОСТИЖЕНИЯ', 1, 0]], ink: '#f3e3b0' },
    'Скамейка 1': { ...W, e: 0, at: [9.1, 31.4], stages: [bench] }, 'Скамейка 2': { ...W, e: 0, at: [13.6, 31.4], stages: [bench] }, 'Фонарь': { ...W, e: 0, at: [11.3, 30.9], stages: [g('lamp')] } });
}
// берег (cut_shore.py): мостки — короткие и длинные (#pier1, #pier2), лодка; box — занятое место в клетках движка, deck — по каким крупным клеткам ходят (x от, x до, y), lift — высота настила
{ const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'shore.json'))), g = (n, at, box) => ({ ...G[n], ...PROP(n), at, box });
  Object.assign(L.gateArt, { 'Мостки': { key: 'pier', e: 0, stages: [{ ...g('pier1', [50.4, 72.2], [40, 70, 51, 72]), deck: [20, 23, 35] }, { ...g('pier2', [54.4, 72.2], [40, 70, 55, 72]), deck: [20, 25, 35] }], lift: 46 }, 'Лодка': { e: 0, stages: [{ ...g('boat', [45.6, 75], [45.6, 73, 50.6, 75]), film: b64('p_boat_film.webp') }] } }); }
// коптильня и гостевой домик (cut_smoke.py), котёл перед коптильней: #pot1 — вода, не горит, #pot2 — огонь (по умолчанию); стоит на клетке дорожки
{ const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'smoke.json'))), pot = n => ({ ...G[n], ...PROP(n), box: [24, 58, 26, 60] }), H3 = (n, w, h) => ({ ...PROP(n), ax: G[n].a[0] / w, ay: G[n].a[1] / h, span: 192 / G[n].s / w, ratio: h / w });   // H3 — дом в три клетки по фасаду; w, h — размер картинки
  L.sprites['Коптильня'] = H3('smokehouse', 1031, 874); L.sprites['Гостевой домик'] = H3('guesthouse', 1236, 1101);
  L.gateArt['Котёл'] = { key: 'pot', e: 0, z: 85.99, at: [25, 59], stages: [pot('pot1'), pot('pot2')] }; }
// места ворот, щитов, скамеек, мостков, лодки и котла — с карты: HOME — левый верхний угол блока на карте, при котором верны числа выше; блок сдвинули в редакторе — картинка сдвигается вместе с ним
{ const HOME = { 'арка фермы': [-5.5, 15], 'арка ярмарки': [-7.5, 23], 'Рекламный щит': [20, 15], 'Доска почёта': [13, 15], 'Скамейка 1': [3.95, 15.4], 'Скамейка 2': [6.2, 15.4], 'Фонарь': [5.4, 15.2], 'Мостки': [20.5, 35], 'Лодка': [22.8, 36.5], 'Котёл': [12, 29] };
  for (const [n, h] of Object.entries(HOME)) { const i = L.items.find(i => i.n === n), A = L.gateArt[n]; if (!i) continue; const dx = i.fin[0] - h[0], dy = i.fin[1] - h[1]; if (!dx && !dy) continue;
    const mv = o => ({ ...o, ...(o.at && { at: [o.at[0] + dx * 2, o.at[1] + dy * 2] }), ...(o.box && { box: o.box.map((v, k) => v + (k % 2 ? dy : dx) * 2) }), ...(o.deck && { deck: [o.deck[0] + dx, o.deck[1] + dx, o.deck[2] + dy] }) });
    L.gateArt[n] = { ...mv(A), ...(A.z && { z: A.z + (dx + dy) * 2 }), stages: A.stages.map(mv) }; }
  // доску почёта в редакторе повернули вдоль дорожки (блок 1×3) — картинка лицом вправо
  const i = L.items.find(i => i.n === 'Доска почёта'), [x0, y0, x1, y1] = i.fin; if (y1 - y0 > x1 - x0) Object.assign(L.gateArt[i.n], { at: [x0 + x1 - .1, y0 + y1], stages: [{ ...JSON.parse(fs.readFileSync(path.join(__dirname, 'road.json'))).honor_r, ...PROP('honor_r') }] }); }
// фермер (tools/hero): лист 8 сторон × 12 фаз шага и стойка
L.man = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'man.json')))).map(([k, v]) => [k, { ...v, ...PROP('man_' + k) }]));
L.bag = PROP('bag');   // мешочек с семенами в руке помощника; у фермера он уже в кадрах
L.face = Object.fromEntries(['boy', 'girl'].map(k => [k, { head: b64(`p_face_${k}.webp`), full: b64(`p_body_${k}.webp`) }]));   // портреты для окон (cut_face.py)
// лавка (cut_stall.py): 6 стадий в общих координатах 1000×1000, полки — углы «передний левый, передний правый, задний правый» верхней и нижней полки; лотки, товар, продавца и надпись ставит inject.js
L.stall = { n: 'Лавка', stages: [1, 2, 3, 4, 5, 6].map(i => ({ img: b64('s_stall' + i + '.webp'), sh: b64('s_stall' + i + '_sh.webp') })), tray: b64('s_tray.webp'), K: .31, base: [480, 928], sh: [[178.5, 602, 541, 781, 605.5, 746.5], [117.5, 677, 480, 857.5, 543.5, 825]],
  sign: [[416, 358, 58], [408, 302, 44], [514, 226, 44], [514, 222, 44], [514, 222, 44], [514, 222, 44]] };
// сезонная лавка: координаты листа 2000, полка — «передний левый, передний правый, задний правый»; n0…n1 — часть полки между столбами
const SHOWN = fs.readFileSync(__dirname + '/inject.js', 'utf8').match(/const SELLX = .*|const SGOODS.*/g).join() + "'blini','carrotcake','icecream','shake','pumpkinpie','caramelapple','ginger','xmascake'";   // вшиваем только показанные товары
L.season = { n: 'Сезонная лавка', img: b64('s_season.webp'), shade: b64('s_season_sh.webp'), K: .095, base: [1174, 1873], sh: [388, 1179, 1167, 1569, 1361, 1466], n0: .11, n1: .915, post: [[1110, 1080], [1273, 1080], [1273, 1498], [1234, 1517], [1194, 1499], [1194, 1280], [1110, 1280]], man: [985, 1660], sign: [1004, 345, 256], goods: Object.fromEntries(fs.readdirSync(__dirname).filter(f => /^gs_.*webp$/.test(f) && (SHOWN.includes(`'${f.slice(3, -5)}'`))).map(f => f.slice(3, -5)).map(g => [g, b64('gs_' + g + '.webp')])) };
// дорога, река, озеро и мосты — блоки карты (t r/w/k): берём их размеры из блоков (в т.ч. из вашей правки) и убираем из списка зданий
{ const W = L.items.filter(i => 'rwk'.includes(i.t)), rd = W.find(i => i.t === 'r'), rv = W.find(i => i.t === 'w' && i.shape !== 'e'), lk = W.find(i => i.shape === 'e');
  if (rd) L.road = rd.fin; if (rv) L.river = rv.fin; if (lk) L.lake = { x: (lk.fin[0] + lk.fin[2]) / 2, y: (lk.fin[1] + lk.fin[3]) / 2, rx: (lk.fin[2] - lk.fin[0]) / 2, ry: (lk.fin[3] - lk.fin[1]) / 2 };
  L.fall = { c: 30.2, y: -41.2, k: .6, at: [966, 1447], org: [212, 404], w: [840, 660, 390, 850], line: [860, 1402, 1072, 1490], img: b64('rocksfall.webp') };   // водопад: где падает (клетки карты), масштаб, середина подножия струи, угол вырезки, рамка воды и линия подножия — в точках исходной картинки (cut_rocks.py)
  L.forest = { k: .7 / .72, r: JSON.parse(fs.readFileSync(path.join(__dirname, 'forest.json'))) };   // лес у края (cut_forest.py)
  L.tunnel = { k: 1.3, u: -2430.4, v: -2524.4, img: b64('g_tunnel.webp') };   // гора с тоннелем (cut_tunnel.py): левый верхний угол в точках мира
  L.rockset = { k: .7 / .85, img: b64('rockset8.webp'), r: JSON.parse(fs.readFileSync(path.join(__dirname, 'rockset.json'))) };   // 12 групп скал для стены (cut_rockset.py): рамка на листе, середина и низ подножия; 0–5 встают где угодно, 6–11 — наискосок
  L.bend = [[-41.2, 30.2, 1.7], [-38.4, 30.2, 1.95], [-34.5, 30.15, 2.15], [-27, 29.95, 2.5], [-19.75, 29.6, 2.8], [-10, 31, 2.35], [-3.5, 31.6, 1.9], [1, 31.25, 1.95], [5.5, 31.25, 1.9], [11, 31.7, 2], [17, 32, 1.97], [20, 32.1, 2], [27, 32.8, 2.6]];   // русло: [y, середина, половина ширины между краями травы] в клетках карты; через точки идёт одна плавная кривая (riverC)
  L.bridges = W.filter(i => i.t === 'k').map(i => i.fin); L.items = L.items.filter(i => !'rwk'.includes(i.t)); }
const save = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/stages/lv31.json'), 'utf8'));
save.tut = { done: 1 }; save.seenBuild = (s.match(/const BUILD = '([^']+)'/) || [])[1]; save.started = true; save.night = false; save.t = 40; if (save.fair) delete save.scene;
const rep = (a, b) => { if (!s.includes(a)) throw new Error('нет: ' + a); s = s.split(a).join(b); };
rep('const walkable = (x, y) =>', 'let walkable = (x, y) =>');
rep('dpr = Math.min(LOWRES ? 1 : ECO ? 1.5 : 2, window.devicePixelRatio || 1);', 'dpr = Math.min(LOWRES ? 1 : 3, window.devicePixelRatio || 1);');   // полная чёткость экрана: картинки не растягиваются
rep('const SPEED = 3.2', 'let SPEED = 3.2');
// пока картинки не пришли (window.BLK ставит загрузчик) — держим загрузочный экран: иначе за вывеской видна обычная ферма со старой графикой и по ней можно нажать «Играть»
rep('function bootStep(now) {', `function bootStep(now) {
${GAME ? '' : '  START.wait.clear();   // облако и проверка версии болванке не нужны\n'}  if (!window.BLK) { const n = BLK_P(); START.t0 ||= now; tipT ||= now; if (now - tipT > 5000) { tipT = now; $('stTip').textContent = ST_TIPS[(ST_TIPS.indexOf($('stTip').textContent) + 1) % ST_TIPS.length]; }
    if (n * .9 - START.p > .025) startGrow(START.p = n * .9); return; }`);
rep('START.made / Math.max(1, START.made + START.left)', '(START.made + 1) / (START.made + START.left + 1)');   // своих порций у болванки может не быть вовсе
if (!GAME) rep('const BOOT_MS = 3800;', 'const BOOT_MS = 900;');   // картинки уже здесь — зря не держим
rep('const groundAt = (x, y) =>', 'let groundAt = (x, y) =>');   // болванка подставляет свою землю — для кромки тропинок
rep('function findPath(', 'var findPath = function findPath0(');
const GP = require('./goods.js'); GP.patch(rep);   // картинки товаров вместо иконок кодом
rep("if (location.hash !== '#play') {", "if (!location.hash.startsWith('#play')) {"); rep("{ on: location.hash !== '#play', boot: location.hash !== '#play'", "{ on: !location.hash.startsWith('#play'), boot: !location.hash.startsWith('#play')");   // #play&lv12 — сразу на ферму
const KEY = GAME ? 'farm-save-v2' : 'farm-blockout-v1', KSLOT = GAME ? 'farm2-slot' : 'farm-blockout-slot';
rep('farm-save-v1', KEY); rep("'farm-slot'", `'${KSLOT}'`); rep("'farm-slot-names'", `'${KSLOT}-names'`);
if (GAME) { rep('/save${n}`', '/v2save${n}`'); rep('/meta`', '/v2meta`'); }   // новая карта — новая ферма (решение пользователя 27.12); прежние сохранения лежат под старыми ключами нетронутыми
   // свои ключи: настоящую ферму на этом же адресе болванка не трогает
// шаг 2 переноса: игра живёт по настоящему сохранению, а места берёт с карты (game.js) — то, что в игре постоянное, должно меняться
for (const n of ['slotAt = (x, y)', 'ghAt = (x, y)', 'flAt = (x, y)', 'orchardAt = (x, y)', 'zoneOfXY = (x, y)', 'snakeOrd = q', 'PEOPLE_SLOW = .85', 'ROAD = H - 2']) rep('const ' + n, 'let ' + n);
rep('{ x: -2, y: ROAD + 1.2 }', '{ x: window.VOUT ?? -2, y: ROAD + 1.2 }');   // куда уходят покупатели
rep("v.state === 'leaving' && v.x < -1.5", "v.state === 'leaving' && v.x < (window.VOUT ?? -2) + .5");
rep('[[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [2, 0]], [dx, dy]', '(window.REST_DX || [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [2, 0]]), [dx, dy]');   // где отдыхают в воскресенье
rep('{ tx = C.x; ty = C.y + 1; }', '{ tx = C.x; ty = C.y + (window.REST_DX ? 2 : 1); }');
rep('(fairOn() || !!v.shop === two)', 'true');   // лавка одна: фермер за прилавком продаёт обеим очередям
rep('col = w.from ? BF.x1 - x : x - BF.x0;', 'col = (w.from ? BF.x1 - x : x - BF.x0) / (window.BFK || 1);');   // колонка поля — крупная клетка
rep('addFloat(p.from ? BF.x1 - p.cut - .5 : BF.x0 + p.cut + .5,', 'addFloat(p.from ? BF.x1 - (p.cut + .5) * (window.BFK || 1) : BF.x0 + (p.cut + .5) * (window.BFK || 1),');
rep('if (!S.player || blocked[', 'if (!S.player || !S.mig.map2 && blocked[');   // место фермера уже на новой карте — по старой не проверяем
rep('if (blocked[Math.floor(P.y)]?.[Math.floor(P.x)]) { const h', 'if (!S.mig.map2 && blocked[Math.floor(P.y)]?.[Math.floor(P.x)]) { const h');
rep('const c = S.scene; if (!c ||', 'const c = window.SCENE0 ??= S.scene || {}; if (!c ||');
rep('function frame(now) {', 'function frame(now) {\n  if (!window.BLK) { last = now; return; }');
if (!GAME) rep('if (START.boot) checkUpdate(); else setTimeout(checkUpdate, 1500);', '');   // версию и облако болванка не сверяет
if (!GAME) rep('else checkUpdate(); });', '});');
if (!GAME) rep('if (WN.test) START.wait.clear(); else cloudInit()', 'if (1) START.wait.clear(); else cloudInit()');
// Картинки — обычными файлами dist/a/<отпечаток>.webp: не раздуты в текст, приходят параллельно, а после обновления заново качаются только изменившиеся (имя — от содержимого).
// До старта грузится только то, что бывает в кадре в текущем сезоне (core.json — кто в какие сезоны рисуется, собирает core.js); остальное — по мере надобности.
// Мелочь (< 9 КБ) и товары — одним файлом core.js, иконки окон — icons.js, уже во время игры. Страницу больше 10 МБ айфон не догружает.
const CJ = path.join(__dirname, 'core.json'), CORE = fs.existsSync(CJ) ? JSON.parse(fs.readFileSync(CJ, 'utf8')) : {};
const A = [], AI = new Map(), use = new Map(), art = q => { if (!AI.has(q)) { AI.set(q, A.length); A.push(q); } return AI.get(q); };
const walk = (o, p) => { if (typeof o === 'string') { if (o.startsWith('data:image')) use.set(o, [...(use.get(o) || []), p]); } else if (o && typeof o === 'object') for (const k in o) walk(o[k], p ? p + '.' + k : k); }; walk(L, '');
const inj = `const GAME = ${GAME};\n` + fs.readFileSync(path.join(__dirname, 'inject.js'), 'utf8').replace('/*WATER*/', () => fs.readFileSync(path.join(__dirname, 'water.js'), 'utf8')).replace('/*EDGE*/', () => fs.readFileSync(path.join(__dirname, 'edge.js'), 'utf8')).replace(/\/\*GAME(\d)\*\//g, (_, n) => fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8').split(/^\/\/ =+ часть \d.*$/m)[n]).replace('/*RIDE*/', () => fs.readFileSync(path.join(__dirname, 'ride.js'), 'utf8')).replace('/*LAYOUT*/{}', () => JSON.stringify(L).replace(/"data:image[^"]+"/g, q => 'BLOCK_A[' + art(q.slice(1, -1)) + ']'));
if (!A.length || inj.includes('data:image/webp')) throw new Error('картинки болванки не вынеслись');
const dist = path.join(root, GAME ? 'dist/game' : 'dist'), small = []; fs.rmSync(path.join(dist, 'a'), { recursive: true, force: true }); fs.mkdirSync(path.join(dist, 'a'), { recursive: true });
const F = A.map((q, k) => { const b = Buffer.from(q.slice(q.indexOf(',') + 1), 'base64'), P = use.get(q); if (b.length < 9000 || P.some(p => p.startsWith('season.goods'))) { small.push(`a[${k}]=${JSON.stringify(q)};`); return 0; }
  const n = require('crypto').createHash('sha1').update(b).digest('hex').slice(0, 10), when = P.some(p => CORE[p] === undefined) || P.some(p => /^ground\.(water|bed|fall|fallmask)$/.test(p)) ? 'PSAW' : [...'psaw'].map(s => P.some(p => CORE[p].includes(s.toUpperCase())) ? s.toUpperCase() : P.some(p => CORE[p].includes(s)) ? s : '').join('');   // p, s, a, w — весна, лето, осень, зима; про новую картинку ещё не знаем — грузим сразу
  fs.writeFileSync(path.join(dist, 'a', n + '.webp'), b); return [n, Math.ceil(b.length / 1024), when, P[0]]; });
const sha = t => require('crypto').createHash('sha1').update(t).digest('hex').slice(0, 10), put = (n, t) => { const f = `a/${n}-${sha(t)}.js`; fs.writeFileSync(path.join(dist, f), t); return f; };
const fCore = put('core', '(a=>{' + small.join('\n') + '})(window.BLOCK_A);\nBLK_GOT(' + Math.ceil(small.join('').length / 1024) + ');'), fIcons = put('icons', GP.file());
fs.writeFileSync(path.join(dist, 'art.json'), JSON.stringify(F.filter(Boolean)));   // для core.js
const loader = `{ const F = ${JSON.stringify(F.map(f => f && f.slice(0, 3)))}, SV = (() => { try { return JSON.parse(localStorage.getItem('${KEY}' + (+localStorage.getItem('${KSLOT}') > 1 ? '-slot' + localStorage.getItem('${KSLOT}') : '')) || '{}') || {}; } catch { return { day: 43 }; } })(), S = 'PSAW'[((location.hash.match(/season([1-4])/) || [])[1] || Math.floor(((SV.day || 1) - 1) / 21) % 4 + 1) - 1], A = window.BLOCK_A = [], web = /^http/.test(location.protocol);
  if (SV.farmer?.girl) for (const [b, g] of ${JSON.stringify(['', 'run'].map(t => ['boy', 'girl'].map(w => F.findIndex(f => f && f[3] === `man.${w}${t}.img`))))}) [F[b][2], F[g][2]] = [F[g][2], F[b][2]];   // играют девочкой — вместо листов мальчика сразу грузим её
  let all = ${Math.ceil(small.join('').length / 1024)}, got = 0, left = 2, dead = 0; window.BLK_P = () => Math.min(1, got / all);
  const say = t => { if (dead++) return; document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#7f8e42;color:#fff;font:700 20px sans-serif;text-align:center;padding:24px">' + t + '. Обновите страницу.</div>'); };
  window.BLK_GOT = kb => { got += kb; const e = document.querySelector('.st-tip small'); if (e && !window.BLK) e.textContent = 'Загружаю картинки… ' + Math.round(BLK_P() * 100) + ' %'; if (--left) return; try { BLK_RUN(); window.BLK = 1; } catch (e) { say('Игра не запустилась'); throw e; } rest(); };   // последними приходят или картинки, или сама страница
  const js = (u, n) => { const e = document.createElement('script'); e.src = u; e.onerror = () => n < 3 ? setTimeout(() => js(u, n + 1), 700 * (n + 1)) : BLK_FAIL(); document.head.append(e); }; window.BLK_FAIL = () => { if (!window.BLK) say('Картинки не загрузились'); };
  const rest = () => { const q = F.map((f, k) => k).filter(k => F[k] && F[k][2].includes(S.toLowerCase())), keep = window.BLK_KEEP = []; let n = 6; const next = () => { if (!q.length) { if (!--n) js('${fIcons}', 0); return; } const im = new Image(); im.onload = im.onerror = next; im.src = A[q.shift()]; keep.push(im); }; for (let i = 0; i < 6; i++) next(); };   // остальная карта — пока открыто меню, потом иконки окон
  const get = (k, n) => { const u = 'a/' + F[k][0] + '.webp', ok = v => { A[k] = v; BLK_GOT(F[k][1]); }, bad = () => n < 3 ? setTimeout(() => get(k, n + 1), 700 * (n + 1)) : BLK_FAIL();
    if (web && n !== 1) fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => ok(URL.createObjectURL(b))).catch(bad); else { const im = new Image(); im.onload = () => ok(u); im.onerror = bad; im.src = u; } };
  F.forEach((f, k) => { if (!f) return; A[k] = 'a/' + f[0] + '.webp'; if (f[2].includes(S)) { left++; all += f[1]; } }); js('${fCore}', 0); F.forEach((f, k) => { if (f && f[2].includes(S)) get(k, 0); }); }`;
// Своё сохранение болванки не затираем; пусто — ферма ⭐31. Ссылка #lv3…31 — этап игры, #new — ферма новичка (оба — заново при каждом открытии)
const STG = Object.fromEntries([3, 7, 12, 18, 24, 31].map(n => { const o = JSON.parse(fs.readFileSync(path.join(root, `tests/fixtures/stages/lv${n}.json`), 'utf8')); Object.assign(o, { tut: { done: 1 }, seenBuild: save.seenBuild, started: true, night: false, t: 40 }); return [n, o]; }));
const pre = GAME ? `<script>${loader}</script>` : `<script>try{const h=location.hash,K='farm-blockout-v1',m=h.match(/lv(\\d+)/),T=${JSON.stringify(STG)};const B=K+'-hold',L=localStorage;if(/max/.test(h)){if(!L.getItem(B)&&L.getItem(K))L.setItem(B,L.getItem(K))}else if(L.getItem(B)){L.setItem(K,L.getItem(B));L.removeItem(B)}if(/new/.test(h))localStorage.removeItem(K);else if(m&&T[m[1]]&&!/keep/.test(h))localStorage.setItem(K,JSON.stringify(T[m[1]]));else if(!localStorage.getItem(K)||/max/.test(h))localStorage.setItem(K,JSON.stringify(T[31]));if(m||/new|max/.test(h))localStorage.removeItem('farm-blockout-slot')}catch(e){}\n${loader}</script>`;
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>window.BLK_RUN = () => {\n' + inj + '\n};\nBLK_GOT(0);</script>' + s.slice(i);
const b = s.indexOf('<body>') + 6; s = s.slice(0, b) + pre + s.slice(b);
s = s.replace('</title>', `</title><meta name="claude:search" content="${GAME ? 'Мобильная игра-ферма' : 'Болванка мобильной игры-фермы'}: изометрическая карта со зданиями, грядками, загонами и дорожками. Можно двигать и приближать карту, собирать урожай и засевать грядки, торговать в лавке. Рисованный мультяшный стиль.">`);
for (const f of fs.readdirSync(dist)) if (/^blockout-a\d+\.js$/.test(f)) fs.unlinkSync(path.join(dist, f));
fs.writeFileSync(path.join(dist, 'blockout.html'), s);
if (GAME) { fs.renameSync(path.join(dist, 'blockout.html'), path.join(dist, 'index.html')); fs.copyFileSync(path.join(dist, 'index.html'), path.join(root, 'index.html')); fs.rmSync(path.join(root, 'a'), { recursive: true, force: true }); fs.cpSync(path.join(dist, 'a'), path.join(root, 'a'), { recursive: true }); console.log('игра:', fs.readdirSync(path.join(root, 'a')).length, 'файлов в a/'); return; }
const kb = f => Math.round(fs.statSync(path.join(dist, f)).size / 1024), sum = t => F.reduce((a, f) => a + (f && f[2].includes(t) ? f[1] : 0), 0);
console.log('страница', kb('blockout.html'), 'КБ; до старта КБ:', [...'PSAW'].map(t => t + ' ' + (sum(t) + kb(fCore)) + ' + потом ' + sum(t.toLowerCase())).join(', '), '; всего картинок', F.filter(Boolean).length, 'файлов', F.reduce((a, f) => a + (f ? f[1] : 0), 0), 'КБ; мелочь', kb(fCore), 'КБ, иконки', kb(fIcons), 'КБ');
