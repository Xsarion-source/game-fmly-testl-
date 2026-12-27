// 🚂 станция и вагон: тап по вокзалу — окно станции (расписание, миниатюра), тап по стоящему поезду — вагон, покупка за монеты
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.station = 1; s.coins = 50000;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const scr = (x, y, z) => p.evaluate(([x, y, z]) => { const c = lift(x, y, z); return { x: c.x * zoom + cw / 2 - cam.x * zoom, y: c.y * zoom + ch / 2 - cam.y * zoom }; }, [x, y, z]);
  const view = () => p.evaluate(() => $('overlay').classList.contains('show') ? $('sheet').dataset.view : null);
  await p.evaluate(() => { closeNight(); closeLvl?.(); S.night = false; S.day = 15; S.t = DAY_LEN * .02; trainRun = null; trainSeen = ''; const c = iso(46, -12); zoom = 1; cam.x = c.x; cam.y = c.y; camFree = true; });
  await p.waitForTimeout(300);
  // поезда ещё нет: тап по вокзалу — окно станции с расписанием
  let q = await scr(46.5, -11.2, 30); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  if (await view() !== 'station') errs.push('вокзал не открыл станцию: ' + await view());
  await p.screenshot({ path: OUT + 'station-win.png' });
  const t1 = await p.evaluate(() => $('sheet').innerText); if (!/Следующий поезд/.test(t1)) errs.push('нет расписания');
  await p.evaluate(() => closeNight());
  // поезд встал у перрона
  await p.evaluate(() => { for (let i = 0; i < 3000 && trainRun?.st !== 'stop'; i++) { updateTrain(.02); S.t += .02; } });
  await p.waitForTimeout(300);
  q = await scr(46.5, -11.2, 30); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  if (await view() !== 'station') errs.push('вокзал с поездом не открыл станцию');
  await p.screenshot({ path: OUT + 'station-win2.png' });
  await p.locator('#sheet .stn.here').click(); await p.waitForTimeout(300);
  if (await view() !== 'wagon') errs.push('миниатюра не открыла вагон');
  await p.screenshot({ path: OUT + 'wagon-win.png' });
  const before = await p.evaluate(() => ({ c: S.coins, o: wagonOffer()[0] }));
  await p.locator('#sheet .stn-buy button').first().click(); await p.waitForTimeout(300);
  const after = await p.evaluate(id => ({ c: S.coins, n: S.inv[id] || 0, left: wagonLeft(wagonOffer()[0]) }), before.o.id);
  if (before.c - after.c !== before.o.p || after.left !== before.o.n - 1) errs.push('покупка не прошла: ' + JSON.stringify([before, after]));
  await p.evaluate(() => closeNight()); await p.waitForTimeout(200);
  // тап по самому поезду (тендер виден справа от вокзала)
  const tx = await p.evaluate(() => { const x = trainCarsAt(trainRun)[1].x, c = iso(x, -15); cam.x = c.x; cam.y = c.y; return x; }); await p.waitForTimeout(300);
  q = await scr(tx, -15.5, 30); await p.screenshot({ path: OUT + 'wagon-tap.png' }); console.log(q, tx); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  if (await view() !== 'wagon') errs.push('тап по поезду не открыл вагон: ' + await view());
  console.log('twagon', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})();
