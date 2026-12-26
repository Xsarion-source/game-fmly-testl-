// node docs/map/editor_build.js → docs/map/editor.html (интерактивная карта: layout_x2.js + текущая расстановка user_x2.json вшиваются в editor.src.html). Публикуется в «Карта фермы — редактор»
const fs = require('fs'), L = require(process.argv[2] === 'x1' ? './layout.js' : './layout_x2.js');   // по умолчанию карта ×2; `node editor_build.js x1` — прежняя
if (process.argv[2] !== 'x1') {   // то, что сейчас стоит в болванке: места, размеры, зоны, дорисованные и стёртые дорожки
  const U = JSON.parse(fs.readFileSync(__dirname + '/user_x2.json', 'utf8')), byN = new Map(L.items.map(i => [i.n, i])), zN = new Map(L.zones.map(z => [z.n, z]));
  L.items = U.items.map(u => ({ ...(byN.get(u.n) || {}), ...u, r: undefined, fin: u.r })); L.zones = U.zones.map(u => ({ ...(zN.get(u.n) || {}), n: u.n, fin: u.r }));
  L.pa = U.pathsAdded; L.pd = U.pathsErased; L.ver = require('crypto').createHash('md5').update(JSON.stringify([U.items, U.zones, U.pathsAdded, U.pathsErased, L.bounds])).digest('hex').slice(0, 8);
}
// море вместо озера: линия берега — та же, что в болванке
const sea = process.argv[2] === 'x1' ? null : JSON.parse(fs.readFileSync(__dirname + '/../../tools/blockout/inject.js', 'utf8').match(/const SHORE = (\[\[[^;]*\]\]);/)[1]);
const data = { sea, ver: L.ver, pa: L.pa, pd: L.pd, scale: L.scale, gap: process.argv[2] === 'x1' ? L.gap : { n: 0, d: 0 }, bounds: L.bounds, zones: L.zones, items: L.items, spines: L.spines, river: L.river, road: L.road, lake: L.lake, bridges: L.bridges, marks: L.marks };
fs.writeFileSync(__dirname + '/editor.html', fs.readFileSync(__dirname + '/editor.src.html', 'utf8').replace('/*DATA*/', JSON.stringify(data)));
console.log('ok');
