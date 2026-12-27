// Ткацкая, овчарня, свинарник — снимки как на телефоне. node tools/proto/yard-shot.js [префикс]
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs'); const PRE = process.argv[2] || 'yard';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.weave = Math.max(1, s.up.weave||0); s.up.sty = Math.max(1, s.up.sty||0); s.up.fold = Math.max(1, s.up.fold||0);
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { let d = S.day; while (season(d).id !== 'summer' || isRest(d)) d++; S.day = d; S.night = false; S.t = DAY_LEN * .35; S.weather = 'sun'; try { closeNight(); } catch {} });
  await p.addStyleTag({ content: '#toast, #overlay { display: none !important }' }); await p.evaluate(() => { for (const e of document.querySelectorAll('button')) if (e.textContent.includes('Начать день')) e.style.display = 'none'; });
  for (const [k, x, y, z] of (process.env.RACK ? [["rack", 41.75, 12.75, 4]] : process.env.PENS ? [["pfold", 42.5, 12.8, 1.5], ["psty", 18, -7, 1.5]] : [["weave", 28, -3, 2.2], ["fold", 43, 11, 2.0], ["sty", 18.5, -10.5, 2.0]])) {
    await p.evaluate(([x, y, z]) => { const c = iso(x, y); zoom = z; cam.x = c.x; cam.y = c.y - 30; camFree = true; }, [x, y, z]);
    if (process.env.RACK) await p.evaluate(() => sheepState.forEach(c => { c.x = 44.3; c.y = 14.4; c.wait = 99; c.moving = false; }));
    if (process.env.DIRTY) await p.evaluate(() => { pigState.forEach((c, i) => { c.dirty = [1, .6, .3, 0][i % 4]; c.mud = false; c.x = 16.5 + i * .8; c.y = -8; c.wait = 99; c.moving = false; }); sheepState.forEach((c, i) => { c.x = 41.4 + (i % 2) * .5; c.y = 13.35 + (i > 1 ? .5 : 0); c.graze = true; c.wait = 99; c.moving = false; }); });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + `${PRE}-${k}.png` });
  }
  console.log(errs); await b.close();
})();
