// Картинки товаров вместо иконок кодом: правки игры (при замене переедут в index.html как есть) и текст файла icons-*.js.
// Файл (~1 МБ) приходит уже во время игры; пока его нет — прежние иконки кодом.
const fs = require('fs'), path = require('path'), UI = require('./uiicons.js');   // UI — картинки улучшений и меню, ключи с «@»
exports.file = () => 'goodsPics(' + JSON.stringify(Object.fromEntries(fs.readdirSync(__dirname).filter(f => /^gm_.*webp$/.test(f)).map(f => [f.slice(3, -5), 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64')]).concat(Object.entries(UI.pics())))) + ');';
exports.patch = rep => {
  UI.patch(rep);
  // призовые находки: свой ключ — своя картинка (эмодзи у них общий с обычными); без картинки — как обычные
  for (const [k, e, a, b] of [['pumpkin', '🎃', '    ', '    '], ['corn', '🌽', '       ', '       '], ['strawberry', '🍓', ' ', ' '], ['cheese', '🧀', '     ', '     ']]) {
    rep(`  sp_${k}:${a}{ e: '${e}'`, `  sp_${k}:${a}{ e: '${e}🌟'`); rep(`  ${k}:${b}{ e: '${e}', name: '${{ pumpkin: 'Гигантская', corn: 'Королевский', strawberry: 'Золотая', cheese: 'Отборный' }[k]}`, `  ${k}:${b}{ e: '${e}🌟', name: '${{ pumpkin: 'Гигантская', corn: 'Королевский', strawberry: 'Золотая', cheese: 'Отборный' }[k]}`); }
  rep('const ICON_KEYS = new Set(', "for (const e of ['🎃', '🌽', '🍓', '🧀']) ICON_DRAW[e + '🌟'] = ICON_DRAW[e];\nconst ICON_KEYS = new Set(");
  rep('emoji(GOODS[o.g].e.slice(0, 2), c.x', 'emoji(GOODS[o.g].e, c.x');   // еда на столиках ресторана
  rep(`function iconCanvas(e) {
  e = ICON_ALIAS[e] || e;
  if (!iconCache[e]) {`, `let iconVer = 0, iconUsed = false;   // iconVer растёт, когда приходят картинки товаров; iconUsed — рисовали ли иконку товара с прошлого сброса (для картинок построек)
const GOODS_E = new Set([...Object.values(GOODS).map(g => ICON_ALIAS[g.e] || g.e), ...Object.values(UI_PIC).flat()]);
const iconCode = {};   // иконки кодом: в теплице и на клумбах растёт по 6–8 штук, а на картинке товара — уже целая горсть
function plantIcon(e) {
  if (!iconCode[e]) {`);
  rep('    ICON_DRAW[e](icKit(c)); iconCache[e] = cv;\n  }\n  return iconCache[e];\n}\n', `    ICON_DRAW[e](icKit(c)); iconCode[e] = cv;
  }
  return iconCode[e];
}
function iconCanvas(e) {
  e = ICON_ALIAS[e] || e; if (GOODS_E.has(e)) iconUsed = true;
  return iconCache[e] ??= plantIcon(e);
}
function goodsPics(pics) {   // зовёт сам файл: готовим по несколько штук, а меняем все разом — без пестроты и лишних перерисовок
  const q = Object.entries(pics).filter(([g]) => GOODS[g] || UI_PIC[g]), got = []; let left = q.length;
  const done = () => { if (--left) return next();
    for (const [e, c, u] of got) { iconCache[e] = c; iconURLs[e] = u; }
    document.querySelectorAll('img.ic').forEach(i => { const e = ICON_ALIAS[i.alt] || i.alt; if (GOODS_E.has(e)) i.src = iconURL(e); });
    iconVer++; CROP_CACHE.m.clear();
  };
  const next = () => { const x = q.shift(); if (!x) return; const [g, u] = x, im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = im.naturalWidth; c.getContext('2d').drawImage(im, 0, 0); for (const e of UI_PIC[g] || [ICON_ALIAS[GOODS[g].e] || GOODS[g].e]) got.push([e, c, u]); setTimeout(done, 0); };
    im.onerror = done; im.src = u; };
  for (let i = 0; i < 4; i++) next();
}
`);
  rep("hens(), cows()].join('|');", "hens(), cows(), iconVer].join('|');");   // бледные фрукты на закрытых местах сада
  rep('if (!sp || sp.key !== full) {\n    const t0', 'if (!sp || sp.key !== full || sp.iv < iconVer) {   // iv — с какими иконками товаров нарисовано (без товаров — Infinity)\n    iconUsed = false; const t0');
  rep('sp = d._sp = { key: full, k, cv:', 'sp = d._sp = { key: full, k, iv: iconUsed ? iconVer : Infinity, cv:');
  rep('      if (!v) { emoji(CROP[p.crop].e, c.x + ox, c.y + oy - 7, 13); return; }\n', '');
  rep('ctx.drawImage(iconCanvas(p.crop + v),', 'ctx.drawImage(plantIcon(v ? p.crop + v : CROP[p.crop].e),');
  rep('[6, 4], [0, -4]]) emoji(CROP[p.crop].e, c.x + ox, c.y + oy - 6 + b, 15);', '[6, 4], [0, -4]]) ctx.drawImage(plantIcon(CROP[p.crop].e), c.x + ox - 8.4, c.y + oy - 14.4 + b, 16.8, 16.8);');
};
