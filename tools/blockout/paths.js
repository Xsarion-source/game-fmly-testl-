// node tools/blockout/paths.js → docs/map/user_cells_x2.json: клетки дорожек ровно как их считает редактор карты (магистрали + дорожки к дверям − стёртые) на финальном этапе, в клетках карты ×2.
// База — layout_x2.js; если есть docs/map/user_x2.json (экспорт «Копировать» из редактора ×2) — он поверх.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), UP = path.join(root, 'docs/map/user_x2.json');
const U = fs.existsSync(UP) ? JSON.parse(fs.readFileSync(UP, 'utf8')) : null;
(async () => {
  const b = await chromium.launch(), pg = await b.newPage();
  await pg.goto('file://' + path.join(root, 'docs/map/editor.html'));
  const cells = await pg.evaluate(U => {
    if (U) { const f = fresh(), byN = new Map(f.items.map(i => [i.n, i]));
      M = { items: U.items.map((u, k) => ({ ...(byN.get(u.n) || { step: 0, rows: null, col0: '', note: '', g: '', c: '' }), ...u, id: 'u' + k, r: u.r })), zones: U.zones.map((z, k) => ({ id: 'z' + k, n: z.n, r: z.r })), pa: Object.fromEntries((U.pathsAdded || []).map(k => [k, 1])), pd: Object.fromEntries((U.pathsErased || []).map(k => [k, 1])) }; }
    else M = fresh();
    $('lv').value = 40; const A = analyse(), s = new Set(A.sp); A.paths.forEach(k => { if (!roadSet.has(k) && !PD()[k]) s.add(k); }); return [...s];
  }, U);
  fs.writeFileSync(path.join(root, 'docs/map/user_cells_x2.json'), JSON.stringify(cells)); console.log('клеток дорожек:', cells.length, U ? '(с user_x2.json)' : '(из layout_x2.js)'); await b.close();
})();
