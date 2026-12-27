// Сад: домик соков, букетная мастерская, пасека — снимки как на телефоне. node tools/proto/garden-shot.js [префикс]
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs'); const PRE = process.argv[2] || 'garden';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.hive = 4; s.up.press = 3; s.up.floral = 3;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { let d = S.day; while (season(d).id !== 'summer' || isRest(d)) d++; S.day = d; S.night = false; S.t = DAY_LEN * .35; S.weather = 'sun'; try { closeNight(); } catch {} });
  await p.addStyleTag({ content: '#toast, #overlay { display: none !important }' }); await p.evaluate(() => { for (const e of document.querySelectorAll('button')) if (e.textContent.includes('Начать день')) e.style.display = 'none'; });
  for (const [k, x, y, z] of [['press', -1, 4, 2.2], ['floral', -1, 12, 2.2], ['hive', -12.5, 11.5, 2.2], ['all', -6, 8, 1]]) {
    await p.evaluate(([x, y, z]) => { const c = iso(x, y); zoom = z; cam.x = c.x; cam.y = c.y - 30; camFree = true; }, [x, y, z]);
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + `${PRE}-${k}.png` });
  }
  console.log(errs); await b.close();
})();
