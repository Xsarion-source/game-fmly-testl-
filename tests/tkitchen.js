// Кухня: строится в Цеховом дворе (⭐8), готовит по очереди на плите и столе, открывает двор без ткацкой
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  const sv = require('./fixtures/stages/lv12.json');
  await p.evaluate(o => { noSave = true; o.started = true; o.tut = { done: 1 }; o.up.kitchen = 2; o.up.butcher = 1; o.unlocked.push('lettuce', 'cucumber'); Object.assign(o.inv, { cucumber: 40, lettuce: 40, tomato: 40, egg: 30, milk: 20, sugar: 10, oil: 10, carrot: 20, sour: 10 }); localStorage.setItem('farm-save-v1', JSON.stringify(o)); }, sv);
  await p.reload(); await p.waitForTimeout(3500);
  const res = {};
  res.yard = await p.evaluate(() => [yardOpen(), yardWalk(30, -2), walkable(31, -4), walkable(31, -3), S.up.weave]);
  await p.evaluate(() => morning()); await p.waitForTimeout(1500);
  await p.evaluate(() => { closeNight(); S.started = true; camFree = true; document.querySelectorAll("#toast,.toast").forEach(e => e.classList.remove("show")); const c = iso(31, -4); cam.x = c.x; cam.y = c.y; zoom = 1.2; });
  await p.waitForTimeout(1500); await p.evaluate(() => { closeNight(); document.querySelectorAll('#toast,.toast').forEach(e => e.classList.remove('show')); }); await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + 'kitchen_map.png' });
  // настоящее нажатие по домику кухни
  const pt = await p.evaluate(() => { const q = lift(32, -4, 30); return { x: (q.x - cam.x) * zoom + cw / 2, y: (q.y - cam.y) * zoom + ch / 2 }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(500);
  res.view = await p.evaluate(() => $('sheet').dataset.view);
  await p.evaluate(() => { addKitchen('omelet'); addKitchen('salad'); addKitchen('omelet'); });
  res.q = await p.evaluate(() => [S.kitchen.sl.map(o => o && o.r), S.kitchen.q.slice()]);
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'kitchen_win.png' });
  await p.evaluate(() => { for (let i = 0; i < 200; i++) updateKitchen(1); });
  res.out = await p.evaluate(() => ({ ...S.kitchen.out }));
  res.got = await p.evaluate(() => { const a = S.inv.omelet || 0; collectKitchen(); return [a, S.inv.omelet, S.inv.salad]; });
  res.lock = await p.evaluate(() => [recipeOpen('soup'), recipeOpen('borsch'), canMake('pickles'), goodLock('sandwich')]);
  res.beef = await p.evaluate(() => { S.barn.fedDay = S.day; S.barn.fedCows = cows(); S.barn.beef = 0; S.barn.beefDay = 0; S.t = DAY_LEN * .6; S.started = true; S.night = false;
    const n0 = S.inv.beef || 0; step(0.05); const made = S.barn.beef; collectMilk(); return [cows(), made, (S.inv.beef || 0) - n0, S.barn.beef]; });
  res.burger = await p.evaluate(() => { S.up.kitchen = 3; Object.assign(S.inv, { flour: 5, beef: 5, lettuce: 5, tomato: 5, ketchup: 5 }); S.kitchen = { q: [], sl: [null, null], out: {} }; addKitchen('burger'); for (let i = 0; i < 100; i++) updateKitchen(1); return [S.kitchen.out.burger || 0, canMake('cheeseburger'), goodLock('baconburger')]; });
  const bad = [];
  if (!(res.beef[1] === res.beef[0] && res.beef[2] === res.beef[0] && res.beef[3] === 0 && res.beef[0] > 0)) bad.push('говядина: ' + res.beef);
  if (res.burger[0] !== 1) bad.push('бургер: ' + res.burger);
  // 🧊 холодильник: молочное и мясо не занимают склад, пока помещаются
  res.fridge = await p.evaluate(() => { S.up.fridge = 0; S.inv = { milk: 100, beef: 60, wheat: 10 }; const a = storeUsed(); S.up.fridge = 1; const b = storeUsed(); S.inv.milk = 300; const c = storeUsed(); return [a, b, c, fridgeCap()]; });
  if (res.fridge[0] - res.fridge[1] !== 150 || res.fridge[2] - res.fridge[1] !== 200) bad.push('холодильник: ' + res.fridge);
  if (JSON.stringify(res.yard) !== '[true,true,false,true,0]') bad.push('двор: ' + res.yard);
  if (res.view !== 'kitchen') bad.push('тап по кухне открыл ' + res.view);
  if (res.out.omelet !== 2 || res.out.salad !== 1) bad.push('готовка: ' + JSON.stringify(res.out));
  if (res.got[1] !== 2 || res.got[2] !== 1) bad.push('забрать: ' + res.got);
  if (JSON.stringify(res.lock) !== '[true,false,true,"Кухня 4 ур."]') bad.push('рецепты: ' + res.lock);
  console.log(JSON.stringify(res)); console.log(bad.concat(errs));
  await b.close();
})();
