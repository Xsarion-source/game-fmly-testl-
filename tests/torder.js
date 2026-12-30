// 📬 заказы по сезону: просят только то, что сейчас растёт или уже лежит на складе; старое невыполнимое письмо меняется один раз; ⭐3 зимой без животных и запаса — писем нет
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play';
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  const load = async (lv, day, mod) => { const o = JSON.parse(fs.readFileSync(`${__dirname}/fixtures/stages/lv${lv}.json`, 'utf8')); o.tut = { done: 1 }; o.started = true; o.day = day; o.night = false; mod(o);
    await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(o)); await p.reload(); await p.waitForTimeout(1300); };
  const many = () => p.evaluate(() => { const c = {}; let no = 0, bad = 0; for (let i = 0; i < 1500; i++) { const o = newOrder(); if (!o) { no++; continue; } if (!orderCan(o.items)) bad++; for (const g in o.items) c[g] = (c[g] || 0) + 1; } return { c, no, bad }; });
  const FIELD = { wheat: [0, 1, 2], carrot: [0, 2], corn: [1], potato: [1, 2], beet: [2], pumpkin: [2] };
  // то, что прямо или через рецепт требует культуру не по сезону (склад пуст)
  const need = await (async () => { await load(3, 1, () => {}); return p.evaluate(() => { const R = {}; const go = (g, s) => { if (CROP[g]) s.add(g); const L = { flour: 'wheat', sugar: 'beet', oil: 'sunflower' }[g]; if (L) go(L, s); const I = (BAKE[g] || PRESS[g] || KITCHEN[g] || DAIRY[g])?.in; for (const x in I || {}) go(x, s); return s; }; for (const g in GOODS) R[g] = [...go(g, new Set())]; return R; }); })();
  for (const lv of [3, 7, 12, 31]) for (const si of [0, 1, 2, 3]) {
    await load(lv, 85 + si * 21, o => { o.inv = {}; o.order = null; o.unlocked = [...new Set([...o.unlocked, 'corn', 'potato', 'carrot'])]; });
    const r = await many(), wrong = Object.keys(r.c).filter(g => need[g].some(x => FIELD[x] && !FIELD[x].includes(si)) || (si === 3 && ['honey', 'comb'].includes(g)));
    console.log(`lv${lv} сезон ${si}:`, Object.keys(r.c).join(' '), 'пусто', r.no); if (wrong.length || r.bad || (r.no && !(lv === 3 && si === 3))) errs.push(`lv${lv} s${si}: ${wrong} bad ${r.bad} no ${r.no}`);
    const ask = await p.evaluate(() => ['corn', 'potato'].filter(canAsk)); if (si === 0 && ask.length) errs.push('canAsk ' + ask);
  }
  // запас на складе есть — кукурузу весной попросить можно
  await load(7, 85, o => { o.inv = { corn: 60 }; o.unlocked = [...new Set([...o.unlocked, 'corn'])]; }); if (!(await many()).c.corn) errs.push('запас кукурузы не учтён');
  // старое письмо: невыполнимое меняется, выполнимое остаётся
  const letter = items => ({ from: 'Тест', items, due: 87, seen: true });
  await load(7, 85, o => { o.inv = {}; delete o.mig?.ordSeason; o.order = letter({ corn: 5, potato: 5 }); }); const n = await p.evaluate(() => S.order); console.log('вместо старого', JSON.stringify(n)); if (!n || n.items.corn || n.items.potato) errs.push('старое письмо осталось');
  await load(7, 85, o => { o.inv = {}; delete o.mig?.ordSeason; o.order = letter({ wheat: 5, egg: 3 }); }); if ((await p.evaluate(() => S.order?.from)) !== 'Тест') errs.push('хорошее письмо пропало');
  await b.close(); console.log(errs);
})();
