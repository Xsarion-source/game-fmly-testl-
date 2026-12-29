// обучение на исходнике (без новой карты): шаги доходят до конца, чужие нажатия не проходят; настоящими тапами по сборке — tools/blockout/tests/tutor.js
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play';
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await p.goto(GAME); await p.waitForTimeout(2200); const at = [], ok = (v, m) => { if (!v) errs.push(m); };
  ok(await p.$('.tg-go'), 'нет приветствия'); await p.tap('.tg-go'); await p.waitForTimeout(600);
  await p.tap('#stallBtn', { force: true }); await p.waitForTimeout(300); ok(await p.evaluate(() => !document.getElementById('overlay').classList.contains('show')), 'лавка открылась мимо стрелки');
  for (let i = 0; i < 90 && !await p.evaluate(() => S.tut.done); i++) {
    const q = await p.evaluate(() => { const d = document.getElementById('tg'), r = d?.querySelector('.tg-go, .tg-ok')?.getBoundingClientRect(); return [S.tut.at, d?.classList.contains('tg-wait') ? null : r ? [r.x + r.width / 2, r.y + r.height / 2] : d?.dataset.x ? [+d.dataset.x, +d.dataset.y] : null]; });
    if (at.at(-1) !== q[0]) at.push(q[0]);
    if (/three|evening|patience/.test(q[0]) && !q[1]) await p.evaluate(() => { S.inv.sunflower = 30; for (let k = 0; k < 300 && !TG_HOLD && !S.night; k++) step(.05); });
    else if (q[1]) await p.touchscreen.tap(...q[1]);
    await p.waitForTimeout(500);
  }
  ok(await p.evaluate(() => S.tut.done === 1 && S.day === 2 && S.up.bench === 1), 'обучение не дошло до конца: ' + at.at(-1));
  await p.evaluate(() => { closeNight(); S.up.coop = 0; S.up.feedmill = 0; S.xp = LVL_XP(3) + 5; }); ok(await p.evaluate(() => upLocked('feedmill') && (S.up.coop = 1, !upLocked('feedmill'))), 'кормоцех — после курятника');
  console.log(at.join(' '), errs); await b.close();
})();
