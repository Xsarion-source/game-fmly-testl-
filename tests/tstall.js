// лавка: товар с прилавка в списке склада не повторяется; купили место — тап ставит товар в него; мест нет — тап по товару, потом по прилавку меняет их местами. SRC=файл — проверить другую сборку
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
  const look = () => p.evaluate(() => { openStall(); const q = s => document.querySelectorAll('#sheet ' + s).length;
    return { n: shopN(), shop: S.shop.a, on: q('.sc:not(.no):not(.lk)'), plus: q('.sc.no'), rest: q('.svg .sg'), twice: [...document.querySelectorAll('.svg .sg')].filter(e => S.shop.a.some(g => g && e.getAttribute('onclick').includes(`'${g}'`))).length }; });
  const tap = async sel => { const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel); await p.mouse.click(...q); await p.waitForTimeout(200); };
  const ok = (c, t, r) => { console.log(c ? '✓' : '✗', t, JSON.stringify(r)); if (!c) errs.push(t); };
  let r = await look(); const rest = r.rest; ok(r.on === 3 && !r.plus && rest > 0 && !r.twice, 'три товара на прилавке, в списке не повторяются', r);
  await p.evaluate(() => { closeNight(); buyUpgrade('slots'); closeNight(); });
  r = await look(); ok(r.n === 4 && r.on === 3 && r.plus === 1, 'купили место — пустое с плюсом', r);
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + (process.env.SHOT || 'tstall') + '.png' });
  await tap(`.svg .sg[onclick*="'tomato'"]`); r = await look(); ok(r.on === 4 && !r.plus && r.shop[3] === 'tomato' && r.rest === rest - 1, 'тап поставил товар на новое место', r);
  await tap(`.svg .sg[onclick*="'corn'"]`); ok(await p.evaluate(() => !!document.querySelector('.sv.swap') && !S.shop.a.includes('corn')), 'мест нет — просит выбрать, вместо чего', 0);
  await p.screenshot({ path: OUT + 'tstall_swap.png' });
  await tap('.sc:nth-child(2)'); r = await look(); ok(r.shop[1] === 'corn' && !r.shop.includes('wheat') && r.on === 4 && !r.twice, 'поставил вместо второго', r);
  await tap('.sc:nth-child(1)'); r = await look(); ok(!r.shop[0] && r.on === 3 && r.plus === 1, 'тап по прилавку вернул товар на склад', r);
  console.log('errors', errs); await b.close();
})();
