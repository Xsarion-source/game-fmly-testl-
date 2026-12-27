// node docs/map/import.js <файл с текстом «Копировать» из редактора> → user_x2.json (блоки, зоны, дорожки, планы) и wild_x2.json (деревья).
// Дальше как обычно: editor_build.js → tools/blockout/paths.js → tools/blockout/build.js; изменились размеры или картинки — ещё tools/blockout/shots.js и снова editor_build.js.
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), N = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), O = JSON.parse(fs.readFileSync(at('user_x2.json'), 'utf8'));
if (!Array.isArray(N.items) || !N.items.length || !Array.isArray(N.zones)) throw new Error('это не похоже на текст из редактора');
const { trees, ...rest } = N, was = new Map(O.items.map(i => [i.n, i])), now = new Set(N.items.map(i => i.n));
const add = N.items.filter(i => !was.has(i.n)).map(i => i.n), gone = O.items.filter(i => !now.has(i.n)).map(i => i.n), moved = N.items.filter(i => was.has(i.n) && was.get(i.n).r.join() !== i.r.join()).map(i => `${i.n}: ${was.get(i.n).r} → ${i.r}`);
fs.writeFileSync(at('user_x2.json'), JSON.stringify({ ...O, ...rest, ...(trees ? { treesByHand: 1 } : {}) }));   // levelsByHand (из редактора) — уровни у блоков и зон, где они отличаются от игровых; pathLv — ⭐ у клеток дорожек
   // treesByHand — деревья расставлены руками, place_wild.js их больше не трогает
console.log('сдвинуто:', moved.length ? '\n  ' + moved.join('\n  ') : 'ничего', '\nновое:', add.join(', ') || 'нет', '\nубрано:', gone.join(', ') || 'нет');
if (trees) { const old = new Set(JSON.parse(fs.readFileSync(at('wild_x2.json'), 'utf8')).map(String)), K = {}; for (const [k] of trees) K[k] = (K[k] || 0) + 1; fs.writeFileSync(at('wild_x2.json'), '[\n' + trees.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); console.log('деревьев', trees.length, K, 'новых или сдвинутых', trees.filter(t => !old.has(String(t))).length); }
