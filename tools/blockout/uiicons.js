// Картинки улучшений, меню и кнопок (ui_*.webp, режет up_icons.py) вместо иконок кодом. Едут в одном файле с товарами (goods.js), до него — прежние иконки.
const fs = require('fs'), path = require('path');
// улучшение → картинка: в игре у него свой значок '🔸ключ'
const UP = { land: 'beds', orchard: 'tree', coop: 'b_coop', nests: 'nest', rooster: 'rooster', yard: 'yard', barn: 'b_barn', milker: 'milker', clover: 'clover', tank: 'tank', butcher: 'b_butcher', feedmill: 'b_feedmill',
  pasture: 'cow_grass', grove: 'blossom', store: 'b_store', greenhouse: 'b_greenhouse', clear: 'axe', mill: 'b_mill', dairy: 'kettle', house: 'b_house', millBin: 'bin', dairyBin: 'vats', dhouse: 'b_dhouse', churn: 'churn',
  oilpress: 'press', stones: 'stones', trays: 'trays', floral: 'b_floral', giftwrap: 'gift', hive: 'b_hive', far: 'scarecrow', east: 'b_tractor', weave: 'b_weave', fridge: 'fridge', resto: 'dome', kitchen: 'b_kitchen',
  sty: 'b_sty', station: 'b_station', winery: 'b_winery', tackle: 'rod', truffle: 'pig_truffle', fold: 'b_fold', press: 'b_press', bakery: 'b_bakery', cozy: 'tulips', ads: 'horn', fert: 'fert', slots: 'crate', stall2: 'b_stall',
  seasonstand: 'b_season', sign: 'sign', helper: 'helper', fairbake: 'breadbasket', fairstall: 'fairstall', bench: 'bench' };
// обычный значок → картинка (везде, где он встречается)
const EM = { '🏠': 'b_house', '🧺': 'harvest', '🌱': 'sow', '🏪': 'b_stall', '🏭': 'b_feedmill', '🏬': 'b_store', '🔸pantry': 'crate', '👥': 'team', '👷': 'helper', '⬆️': 'up', '📒': 'notebook', '📅': 'calendar', '💰': 'coin', '🏆': 'cup',
  '🔋': 'battery', '🎞': 'film', '🔎': 'loupe', '📖': 'help', '💾': 'save', '🛠': 'gear', '⚙️': 'gear', '🔄': 'restart', '🔒': 'lock', '⭐': 'star', '🎪': 'tent', '☀️': 'sun', '🌙': 'moon', '🌧️': 'rain', '❄️': 'snow', '✉️': 'mail',
  '📣': 'horn', '🎣': 'rod', '🐔': 'hen', '🐄': 'cow', '🐖': 'pig', '🐑': 'sheep', '🐓': 'rooster', '🎁': 'gift', '🪑': 'bench', '🍀': 'clover', '🧊': 'fridge', '🍽️': 'dome', '🚚': 'truck', '🐝': 'b_hive', '🪓': 'axe', '🌬️': 'b_mill',
  '🏡': 'b_greenhouse', '🏤': 'b_bakery', '🏦': 'b_dhouse', '🚉': 'b_station', '🪧': 'sign', '🌳': 'tree', '🚜': 'b_tractor', '☰': 'menu', '💨': 'wind', '🔆': 'heat', '⛄': 'snowman', '🔸windsnow': 'windsnow', '🔸moonstar': 'moonstar', '🔸works': 'works', '🔸cheesery': 'b_cheese', '🔸news': 'news', '🔸door': 'door', '🔸purse': 'purse',
  '📈': 'chart', '🥾': 'boot', '📬': 'postbox', '📭': 'postbox0', '🔁': 'again', '🌸': 'spring', '🍂': 'autumn', '🥇': 'medal1', '🥈': 'medal2', '🥉': 'medal3',
  '🎒': 'feedhen', '👝': 'feedcow', '🛍️': 'feedpig', '🧪🌱': 'fertbed', '🧪🍎': 'ferttree', '🛢️': 'barrel', '🔥': 'fire', '📦': 'box', '📋': 'queue', '🏖': 'dayoff', '☁️': 'cloud', '📤': 'codeout', '📥': 'codein', '❓': 'unknown',
  '🧍': 'buyer', '😊': 'happy', '😄': 'happy', '🙂': 'calm', '😠': 'angry', '😤': 'angry', '😴': 'resting', '🎉': 'wreath', '🛒': 'basket', '🌟': 'find', '🕰️': 'clock' };
