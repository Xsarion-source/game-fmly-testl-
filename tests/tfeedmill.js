// кормоцех: «Пополнить» засыпает корм ровно на день — одной корове одна порция (настоящие нажатия)
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play';
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.day = 60; o.xp = 1e6; o.night = true; o.started = true; o.tut = { done: 1 }; o.seenWn = '9999'; o.wnSeen = '9999';
    Object.assign(o.up, { clear: 2, coop: 1, barn: 1, feedmill: 1, clover: 0 }); o.inv = { wheat: 60, sunflower: 60 };
    localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(700);
  const ok = [];
  // [линия, коров, клевер, ждём порций]
  for (const [a, barn, clover, want] of [['cow', 1, 0, 1], ['cow', 2, 0, 2], ['cow', 3, 0, 3], ['cow', 1, 1, 1], ['hen', 1, 0, 1]]) {
    await p.evaluate(([barn, clover]) => { S.night = true; S.up.barn = barn; S.up.clover = clover; for (const k in S.fm) S.fm[k] = { q: 0, t: 0, out: 0 }; S.inv.wheat = S.inv.sunflower = 60;
      document.querySelectorAll('.wn,.modal').forEach(e => e.remove()); openFeedMill(); }, [barn, clover]);
    await p.waitForTimeout(300);
    await p.click(`.ch.work:has(#fmQ_${a})`); await p.waitForTimeout(200);
    const r = await p.evaluate(a => [S.fm[a].q, 60 - S.inv.wheat, 60 - S.inv.sunflower], a);
    ok.push([`${a}: коров ${barn}, клевер ${clover} → ${r}`, r.every(x => x === want)]);
  }
  console.log(ok.map(([n, v]) => (v ? '✓ ' : '✗ ') + n).join('\n')); if (ok.some(x => !x[1])) errs.push('не прошло');
  console.log(JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
