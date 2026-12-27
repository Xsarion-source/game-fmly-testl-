const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = fs.readFileSync(__dirname + '/fixtures/save.json', 'utf8');
  await p.addInitScript(s => { localStorage.setItem('farm-save-v1', s); }, save);
  await p.goto(GAME); await p.waitForTimeout(800);
  console.log(JSON.stringify(await p.evaluate(() => ({ up: [S.up.bakery, S.up.dhouse, S.up.press, S.up.floral], tut: S.tut, bar: !!document.getElementById('tutBar'), locked: [...Object.keys(BAKE), ...Object.keys(DAIRY), ...Object.keys(PRESS), ...Object.keys(FLORAL)].filter(r => !recipeOpen(r)), coins: S.coins }))), errs);
  await b.close();
})();
