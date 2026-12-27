// пресс на мельнице: покупка, засыпка подсолнухов настоящим тапом, работа, жмых коровам, сбор масла
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 20000; o.day = 60; o.xp = 1e6; o.night = true; o.started = true; o.tut = { done: 1 }; o.seenWn = '9999'; o.wnSeen = '9999';
    Object.assign(o.up, { clear: 2, mill: 1, barn: 1, feedmill: 1, helper: 1 }); delete o.up.oilpress; o.inv = { wheat: 30, sunflower: 60 };
    o.prod = { mill: { q: 0, t: 0, out: 0, s: { q: 0, t: 0, out: 0 } }, dairy: { q: 0, t: 0, out: 0 } }; delete o.prod.mill.o;
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(700);
  const ok = [];
  ok.push(['миграция', await p.evaluate(() => S.up.oilpress === 0 && !!S.prod.mill.o)]);
  await p.evaluate(() => { S.night = true; document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); openProd('mill'); }); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + 'oil1.png' });
  await p.locator('.up:has-text("Маслопресс")').scrollIntoViewIfNeeded(); await p.click('.up:has-text("Маслопресс")'); await p.waitForTimeout(400);
  ok.push(['куплен', await p.evaluate(() => S.up.oilpress === 1)]);
  await p.evaluate(() => { S.night = true; document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); openProd('mill'); }); await p.waitForTimeout(400);
  await p.click('.chain .ch.work >> nth=1'); await p.waitForTimeout(400);
  const r1 = await p.evaluate(() => [S.prod.mill.o.q, S.inv.sunflower, S.prod.mill.q]);
  ok.push(['засыпано 12 → 60 подсолнухов', r1[0] === 12 && r1[1] === 0 && r1[2] === 0]);
  await p.screenshot({ path: OUT + 'oil2.png' });
  const r2 = await p.evaluate(() => { const c0 = S.fm.cow.out; for (let i = 0; i < 200; i++) updateProd(1); return [S.prod.mill.o.q, S.prod.mill.o.out, S.fm.cow.out - c0]; });
  ok.push(['отжато 12, жмых 4 мешка', r2[0] === 0 && r2[1] === 12 && r2[2] === 4]);
  const r3 = await p.evaluate(() => { const g = collectProd('mill'); return [g, S.inv.oil, S.prod.mill.o.out, canMake('oil')]; });
  ok.push(['собрано на склад', r3[0] === true && r3[1] === 12 && r3[2] === 0 && r3[3] === true]);
  await p.evaluate(() => { S.prod.mill.o.out = 5; S.prod.mill.o.q = 3; S.prod.mill.o.t = 4; openProd('mill'); }); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + 'oil3.png' });
  // переключатель: выключенный пресс не засыпается тапом по мельнице, мука — засыпается; ручной тап по плитке — засыпает
  await p.evaluate(() => { S.night = true; S.prod.mill.o = { q: 0, t: 0, out: 0 }; S.prod.mill.q = 0; S.inv.sunflower = 20; S.inv.wheat = 30; openProd('mill'); }); await p.waitForTimeout(300);
  await p.locator('.mline:has-text("Подсолнечное масло") .ltog').scrollIntoViewIfNeeded(); await p.click('.mline:has-text("Подсолнечное масло") .ltog'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'oil4.png' });
  const r4 = await p.evaluate(() => { prodAct('mill'); return [S.prod.mill.o.off, S.prod.mill.o.q, S.inv.sunflower, S.prod.mill.q, millSideLoadable(true)]; });
  ok.push(['выкл: подсолнухи не тронуты, мука засыпана', r4[0] === 1 && r4[1] === 0 && r4[2] === 20 && r4[3] === 10 && r4[4] === false]);
  await p.evaluate(() => openProd('mill')); await p.waitForTimeout(300);
  await p.click('.chain .ch.work >> nth=1'); await p.waitForTimeout(300);
  ok.push(['выкл: ручной тап по плитке засыпает', await p.evaluate(() => S.prod.mill.o.q === 4 && S.inv.sunflower === 0)]);
  await p.click('.mline:has-text("Подсолнечное масло") .ltog'); await p.waitForTimeout(300);
  ok.push(['включён обратно', await p.evaluate(() => S.prod.mill.o.off === 0)]);
  // движок у муки: выключенная мука не засыпается тапом по мельнице, масло — засыпается
  await p.evaluate(() => { S.prod.mill.q = 0; S.prod.mill.o = { q: 0, t: 0, out: 0 }; S.inv.wheat = 30; S.inv.sunflower = 10; openProd('mill'); }); await p.waitForTimeout(300);
  await p.click('.mline:has-text("Мука") .ltog'); await p.waitForTimeout(300);
  const r5 = await p.evaluate(() => { prodAct('mill'); return [S.prod.mill.off, S.prod.mill.q, S.inv.wheat, S.prod.mill.o.q]; });
  ok.push(['мука выкл: пшеница не тронута, масло засыпано', r5[0] === 1 && r5[1] === 0 && r5[2] === 30 && r5[3] === 2]);
  for (const [n, v] of ok) console.log(v ? '✓' : '✗', n);
  await b.close(); console.log(JSON.stringify(errs));
  process.exit(ok.every(x => x[1]) && !errs.length ? 0 : 1);
})();
