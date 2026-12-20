// node docs/map/halve.js → docs/map/layout_x2.js: ваша расстановка (user.json + user_cells.json) в клетках вдвое крупнее (✕2: координаты делятся на 2)
const fs = require('fs'), L = require('./layout.js'), U = require('./user.json'), cells = require('./user_cells.json');
const h0 = v => Math.round(v / 2), rect = r => { const x0 = h0(r[0]), y0 = h0(r[1]); return [x0, y0, Math.max(x0 + 1, h0(r[2])), Math.max(y0 + 1, h0(r[3]))]; };
const byN = new Map(L.items.map(i => [i.n, i]));
const items = U.items.map(u => { const b = byN.get(u.n) || {}, o = { ...b, ...u }; delete o.r; delete o.fin; o.fin = rect(u.r);
  if (o.t === 'a') o.step = o.step >= 2 ? o.step / 2 : o.step;   // деревья: одна на клетку (было через клетку); ульи — тоже по одному в клетку
  if (o.note && /в игре 3×3, итог 4×4/.test(o.note)) o.note = 'в новых клетках (×2)';
  return o; });
const zones = U.zones.map(z => ({ n: z.n, fin: rect(z.r) }));
const solid = (a, b) => items.some(i => i.fin && i.t !== 'p' && i.t !== 's' && i.t !== 'm' && a >= i.fin[0] && a < i.fin[2] && b >= i.fin[1] && b < i.fin[3]);   // клетки дорожек под зданием/грядкой после деления отбрасываем
const seen = new Set(), spines = []; for (const k of cells) { const [x, y] = k.split(',').map(Number), a = Math.floor(x / 2), b = Math.floor(y / 2), kk = a + ',' + b; if (!seen.has(kk) && !solid(a, b)) { seen.add(kk); spines.push([a, b, a + 1, b + 1]); } }
const road = (r => [-22, r[1], 43, r[3]])(rect(L.road)), river = (r => [r[0], -17, r[2], r[3]])(rect(L.river));
const lakeR = [Math.round(L.lake.x / 2 - L.lake.rx / 2), Math.round(L.lake.y / 2 - L.lake.ry / 2), Math.round(L.lake.x / 2 + L.lake.rx / 2), Math.round(L.lake.y / 2 + L.lake.ry / 2)];
// дорога, река, озеро и мосты — тоже блоки (t: r, w, k), их можно двигать и растягивать
items.push({ n: 'Дорога', t: 'r', c: '#b9b3a3', fin: road }, { n: 'Река', t: 'w', c: '#a9d3ea', fin: river }, { n: 'Озеро', t: 'w', shape: 'e', c: '#a9d3ea', fin: lakeR });
L.bridges.map(rect).forEach((r, k) => items.push({ n: 'Мост ' + (k + 1), t: 'k', c: '#b08050', fin: r }));
const out = { scale: 2, gap: { n: 2, d: 1 }, bounds: [-22, -17, 65, 49], zones, items, spines, river, road, lake: { x: (lakeR[0] + lakeR[2]) / 2, y: (lakeR[1] + lakeR[3]) / 2, rx: (lakeR[2] - lakeR[0]) / 2, ry: (lakeR[3] - lakeR[1]) / 2 }, bridges: L.bridges.map(rect), marks: [] };
fs.writeFileSync(__dirname + '/layout_x2.js', '// Карта ×2: клетка вдвое крупнее (получена делением координат ваших правок на 2). node docs/map/halve.js\nmodule.exports = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('items', items.length, 'spine cells', spines.length, 'river', out.river, 'road', out.road);
