const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(S)); o.started = true; o.tut = { done: 1 }; o.xp = 1e6;
    Object.assign(o.up, { clear: 3, store: 1, far: 0 }); localStorage.setItem('farm-save-v1', JSON.stringify(o)); localStorage.setItem = () => {}; });
  await p.reload(); await p.waitForTimeout(800);
  const res = [];
  for (const [x, y] of [[17, -8], [21, -12], [15, -11], [20, -2], [13, -7]]) {
    const pt = await p.evaluate(([x, y]) => { S.player.x = 14.5; S.player.y = -1.5; const c0 = iso(x, y); cam.x = c0.x; cam.y = c0.y; zoom = 1; const q = iso(x + .5, y + .5); return { sx: (q.x - cam.x) * zoom + cw / 2, sy: (q.y - cam.y) * zoom + ch / 2 }; }, [x, y]);
    await p.waitForTimeout(200);
    await p.mouse.click(pt.sx, pt.sy); await p.waitForTimeout(16000);
    res.push([x, y, await p.evaluate(() => [Math.floor(S.player.x), Math.floor(S.player.y), document.querySelector('.sheet.open,#sheet.open') ? 'sheet' : ''])]);
  }
  await p.screenshot({ path: 'st4.png' });
  console.log(JSON.stringify(res), errs); await b.close();
})();
