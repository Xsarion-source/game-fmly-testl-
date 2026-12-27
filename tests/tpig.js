// свинарник: поросята (рождаются у сытых свиней, растут в свиней, есть место), трюфели (покупка, находки, сбор тапом)
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 100000; o.day = 60; o.xp = 1e6; o.started = true; o.tut = { done: 1 }; o.seenWn = '9999'; o.wnSeen = '9999';
    Object.assign(o.up, { clear: 3, store: 1, sty: 1 }); delete o.up.truffle; o.sty = { fedDay: 0, fed: 0, b: 0, t: 0, day: 0 }; o.inv = {};
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(700);
  const ok = [];
  ok.push(['миграция', await p.evaluate(() => S.up.truffle === 0 && S.sty.extra === 0 && Array.isArray(S.sty.lets) && S.sty.tr === 0 && pigN() === 2 && styCap() === 4)]);
  // голодные — поросят нет; сытые — рождается (шанс подменён)
  const r1 = await p.evaluate(() => { const R = Math.random; Math.random = () => 0; S.sty.fedDay = S.day; S.sty.fed = 0; const a = styMorning();
    S.sty.fed = 2; const m = styMorning(); Math.random = R; return [a, m, pigletN()]; });
  ok.push(['голодные — нет, сытые — поросёнок', r1[0] === null && /поросёнок/.test(r1[1]) && r1[2] === 1]);
  const r2 = await p.evaluate(() => { const R = Math.random; Math.random = () => 0; S.sty.fed = 2; styMorning(); styMorning(); Math.random = R; return [pigletN(), pigN()]; });
  ok.push(['мест 4 — больше двух поросят не родится', r2[0] === 2 && r2[1] === 2]);
  // дневной вид загона со свиньями и поросятами
  await p.evaluate(() => { S.night = false; document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); closeNight(); const c0 = iso(SPEN.x0 + 3, SPEN.y0 + 2.5); cam.x = c0.x; cam.y = c0.y; setZoom(1.6); });
  await p.waitForTimeout(2500); await p.screenshot({ path: OUT + 'pig1.png' });
  const r3 = await p.evaluate(() => { S.day += 3; if (isRest()) S.day++; const R = Math.random; Math.random = () => .99; const m = styMorning(); Math.random = R; return [m, pigletN(), pigN()]; });
  ok.push(['через 3 дня выросли в свиней', /подросли/.test(r3[0]) && r3[1] === 0 && r3[2] === 4]);
  ok.push(['следующий уровень: +1 место', await p.evaluate(() => { S.up.sty = 2; const a = [pigN(), styCap()]; S.up.sty = 1; return a[0] === 5 && a[1] === 5; })]);
  // трюфели: покупка настоящим нажатием в окне улучшения
  await p.evaluate(() => { S.night = true; openUpgrade('truffle'); }); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'pig2.png' });
  await p.click('#sheet button:has-text("40")'); await p.waitForTimeout(400);
  ok.push(['трюфели куплены', await p.evaluate(() => S.up.truffle === 1)]);
  const r4 = await p.evaluate(() => { document.querySelectorAll('.modal').forEach(e => e.remove()); closeNight(); S.night = false; S.sty.fedDay = S.day; S.sty.fed = 4; S.sty.day = S.day; S.sty.done = 0; S.sty.t = 0; S.sty.b = 0;
    const R = Math.random; Math.random = () => 0; updateBacon(DAY_LEN); Math.random = R; return [S.sty.b, S.sty.tr]; });
  ok.push(['днём: бекон 8 и 4 трюфеля', r4[0] === 8 && r4[1] === 4]);
  // сбор настоящим тапом по свинарнику
  const pt = await p.evaluate(() => { P.x = STY_SPOT.x + .5; P.y = STY_SPOT.y + .5; const c0 = iso(P.x, P.y); cam.x = c0.x; cam.y = c0.y; setZoom(1.5); const q = iso(SPEN.x0 + 1.5, SPEN.y0 + 3.5); return { sx: (q.x - cam.x) * zoom + cw / 2, sy: (q.y - cam.y) * zoom + ch / 2 }; });
  await p.waitForTimeout(150); await p.mouse.click(pt.sx, pt.sy); await p.waitForTimeout(5000); await p.screenshot({ path: OUT + 'pig3.png' });
  ok.push(['тап собрал бекон и трюфели', await p.evaluate(() => S.inv.bacon === 8 && S.inv.truffle === 4 && !S.sty.tr)]);
  // трюфельное масло: четвёртая линия пресса, засыпка настоящим тапом по плитке
  await p.evaluate(() => { Object.assign(S.up, { mill: 1, oilpress: 1 }); S.night = true; S.inv.truffle = 3; S.inv.oil = 10; S.inv.sunflower = 0; S.inv.wheat = 0; S.inv.beet = 0; document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); openProd('mill'); });
  await p.waitForTimeout(400);
  await p.locator('.mline:has-text("Трюфельное масло") .ch.work').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + 'pig5.png' });
  await p.click('.mline:has-text("Трюфельное масло") .ch.work'); await p.waitForTimeout(300);
  ok.push(['засыпано 2 закладки (масла на 2)', await p.evaluate(() => S.prod.mill.u.q === 2 && S.inv.truffle === 1 && S.inv.oil === 2)]);
  const r6 = await p.evaluate(() => { S.night = false; for (let i = 0; i < 100; i++) updateProd(1); const a = S.prod.mill.u.out; collectProd('mill'); return [a, S.inv.truffleoil, S.prod.mill.u.out]; });
  ok.push(['8 бутылок трюфельного масла на склад', r6[0] === 8 && r6[1] === 8 && r6[2] === 0]);
  for (const [n, v] of ok) console.log(v ? '✓' : '✗', n);
  await b.close(); console.log(JSON.stringify(errs));
  process.exit(ok.every(x => x[1]) && !errs.length ? 0 : 1);
})();
