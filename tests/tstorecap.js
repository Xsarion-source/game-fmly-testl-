// 📦 склад с пределом: старая ферма при загрузке — уровень склада по ⭐ и срезка лишнего; полоска на 🏬; окно: расширение и скупщик настоящими нажатиями
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv12.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ L: farmLevel(), lvl: S.store.lvl, cap: storeCap(), used: storeUsed(), cut: S.store.cut, sun: S.inv.sunflower, egg: S.inv.egg, open: S.store.open, feedDays: Math.floor(feedStock() / feedNeedDay()) }));
  console.log('загрузка', JSON.stringify(r));
  if (!r.open || r.used > r.cap || !r.cut) errs.push('trim');
  if (r.lvl !== 3) errs.push('lvl ' + r.lvl);   // ⭐12: уровни 1–3 (нужны ⭐6, 8, 10) — бесплатно, 4-й — с ⭐13
  // перезагрузка не режет второй раз
  await p.reload(); await p.waitForTimeout(1200);
  const r2 = await p.evaluate(() => ({ used: storeUsed(), cut: S.store.cut }));
  if (r2.used !== r.used) errs.push('second trim'); 
  // полоска на кнопке склада
  const sf = await p.evaluate(() => !!document.querySelector('#shelf .more .sf i'));
  if (!sf) errs.push('badge');
  await p.evaluate(() => { closeNight?.(); });
  await p.waitForTimeout(300);
  await p.locator('#shelf .more').click(); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + 'storecap_fav.png' });
  // скупщик
  await p.locator('.stc-tabs button', { hasText: 'Скупщик' }).click(); await p.waitForTimeout(300);
  const t = p.locator('.stw-t[onclick*="\'sunflower\'"]'); await t.scrollIntoViewIfNeeded(); await t.click(); await p.waitForTimeout(300);
  await p.evaluate(() => $('sheet').scrollTop = 0); await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + 'storecap_buy.png' });
  const before = await p.evaluate(() => ({ c: S.coins, n: S.inv.sunflower, u: storeUsed() }));
  await p.locator('.byp-b button').first().click(); await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ c: S.coins, n: S.inv.sunflower, u: storeUsed() }));
  console.log('скупщик', JSON.stringify(before), '→', JSON.stringify(after));
  if (after.n !== before.n - 10 || after.u !== before.u - 10) errs.push('sell');
  // расширение
  await p.evaluate(() => { S.coins = 1e5; S.store.lvl = 2; stwSetMode('fav'); });
  const up = p.locator('.stc-up'); await up.click(); await p.waitForTimeout(300);
  const lv = await p.evaluate(() => S.store.lvl); if (lv !== 3) errs.push('buy ' + lv);
  // полный склад: урожай остаётся на грядке
  const full = await p.evaluate(() => { S.inv.sunflower = (S.inv.sunflower || 0) + storeFree(); const i = S.plots.findIndex(x => x.crop); if (i < 0) return 'no plot'; S.plots[i].prog = 1; const c = S.plots[i].crop; plotAct(i, 'harvest'); return { left: S.plots[i].crop === c, used: storeUsed(), cap: storeCap() }; });
  console.log('полный', JSON.stringify(full)); if (!full.left) errs.push('full harvest');
  await p.evaluate(() => renderUI()); await p.waitForTimeout(200);
  await p.evaluate(() => $('overlay').classList.remove('show')); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'storecap_full.png', clip: { x: 0, y: 0, width: 390, height: 200 } });
  await b.close(); console.log(errs);
})();
