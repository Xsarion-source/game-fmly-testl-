const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 1e6; o.day = 10; o.xp = 1e6; o.night = true; o.started = false;
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.toast = () => {}; const out = {};
    for (const k of ['coop', 'helper', 'helper', 'land']) buyUpgrade(k);
    // 3) новые помощники отдыхают
    out.newHelpers = JSON.stringify(S.helpers.map(c => c.stations));
    // 1) меню ночи открыто, помощник кормит кур
    S.inv = { wheat: 50 }; S.helpers[0].stations = ['coop']; S.helpers[0].feed = true;
    openCalendar();
    const btn = () => [...document.querySelectorAll('#sheet .feedt')].find(e => /кур/.test(e.textContent))?.className;
    out.feedBtnBefore = btn();
    for (let i = 0; i < 600 && fedTomorrow() < hens(); i++) step(0.05);
    out.fed = fedTomorrow() + '/' + hens(); out.feedBtnAfter = btn(); out.view = $('sheet').dataset.view;
    // 2) «Собрать»: половина грядок созреет во время маршрута
    closeNight(); S.night = false; S.started = true; S.t = 10; S.toSpawn = 0; S.spawned = 0;
    S.helpers.forEach(c => c.stations = []);
    S.plots.forEach((pl, i) => { pl.crop = 'wheat'; pl.prog = i % 2 ? 1 : 0.97; });
    P.x = HOME.x + .5; P.y = HOME.y + .5;
    $('harvestAll').onclick();
    for (let i = 0; i < 20 * 60 && S.plots.some(p => p.crop); i++) step(0.05);
    out.leftAfterHarvest = S.plots.filter(p => p.crop).length + ' of ' + S.plots.length + ', auto=' + autoHarvest;
    return out;
  });
  console.log(JSON.stringify(r, null, 1)); console.log('errors', errs); await b.close();
})();
