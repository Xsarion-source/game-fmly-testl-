// 📦 предел с первого дня: новая ферма — кладовая на 200, расширения, амбар; старые сохранения — мест не меньше прежнего и ничего не пропадает; окно одно, с ценами и скупщиком
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const is = (n, a, w) => { const ok = JSON.stringify(a) === JSON.stringify(w); console.log(ok ? '✓' : '✗', n, JSON.stringify(a)); if (!ok) errs.push(n); };
  await p.goto(GAME); await p.waitForTimeout(1200);
  is('новая ферма', await p.evaluate(() => [S.store.lvl, storeCap(), S.store.v]), [0, 200, 2]);
  const base = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv12.json', 'utf8')); base.tut = { done: 1 }; base.started = true;
  const load = async f => { const o = JSON.parse(JSON.stringify(base)); f(o); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(o)); await p.reload(); await p.waitForTimeout(1500); return p.evaluate(() => [S.store.lvl, storeCap(), S.inv.wheat]); };
  const LX = L => Math.round(120 * Math.pow(L - 1, 2.4)) + 5;
  // старые сохранения (без v): прежний предел тот же, лишнее цело
  is('старая, было 400', await load(o => { o.xp = LX(6); o.store = { lvl: 0, open: true }; o.up.store = 0; o.inv = { wheat: 1500 }; }), [1, 400, 1500]);
  is('старая, было 1100 без амбара', await load(o => { o.store = { lvl: 3, open: true }; o.up.store = 0; o.inv = { wheat: 10 }; }), [4, 1100, 10]);
  is('старая с амбаром, было 400', await load(o => { o.store = { lvl: 0, open: true }; o.up.store = 1; o.inv = { wheat: 10 }; }), [3, 800, 10]);
  is('⭐4, предела не было, накоплено 550', await load(o => { o.xp = LX(4); o.store = { lvl: 0, open: false }; o.up.store = 0; o.inv = { wheat: 550 }; }), [2, 600, 550]);
  is('⭐5, предела не было, накоплено 3000', await load(o => { o.xp = LX(5); o.store = { lvl: 0, open: false }; o.up.store = 0; o.inv = { wheat: 3000 }; }), [2, 600, 3000]);
  is('утро ничего не отнимает', await p.evaluate(() => { truckMorning(); return S.inv.wheat; }), 3000);
  // кладовая → амбар настоящими нажатиями
  await load(o => { o.store = { lvl: 1, v: 2 }; o.up.store = 0; o.coins = 1e5; });
  await p.evaluate(() => closeNight?.()); await p.waitForTimeout(300);
  is('полоска на кнопке', await p.evaluate(() => !!document.querySelector('#shelf .more .sf i')), true);
  await p.locator('#shelf .more').click(); await p.waitForTimeout(400);
  const title = () => p.evaluate(() => ([...document.querySelectorAll('h2, .sh-t, #overlay *')].map(e => e.textContent.trim()).find(t => /^\P{L}*(Кладовая|Склад)$/u.test(t)) || '').replace(/[^А-Яа-я]/g, ''));
  is('окно', await title(), 'Кладовая');
  const paid = () => p.evaluate(() => [S.coins, S.stats.spent?.up || 0]), c0 = await paid();
  await p.locator('.sk-top .sk-up').click(); await p.waitForTimeout(300); const c1 = await paid(); console.log('монеты', c0, c1);
  is('расширили', [await p.evaluate(() => S.store.lvl), c1[1] - c0[1]], [2, 600]);
  is('без амбара дальше нельзя', await p.evaluate(() => buyStore()), false);
  await p.locator('.sk-top .sk-up').click(); await p.waitForTimeout(300);
  is('амбар', await p.evaluate(() => [S.store.lvl, S.up.store, storeCap()]), [3, 1, 800]);
  await p.evaluate(() => openStore()); is('окно', await title(), 'Склад');
  await p.screenshot({ path: OUT + 'storecap_fav.png' });
  is('старая большая кладовая: амбар прибавляет', await p.evaluate(() => { S.up.store = 0; S.store.lvl = 4; S.coins = 1e5; buyUpgrade('store'); return S.store.lvl; }), 5);
  // скупщик
  await p.evaluate(() => openStore());
  const t = p.locator('.sk-t', { hasText: 'Подсолнух' }); await t.scrollIntoViewIfNeeded(); await t.click(); await p.waitForTimeout(300);
  is('плитка видна над карточкой', await p.evaluate(() => document.querySelector('.sk-t.pick').getBoundingClientRect().bottom <= document.querySelector('.sk-d').getBoundingClientRect().top), true);
  await p.locator('.sk-d .sk-fav').click(); await p.waitForTimeout(200); is('на полке', await p.evaluate(() => S.shelfFav.includes('sunflower')), true);
  const st = () => p.evaluate(() => [S.inv.sunflower, storeUsed()]); const b0 = await st();
  await p.locator('.sk-b button').first().click(); await p.waitForTimeout(300);
  is('скупщик', await st(), [b0[0] - 10, b0[1] - 10]);
  // предупреждение один раз и полный склад: урожай остаётся на грядке
  is('подсказка', await p.evaluate(() => { const L = []; const t0 = toast; toast = m => L.push(m); S.store.warned = 0; const k = Math.floor(storeCap() * .9) - storeUsed(); gain('sunflower', k); gain('sunflower', 1); toast = t0; return L.filter(m => /почти/.test(m)).length; }), 1);
  is('полный: остался на грядке', await p.evaluate(() => { S.inv.sunflower += storeFree(); const x = S.plots[0]; x.crop = 'wheat'; x.prog = 1; const w = S.inv.wheat; plotAct(0, 'harvest'); return [x.crop, S.inv.wheat === w]; }), ['wheat', true]);
  is('в экономике склада нет', await p.evaluate(() => { openEconomy(); return document.querySelectorAll('.ectabs button').length; }), 3);
  is('всё по одному месту', await p.evaluate(() => { const i0 = S.inv, f0 = S.fm.hen.out; S.inv = { sunflower: 8, carrot: 12, egg: 7, pumpkin: 3, flour: 5, sugar: 4, goldegg: 1 }; for (const k in FM) S.fm[k].out = 0; const a = storeUsed(); S.fm.hen.out = 116; S.fm.cow.out = 49; S.fm.hen.q = 20; const r = [a, storeUsed()]; S.inv = i0; S.fm.hen.out = f0; return r; }), [40, 40]);
  is('силос: предел, ожидание, лишнее цело', await p.evaluate(() => { S.up.feedmill = 1; for (const k in FM) Object.assign(S.fm[k], { out: 0, q: 0, t: 0, acc: 0 }); const h = S.fm.hen; h.out = 197; h.q = 5; const go = () => { for (let i = 0; i < 400; i++) updateFeedMill(.5); }; go(); const a = [siloUsed(), h.q > 0]; S.up.feedmill = 2; go(); const b = [siloCap(), h.q, siloUsed()]; h.out = 900; h.q = 3; go(); return [a, b, [h.out, h.q]]; }), [[200, true], [400, 0, 207], [900, 3]]);
  // зима: мешки считаются каждому виду отдельно, закупка видна всю зиму, только в кормоцехе
  is('корм на зиму', await p.evaluate(() => { const d0 = S.day; while (season().id !== 'winter') S.day++; S.day += 5; S.up.coop = 3; S.up.barn = 2; S.up.clover = 0; S.coop.extra = 0;
    const T = (inv, h, c) => { S.inv = inv; S.fm.hen.out = h; S.fm.cow.out = c; const s = winterStockBlock(true); return [feedDays(16).all, /коровам|курам/.exec(s)?.[0] || '', s.includes('buyNeighborFeed') && !winterStockBlock().includes('buyNeighborFeed')]; };
    const r = [T({}, 0, 0), T({}, 116, 0), T({}, 0, 49), T({ carrot: 300 }, 0, 0), T({ wheat: 900 }, 0, 0), T({}, 200, 200)]; return r; }),
    [[0, '', true], [0, 'коровам', true], [0, 'курам', true], [0, 'коровам', true], [16, '', true], [16, '', true]]);
  await p.evaluate(() => { S.inv = {}; S.fm.cow.out = 0; S.coins = 1000; S.night = false; S.t = 5; openFeedMill(); }); await p.waitForTimeout(300);
  for (const i of [0, 1]) { await p.locator('#sheet .nfeed button').nth(i).click({ timeout: 5000 }); await p.waitForTimeout(300); }
  is('закупка в кормоцехе: 10 и 30', await p.evaluate(() => [S.inv.wheat, S.coins, $('sheet').dataset.view]), [40, 400, 'feedmill']);
  await b.close(); console.log(errs);
})();
