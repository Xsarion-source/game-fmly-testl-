// Обзор зон «ресторан ↔ сад»: node tools/proto/zones-shot.js [имя]
const GAME = 'file://' + require('path').resolve(__dirname, '../../src/index.html'), OUT = require('path').resolve(__dirname, '../../tests/out') + '/';
const { chromium } = require('playwright'); const fs = require('fs'); const NAME = process.argv[2] || 'zones';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const s = JSON.parse(fs.readFileSync(__dirname + '/../../tests/fixtures/stages/' + (process.env.LV || 'lv31') + '.json', 'utf8')); s.tut = { done: 1 }; s.started = true;
  if (process.env.FULL) { s.up.grove = 1; s.up.hive = s.up.hive || 1; s.up.orchard = Math.max(2, s.up.orchard || 0); }
  await p.goto(GAME); await p.evaluate(s => { noSave = true; localStorage.setItem('farm-save-v1', s); }, JSON.stringify(s)); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(([FULL, EV]) => { let d = S.day; while (season(d).id !== 'summer' || isRest(d)) d++; S.day = d; S.night = false; S.t = DAY_LEN * .35; S.weather = 'sun'; try { closeNight(); } catch {} if (FULL) { S.up.resto = Math.max(1, S.up.resto || 0); S.resto.st = 5; S.up.hive ||= 1; S.up.grove ||= 1; }   if (EV) eval(EV); }, [!!process.env.FULL, process.env.EVAL || '']);
  await p.addStyleTag({ content: '#toast, #overlay { display: none !important }' });
  const [x, y, z] = (process.env.AT || '-5,-1,.55').split(',').map(Number);
  await p.evaluate(([x, y, z]) => { const c = iso(x, y); zoom = z; cam.x = c.x; cam.y = c.y; camFree = true; }, [x, y, z]);
  await p.waitForTimeout(800);
  if (process.env.GRID) await p.evaluate(() => { const r = $('c') ? $('c').getBoundingClientRect() : { left: 0, top: 0 }; for (let x = -24; x <= 24; x += 2) for (let y = -24; y <= 24; y += 2) { const c = iso(x, y), d = document.createElement('div'); d.textContent = x + ',' + y; d.style.cssText = `position:fixed;left:${(c.x - cam.x) * zoom + cw / 2 - 14}px;top:${(c.y - cam.y) * zoom + ch / 2 - 6}px;font:bold 9px sans-serif;color:#fff;background:rgba(0,0,0,.55);padding:0 2px;z-index:99;pointer-events:none`; document.body.appendChild(d); } });
  if (process.env.RECTS) await p.evaluate(R => { const o = document.createElement('canvas'); o.width = cw; o.height = ch; o.style.cssText = 'position:fixed;left:0;top:0;z-index:98;pointer-events:none'; document.body.appendChild(o); const g = o.getContext('2d');
    const P = (x, y) => { const c = iso(x, y); return [(c.x - cam.x) * zoom + cw / 2, (c.y - cam.y) * zoom + ch / 2]; };
    for (const [x0, y0, x1, y1, col, t, dash] of R) { g.beginPath(); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) g.lineTo(...P(x, y)); g.closePath(); g.fillStyle = col + '55'; g.fill(); g.setLineDash(dash ? [8, 6] : []); g.lineWidth = 3; g.strokeStyle = col; g.stroke();
      if (t) { const [cx, cy] = P((x0 + x1) / 2, (y0 + y1) / 2); g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.setLineDash([]); g.strokeStyle = '#000a'; let yy = cy - (t.split('|').length - 1) * 9; for (const l of t.split('|')) { g.strokeText(l, cx, yy); g.fillStyle = '#fff'; g.fillText(l, cx, yy); yy += 18; } } } }, JSON.parse(process.env.RECTS));
  await p.screenshot({ path: OUT + NAME + '.png' });
  console.log(errs); await b.close();
})();
