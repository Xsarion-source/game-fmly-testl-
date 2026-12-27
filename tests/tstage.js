// этапы из чит-меню: грузятся только в память, своя ферма не меняется, «Вернуться» её возвращает
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/save.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1200);
  const mine = await p.evaluate(() => ({ day: S.day, id: S.farmId }));
  const n = await p.evaluate(() => STAGES.length);
  for (let i = 0; i < n; i++) {
    await p.waitForTimeout(800); await p.evaluate(() => { closeNight(); openCheats(); });
    const btn = p.locator('#sheet button[onclick^="loadStage"]').nth(i);
    await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
    await Promise.all([p.waitForEvent('load'), p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)]); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ L: farmLevel(), day: S.day, coins: Math.round(S.coins), test: !!WN.test, stored: JSON.parse(localStorage.getItem('farm-save-v1')).farmId }));
    await p.evaluate(() => { save(); for (let i = 0; i < 200; i++) step(0.1); save(); });
    const still = await p.evaluate(() => JSON.parse(localStorage.getItem('farm-save-v1')).farmId);
    console.log(i, JSON.stringify(r), r.stored === mine.id && still === mine.id ? 'своя цела' : 'ПЕРЕЗАПИСАНА');
    if (r.stored !== mine.id || still !== mine.id || !r.test) errs.push('stage ' + i);
    if (i === n - 1) await p.screenshot({ path: OUT + 'stage.png' });
  }
  await p.evaluate(() => openCheats()); await p.screenshot({ path: OUT + 'stage_menu.png' });
  await Promise.all([p.waitForEvent('load'), p.locator('#sheet button', { hasText: 'Вернуться' }).click()]); await p.waitForTimeout(1200);
  const back = await p.evaluate(() => ({ day: S.day, id: S.farmId, test: !!WN.test }));
  console.log('назад', JSON.stringify(back), 'было', JSON.stringify(mine)); if (back.id !== mine.id || back.day !== mine.day || back.test) errs.push('back');
  await b.close(); console.log(errs);
})();
