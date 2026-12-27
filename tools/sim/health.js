// Здоровье экономики по уровням (для скилла «Баланс фермы»): node health.js out.json [index.html]
// Путь к out.json — от папки tools/sim (как у lv.js). Флаги:
//   ⚠️трат    — на улучшения ушло меньше 50 % свободных денег уровня (выручка − семена − зарплаты): покупать нечего или незачем.
//              Верхней границы нет: бот жадный, каждую ночь берёт всё, на что хватает, — больше 100 % значит, что потратил накопленное
//   ⚠️рывок   — уровень шёл дольше предыдущего больше чем в 1,5 раза (стена) или меньше чем в 0,5 раза (проскок)
//   ⚠️запас   — в конце уровня денег больше двух цен самой дорогой ещё не купленной покупки (деньги обесценились)
//   ⚠️нечего  — открытых непокупленных улучшений нет совсем
//   ⚠️доминир — один товар дал больше 40 % выручки за уровень (каналы продаж — покупатели, заказы, пикап — не товары)
const { chromium } = require('playwright'); const o = require('./' + process.argv[2]);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + (process.argv[3] || require('path').resolve(__dirname, '../../src/index.html'))); await p.waitForTimeout(800);
  // все ступени улучшений: [ключ, ступень (1..), цена, с какого ⭐ открыта]
  const steps = await p.evaluate(() => { const r = [], N = {};
    for (const k in UPGRADES) { N[k] = UPGRADES[k].name; let max = 0; try { S.up[k] = 0; max = UPGRADES[k].max; } catch {}
      for (let l = 0; l < Math.max(max, 1); l++) { S.up[k] = l; let c = 0; try { c = UPGRADES[k].cost(l); } catch {}
        const need = UP_LVLS[k] ? (UP_LVLS[k][l] ?? 0) : l ? 0 : (UP_LVL[k] || 1); r.push([k, l + 1, c, need]); } }
    return { r, N, G: Object.keys(GOODS) }; });
  await b.close();
  const ld = Object.fromEntries(Object.entries(o.lvlDay).map(([k, v]) => [+k, v])), Ls = Object.keys(ld).map(Number).sort((a, b) => a - b);
  const bought = o.firstUp;   // 'ключ:ступень' → день покупки
  const k = n => n >= 1e4 ? Math.round(n / 1000) + 'к' : n >= 1000 ? (n / 1000).toFixed(1) + 'к' : Math.round(n) + '';
  console.log('⭐\tдень\tдней\t×пред\tвыручка\tсвободно\tна улучш\tтрат%\tв конце\tдорогая покупка\tтоп-товар\tфлаги');
  let prevLen = 0; const summary = {};
  for (const L of Ls) {
    const a = ld[L], z = ld[L + 1] ?? (o.log.at(-1).day + 1), len = z - a, rows = o.log.filter(r => r.day >= a && r.day < z);
    const earned = rows.reduce((s, r) => s + r.earned, 0), end = rows.at(-1)?.coins ?? 0;
    const sold = {}; rows.forEach(r => { for (const g in r.sold || {}) sold[g] = (sold[g] || 0) + r.sold[g]; });
    const [topG, topV] = Object.entries(sold).filter(([g]) => steps.G.includes(g)).sort((x, y) => y[1] - x[1])[0] || ['—', 0], topShare = topV / Math.max(earned, 1);
    const sp = c => rows.reduce((s, r) => s + (r.spent?.[c] || 0), 0), ups = sp('up'), free = earned - sp('seeds') - sp('wage');
    // доступна только следующая непокупленная ступень, если её ⭐ уже набран (и все прошлые ступени тоже)
    const was = (key, st) => st < 1 || bought[key + ':' + st] < z, gate = (key, st) => Math.max(...steps.r.filter(x => x[0] === key && x[1] <= st).map(x => x[3]));
    const open = steps.r.filter(([key, st, c]) => c > 0 && !was(key, st) && was(key, st - 1) && gate(key, st) <= L).sort((x, y) => y[2] - x[2])[0];
    const share = ups / Math.max(free, 1), ratio = prevLen ? len / prevLen : 0, flags = [];
    if (z <= o.log.at(-1).day && share < .5) flags.push('⚠️трат');
    if (prevLen >= 2 && (ratio > 1.5 || ratio < .5)) flags.push('⚠️рывок');
    if (!open) flags.push('⚠️нечего'); else if (end > 2 * open[2]) flags.push('⚠️запас');
    if (topShare > .4) flags.push('⚠️доминир');
    console.log([L, a, len, ratio ? ratio.toFixed(2) : '—', k(earned), k(free), k(ups), Math.round(share * 100) + '%', k(end),
      open ? `${steps.N[open[0]]} ${open[1]} (${k(open[2])})` : '—', `${topG} ${Math.round(topShare * 100)}%`, flags.join(' ')].join('\t'));
    summary[L] = flags; prevLen = len;
  }
  const bad = Object.entries(summary).filter(([, f]) => f.length);
  console.log(`\nУровней с флагами: ${bad.length} из ${Ls.length}` + (bad.length ? ' — ' + bad.map(([L, f]) => `⭐${L} ${f.join(' ')}`).join('; ') : ''));
})();
