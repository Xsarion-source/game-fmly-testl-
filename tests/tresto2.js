// 🍽️ ресторан, часть 2: звёзды, банкет раз в сезон, помощник «Ресторан»
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/fixtures/stages/lv31.json', 'utf8')); s.tut = { done: 1 }; s.started = true; s.up.kitchen = 2; s.up.resto = 1;
  s.day = Math.floor((s.day - 1) / 21) * 21 + 15;   // 15-й день сезона: завтра придёт заказ банкета
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  // утро 15-го дня — заказ банкета
  const bq = await p.evaluate(() => { closeNight(); if (!S.night) endDay(); closeNight(); startDay(); S.started = true; return { sday: cal().sday, bq: S.resto.bq, walk: walkable(RESTO_SPOT.x, RESTO_SPOT.y) }; });
  console.log(JSON.stringify(bq));
  if (!bq.bq || bq.bq.s === undefined || Object.keys(bq.bq.it).length !== 2) errs.push('банкет ' + JSON.stringify(bq));
  if (!bq.walk) errs.push('точка помощника не проходима');
  // помощник «Ресторан» сам заполняет меню
  await p.evaluate(() => { Object.assign(S.inv, { salad: 40, borsch: 30, juiceApple: 50, medovik: 12 }); S.helpers[0].stations = ['resto']; });
  for (let i = 0; i < 30; i++) { await p.evaluate(() => { for (let k = 0; k < 40; k++) step(.1); }); if (await p.evaluate(() => restoFilled()) === 4) break; }
  const f = await p.evaluate(() => restoFilled()); if (f !== 4) errs.push('помощник не заполнил меню: ' + f);
  // заказ собран — отдаём настоящим нажатием
  await p.evaluate(() => { for (const [g, n] of Object.entries(S.resto.bq.it)) S.inv[g] = n + 2; S.resto.fd = 2; S.coins = 500000; closeLvl?.(); openResto(); });
  await p.addStyleTag({ content: '#lvlUp { display: none !important; }' });   // окно нового уровня может всплыть в любой момент — в этом тесте не нужно
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'tresto2.png' });
  await p.locator('#sheet button', { hasText: 'Отдать на банкет' }).click({ timeout: 5000 }); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => S.resto.bq.done))) errs.push('банкет не отдан');
  // ★1 не дают без 3 дней полного обеда
  if (await p.evaluate(() => restoStarBuy(true))) errs.push('звезду дали без условий');
  // до воскресенья: дни идут, вечером 21-го — банкет
  const r = await p.evaluate(() => { const c0 = S.coins; let paid = 0;
    while (cal().sday < 21) { endDay(); closeNight(); morning(); S.started = true; }
    const busy = (step(.1), restoBusy()), n0 = S.resto.bqN; endDay(); return { busy, tables: restoTables(), bqN: S.resto.bqN, n0, fd: S.resto.fd }; });
  console.log(JSON.stringify(r));
  if (r.busy !== r.tables || r.bqN !== 1) errs.push('воскресенье ' + JSON.stringify(r));
  const st = await p.evaluate(() => { S.resto.fd = 3; const w0 = restoWage(), p0 = restoPrice('salad'); const ok = restoStarBuy(true); return { ok, st: S.resto.st, w: restoWage() / w0, pr: restoPrice('salad') / p0 }; });
  console.log(JSON.stringify(st));
  if (!st.ok || st.st !== 1 || st.w < 1.04) errs.push('звезда ' + JSON.stringify(st));
  await p.evaluate(() => { closeNight(); S.night = false; S.t = DAY_LEN * .3; const c = iso(RSH.x + 2.5, RSH.y - 8); zoom = 1.4; cam.x = c.x; cam.y = c.y - 110; S.resto.st = 3; camFree = true; document.getElementById('overlay').classList.remove('show'); });
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'tresto2_map.png' });
  await b.close(); console.log(errs);
})();
