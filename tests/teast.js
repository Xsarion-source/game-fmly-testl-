const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright'); const S0 = OUT;
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await p.goto(GAME); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    localStorage.setItem = () => {};
    closeNight?.(); document.querySelectorAll('.show').forEach(e => e.classList.remove('show'));
    S.xp = 1e7; S.coins = 1e6; S.up.east = 3; syncBf(); S.up.combine = 0; S.day = 30; S.started = true; S.night = false;
    S.bf.s.forEach((q, j) => { q.c = j % 2 ? 'sunflower' : 'wheat'; q.crop = q.c; q.sow = 10; q.prog = j === 2 ? 1 : j === 3 ? .5 : 1; }); S.bf.s[0].stub = false;
    const log = [];
    for (let i = 0; i < 3000; i++) { step(.1); S.bf.s.forEach((q, j) => { if (j < 2 && q.crop) q.prog = 1; }); if (S.bf.s[2].cut === 5 && bfJob()?.j === 2) break; if (i % 100 === 0) log.push(JSON.stringify({ t: S.bf.tr.x.toFixed(2) + ',' + S.bf.tr.y.toFixed(2), d: S.bf.tr.dir, job: bfJob(), s: S.bf.s.map(q => [q.crop, q.prog.toFixed(2), q.sow, q.cut].join()) })); }
    const c = iso(46, 5); cam.x = c.x; cam.y = c.y; zoom = 1.15; document.querySelectorAll('.toast,#toast,#tutBar,.tut').forEach(e => e.style.visibility = 'hidden'); camFree = true; camTarget = null;
    return log.concat([JSON.stringify(S.inv)]);
  });
  console.log(r.join('\n'));
  await p.waitForTimeout(1500); await p.screenshot({ path: S0 + 'g_east.png' });
  await p.evaluate(() => openBigField()); await p.waitForTimeout(500); await p.screenshot({ path: S0 + 'g_bf.png' });
  console.log(errs); await b.close();
})();
