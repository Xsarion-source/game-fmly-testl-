// node docs/map/editor_build.js → docs/map/editor.html (интерактивная карта). Публикуется в «Карта фермы — редактор».
// Берёт: расстановку user_x2.json (база — layout_x2.js), деревья wild_x2.json, форму реки, моря и обрыва — прямо из болванки (tools/blockout: build.js, inject.js), картинки — docs/map/pics (их снимает tools/blockout/shots.js).
// `node editor_build.js x1` — прежняя карта с мелкой клеткой, без картинок и деревьев.
const fs = require('fs'), path = require('path'), X1 = process.argv[2] === 'x1', L = require(X1 ? './layout.js' : './layout_x2.js'), rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let extra = {}, geoCode = 'null';
if (!X1) {
  const U = JSON.parse(rd('user_x2.json')), W = JSON.parse(rd('wild_x2.json')), byN = new Map(L.items.map(i => [i.n, i])), zN = new Map(L.zones.map(z => [z.n, z]));
  const T = require('./levels.js'), own = U.levelsByHand, item = u => ({ ...(byN.get(u.n) || {}), ...u, lv: own && u.lv || T.item(u.n) || (/^Лавка$/.test(u.n) || !u.lv ? null : u.lv), r: undefined, fin: u.r });   // уровни — из игры; levelsByHand — в user_x2.json записаны те, что поправлены в редакторе
  L.items = [...U.items.map(item), ...(U.plan || []).map(u => ({ ...item(u), note: 'задумано, на карте ещё не стоит', plan: 1 }))]; L.zones = U.zones.map(u => ({ ...(zN.get(u.n) || {}), n: u.n, lv: own && u.lv || T.zone(u.n), late: u.late, fin: u.r }));
  L.pa = U.pathsAdded; L.pd = U.pathsErased; L.pl = U.pathLv || {};   // pathLv — с какого и по какой ⭐ стоит клетка дорожки, если это задано руками
  // форма реки, моря и обрыва: те же строки кода, что в болванке, — расходиться нечему
  const inj = rd('../../tools/blockout/inject.js'), bld = rd('../../tools/blockout/build.js'), ride = rd('../../tools/blockout/ride.js');
  const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('в болванке не нашлось: ' + a); return s.slice(i, j); }, num = (s, re) => { const m = s.match(re); if (!m) throw new Error('в болванке не нашлось: ' + re); return JSON.parse(m[1]); };
  const G = { bend: num(bld, /L\.bend = (\[\[[^;]*\]\]);/), fall: { c: num(bld, /L\.fall = \{ c: ([-\d.]+)/), y: num(bld, /L\.fall = \{ c: [-\d.]+, y: ([-\d.]+)/) } }, tun = num(ride, /TUNX = ([-\d.]+)/) / 2;
  geoCode = `(L => { const iso = (x, y) => ({ x: (x - y) * 32, y: (x + y) * 16 });\n${cut(inj, 'const riverC = ', '\nconst [rx0')}\n${cut(inj, 'const wallV = ', '\n')}\n${cut(inj, 'const behindWall = ', '\n')}\n${cut(inj, 'const drySand = ', '\n')}\nreturn { L, riverC, seaD, wet, beach, wallV, drySand, behindWall: (x, y, m) => behindWall(x * 2, y * 2, m) }; })(${JSON.stringify(G)})`;
  const PJ = JSON.parse(rd('pics/pics.json')), uri = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, 'pics', f)).toString('base64');
  const pics = { ground: { ...PJ.ground, img: uri('ground.webp') }, items: Object.fromEntries(Object.entries(PJ.items).map(([n, { f, ...q }]) => [n, { ...q, img: uri(f) }])), trees: Object.fromEntries(Object.entries(PJ.trees).map(([k, a]) => [k, a.map(({ f, ...q }) => ({ ...q, img: uri(f) }))])) };
  const geo = eval(geoCode), seen = W.filter(([, x, y]) => geo.wet(x, y) < -.7 && !geo.behindWall(x, y, 60)); if (seen.length < W.length) console.log('деревьев', seen.length, '— ещё', W.length - seen.length, 'в воде или за обрывом, болванка их тоже не показывает');
  extra = { trees: seen, pics, tun, orchard: { 'Деревья: 5 столбцов × 4 ряда': ['peach', 'pear', 'cherry', 'apple'] }, rowLv: T.rows, was: T.was };
  // late у зоны — добавлена позже: номер расстановки не меняет, в начатые правки её дописывает сам редактор (после импорта пометка пропадает)
  L.ver = require('crypto').createHash('md5').update(JSON.stringify([U.items, U.plan, U.zones.filter(z => !z.late), U.pathsAdded, U.pathsErased, W, L.bounds, geoCode, ...(U.pathLv ? [U.pathLv] : [])])).digest('hex').slice(0, 8);
}
const data = { ver: L.ver, pa: L.pa, pd: L.pd, pl: L.pl, scale: L.scale, gap: X1 ? L.gap : { n: 0, d: 0 }, bounds: L.bounds, zones: L.zones, items: L.items, spines: L.spines, river: L.river, road: L.road, lake: L.lake, bridges: L.bridges, marks: L.marks, ...extra };
const html = rd('editor.src.html').replace('/*DATA*/', () => JSON.stringify(data)).replace('/*GEO*/', () => geoCode);
fs.writeFileSync(path.join(__dirname, 'editor.html'), html); console.log('ok', Math.round(html.length / 1024), 'КБ');
