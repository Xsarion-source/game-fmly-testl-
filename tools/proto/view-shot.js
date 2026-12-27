// Обычные скриншоты как на телефоне (без всплывающих сообщений): автомост, пешеходный мост, озеро. node tools/proto/view-shot.js
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.east = Math.max(1, s.up.east || 0);
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { let d = S.day; while (season(d).id !== 'summer' || isRest(d)) d++; S.day = d; S.night = false; S.t = DAY_LEN * .35; S.weather = 'sun'; try { closeNight(); } catch {} });
  await p.addStyleTag({ content: '#toast, #overlay { display: none !important }' }); await p.evaluate(() => { for (const e of document.querySelectorAll('button')) if (e.textContent.includes('Начать день')) e.style.display = 'none'; });
  for (const [k, x, y] of await p.evaluate(() => [['road', W + 2, ROAD + 1], ['foot', W + 1.8, 8.5], ['lake', LAKE.x - 2, LAKE.y - 2]])) {
    await p.evaluate(([x, y]) => { const c = iso(x, y); zoom = 1.1; cam.x = c.x; cam.y = c.y; camFree = true; }, [x, y]);
    await p.waitForTimeout(600); await p.screenshot({ path: OUT + `view-${k}.png` });
  }
  console.log(errs); await b.close();
})();
