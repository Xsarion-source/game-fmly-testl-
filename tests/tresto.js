const RESTO_W1 = 1500;   // RESTO.wage[1]
// 🍽️ ресторан: покупка ночью, меню настоящими нажатиями, гости едят днём, вечером выручка в кошелёк, утром зарплаты, закрытый — треть
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.kitchen = 2;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const scr = (x, y, z) => p.evaluate(([x, y, z]) => { const c = lift(x, y, z); return { x: c.x * zoom + cw / 2 - cam.x * zoom, y: c.y * zoom + ch / 2 - cam.y * zoom }; }, [x, y, z]);
  await p.evaluate(() => { closeNight(); S.night = true; S.coins = 200000; S.goals.list.forEach(g => g.done = true); S.goals.prize = true; /* цели сезона уже собраны — награда и окно «Все цели» не мешают */ const c = iso(RSH.x + 2.5, RSH.y - 4); zoom = 1; cam.x = c.x; cam.y = c.y; camFree = true; });
  await p.waitForTimeout(300);
  let q = await scr(-9.5, 16.5, 20); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);   // табличка зоны → карточка улучшения
  if (await p.evaluate(() => $('sheet').dataset.view) !== 'up:resto') errs.push('табличка не открыла ресторан');
  await p.locator('#sheet button', { hasText: '60000' }).first().click(); await p.waitForTimeout(300);
  if (await p.evaluate(() => S.up.resto) !== 1) errs.push('не купили');
  await p.evaluate(() => { closeNight(); Object.assign(S.inv, { salad: 40, borsch: 30, juiceApple: 50, medovik: 12 }); }); await p.waitForTimeout(500);
  q = await scr(-9.5, 10, 20); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);   // тап по веранде — окно ресторана
  if (await p.evaluate(() => $('sheet').dataset.view) !== 'resto') errs.push('окно не открылось');
  for (const t of ['салат', 'Борщ', 'Яблочный', 'Медовик']) { await p.locator('#sheet .rs-tile.add').first().click(); await p.waitForTimeout(150); await p.locator('#sheet .rs-pick button', { hasText: t }).first().click(); await p.waitForTimeout(150); }
  const m = await p.evaluate(() => ({ f: restoFilled(), inv: [S.inv.salad, S.inv.medovik], n: S.resto.m.snack[0].n }));
  if (m.f !== 4 || m.n !== 20 || m.inv[0] !== 20 || m.inv[1] !== 0) errs.push('меню ' + JSON.stringify(m));
  await p.screenshot({ path: OUT + 'tresto.png' });
  const d = await p.evaluate(() => { closeNight(); const r0 = S.life.spent?.resto || 0; startDay(); const w = S.life.spent.resto - r0; S.started = true; for (let i = 0; i < 1700; i++) step(.1);
    const busy = restoBusy(), cash = S.resto.cash, left = RESTO_SEC.reduce((a, s) => a + restoSlots(s.k).reduce((b, o) => b + (o ? o.n : 0), 0), 0);
    const c1 = S.life.sold?.resto || 0; endDay(); return { w, busy, cash, left, got: S.life.sold.resto - c1, after: S.resto.cash }; });
  console.log(JSON.stringify(d));
  if (d.w !== RESTO_W1 || d.busy !== 4 || d.cash < 3000 || d.left >= 72 || d.after !== 0 || Math.round(d.got) !== Math.round(d.cash)) errs.push('день ' + JSON.stringify(d));
  const off = await p.evaluate(() => { closeNight(); S.resto.off = 1; const r0 = S.life.spent.resto; startDay(); return { w: S.life.spent.resto - r0, busy: restoBusy() }; });
  if (off.w !== Math.round(RESTO_W1 / 3) || off.busy) errs.push('закрытый ' + JSON.stringify(off));
  await b.close(); console.log(errs);
})();
