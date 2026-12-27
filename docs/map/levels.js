// С какого ⭐ место появляется на карте. Числа — из игры (UP_LVL и UP_LVLS в src/index.html), здесь только «место карты → улучшение»: поменяли уровень в игре — пересобрать editor_build.js.
// Значение: 'ключ' — первая покупка, ['ключ', n] — n-я покупка (с нуля), число — уровень без улучшения в игре. Чего в таблице нет — стоит с самого начала.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../src/index.html'), 'utf8'), grab = n => { const m = src.match(new RegExp('\\b' + n + ' = (\\{[^}]*\\})')); if (!m) throw new Error('в игре не нашлось ' + n); return eval('(' + m[1] + ')'); };
const UP = grab('UP_LVL'), UPS = grab('UP_LVLS'), FAIR = 6, SMOKE = 27, GUEST = 33;   // ярмарка — событие ⭐6; коптильня (⭐27) и гостевой домик (⭐33) — пока только план, docs/PLANS.md
const lv = v => typeof v === 'number' ? v : typeof v === 'string' ? UP[v] ?? bad(v) : (UPS[v[0]] || [])[v[1]] ?? bad(v), bad = v => { throw new Error('в игре нет уровня для ' + v); };
const ZONES = { 'Сад': 'orchard', 'Склад': 'store', 'Цеховой двор': 'kitchen', 'Ж/Д станция': 'station', 'За рекой': 'east', 'Ресторан': 'resto', 'Берег моря': SMOKE, 'Ярмарка': FAIR, 'Под мельницу': 'clear', 'Под сыроварню': 'clear' };   // последние две — «🪓 Расчистить лес», обе покупки открыты с ⭐6
const WAS = { 'Молочный дом': ['Сыроварня', lv('dhouse')] };   // как называется здание до перестройки и с какого ⭐ перестройка
const ITEMS = {
  'Кормоцех': 'feedmill', 'Курятник': 'coop', 'Загон кур (3-й ур.)': 'coop', 'Коровник': 'barn', 'Корыто': 'barn', 'Пастбище (3-й ур., 9 коров)': 'barn', 'Мельница': 'mill', 'Молочный дом': 'dairy', 'Теплица 1': 'greenhouse', 'Теплица 2': ['greenhouse', 2], 'Сезонная лавка': 'seasonstand',
  'Клумба у дома': 'cozy', 'Клумба с гирляндой': 'cozy', 'Будка': 'cozy', 'Колодец': 'cozy', 'Качели': 'cozy', 'Доска почёта': FAIR,
  'Склад': 'store', 'Дальняя грядка 1': 'far', 'Дальняя грядка 2': ['far', 1], 'Дальняя грядка 3': ['far', 2], 'Дальняя грядка 4': ['far', 3], 'Свинарник': 'sty', 'Загон свиней': 'sty', 'Грязевая лужа': 'sty', 'Ульи: 2 столбца × 4': 'hive',
  'Кухня': 'kitchen', 'Ткацкая': 'weave', 'Винодельня': 'winery',
  'Деревья: 5 столбцов × 4 ряда': 'orchard', 'Цветник 1': 'grove', 'Цветник 2': 'grove', 'Цветник 3': ['grove', 1], 'Цветник 4': ['grove', 2], 'Пресс (соки)': 'press', 'Букеты': 'floral',
  'Вокзал': 'station', 'Перрон (скамейки, фонари)': 'station', 'Мост 3': 'station',
  'Мост 1': 'east', 'Поле: полоса 1': 'east', 'Поле: полоса 2': 'east', 'Поле: полоса 3': ['east', 1], 'Поле: полоса 4': ['east', 2], 'Гараж': 'east', 'Площадка у гаража': 'east', 'Тюки': 'east', 'Овчарня': 'fold', 'Загон овец': 'fold',
  'Зал': 'resto', 'Веранда': 'resto', 'Пристройка': ['resto', 1], 'Коптильня': SMOKE, 'Котёл': SMOKE, 'Гостевой домик': GUEST,
  'Палатка 1': FAIR, 'Палатка 2': FAIR, 'Палатка 3': FAIR, 'Палатка 4': FAIR, 'Палатка 5': FAIR, 'Палатка 6': FAIR, 'Палатка 7': FAIR, 'Палатка 8': FAIR, 'Помост': FAIR, 'Колесо (площадка)': FAIR, 'арка ярмарки': FAIR,
  'Ресторан: зал': 'resto', 'Ресторан: веранда': 'resto', 'Ресторан: пристройка (★3)': ['resto', 1], 'Фермерский магазин (⭐33)': GUEST, 'Пекарня': 'bakery',
};
const GRID = { 'Деревья: 5 столбцов × 4 ряда': [['grove', 2], ['grove', 1], 'grove', 'orchard'] };   // сад по рядам сверху вниз: персики, груши, вишни, яблони
const span = v => v == null ? null : [lv(v), 99];
module.exports = { zone: n => span(ZONES[n]), item: n => span(ITEMS[n]), rows: Object.fromEntries(Object.entries(GRID).map(([n, a]) => [n, a.map(lv)])), names: [...Object.keys(ITEMS)], zones: Object.keys(ZONES), was: WAS };
