// 🎣 Рыбалка на озере: зона «Берег озера», воскресенье → окно «Выходной» → фермер идёт на мостки → мини-игра настоящими нажатиями
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' / ')));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv3.json', 'utf8')); s.tut = { done: 1 }; s.started = true; delete s.quests; if (s.fish) delete s.fish;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const scr = (x, y, z) => p.evaluate(([x, y, z]) => { const c = lift(x, y, z); return { x: c.x * zoom + cw / 2 - cam.x * zoom, y: c.y * zoom + ch / 2 - cam.y * zoom }; }, [x, y, z]);
  const look = (x, y) => p.evaluate(([x, y]) => { const c = iso(x, y); zoom = 1.2; cam.x = c.x; cam.y = c.y; camFree = true; }, [x, y]);
  // первая неделя: деда нет, мостки — подсказка
  await p.evaluate(() => { closeNight(); S.day = 3; S.night = false; S.t = DAY_LEN * .3; S.weather = 'sun'; S.quests = {}; S.fish.rod = 0; }); await look(36, 27.5); await p.waitForTimeout(300);
  let q = await scr(36.5, 27.5, 4); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
  if (await p.evaluate(() => $('overlay').classList.contains('show') || !$('toast').textContent.includes('Матвей'))) errs.push('в 1-ю неделю мостки: ' + await p.evaluate(() => $('toast').textContent));
  // второе воскресенье: дед на мостках с «!», в окне «Выходной» — его задание
  await p.evaluate(() => { let d = 14; while (!isRest(d)) d++; S.day = d; S.t = DAY_LEN * .3; S.inv.wheat = 20; S.inv.sunflower = 4; P.x = 7.5; P.y = 12.5; path = []; tasks = []; });
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'fish-matvey.png' });
  await p.evaluate(() => openSunday()); await p.waitForTimeout(200);
  if (!(await p.evaluate(() => $('sheet').innerText.includes('Дед Матвей')))) errs.push('в «Выходном» нет задания деда');
  await p.locator('#sheet .up', { hasText: 'Матвей' }).click({ timeout: 3000 }).catch(e => errs.push('нет плитки задания')); await p.waitForTimeout(300);
  if (await p.evaluate(() => $('sheet').dataset.view) !== 'quest:rod') errs.push('не открылось задание');
  if (await p.evaluate(() => !$('sheet').querySelector('button[disabled]'))) errs.push('семечек мало, а «Отдать» доступно');
  await p.screenshot({ path: OUT + 'fish-quest.png' });
  await p.evaluate(() => { closeNight(); S.inv.sunflower = 12; }); await p.waitForTimeout(200);
  q = await scr(35.5, 27.5, 30); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300);   // тап по деду на мостках
  if (await p.evaluate(() => $('sheet').dataset.view) !== 'quest:rod') errs.push('тап по мосткам не открыл задание: ' + await p.evaluate(() => $('sheet').dataset.view));
  await p.locator('#sheet button', { hasText: 'Отдать' }).click({ timeout: 3000 }).catch(e => errs.push('нет кнопки Отдать')); await p.waitForTimeout(200);
  const qs = await p.evaluate(() => [S.quests.rod, S.fish.rod, S.inv.wheat, S.inv.sunflower]); if (qs.join() !== '2,1,5,2') errs.push('задание: ' + qs);
  await p.locator('#sheet button', { hasText: 'Порыбачить' }).click({ timeout: 3000 }).catch(e => errs.push('нет кнопки Порыбачить'));
  for (let i = 0; i < 120 && !(await p.evaluate(() => !!FG)); i++) await p.evaluate(() => { for (let k = 0; k < 10; k++) step(.05); });
  if (!(await p.evaluate(() => !!FG))) errs.push('фермер не дошёл до мостков: ' + await p.evaluate(() => [P.x, P.y].map(v => v.toFixed(1))));
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'fish-aim.png' }); if (errs.length) { console.log('tfish', errs); process.exit(1); }
  // заброс
  await p.mouse.click(195, 400); await p.waitForTimeout(1200);
  const st1 = await p.evaluate(() => [FG.st, S.fish.bait]); if (st1[0] !== 'wait' || st1[1] !== 7) errs.push('заброс: ' + st1);
  // подманиваем: дёргаем раз в 0,7 с, пока не клюнет; на поклёвке подсекаем; вываживаем, держа натяжение в зелёной зоне; до 4 забросов
  let res = [];
  for (let cast = 0; cast < 4; cast++) {
    if (cast) { await p.locator('#fishRes button', { hasText: 'Ещё заброс' }).click(); await p.waitForTimeout(200); await p.mouse.click(195, 400); await p.waitForTimeout(1200); }
    let st = '';
    for (let i = 0; i < 80; i++) { st = await p.evaluate(() => FG.st); if (st === 'bite') { if (!cast) await p.screenshot({ path: OUT + 'fish-bite.png' }); await p.mouse.click(195, 400); break; } if (st === 'wait') { if (i === 3 && !cast) await p.screenshot({ path: OUT + 'fish-wait.png' }); await p.mouse.click(195, 400); } await p.waitForTimeout(700); }
    if (st !== 'bite') { errs.push('не клюнуло: ' + st); break; }
    for (let i = 0; i < 500; i++) { const g = await p.evaluate(() => FG.st === 'fight' ? (FG.warn || FG.pull > 0 ? 9 : FG.ten) : -1); if (g < 0) break; if (i === 15 && !cast) await p.screenshot({ path: OUT + 'fish-fight.png' }); if (g < .42) await p.mouse.click(195, 400); await p.waitForTimeout(80); }
    res = await p.evaluate(() => [FG.res, FG.kind, S.inv[FG.kind] || 0, S.fish.n, S.fish.bait]); console.log('заброс', cast + 1, res);
    if (res[0] === 'caught') break;
  }
  if (res[0] !== 'caught') errs.push('за 4 заброса не поймали: ' + res[0]);
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'fish-res.png' });
  await p.locator('#fishRes button', { hasText: 'Домой' }).click().catch(e => errs.push('нет кнопки Домой'));
  if (await p.evaluate(() => !!FG)) errs.push('окно не закрылось');
  // будний день: тап по мосткам — подсказка, рыбалки нет; зимой море не замерзает, тап по мосткам в воскресенье ведёт на рыбалку
  await p.evaluate(() => { S.day += 1; S.t = DAY_LEN * .3; const c = iso(36, 27.5); zoom = 1; cam.x = c.x; cam.y = c.y; camFree = true; });
  await p.waitForTimeout(300); q = await scr(36, 27.5, 4); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
  if (await p.evaluate(() => !!FG || $('toast').textContent.includes('воскресеньям') === false)) errs.push('в будни мостки: ' + await p.evaluate(() => $('toast').textContent));
  await p.evaluate(() => { let d = S.day; while (!(isRest(d) && season(d).id === 'winter')) d++; S.day = d; S.night = false; S.t = DAY_LEN * .3; P.x = LAKE_SPOT.x + .5; P.y = LAKE_SPOT.y + .5; path = []; tasks = []; const c = iso(36, 27.5); cam.x = c.x; cam.y = c.y; });
  await p.waitForTimeout(300); q = await scr(36, 27.5, 4); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => !!FG))) errs.push('зимой мостки не открыли рыбалку');
  else { if (await p.evaluate(() => S.fish.bait) !== 8) errs.push('новое воскресенье — наживка не обновилась'); await p.mouse.click(195, 400); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + 'fish-winter.png' }); }
  // снасти: ⭐16 — кукуруза (лещ), ⭐25 — длинные мостки и мясо; выбор наживки — настоящим нажатием, заброс тратит кукурузу
  await p.evaluate(() => { closeFishing(); S.up.tackle = 2; S.inv.corn = 5; S.inv.beef = 2; S.fish.lure = 'worm'; S.fish.d = 0; let d = S.day + 1; while (!isRest(d)) d++; S.day = d; S.night = false; P.x = LK_COL + .5; P.y = LK_ROW + .5; path = []; tasks = []; goFishing(); });
  if (await p.evaluate(() => PIER.x1 < 40 || LAKE_SPOT.x !== 39)) errs.push('мостки не стали длиннее');
  for (let i = 0; i < 80 && !(await p.evaluate(() => !!FG)); i++) await p.waitForTimeout(250);
  if (!(await p.evaluate(() => !!FG))) errs.push('фермер не дошёл до конца длинных мостков: ' + await p.evaluate(() => [P.x.toFixed(1), P.y.toFixed(1), path.length, tasks.length, $('toast').textContent]));
  else { const chips = await p.$$('#fgLure button'); if (chips.length !== 3) errs.push('наживок не три: ' + chips.length);
    else { await chips[1].click(); await p.waitForTimeout(150); const bb = await p.locator('#fgBtn').boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(150);
      const r = await p.evaluate(() => [S.inv.corn, FG.lure, FG.st]); if (r[0] !== 4 || r[1] !== 'corn' || r[2] !== 'fly') errs.push('заброс на кукурузу: ' + r); }
    await p.evaluate(() => closeFishing()); }
  console.log('tfish', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})();
