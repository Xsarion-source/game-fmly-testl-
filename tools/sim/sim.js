// Симулятор экономики: бот играет на настоящем движке игры (без отрисовки).
// node sim.js [index.html] [дней] [out.json]
// SNAP=папка — сохранять ферму ночью, когда бот впервые доходит до каждого уровня (lvN.json, до ночных покупок)
const { chromium } = require('playwright');
const file = process.argv[2] || require('path').resolve(__dirname, '../../src/index.html'), DAYS = +(process.argv[3] || 112), OUT = process.argv[4] || 'sim_out.json';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await p.goto('file://' + file); await p.waitForTimeout(500);
  await p.evaluate(() => {
    localStorage.setItem = () => {};
    window.requestAnimationFrame = () => 0;
    for (const f of ['toast', 'openFairResult', 'openYearResult', 'openCalendar', 'showSeasonCard', 'openSunday', 'openWhatsNew', 'openNight', 'openFairPack', 'refreshSheet', 'renderUI', 'openGoals', 'renderGoalBtn', 'openHelpers', 'showLevelUp', 'openLevelUp'])
      if (typeof window[f] === 'function') window[f] = () => {};
    window.setTimeout = (fn) => 0;   // отложенные тосты/окна не нужны
    S.coins = S.coins; S.seenBuild = BUILD;
  });
  const log = [], SNAP = process.env.SNAP, snapped = {};
  if (SNAP) require('fs').mkdirSync(SNAP, { recursive: true });
  for (let d = 0; d < DAYS; d++) {
    if (SNAP) { const sn = await p.evaluate(() => S.night ? { L: farmLevel(), json: JSON.stringify({ ...S, savedAt: Date.now(), tut: { done: 1 }, started: true }) } : null);
      if (sn && !snapped[sn.L]) { snapped[sn.L] = 1; require('fs').writeFileSync(`${SNAP}/lv${sn.L}.json`, sn.json); } }
    const r = await p.evaluate(() => {
      const bot = window.__bot ??= { firstUp: {}, lastLvl: 0, lvlDay: {} };
      const nightBuy = () => {
        // новые культуры
        for (const c of CROPS) if (!S.unlocked.includes(c.id) && S.coins >= (c.unlockCost || 0) * 1.5) unlockCrop(c.id);
        if (typeof restoOn === 'function' && restoOn() && S.resto.off && S.coins > RESTO.wage[S.up.resto] * 4) S.resto.off = 0;   // ресторан закрылся без денег — открываем снова
        // улучшения: самые дешёвые из доступных, пока хватает (оставляем запас на семена)
        for (let k = 0; k < 40; k++) {
          const c = Object.keys(UPGRADES).filter(key => !upLocked(key) && S.up[key] < UPGRADES[key].max).map(key => [key, UPGRADES[key].cost(S.up[key])]).filter(([, c]) => S.coins - c >= 50 + (typeof restoOn === 'function' && restoOn() ? RESTO.wage[S.up.resto] * RESTO.starW[S.resto.st || 0] * 2 : 0)).sort((a, b) => a[1] - b[1])[0];
          if (!c) break;
          buyUpgrade(c[0]); const key = c[0] + ':' + S.up[c[0]]; bot.firstUp[key] ??= S.day;
        }
        // 📦 склад: расширяем, когда заполнен больше чем на 60 %
        if (typeof storeOn === 'function') { storeOpen(); for (let k = 0; k < 3 && storeOn() && !storeMaxed() && farmLevel() >= storeNextLvl() && storeFill() > .6 && S.coins - STORE.cost(S.store.lvl + 1) >= 50; k++) { buyStore(); bot.storeLvl = S.store.lvl; } }
        // 🍽️ ресторан: звёзды — когда условия выполнены и есть запас; банкет — как только заказ собран (меню грузит помощник «Ресторан»)
        if (typeof restoStarBuy === 'function' && restoOn()) { const z = restoStarNext(); if (z && restoStarOk() && S.coins - z.cost >= 20000 && restoStarBuy(true)) bot.firstUp['star:' + S.resto.st] ??= S.day; }
        if (typeof syncHelpers === 'function') syncHelpers();
        // саженцы
        S.trees.forEach((t, i) => { if (!t.kind) treeAct(i, 'plant'); });
        // помощники: раздаём места по кругу
        const P = Object.keys(STATIONS).filter(k => !stationOff(k));
        S.helpers.forEach(c => { c.stations = []; c.zones = []; c.feed = true; c.replant = true; c.seed = 'same'; c.ghReplant = true; c.ghSeed = 'same'; c.flSeed = 'season'; });
        if (S.helpers.length) {
          P.forEach((k, i) => { const c = S.helpers[i % S.helpers.length]; c.stations.push(k); });
          const f = S.helpers.find(c => c.stations.includes('field')); if (f) f.zones = ZONES.map((z, k) => k);
        }
        for (const g of [...Object.keys(BAKE), ...Object.keys(DAIRY), ...Object.keys(PRESS), ...Object.keys(FLORAL), ...(typeof WEAVE !== 'undefined' ? Object.keys(WEAVE) : []), ...(typeof KITCHEN !== 'undefined' ? Object.keys(KITCHEN) : [])]) S.hold[g] = 20;
        for (const k in PROD) if (S.up[k]) for (let j = 0; j < 5; j++) try { prodAct(k, true); } catch {}   // ночью засыпать мельницу и сыроварню
        if (hens() && fedTomorrow() < hens()) feedHens(true);
        if (cows() && cowsFedTomorrow() < cows()) feedCows(true);
        if (typeof pigN === 'function' && pigN()) { if (S.up.feedmill) fmLoad('pig', true); if (pigsFedTomorrow() < pigN()) feedPigs(true); }
      };
      const cap = id => (30 + farmLevel() * 4) * (season().id === 'autumn' ? 2 : 1), stk = id => (S.inv[id] || 0);
      const aut = () => season().id === 'autumn' ? 3 : 1;
      const need = { wheat: () => (S.up.mill ? 150 : 0) * aut() + (cows() * 4 * 21 * (aut() - 1)) / 2, beet: () => (sugarOn?.() ? 60 : 0) + (S.up.sty ? 40 : 0), carrot: () => 40 + (S.up.sty ? 40 : 0), sunflower: () => (hens() * 3 + cows() * 4) * (season().id === 'summer' ? 21 : 3) };   // подсолнух растёт до конца лета — летом копим на осень и зиму
      const urgent = () => Object.keys(need).filter(id => S.unlocked.includes(id) && !noSow(id) && stk(id) < need[id]() && S.coins >= CROP[id].seed).sort((a, b) => stk(a) / need[a]() - stk(b) / need[b]())[0];   // самая острая нехватка
      const bestNorm = () => CROPS.filter(c => S.unlocked.includes(c.id) && !GH_CROPS.includes(c.id) && !noSow(c.id) && S.coins >= c.seed && (stk(c.id) < cap(c.id) || !c.seed)).sort((a, b) => (b.price - b.seed) / b.grow * seasonGrow(b.id) - (a.price - a.seed) / a.grow * seasonGrow(a.id))[0]?.id;
      const bestGh = () => GH_CROPS.filter(id => S.unlocked.includes(id) && !noSow(id) && stk(id) < cap(id)).sort((a, b) => CROP[b].price / CROP[b].grow - CROP[a].price / CROP[a].grow)[0];
      const bestFl = () => FLOWERS.filter(f => flSeason(f.id) && S.coins >= f.seed && stk(f.id) < cap(f.id)).sort((a, b) => (b.price - b.seed) / b.grow - (a.price - a.seed) / a.grow)[0]?.id;
      const act = () => {
        S.plots.forEach((pl, i) => { if (pl.crop && pl.prog >= 1) plotAct(i, 'harvest'); });
        { const empty = S.plots.map((pl, i) => pl.crop ? -1 : i).filter(i => i >= 0), u = urgent(), uN = u ? Math.ceil(empty.length / 2) : 0;
          empty.forEach((i, k) => { const c = k < uN ? u : bestNorm(); if (c) plotAct(i, 'plant', false, c); }); }
        const gc = bestGh(); S.gh.forEach((pl, i) => { if (pl.crop && pl.prog >= 1) plotAct(i, 'harvest', true); if (!pl.crop && gc) plotAct(i, 'plant', true, gc); });
        const flc = bestFl(); S.fl.forEach((pl, i) => { if (pl.crop && pl.prog >= 1) plotAct(i, 'harvest', 'fl'); if (!pl.crop && flc) plotAct(i, 'plant', 'fl', flc); });
        S.trees.forEach((t, i) => { if (t.kind && treeReady(t)) treeAct(i, 'harvest'); });
        try { collectEggs(); } catch {} try { collectMilk(); } catch {} try { if (S.up.hive) collectHive(); } catch {} try { if (S.up.sty) collectBacon(); } catch {}
        for (const k in PROD) if (S.up[k]) try { prodAct(k); } catch {}
        // 🏭 осенью и зимой — запас мешков корма на зиму (мешки лежат на складе, их делает кормоцех)
        if (S.up.feedmill && (['autumn', 'winter'].includes(season().id) || season().id === 'summer' && cal().sday >= 10)) for (const a of ['hen', 'cow', 'pig']) { if (!fmOn(a) || !fmAnimals(a)) continue; if (fmBags(a) + S.fm[a].q * fmYield(a) < fmAnimals(a) * (SEASON_LEN + 3)) try { fmLoad(a, false, 20); } catch {} }
        // прилавок: самое дорогое из того, что есть
        // 🎉 банкет заказан — его товары не продаём, копим к воскресенью (как сделал бы игрок)
        const bqR = typeof restoBqCur === 'function' && restoBqCur() && !restoBqCur().done ? restoBqCur().it : {};
        bot.bqR = bqR;
        const sale = Object.keys(GOODS).filter(id => !bqR[id] && !GOODS[id].sp && (S.inv[id] || 0) > 0 && !seasonal(id) && id !== 'chick' && id !== 'goldegg').sort((a, b) => sellPrice(b) * Math.min(S.inv[b], 10) - sellPrice(a) * Math.min(S.inv[a], 10));
        const n = shopN(); S.shop.a = sale.slice(0, n); if (S.up.stall2) S.shop.b = sale.slice(n, n + 6);
        visitors.filter(v => v.state === 'waiting').forEach(v => { try { sell(v); } catch {} });
        if (S.order && orderReady()) deliverOrder();
        if (typeof restoBqGive === 'function') try { restoBqGive(true); } catch {}
        // 🧺 склад почти полон — сдаём скупщику верхушки самых больших куч, рабочий запас (сырьё цехам, корм на зиму) держим
        if (typeof storeOn === 'function' && storeOn() && storeFill() > .9) {
          const cold = ['autumn', 'winter'].includes(season().id);
          const ingr = bot.ingr ??= new Set([BAKE, DAIRY, PRESS, FLORAL, typeof WEAVE !== 'undefined' ? WEAVE : {}, typeof KITCHEN !== 'undefined' ? KITCHEN : {}].flatMap(R => Object.values(R).flatMap(r => Object.keys(r.in || {}))).concat(['wheat', 'beet', 'sunflower', 'milk', 'egg']));
          const FEEDC = ['sunflower', 'wheat'], fd = feedNeedDay() * 7;   // корм: подсолнухи и пшеница — на неделю (зимний запас — мешками)
          const keep = id => id === 'sunflower' && ['summer', 'autumn'].includes(season().id) ? Math.max(60, fd * 3) : FEEDC.includes(id) ? Math.max(60, fd / 2) : cold && ['flour', 'sugar'].includes(id) ? storeCap() * .12 : CROP[id] && cold ? 60 : ingr.has(id) ? 60 : 20;   // на зиму — мука и сахар
          const ids = Object.keys(S.inv).filter(id => GOODS[id] && storeVol(id) && S.inv[id] > 0 && !bqR[id]), target = storeCap() * .8 - storeBags() * STORE.bag;
          for (const K of [1, .5, .25, 0]) {   // самые большие кучи срезаем до общего «уровня» T, но не ниже запаса K·keep
            const fl = id => Math.ceil(K * keep(id)), sum = T => ids.reduce((a, id) => a + Math.min(S.inv[id], Math.max(fl(id), T)) * storeVol(id), 0);
            if (sum(0) > target) continue;
            let lo = 0, hi = Math.max(...ids.map(id => S.inv[id])); while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (sum(m) <= target) lo = m; else hi = m - 1; }
            for (const id of ids) { const over = S.inv[id] - Math.max(fl(id), lo); if (over > 0) bot.buyer = (bot.buyer || 0) + buyerSell(id, over); }
            break;
          }
        }
        if (S.truck.c) for (const id in S.truck.c.items) truckLoad(id);
        if (truckCar && truckCar.wait > 0) truckCar.go = true;
      };
      const fairPackAll = () => {   // в пятницу вечером — ящики на ярмарку самым дорогим
        if (!fairUnlocked() || !isFair(S.day + 1)) return;
        const N = fairCrates() + (S.up.fairbake ? BAKE_CRATES : 0);
        for (let i = 0; i < N; i++) { if (S.fair.crates[i]?.n) continue;
          const ids = Object.keys(GOODS).filter(id => !(bot.bqR || {})[id] && !GOODS[id].sp && !seasonal(id) && (isBakeCrate(i) ? !!BAKE[id] : !BAKE[id]) && (S.inv[id] || 0) >= 5).sort((a, b) => GOODS[b].price - GOODS[a].price);
          if (ids[0]) { const n = Math.min(CRATE, S.inv[ids[0]]); S.inv[ids[0]] -= n; while (S.fair.crates.length <= i) S.fair.crates.push(null); S.fair.crates[i] = { id: ids[0], n }; syncFair(); }
        }
      };
      const L0 = JSON.parse(JSON.stringify(S.life.sold || {})), sp0 = JSON.parse(JSON.stringify(S.life.spent || {}));
      if (S.night) { nightBuy(); fairPackAll(); morning(); } else if (!bot.started) { bot.started = 1; nightBuy(); }
      if (!S.started) beginClock();
      let t = 0;
      for (let i = 0; i < 6000 && !S.night; i++) { step(0.1); if (++t % 15 === 0) act(); }
      const sold = {}; for (const k in S.life.sold || {}) { const v = (S.life.sold[k] || 0) - (L0[k] || 0); if (v) sold[k] = v; }
      const spent = {}; for (const k in S.life.spent || {}) { const v = (S.life.spent[k] || 0) - (sp0[k] || 0); if (v) spent[k] = v; }
      const L = farmLevel(); if (L > bot.lastLvl) { bot.lvlDay[L] = S.day; bot.lastLvl = L; }
      const ups = Object.keys(UPGRADES).filter(k => S.up[k] >= UPGRADES[k].max).length;
      const res = { inv: Object.entries(S.inv).filter(([k, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + ":" + v).join(" ") + " | bags " + (typeof storeBags === "function" ? storeBags() : 0) + " | truck " + JSON.stringify(S.truck.c?.items || null) + " got " + JSON.stringify(S.truck.c?.got || null), store: typeof storeOn === "function" && storeOn() ? [S.store.lvl, storeUsed(), storeCap()] : null, buyer: bot.buyer || 0, day: S.day, lvl: L, coins: Math.round(S.coins), earned: Object.values(sold).reduce((a, b) => a + b, 0), sold, spent, upsMax: ups, upsAll: Object.keys(UPGRADES).length, helpers: S.helpers.length, served: S.stats.served, missed: S.stats.missed, goals: (S.goals?.list || []).filter(g => g.done).length, resto: typeof restoOn === "function" && restoOn() ? { L: S.up.resto, st: S.resto.st, fd: S.resto.fd, bqN: S.resto.bqN, fill: restoFilled(), off: S.resto.off } : null };
      return res;
    });
    log.push(r);
    if (r.day % 7 === 0 || d === DAYS - 1) console.log(`день ${r.day} ур.${r.lvl} 💰${r.coins} +${r.earned}/день улучш.${r.upsMax}/${r.upsAll} пом.${r.helpers} покуп.${r.served}/${r.served + r.missed} целей ${r.goals}`);
  }
  const fin = await p.evaluate(() => ({ inv: S.inv, prod: S.prod, hs: S.helpers.map(c => c.stations.join()), plots: S.plots.map(x => x.crop).join(), firstUp: window.__bot.firstUp, lvlDay: window.__bot.lvlDay, life: S.life }));
  require('fs').writeFileSync(OUT, JSON.stringify({ log, ...fin }, null, 0));
  console.log('errors', errs.slice(0, 5));
  await b.close();
})();
