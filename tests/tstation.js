// 🚉 Ж/Д станция: покупка ночью тапом по табличке, утром поезд приходит и встаёт у перрона, вечером уезжает; в воскресенье поездов нет
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const scr = (x, y, z) => p.evaluate(([x, y, z]) => { const c = lift(x, y, z); return { x: c.x * zoom + cw / 2 - cam.x * zoom, y: c.y * zoom + ch / 2 - cam.y * zoom }; }, [x, y, z]);
  await p.evaluate(() => { closeNight(); S.night = true; S.coins = 200000; const c = iso(45.5, -6); zoom = 1; cam.x = c.x; cam.y = c.y; camFree = true; });
  await p.waitForTimeout(300);
  let q = await scr(45.5, -3.5, 20); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);   // табличка зоны → карточка улучшения
  await p.screenshot({ path: OUT + 'station-tap.png' }); if (await p.evaluate(() => $('sheet').dataset.view) !== 'up:station') errs.push('табличка не открыла станцию: ' + await p.evaluate(() => $('sheet').dataset.view));
  await p.locator('#sheet button', { hasText: '80000' }).first().click({ timeout: 3000 }).catch(e => errs.push('нет кнопки')); await p.waitForTimeout(300);
  if (await p.evaluate(() => S.up.station) !== 1) errs.push('не купили');
  const r = await p.evaluate(() => {
    closeNight(); S.night = false; S.day = 15; trainRun = null; trainSeen = ''; S.t = DAY_LEN * .02;   // день 15 — понедельник
    const o = {}; for (let i = 0; i < 2000 && trainRun?.st !== 'stop'; i++) { updateTrain(.02); S.t += .02; } o.arr = S.t / DAY_LEN;
    o.stop = trainRun?.st; o.cars = trainRun ? trainCarsAt(trainRun).map(c => c.x) : []; o.plat = [STP.x0, STP.x1];
    S.t = DAY_LEN * .5; for (let i = 0; i < 50; i++) updateTrain(.02); o.still = trainRun?.st;
    S.t = DAY_LEN * .8; for (let i = 0; i < 2000 && trainRun; i++) updateTrain(.02); o.gone = trainRun;
    S.t = DAY_LEN * .82; for (let i = 0; i < 50; i++) updateTrain(.02); o.evening = trainRun;   // вечернего поезда нет
    S.day = 21; trainRun = null; S.t = DAY_LEN * .2; for (let i = 0; i < 50; i++) updateTrain(.02); o.sun = trainRun;   // воскресенье
    S.day = 16; trainRun = null; S.t = DAY_LEN * .4; updateTrain(.02); o.late = trainRun?.st;   // зашли днём — поезд уже стоит
    return o; });
  if (r.stop !== 'stop') errs.push('поезд не встал у перрона'); console.log('прибыл в', r.arr.toFixed(3));
  const coach = r.cars[r.cars.length - 1]; if (coach < r.plat[0] || coach > r.plat[1]) errs.push('вагон не у перрона: ' + coach);
  if (r.still !== 'stop') errs.push('днём поезд уехал');
  if (r.gone) errs.push('вечером поезд не уехал');
  if (r.evening) errs.push('вечером пришёл второй поезд');
  if (r.sun) errs.push('в воскресенье пришёл поезд');
  if (r.late !== 'stop') errs.push('днём после загрузки поезда нет');
  await p.evaluate(() => { S.day = 16; trainRun = null; S.t = DAY_LEN * .4; S.weather = 'sun'; const c = iso(47, -13); cam.x = c.x; cam.y = c.y; });
  await p.waitForTimeout(800); await p.screenshot({ path: OUT + 'station.png' });
  console.log('tstation', errs); await b.close(); process.exit(errs.length ? 1 : 0);   // как в run.sh: последняя строка кончается списком ошибок ([] — всё хорошо)
})();
