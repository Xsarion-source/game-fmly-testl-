// 🏪 лавка станции: подкормки для грядок и сада — продаются, пока поезд у перрона; сбор с грядки и с дерева вдвое
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.station = 1; s.coins = 50000; delete s.st;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { closeNight(); closeLvl?.(); S.night = false; S.day = 15; while (fertDay(S.day) !== 'bed') S.day++; S.t = DAY_LEN * .02; trainRun = null; trainSeen = ''; });
  // в неделе ровно два дня с подкормкой, и они в расписании
  const fw = await p.evaluate(() => { let n = 0; for (let d = 1; d <= 70; d++) n += !!fertDay(d); for (let w = 0; w < 10; w++) { const [a, b] = fertDays(w * 7 + 1); if (a === b) n = -1; } return n; }); if (fw !== 20) errs.push('дней с подкормкой за 10 недель: ' + fw);
  if (!(await p.evaluate(() => S.st.fx && S.st.fx.bed === 0 && S.st.fx.tree === 0))) errs.push('миграция S.st.fx');
  // поезда нет — купить нельзя
  await p.evaluate(() => openStation()); await p.waitForTimeout(300);
  if (await p.locator('#sheet .stn-fz button').count()) errs.push('кнопки покупки без поезда');
  if (!/привезёт поезд/.test(await p.evaluate(() => $('sheet').innerText))) errs.push('нет «привезёт поезд»');
  await p.evaluate(() => closeNight());
  await p.evaluate(() => { for (let i = 0; i < 3000 && trainRun?.st !== 'stop'; i++) { updateTrain(.02); S.t += .02; } });
  await p.evaluate(() => openStation()); await p.waitForTimeout(300);
  await p.evaluate(() => $('sheet').querySelector('.stn-fz').scrollIntoView());
  await p.screenshot({ path: OUT + 'stshop.png' });
  const c0 = await p.evaluate(() => S.coins);
  for (let i = 0; i < 3; i++) { const bt = p.locator('#sheet .stn-fz button').first(); if (await bt.count()) { await bt.click(); await p.waitForTimeout(250); } }
  const r = await p.evaluate(() => ({ c: S.coins, fx: { ...S.st.fx }, left: shopLeft('bed'), txt: $('sheet').innerText }));
  if (r.fx.bed !== 60 || r.left !== 0) errs.push('грядки: ' + JSON.stringify(r.fx) + ' ' + r.left);
  if (!/раскупили/.test(r.txt)) errs.push('нет «раскупили»');
  if (await p.locator('#sheet .stn-fz button').count()) errs.push('в день грядок продают и сад');
  await p.evaluate(() => { closeNight(); while (fertDay(S.day) !== 'tree') S.day++; openStation(); }); await p.waitForTimeout(250);
  if (await p.locator('#sheet .stn-fz button').count() !== 1) errs.push('в день сада — не одна кнопка');
  await p.locator('#sheet .stn-fz button').first().click(); await p.waitForTimeout(250);
  const r2 = await p.evaluate(() => ({ c: S.coins, fx: { ...S.st.fx } }));
  if (r2.fx.tree !== 10 || c0 - r2.c !== 3 * 300 + 450) errs.push('сад: ' + JSON.stringify([c0, r2]));
  await p.evaluate(() => $('sheet').querySelector('.stn-fz').scrollIntoView()); await p.screenshot({ path: OUT + 'stshop2.png' });
  // сбор вдвое
  const h = await p.evaluate(() => { const i = S.plots.findIndex(Boolean); const pl = S.plots[i]; pl.crop = 'carrot'; pl.prog = 1; const a = S.inv.carrot || 0, f = S.st.fx.bed;
    plotAct(i, 'harvest'); const ti = S.trees.findIndex(t => t.kind); const t = S.trees[ti]; t.grow = 1; t.fruit = 1; const fr = TREES[t.kind].fruit, b = S.inv[fr] || 0, ft = S.st.fx.tree;
    treeAct(ti, 'harvest'); return { bed: (S.inv.carrot || 0) - a, fb: f - S.st.fx.bed, tree: S.inv[fr] - b, y: TREES[t.kind].yield, ft: ft - S.st.fx.tree }; });
  if (h.bed !== 2 || h.fb !== 1 || h.tree !== 2 * h.y || h.ft !== 1) errs.push('вдвое: ' + JSON.stringify(h));
  // поезд стоит, но подкормку сегодня не везут — кнопок нет
  await p.evaluate(() => { closeNight(); let d = S.day + 1; while (!trainDay(d) || fertDay(d)) d++; S.day = d; openStation(); });
  if (await p.locator('#sheet .stn-fz button').count()) errs.push('кнопки в день без подкормки');
  if (!/привезёт поезд/.test(await p.evaluate(() => $('sheet').innerText))) errs.push('нет дня следующей подкормки');
  await p.evaluate(() => { closeNight(); S.day--; while (fertDay(S.day) !== 'bed') S.day--; });
  // на другой день запас снова полный
  await p.evaluate(() => { S.day += 7; while (fertDay(S.day) !== 'bed') S.day++; });
  if (await p.evaluate(() => shopLeft('bed')) !== 3) errs.push('запас не обновился');
  console.log('tstshop', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})();
