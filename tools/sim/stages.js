// Этапы игры для чит-меню: сохранения из tests/fixtures/stages/lvN.json → коды в const STAGES в index.html.
// Новые этапы: SNAP=папка node tools/sim/sim.js $PWD/index.html 336 tests/out/sim.json (бот кладёт lvN.json на каждом уровне),
// нужные скопировать в tests/fixtures/stages/ и запустить: node tools/sim/stages.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.resolve(__dirname, '../..'), dir = root + '/tests/fixtures/stages', file = root + '/src/index.html';
const list = fs.readdirSync(dir).filter(f => /^lv\d+\.json$/.test(f)).map(f => [+f.match(/\d+/)[0], f]).sort((a, b) => a[0] - b[0]);
const rows = list.map(([L, f]) => {
  const o = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
  const t = zlib.gzipSync(JSON.stringify(o), { level: 9 }).toString('base64');
  return `  { t: '⭐${L}', day: ${o.day}, coins: ${Math.round(o.coins)}, code: 'FARM1:${t.length}:${t}.' },`;
});
let s = fs.readFileSync(file, 'utf8');
const re = /const STAGES = \[\n(?:  \{ t: .*\n)*\];/;
if (!re.test(s)) throw new Error('нет const STAGES в index.html');
s = s.replace(re, () => `const STAGES = [\n${rows.join('\n')}\n];`);
fs.writeFileSync(file, s);
console.log(list.map(([L]) => '⭐' + L).join(' '), '—', rows.reduce((a, r) => a + r.length, 0), 'байт');
