const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 2438; o.day = 26; o.xp = 1e5; o.night = false; o.started = true;
    Object.assign(o.up, { clear: 2, mill: 1, dairy: 1, bakery: 1, helper: 1 }); o.inv = { wheat: 831, flour: 4, milk: 70 }; o.prod = { mill: { q: 3, t: 5, out: 5 }, dairy: { q: 0, t: 0, out: 0 } };
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(700);
  const r = {};
  await p.evaluate(() => { closeNight(); openProd('mill'); }); await p.waitForTimeout(1200);
  await p.screenshot({ path: 'prod1.png' });
  r.keep = await p.evaluate(() => { setKeep('flour', 5); return [S.keep.flour, stockOf('flour'), S.inv.flour]; });
  // производительность: целый день
  r.perDay = await p.evaluate(() => { window.requestAnimationFrame = () => 0; window.toast = () => {}; S.prod.mill = { q: 40, t: 0, out: 0 }; S.prod.dairy = { k: [{ q: Array(20).fill('cheese'), cur: null }, { q: [], cur: null }], out: {} }; const a = [prodCap('mill')]; for (let i = 0; i < DAY_LEN * 20; i++) updateProd(.05); a.push(S.prod.mill.out, prodOut('dairy')); return a; });
  await p.evaluate(() => { S.night = true; S.prod.mill = { q: 3, t: 4, out: 6 }; openProd('mill'); }); await p.waitForTimeout(500);
  await p.screenshot({ path: 'prod2.png' });
  r.nightTap = await p.evaluate(() => { closeNight(); openUpPlace('mill'); return $('sheet').dataset.view; });
  console.log(JSON.stringify(r), errs); await b.close();
})();
