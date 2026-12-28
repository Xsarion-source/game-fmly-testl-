// лавка: купили новый ящик — невыставленные товары сразу цветные; все ящики заняты — бледные. SRC=файл — проверить другую сборку
const path = require('path'), OUT = path.resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const GAME = 'file://' + path.resolve(process.env.SRC || path.resolve(__dirname, '../src/index.html')) + '#play';
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.coins = 1e6; o.day = 10; o.xp = 1e6; o.night = true; o.tut = { done: 1 }; o.up.slots = 0;
    o.inv = { sunflower: 9, wheat: 12, carrot: 7, tomato: 5, corn: 4 }; o.shop = { a: ['sunflower', 'wheat', 'carrot'], b: [], season: [] };
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(600);
  const look = () => p.evaluate(() => { openStall(); const q = s => document.querySelectorAll('#sheet .stallg .sg' + s).length;
    return { n: shopN(), len: S.shop.a.length, on: q('.on'), used: q('.used'), free: q(':not(.on):not(.used)') }; });
  const ok = (c, t, r) => { console.log(c ? '✓' : '✗', t, JSON.stringify(r)); if (!c) errs.push(t); };
  let r = await look(); ok(r.on === 3 && r.used > 0 && !r.free, 'ящики заняты — остальное бледное', r);
  await p.evaluate(() => { closeNight(); buyUpgrade('slots'); closeNight(); });
  r = await look(); ok(r.n === 4 && r.on === 3 && !r.used && r.free > 0, 'купили ящик — остальное цветное', r);
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + (process.env.SHOT || 'tstall') + '.png' });
  const box = await p.evaluate(() => { const e = document.querySelector('#sheet .stallg .sg:not(.on)'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
  await p.mouse.click(box.x, box.y); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const q = s => document.querySelectorAll('#sheet .stallg .sg' + s).length; return { shop: S.shop.a, on: q('.on'), used: q('.used'), free: q(':not(.on):not(.used)') }; });
  ok(r.on === 4 && r.used > 0 && !r.free, 'тап поставил товар в новый ящик', r);
  console.log('errors', errs); await b.close();
})();
