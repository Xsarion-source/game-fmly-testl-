// картофель: иконки, грядки на разных стадиях, рецепты кухни
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.started = true; o.tut = { done: 1 }; o.day = 22 + 3;   // лето
    o.unlocked.push('potato'); localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(800);
  const info = await p.evaluate(() => {
    const ok = [];
    ok.push(['crop', !!CROP.potato, GOODS.potato.price, cropInSeason('potato'), season().id]);
    for (const r of ['puree', 'fries', 'draniki', 'combo']) ok.push([r, GOODS[r].name, recipeLv(r), COLD.has(r), !!ICON_DRAW[GOODS[r].e]]);
    ok.push(['ico', !!ICON_DRAW['🥔']]);
    // лист иконок
    const cv = document.createElement('canvas'); cv.width = 5 * 72; cv.height = 80; const c = cv.getContext('2d'); c.fillStyle = '#fff6e0'; c.fillRect(0, 0, cv.width, cv.height);
    ['🥔', '🥔🧈', '🍟', '🥞🥔', '🍔🍟'].forEach((e, i) => c.drawImage(iconCanvas(e), 4 + i * 72, 8, 64, 64));
    cv.id = 'icsheet'; cv.style = 'position:fixed;left:0;top:0;z-index:99999;width:360px;height:80px'; document.body.appendChild(cv);
    S.plots.forEach((pl, i) => { pl.crop = 'potato'; pl.prog = [0.2, 0.5, 0.8, 1][i % 4]; });
    const s = PLOT_SLOTS[1], q = iso(s.x + .5, s.y + .5); cam.x = q.x; cam.y = q.y; zoom = 2;
    return ok;
  });
  console.log(JSON.stringify(info));
  await p.waitForTimeout(600);
  await p.screenshot({ path: OUT + 'potato.png' });
  console.log(errs.length ? 'ERR ' + errs.join(' | ') : 'без ошибок'); await b.close();
})();
