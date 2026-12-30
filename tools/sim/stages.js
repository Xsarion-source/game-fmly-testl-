// Этапы игры для чит-меню: сохранения из tests/fixtures/stages/lvN.json → коды в const STAGES в index.html.
// Новые этапы: SNAP=папка node tools/sim/sim.js $PWD/index.html 336 tests/out/sim.json (бот кладёт lvN.json на каждом уровне),
// нужные скопировать в tests/fixtures/stages/ и запустить: node tools/sim/stages.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.resolve(__dirname, '../..'), dir = root + '/tests/fixtures/stages', file = root + '/src/index.html';
const list = fs.readdirSync(dir).filter(f => /^lv\d+\.json$/.test(f)).map(f => [+f.match(/\d+/)[0], f]).sort((a, b) => a[0] - b[0]);
// бот копил без предела — запас этапа укладываем в склад (85 %): большие кучи срезаются до общего уровня, разнообразие остаётся
const CAP = [200, 400, 600, 800, 1100, 1500, 2000, 2700, 3600, 4800, 6000], NEED = [1, 3, 6, 8, 10, 13, 16, 19, 22, 25, 28];   // как STORE в игре
for (const [L, f] of list) {
  const o = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); if (o.store?.v === 2) continue;
  let l = NEED.filter(n => n <= L).length - 1; if (!o.up.store) l = Math.min(l, 2);
  const ids = Object.keys(o.inv).filter(k => o.inv[k] > 0 && !k.startsWith('sp_')), sum = T => ids.reduce((a, k) => a + Math.min(o.inv[k], T) * (k === 'pumpkin' ? 2 : 1), 0);
  let T = Math.max(0, ...ids.map(k => o.inv[k])); while (T > 1 && sum(T) > CAP[l] * .85) T--;
  for (const k of ids) o.inv[k] = Math.min(o.inv[k], T);
  o.store = { lvl: l, v: 2 }; fs.writeFileSync(dir + '/' + f, JSON.stringify(o)); console.log('⭐' + L, 'уровень', l, 'куча до', T);
}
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
