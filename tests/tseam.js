// переходы между зонами настоящими кликами: ферма → сад за домом → ресторан у дороги → склад (прежний шов ресторана и склада ушёл вместе с рестораном)
const GAME = 'file://' + require('path').resolve(__dirname, '../src/index.html') + '#play', OUT = require('path').resolve(__dirname, 'out') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 800, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(require('path').resolve(__dirname, 'fixtures/stages/lv31.json'))); s.tut = { done: 1 }; s.started = true; s.up.kitchen = 2; s.up.resto = 1;
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1000);
  await p.addStyleTag({ content: '#lvlUp { display: none !important; }' }); await p.evaluate(() => { S.resto.st = 5; });
  const fence = '';
  const res = []; await p.evaluate(() => { try { closeNight(); closeLvl(); } catch {} S.night = false; S.t = DAY_LEN * .3; }); await p.waitForTimeout(1500);
  for (const [from, [x, y]] of [[[6.5, 6.5], [-3, -7]], [[-2.5, -6.5], [-6, 15]], [[-5.5, 15.5], [11, -8]], [[11.5, -8.5], [0, -7]]]) {
    const pt = await p.evaluate(([f, x, y]) => { try { closeNight(); closeLvl(); } catch {} S.night = false; S.t = DAY_LEN * .3; P.x = f[0]; P.y = f[1]; P.path = []; const c0 = iso(x, y); cam.x = c0.x; cam.y = c0.y; zoom = 1; camFree = true; const q = iso(x + .5, y + .5); return { sx: (q.x - cam.x) * zoom + cw / 2, sy: (q.y - cam.y) * zoom + ch / 2 }; }, [from, x, y]);
    await p.waitForTimeout(200); await p.mouse.click(pt.sx, pt.sy); await p.waitForFunction(([x, y]) => Math.floor(P.x) === x && Math.floor(P.y) === y && !P.path.length, [x, y], { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(500);   // дошёл и стоит — дальше не ждём
    res.push([x, y, await p.evaluate(() => [Math.floor(P.x), Math.floor(P.y)])]);
  }
  const ok = !fence && res.every(([x, y, [px, py]]) => px === x && py === y);
  console.log(JSON.stringify({ ok, fence, res }), errs); await b.close(); if (!ok) process.exitCode = 1;
})();
