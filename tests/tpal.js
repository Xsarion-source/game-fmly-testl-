// палитры по времени суток (прототип): кадр без палитры и с каждой; тап по кнопке в чит-меню
const GAME = 'file://' + require('path').resolve(__dirname, '../index.html'), OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/' + (process.env.LV || 'lv18') + '.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); localStorage.removeItem('farm-pal'); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { closeNight(); S.night = false; S.t = DAY_LEN * .35; timeScale = 0; });
  for (const id of ['', 'morning', 'golden', 'night', 'winter']) {
    await p.evaluate(id => { closeNight(); setPal(id); S.t = DAY_LEN * .35; $('toast').classList.remove('show'); }, id); await p.waitForTimeout(600);
    await p.screenshot({ path: OUT + 'pal_' + (id || 'base') + '.png' });
  }
  await p.evaluate(() => { setPal(''); openCheats(); });
  const btn = p.locator('#sheet button', { hasText: 'Золотой вечер' }); await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ pal: palId, stored: localStorage.getItem('farm-pal'), on: document.querySelector('#sheet button.on')?.textContent }));
  console.log(JSON.stringify(r)); if (r.pal !== 'golden' || r.stored !== 'golden') errs.push('tap');
  await p.screenshot({ path: OUT + 'pal_menu.png' });
  await b.close(); console.log(errs);
})();