exports.map = (() => { const m = {}; const add = (e, n) => (m['@' + n] ??= []).push(e); for (const k in UP) add('🔸' + k, UP[k]); for (const e in EM) add(e, EM[e]); return m; })();
exports.pics = () => Object.fromEntries(Object.keys(exports.map).map(n => [n, 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, `ui_${n.slice(1)}.webp`)).toString('base64')]));
exports.patch = rep => {
  rep('const ICON_KEYS = new Set(', `const UI_PIC = ${JSON.stringify(exports.map)};   // картинка → какими значками она бывает в игре
const icText = e => K => { K.c.font = '50px system-ui, sans-serif'; K.c.textAlign = 'center'; K.c.textBaseline = 'middle'; K.c.fillStyle = '#5a3a24'; K.c.fillText(e, 32, 34); };
for (const k in UPGRADES) { const u = UPGRADES[k]; ICON_DRAW['🔸' + k] = ICON_DRAW[u.ico]; u.ico = '🔸' + k; }
for (const [k, e] of [['news', '✨'], ['door', '🏠'], ['purse', '💰'], ['pantry', '📦'], ['works', '🏭'], ['cheesery', '🏦'], ['windsnow', '💨'], ['moonstar', '🌙']]) ICON_DRAW['🔸' + k] = ICON_DRAW[e];
for (const e of Object.values(UI_PIC).flat()) ICON_DRAW[e] ??= icText(e);
// у каждого цеха своя картинка — в полоске цехов, во вкладках, в заголовке окна и в работах помощников
const wIco = k => k === 'dairy' ? (S.up.dhouse ? '🔸dhouse' : '🔸cheesery') : '🔸' + k;
for (const n of PROD_NAV) n.ico = () => wIco(n.k);
for (const [T, ks] of [[PROD, ['mill', 'dairy']], [STATIONS, ['mill', 'dairy', 'winery', 'weave', 'kitchen', 'floral', 'press', 'bakery']]]) for (const k of ks) Object.defineProperty(T[k], 'ico', { get: () => wIco(k), configurable: true, enumerable: true });
const ICON_KEYS = new Set(`);
  for (const [a, b] of [['🧃🍎 Соки и варенье', '🔸press Соки и варенье'], ['🧶 Ткацкая мастерская', '🔸weave Ткацкая мастерская'], ['🍲 Кухня', '🔸kitchen Кухня'], ['🍷 Винодельня', '🔸winery Винодельня'], ['💐🌹 Букеты', '🔸floral Букеты']]) rep(`<h2>${a}</h2>`, `<h2>${b}</h2>`);
  rep("WX_MOON = '🌙', WX_WSNOW = '💨'", "WX_MOON = '🔸moonstar', WX_WSNOW = '🔸windsnow'");   // месяц на небе и зимний ветер — свои картинки
  rep('<span>🏭</span>Цеха</button>', '<span>🔸works</span>Цеха</button>'); rep("['🏭 Цеха', () =>", "['🔸works Цеха', () =>");
  rep("['🌸 Сад и цветы', () =>", "['🔸grove Сад и цветы', () =>"); rep("['🌸 Сезонное', () =>", "['🔸seasonstand Сезонное', () =>");
  rep("S.up.store > 0 ? '🏬' : '📦'; if", "S.up.store > 0 ? '🏬' : '🔸pantry'; if"); rep("S.up.store > 0 ? '🏬' : '📦'} ${storeName()}", "S.up.store > 0 ? '🏬' : '🔸pantry'} ${storeName()}");   // фильтр в окне склада
  rep("name: '🏭 Кормоцех'", "name: '🔸feedmill Кормоцех'"); rep('<h2>🏭 Кормоцех</h2>', '<h2>🔸feedmill Кормоцех</h2>');
  rep("row('✨', 'Что нового'", "row('🔸news', 'Что нового'"); rep("row('🏠', 'На стартовый экран'", "row('🔸door', 'На стартовый экран'"); rep("['💰', 'Экономика'", "['🔸purse', 'Экономика'");
  rep('<img src="${TRUCK_SRC.front_loaded}" alt=""><small>${d <= 0', '🚚<small>${d <= 0');
  rep('  .up .ico { font-size: 28px; width: 36px; text-align: center; }', '  .up .ico { font-size: 28px; width: 48px; text-align: center; flex: none; } .up .ico img.ic { width: 48px; height: 48px; margin: -4px 0; vertical-align: middle; }\n  .m-tile .mt-e img.ic { width: 42px; height: 42px; } .ms-e img.ic { width: 32px; height: 32px; vertical-align: middle; } .ms-row .ms-e { width: 34px; }\n  #prodPop .pe img.ic { width: 50px; height: 50px; margin: -5px 0 -2px; } #bakeBtn span img.ic { width: 34px; height: 34px; margin: -3px 0; } .ptabs button img.ic { width: 34px; height: 34px; } #sheet h2 img.ic { width: 1.5em; height: 1.5em; margin: -.25em 0; vertical-align: middle; }\n  #menuBtn img.ic { width: 28px; height: 28px; } #truckBtn img.ic { width: 42px; height: 42px; }');
};
