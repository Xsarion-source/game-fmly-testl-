// 🍷 винодельня (⭐32): за кухней в Цеховом дворе; бочки с вином, котёл с глинтвейном (2 ур.); десерты из особого вагона в пекарне, кухне и молочном доме; вино в меню ресторана
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.station = 1; s.up.kitchen = 4; s.coins = 200000;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  const view = () => p.evaluate(() => $('overlay').classList.contains('show') ? $('sheet').dataset.view : null);
  // до ⭐32 закрыто, рецепты не открыты
  const pre = await p.evaluate(() => [upLocked('winery'), recipeOpen('cinnroll'), recipeOpen('pudding'), recipeOpen('vanillaice'), S.winery && S.up.winery]);
  if (!pre[0] || pre[1] || pre[2] || pre[3] || pre[4] !== 0) errs.push('до ⭐32: ' + JSON.stringify(pre));
  await p.evaluate(() => { S.xp = LVL_XP(32); });
  const lk = await p.evaluate(() => [upLocked('winery'), recipeOpen('cinnroll'), recipeOpen('pudding'), recipeOpen('vanillaice'), recipeOpen('wine'), canMake('wine'), canMake('wine', true)]);
  if (JSON.stringify(lk) !== '[false,true,true,true,false,false,false]') errs.push('⭐32: ' + JSON.stringify(lk));
  // виноград в особом вагоне — ящиками
  const gr = await p.evaluate(() => { const a = []; for (let d = 1; d < 40; d++) a.push(spcOffer(d).find(o => o.id === 'grape').n, spcOffer(d).find(o => o.id === 'mango').n); return [Math.min(...a.filter((_, i) => !(i % 2))), Math.max(...a.filter((_, i) => i % 2))]; });
  if (gr[0] < 25 || gr[1] > 8) errs.push('виноград в вагоне: ' + gr);
  // строим
  await p.evaluate(() => { S.up.winery = 1; S.inv.grape = 20; S.inv.sugar = 5; S.inv.orange = 3; S.inv.cinnamon = 3; save(); });
  await p.evaluate(() => { closeNight(); S.night = false; S.t = DAY_LEN * .3; camFree = true; const c = iso(29.5, -8.6); zoom = 1.5; cam.x = c.x; cam.y = c.y; document.querySelectorAll('#toast,.toast').forEach(e => e.classList.remove('show')); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + 'wine_map.png' });
  const res = {};
  res.walk = await p.evaluate(() => [walkable(29, -8), walkable(29, -6), walkable(30, -10), walkable(28, -8), walkable(31, -9), walkable(27, -10)]);
  if (JSON.stringify(res.walk) !== '[true,true,false,false,false,true]') errs.push('проходы: ' + res.walk);
  res.path = await p.evaluate(() => !!findPath(29, -1, 29, -8));
  if (!res.path) errs.push('нет пути к винодельне');
  // настоящее нажатие по крыше винодельни
  const pt = await p.evaluate(() => { const q = lift(29.5, -9, 40); return { x: (q.x - cam.x) * zoom + cw / 2, y: (q.y - cam.y) * zoom + ch / 2 }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(500);
  if (await view() !== 'winery') errs.push('тап по винодельне открыл ' + await view());
  await p.evaluate(() => { addWine('wine'); addWine('sparkling'); addWine('wine'); });
  res.q = await p.evaluate(() => [S.winery.sl.map(o => o && o.r), S.winery.q.slice(), S.inv.grape]);
  if (JSON.stringify(res.q) !== '[["wine","sparkling",null],["wine"],6]') errs.push('очередь: ' + JSON.stringify(res.q));
  await p.waitForTimeout(600);
  await p.screenshot({ path: OUT + 'wine_win.png' });
  await p.evaluate(() => { for (let i = 0; i < 300; i++) updateWine(1); });
  res.out = await p.evaluate(() => ({ ...S.winery.out }));
  if (res.out.wine !== 2 || res.out.sparkling !== 1) errs.push('выдержка: ' + JSON.stringify(res.out));
  res.got = await p.evaluate(() => { collectWine(); return [S.inv.wine, S.inv.sparkling, wineOut()]; });
  if (JSON.stringify(res.got) !== '[2,1,0]') errs.push('сбор: ' + res.got);
  // глинтвейн — со 2 уровня, в котле
  res.mull = await p.evaluate(() => { const a = recipeOpen('mulled'); S.up.winery = 2; addWine('mulled'); const sl = S.winery.sl[2]?.r; for (let i = 0; i < 40; i++) updateWine(1); return [a, sl, S.winery.out.mulled, S.inv.wine]; });
  if (JSON.stringify(res.mull) !== '[false,"mulled",2,1]') errs.push('глинтвейн: ' + JSON.stringify(res.mull));
  // десерты: пекарня, кухня, молочный дом
  res.des = await p.evaluate(() => { S.up.bakery = Math.max(S.up.bakery, 1); S.up.dhouse = Math.max(S.up.dhouse || 0, 1);
    return ['cinnroll', 'pinecake', 'pudding', 'fruitsalad', 'vanillaice', 'mangoyog'].map(r => canMake(r, true) && recipeOpen(r)); });
  if (!res.des.every(Boolean)) errs.push('десерты: ' + res.des);
  res.menu = await p.evaluate(() => ['wine', 'sparkling', 'mulled', 'cinnroll', 'pinecake', 'pudding', 'fruitsalad', 'vanillaice', 'mangoyog'].every(g => RESTO_SEC.some(c => c.g.includes(g))));
  if (!res.menu) errs.push('нет в меню ресторана');
  res.icons = await p.evaluate(() => ['wine', 'sparkling', 'mulled', 'cinnroll', 'pinecake', 'pudding', 'fruitsalad', 'vanillaice', 'mangoyog'].filter(g => !ICON_DRAW[GOODS[g].e]));
  if (res.icons.length) errs.push('нет иконок: ' + res.icons);
  console.log(JSON.stringify(res), errs);
  await b.close();
})();
