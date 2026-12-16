const GAME = 'file:///home/user/game-fmly-testl-/index.html', OUT = '/home/user/game-fmly-testl-/tests/out/';
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync('/home/user/game-fmly-testl-/tests/fixtures/stages/lv12.json', 'utf8')); s.tut = { done: 1 }; s.started = true;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: 'body > *:not(canvas){visibility:hidden !important}' }); await p.evaluate(() => { const c = document.querySelector('canvas'); let e = c; while (e && e !== document.body) { e.style.visibility = 'visible'; e = e.parentElement; } });
  const tag = process.argv[2] || 'now';
  for (const [nm, d] of [['sum', 0], ['win', 1]]) {
    await p.evaluate(w => { closeNight?.(); let d = S.day; while ((season(d).id === 'winter') !== !!w) d++; S.day = d; S.night = false; S.t = DAY_LEN * .3; S.weather = 'sun'; }, d);
    for (const [k, x, y] of [['lake', LAKEX = 0, 0], ['up', 1, 0]]) {
      await p.evaluate(([k]) => { const c = k === 'lake' ? iso(LAKE.x - 2, LAKE.y - 2) : iso(W + 2, ROAD - 4); zoom = .85; cam.x = c.x; cam.y = c.y; camFree = true; }, [k]);
      await p.waitForTimeout(400); await p.screenshot({ path: OUT + `riv-${tag}-${nm}-${k}.png` });
    }
  }
  console.log(errs); await b.close();
})();
