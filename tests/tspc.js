// 🚃 особый вагон (⭐32): раз в неделю в свой день цепляется к поезду, своё окно и покупка, отметка в расписании; до ⭐32 — нет
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.station = 1; s.coins = 50000;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const scr = (x, y, z) => p.evaluate(([x, y, z]) => { const c = lift(x, y, z); return { x: c.x * zoom + cw / 2 - cam.x * zoom, y: c.y * zoom + ch / 2 - cam.y * zoom }; }, [x, y, z]);
  const view = () => p.evaluate(() => $('overlay').classList.contains('show') ? $('sheet').dataset.view : null);
  // до ⭐32 особого вагона нет
  const pre = await p.evaluate(() => ({ on: spcOn(), any: Array.from({ length: 14 }, (_, k) => spcDay(S.day + k)).some(Boolean), reg: Array.from({ length: 30 }, (_, k) => wagonOffer(k + 1)).flat().some(o => SPC.includes(o.id)) }));
  if (pre.on || pre.any) errs.push('особый вагон до ⭐32: ' + JSON.stringify(pre));
  if (pre.reg) errs.push('товары особого вагона попали в товарный');
  // ⭐32: ровно один день в неделю, не воскресенье, не в день подкормки
  const wk = await p.evaluate(() => { S.xp = LVL_XP(SPC_LVL); const o = []; for (let w = 0; w < 8; w++) { const ds = [1, 2, 3, 4, 5, 6, 7].map(k => w * 7 + k).filter(d => spcDay(d)); o.push([ds.length, ds.every(d => cal(d).dow !== 6 && !fertDay(d))]); } return o; });
  if (!wk.every(([n, ok]) => n === 1 && ok)) errs.push('дни особого вагона: ' + JSON.stringify(wk));
  const day = await p.evaluate(() => { let d = S.day + 1; while (!spcDay(d)) d++; return d; });
  await p.evaluate(d => { closeNight(); closeLvl?.(); S.night = false; S.day = d; S.t = DAY_LEN * .02; trainRun = null; trainSeen = ''; const c = iso(46, -13); zoom = 1; cam.x = c.x; cam.y = c.y; camFree = true; }, day);
  await p.evaluate(() => { for (let i = 0; i < 3000 && trainRun?.st !== 'stop'; i++) { updateTrain(.02); S.t += .02; } });
  await p.waitForTimeout(400);
  const cars = await p.evaluate(() => trainCarsAt(trainRun).map(c => c.k + ':' + c.x.toFixed(1)));
  if (!cars.some(c => c.startsWith('spc'))) errs.push('нет особого вагона в составе: ' + cars);
  await p.screenshot({ path: OUT + 'spc-train.png' });
  // тап по особому вагону — его окно
  const sx = await p.evaluate(() => trainCarsAt(trainRun).find(c => c.k === 'spc').x);
  let q = await scr(sx, -15.5, 40); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  if (await view() !== 'special') errs.push('тап по особому вагону: ' + await view());
  await p.screenshot({ path: OUT + 'spc-win.png' });
  const before = await p.evaluate(() => ({ c: S.coins, o: spcOffer()[0], inv: S.inv.pineapple || 0 }));
  await p.locator('#sheet .stn-buy button').first().click(); await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ c: S.coins, inv: S.inv.pineapple || 0, left: wagonLeft(spcOffer()[0]), v: $('sheet').dataset.view }));
  if (before.c - after.c !== before.o.p || after.inv !== before.inv + 1 || after.left !== before.o.n - 1 || after.v !== 'special') errs.push('покупка: ' + JSON.stringify([before, after]));
  await p.evaluate(() => closeNight());
  // станция: кнопка особого вагона и отметка в расписании
  q = await scr(46.5, -11.2, 30); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  if (await view() !== 'station') errs.push('вокзал: ' + await view());
  if (!(await p.locator('#sheet .stn-sch .today.spc').count())) errs.push('нет отметки в расписании');
  await p.screenshot({ path: OUT + 'spc-station.png' });
  await p.locator('#sheet .stn-spc').click(); await p.waitForTimeout(300);
  if (await view() !== 'special') errs.push('кнопка станции не открыла особый вагон');
  // рецепты: сок из ананаса открыт в цехе
  const rc = await p.evaluate(() => ({ r: recipeOpen('juicePine'), m: canMake('pineapple', 'in'), o: canMake('juicePine') }));
  if (!rc.r || !rc.m || rc.o) errs.push('рецепты: ' + JSON.stringify(rc));
  console.log('tspc', cars.join(' '), errs); await b.close(); process.exit(errs.length ? 1 : 0);
})();
