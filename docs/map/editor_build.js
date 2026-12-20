// node docs/map/editor_build.js → docs/map/editor.html (интерактивная карта: данные из layout.js вшиваются в editor.src.html)
const L = require('./layout.js'), fs = require('fs');
const data = { zones: L.zones, items: L.items, spines: L.spines, river: L.river, road: L.road, lake: L.lake, bridges: L.bridges, marks: L.marks };
fs.writeFileSync(__dirname + '/editor.html', fs.readFileSync(__dirname + '/editor.src.html', 'utf8').replace('/*DATA*/', JSON.stringify(data)));
console.log('ok');
