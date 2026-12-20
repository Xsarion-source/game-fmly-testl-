// node docs/map/editor_build.js → docs/map/editor.html (интерактивная карта: данные из layout.js вшиваются в editor.src.html)
const fs = require('fs'), L = require(process.argv[2] === 'x1' ? './layout.js' : './layout_x2.js');   // по умолчанию карта ×2; `node editor_build.js x1` — прежняя
const data = { scale: L.scale, gap: L.gap, bounds: L.bounds, zones: L.zones, items: L.items, spines: L.spines, river: L.river, road: L.road, lake: L.lake, bridges: L.bridges, marks: L.marks };
fs.writeFileSync(__dirname + '/editor.html', fs.readFileSync(__dirname + '/editor.src.html', 'utf8').replace('/*DATA*/', JSON.stringify(data)));
console.log('ok');
