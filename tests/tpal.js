// палитры по времени суток: сами по времени (утро → день → вечер → ночь, зимой — мороз), прежний свет, закреплённые из чит-меню
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const save = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/' + (process.env.LV || 'lv18') + '.json', 'utf8')); save.tut = { done: 1 }; save.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); localStorage.removeItem('farm-pal'); }, JSON.stringify(save)); await p.reload(); await p.waitForTimeout(1500);
  if (await p.evaluate(() => palId) !== '') errs.push('default not off');
  const day0 = await p.evaluate(() => { closeNight(); timeScale = 0; return S.day; });
  const shot = async (name, f, id = 'auto', night = false, day = day0) => {
    const mix = await p.evaluate(([f, id, night, day]) => { closeNight(); setPal(id); S.day = day; S.night = night; S.t = DAY_LEN * f; NEAR = null; $('toast').classList.remove('show'); return palMix().map(([Q, k]) => Q.t + ' ' + k.toFixed(2)).join(', '); }, [f, id, night, day]);
    await p.waitForTimeout(600); await p.screenshot({ path: OUT + 'pal_' + name + '.png' }); console.log(name, mix); return mix;
  };
  await shot('off', .35, ''); if (await p.evaluate(() => palId)) errs.push('default not off');
  const m = await shot('auto_morning', .06); if (!/Утро/.test(m)) errs.push('morning');
  const d = await shot('auto_day', .4); if (d) errs.push('day not neutral');
  const g = await shot('auto_golden', .78); if (!/Золотой/.test(g)) errs.push('golden');
  await shot('auto_dusk', .94);
  const n = await shot('auto_night', .5, 'auto', true); if (!/Ночь с фонарями 1/.test(n)) errs.push('night');
  const wd = await p.evaluate(() => { let d = S.day; while (season(d).id !== 'winter') d++; return d + 3; });
  const w = await shot('auto_winter', .4, 'auto', false, wd); if (!/Зима/.test(w)) errs.push('winter');
  for (const id of ['morning', 'golden', 'night', 'winter']) await shot(id, .4, id);
  await p.evaluate(() => { setPal('auto'); openCheats(); });
  const btn = p.locator('#sheet button', { hasText: 'Золотой вечер' }); await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ pal: palId, stored: localStorage.getItem('farm-pal'), on: document.querySelector('#sheet button.on')?.textContent }));
  console.log(JSON.stringify(r)); if (r.pal !== 'golden' || r.stored !== 'golden') errs.push('tap');
  await p.screenshot({ path: OUT + 'pal_menu.png' });
  await b.close(); console.log(errs);
})();
