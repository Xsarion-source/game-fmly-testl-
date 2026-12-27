// Станция: снимки как на телефоне. node tools/proto/station-shot.js [префикс] [сезон]
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs'); const PRE = process.argv[2] || 'station', SEA = process.argv[3] || 'summer';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.station = 1;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  if (process.env.SIGN) await p.evaluate(k => { ST_SIGN = k; }, process.env.SIGN);
  await p.evaluate(sea => { let d = S.day; while (season(d).id !== sea || isRest(d)) d++; S.day = d; S.night = false; S.t = DAY_LEN * .35; S.weather = 'sun'; try { closeNight(); } catch {} }, SEA);
  await p.addStyleTag({ content: '#toast, #overlay { display: none !important }' }); await p.evaluate(() => { for (const e of document.querySelectorAll('button')) if (e.textContent.includes('Начать день')) e.style.display = 'none'; });
  for (const [k, x, y, z] of [[process.env.NEAR ? 'near' : 'near', +(process.env.NX || 48), -12, 1.3], ['all', 46, -10, 1]]) {
    await p.evaluate(([x, y, z]) => { const c = iso(x, y); zoom = z; cam.x = c.x; cam.y = c.y - 30; camFree = true; }, [x, y, z]);
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + `${PRE}-${k}.png` });
  }
  console.log(errs); await b.close();
})();
