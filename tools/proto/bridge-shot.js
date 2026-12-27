// Мосты над рекой: дорожный, пешеходный (eastOpen), ж/д (станция) — до и после новой рисовки. node tools/proto/bridge-shot.js [new]
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: +(process.env.DSF || 1) }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true;
  s.up = s.up || {}; s.up.east = Math.max(1, s.up.east || 0); s.up.station = Math.max(1, s.up.station || 0);
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);

  await p.evaluate(() => { let d = S.day; while (season(d).id !== 'summer') d++; S.day = d; S.night = false; S.t = DAY_LEN * .3; S.weather = 'sun'; try { closeNight(); } catch {} });
  await p.evaluate(e => { window.BX = e[0]; window.BY = e[1]; }, [+(process.env.BX || 0), +(process.env.BY || 0)]);
  const tag = process.argv[2] || 'now';
  for (const [k, x, y] of await p.evaluate(() => [['road', W + 1.9 + (window.BX || 0), ROAD + 1 + (window.BY || 0)], ['foot', W + 1.9 + (window.BX || 0), 8.5], ['rail', riverCX(RAIL_Y + .5), RAIL_Y + .5]])) {
    await p.evaluate(([x, y, z]) => { const c = iso(x, y); zoom = z; cam.x = c.x; cam.y = c.y; camFree = true; }, [x, y, +(process.env.Z || 1.6)]);
    await p.waitForTimeout(500); if (process.env.MARK && k === 'foot') console.log(JSON.stringify(await p.evaluate(() => [[38, 8], [38, 9], [35, 8], [35, 9], [FOOTB.x1, FOOTB.y0], [FOOTB.x1, FOOTB.y1], [FOOTB.x0, FOOTB.y1]].map(([x, y]) => { const c = iso(x, y); return [x, y, Math.round((c.x * zoom + cw / 2 - cam.x * zoom - 45) * 2), Math.round((c.y * zoom + ch / 2 - cam.y * zoom - 200) * 2)]; }))));
    await p.screenshot({ path: OUT + `br-${tag}-${k}.png`, clip: { x: 45, y: 200, width: 300, height: 300 } });
  }
  console.log(errs); await b.close();
})();
